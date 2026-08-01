/* JamboCampus — shared UI helpers used across app screens */

const TIER_LABEL = { starter:'Starter tier', explorer:'Explorer tier', voyager:'Voyager tier', elite:'Elite tier' };

function jamboReveal() {
  const reveal = (el) => el.classList.add('visible');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) reveal(e.target); });
  }, { threshold: 0.08 });
  const els = document.querySelectorAll('.reveal');
  els.forEach((el) => obs.observe(el));
  window.__jamboRevealObs = obs;
  // Safety net: never leave content hidden if the observer can't fire.
  setTimeout(() => els.forEach(reveal), 900);
}

function jamboCounters(root) {
  (root || document).querySelectorAll('.stat-num[data-target]').forEach((el) => {
    const target = parseInt(el.dataset.target) || 0;
    const suffix = el.dataset.suffix !== undefined ? el.dataset.suffix : (el.dataset.stat ? '' : '+');
    let cur = 0; const step = Math.max(target / 60, 1);
    const t = setInterval(() => {
      cur = Math.min(cur + step, target);
      el.textContent = Math.floor(cur).toLocaleString() + suffix;
      if (cur >= target) clearInterval(t);
    }, 25);
  });
}

function jamboPrice(v) {
  return 'UGX ' + (v >= 1000000 ? (v/1000000).toFixed(v % 1000000 ? 1 : 0) + 'M' : Math.round(v/1000) + 'K');
}

function jamboDaysTo(dateStr) {
  if (!dateStr) return null;
  return Math.ceil((new Date(dateStr + 'T00:00:00') - Date.now()) / 86400000);
}

// Returns an urgency badge {label, cls} or null (scarcity first, then imminence)
function jamboUrgency(t) {
  const total = t.seats_total || 0, left = t.seats_left;
  if (left === 0) return { label: 'Sold out', cls: 'u-out' };
  if (left != null && total && left <= Math.max(4, Math.round(total * 0.25))) {
    return { label: '🔥 Only ' + left + ' left', cls: 'u-hot' };
  }
  const d = jamboDaysTo(t.start_date);
  if (d != null && d >= 0 && d <= 45) {
    return { label: '⏳ ' + d + ' day' + (d === 1 ? '' : 's') + ' to go', cls: 'u-soon' };
  }
  return null;
}

function jamboTripCardHTML(t) {
  const hl = Array.isArray(t.highlights) ? t.highlights : [];
  const price = jamboPrice(t.price_ugx);
  const href = "trip.html?slug=" + encodeURIComponent(t.slug || '');
  const art = t.image_url
    ? `<img src="${t.image_url}" alt="${t.name}" style="width:100%;height:100%;object-fit:cover">`
    : (typeof jamboTripArt === 'function' ? jamboTripArt(t.theme)
       : `<div style="width:100%;height:100%;background:${t.gradient || 'linear-gradient(135deg,#0a3d1f,#1a7a40)'}"></div>`);
  const urg = jamboUrgency(t);
  return `
    <div class="trip-card reveal" onclick="location.href='${href}'">
      <div class="trip-thumb">
        <div class="trip-thumb-bg">${art}</div>
        ${urg ? `<div class="trip-urgency ${urg.cls}">${urg.label}</div>` : ''}
      </div>
      <div class="trip-info">
        <span class="trip-tag">${TIER_LABEL[t.tier_required] || 'Explorer tier'}</span>
        <div class="trip-name">${t.flag ? t.flag + ' ' : ''}${t.name}</div>
        <div class="trip-meta">📅 ${t.duration || ''} &nbsp;·&nbsp; 👥 ${t.seats_left} spots</div>
        <div class="trip-price-row"><div class="trip-price">${price}</div>
          <button class="trip-book-btn" onclick="event.stopPropagation();location.href='${href}'">View trip</button></div>
      </div>
      <div class="trip-overlay">
        <ul class="trip-highlights">${hl.map((h) => '<li>✓ ' + h + '</li>').join('')}</ul>
        <div class="trip-price-row"><div class="trip-price">${price}</div>
          <button class="trip-book-btn" onclick="event.stopPropagation();location.href='${href}'">See details →</button></div>
      </div>
    </div>`;
}

async function jamboLoadTrips(sel, limit) {
  try {
    let q = 'jambo_trips?active=eq.true&order=sort.asc&select=*';
    if (limit) q += '&limit=' + limit;
    const trips = await jamboSelect(q);
    if (!trips || !trips.length) return;
    const grid = document.querySelector(sel);
    if (!grid) return;
    grid.innerHTML = trips.map(jamboTripCardHTML).join('');
    const cards = grid.querySelectorAll('.reveal');
    cards.forEach((el) => { if (window.__jamboRevealObs) window.__jamboRevealObs.observe(el); });
    setTimeout(() => cards.forEach((el) => el.classList.add('visible')), 700);
  } catch (e) {}
}

async function jamboLoadStats() {
  try {
    const s = await jamboRpc('jambo_stats', {});
    document.querySelectorAll('.stat-num[data-stat]').forEach((el) => {
      if (s[el.dataset.stat] !== undefined) el.dataset.target = s[el.dataset.stat];
    });
    const hc = document.getElementById('hero-founder-count');
    if (hc && s.members > 0) hc.textContent = 'one of ' + jamboFmt(s.members) + ' founding members';
    return s;
  } catch (e) { return null; }
}

async function jamboLoadLeaderboard(listSel, sectionSel) {
  try {
    const rows = await jamboRpc('jambo_leaderboard', {});
    if (!rows || !rows.length) return;
    const medals = ['🥇','🥈','🥉'];
    document.querySelector(listSel).innerHTML = rows.map((r, i) => `
      <div class="lb-row ${i===0?'top1':''}">
        <div class="lb-rank">${medals[i] || ('#'+(i+1))}</div>
        <div class="lb-name">${r.name}${r.university ? ' <span class="lb-uni">· '+r.university+'</span>' : ''}</div>
        <div class="lb-refs">${r.referrals} referral${r.referrals===1?'':'s'}</div>
      </div>`).join('');
    if (sectionSel) document.querySelector(sectionSel).style.display = '';
  } catch (e) {}
}
