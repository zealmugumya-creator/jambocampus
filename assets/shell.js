/* JamboCampus app shell — self-contained top bar + bottom tab navigation.
   Include on every page: <script src="assets/shell.js"></script>
   Works regardless of the page's own CSS (scoped .jsh-/.jtab- classes). */
(function () {
  const TABS = [
    { id: "home", label: "Home", icon: "🏠", href: "index.html", match: ["", "index.html"] },
    { id: "trips", label: "Trips", icon: "✈️", href: "trips.html", match: ["trips.html"] },
    { id: "plans", label: "Plans", icon: "💳", href: "membership.html", match: ["membership.html"] },
    { id: "refer", label: "Refer", icon: "🎁", href: "refer.html", match: ["refer.html"] },
    { id: "wallet", label: "Wallet", icon: "👛", href: "dashboard.html", match: ["dashboard.html"] },
  ];

  const css = `
  .jsh-topbar{position:sticky;top:0;z-index:900;display:flex;align-items:center;justify-content:space-between;
    padding:12px 18px;background:rgba(250,248,242,0.9);backdrop-filter:blur(14px);
    border-bottom:1px solid rgba(10,61,31,0.1)}
  .jsh-dark .jsh-topbar{background:rgba(13,26,15,0.85);border-bottom-color:rgba(255,255,255,0.08)}
  .jsh-logo{font-family:'Syne',sans-serif;font-weight:800;font-size:19px;color:#0a3d1f;text-decoration:none;display:flex;align-items:center;gap:7px}
  .jsh-dark .jsh-logo{color:#fff}
  .jsh-logo b{color:#1a7a40}.jsh-dark .jsh-logo b{color:#6fc93f}
  .jsh-dot{width:8px;height:8px;background:#f5c842;border-radius:50%}
  .jsh-actions{display:flex;gap:8px;align-items:center}
  .jsh-btn{font-family:'Syne',sans-serif;font-weight:700;font-size:13px;padding:9px 16px;border-radius:100px;
    text-decoration:none;cursor:pointer;border:none}
  .jsh-join{background:#0a3d1f;color:#f5c842}
  .jsh-install{background:transparent;color:#1a7a40;border:1.5px solid #1a7a40;display:none}
  .jsh-dark .jsh-install{color:#6fc93f;border-color:#6fc93f}
  .jsh-me{background:#e8f0e9;color:#0a3d1f;display:inline-flex;align-items:center;gap:7px}
  .jsh-me b{color:#1a7a40}
  .jsh-ava{width:22px;height:22px;border-radius:50%;background:#1a7a40;color:#fff;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800}
  .jsh-tabbar{position:fixed;bottom:0;left:0;right:0;z-index:900;display:flex;
    background:rgba(255,255,255,0.96);backdrop-filter:blur(16px);border-top:1px solid rgba(10,61,31,0.1);
    padding:6px 4px calc(6px + env(safe-area-inset-bottom));max-width:720px;margin:0 auto}
  .jsh-tab{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;
    text-decoration:none;color:#6b7a6d;font-size:11px;font-weight:600;transition:color .15s}
  .jsh-tab .ic{font-size:21px;line-height:1;filter:grayscale(0.4) opacity(0.75);transition:all .15s}
  .jsh-tab.active{color:#0a3d1f}
  .jsh-tab.active .ic{filter:none;transform:translateY(-1px)}
  .jsh-tab.active::before{content:'';position:absolute;top:0;width:26px;height:3px;border-radius:0 0 3px 3px;background:#1a7a40}
  .jsh-tab{position:relative}
  body{padding-bottom:76px !important}
  @media(min-width:721px){.jsh-tabbar{border-radius:20px 20px 0 0;box-shadow:0 -6px 24px rgba(10,61,31,0.08)}}
  `;

  function currentFile() {
    let p = location.pathname.split("/").pop() || "";
    return p.toLowerCase();
  }

  function build() {
    const dark = document.body.getAttribute("data-shell") === "dark";
    if (dark) document.body.classList.add("jsh-dark");
    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    // Top bar
    const top = document.createElement("div");
    top.className = "jsh-topbar";
    const hasSignup = typeof window.openModal === "function";
    top.innerHTML =
      '<a class="jsh-logo" href="index.html"><span class="jsh-dot"></span>Jambo<b>Campus</b></a>' +
      '<div class="jsh-actions">' +
        '<a class="jsh-btn jsh-install" data-install href="#">⬇ Install</a>' +
        (hasSignup
          ? '<a class="jsh-btn jsh-join" href="#" onclick="event.preventDefault();openModal(event)">Join now</a>'
          : '<a class="jsh-btn jsh-join" href="index.html#join">Join now</a>') +
      '</div>';
    document.body.insertBefore(top, document.body.firstChild);

    // Bottom tabs
    const cur = currentFile();
    const bar = document.createElement("nav");
    bar.className = "jsh-tabbar";
    bar.innerHTML = TABS.map((t) => {
      const active = t.match.includes(cur) ? " active" : "";
      return `<a class="jsh-tab${active}" href="${t.href}"><span class="ic">${t.icon}</span>${t.label}</a>`;
    }).join("");
    document.body.appendChild(bar);

    // reveal install button if PWA prompt is available
    if (window.jamboDeferredPrompt) {
      document.querySelectorAll("[data-install]").forEach((b) => (b.style.display = ""));
    }

    // if signed in, swap the Join button for a member chip (name + live credits)
    (async () => {
      if (typeof jamboCurrentMember !== "function") return;
      const m = await jamboCurrentMember();
      if (!m) return;
      const actions = top.querySelector(".jsh-actions");
      const join = actions.querySelector(".jsh-join");
      if (join) join.remove();
      const chip = document.createElement("a");
      chip.className = "jsh-btn jsh-me";
      chip.href = "dashboard.html";
      chip.innerHTML = '<span class="jsh-ava">' + ((m.first_name || "?")[0] || "?").toUpperCase() + "</span>" +
        (m.first_name || "Me") + " · <b>" + jamboFmt(m.credits_balance) + "</b>";
      actions.appendChild(chip);
    })();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
