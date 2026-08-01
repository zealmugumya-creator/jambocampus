/* JamboCampus — original SVG destination artwork.
   jamboTripArt(theme) returns an SVG string that fills its container.
   Used as the trip-card / trip-detail background when a trip has no image_url. */
(function () {
  let _n = 0;
  const open = (id, stops) =>
    `<svg viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">` +
    `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient></defs>` +
    `<rect width="400" height="340" fill="url(#${id})"/>`;

  const scenes = {
    savanna(id) {
      return open(id, '<stop offset="0" stop-color="#f8bf5a"/><stop offset=".55" stop-color="#e8813a"/><stop offset="1" stop-color="#6e3418"/>')
        + '<circle cx="300" cy="118" r="46" fill="#ffe49a" opacity=".9"/>'
        + '<path d="M0 250 Q110 228 210 246 T400 238 V340 H0Z" fill="#5a2e18"/>'
        + '<g fill="#2b160d"><rect x="70" y="176" width="7" height="82"/><path d="M34 182 Q73 142 112 182 Q73 168 34 182Z"/></g>'
        + '<g fill="#3a1f12"><rect x="330" y="205" width="5" height="52"/><path d="M308 210 Q332 186 356 210 Q332 200 308 210Z"/></g></svg>';
    },
    hills(id) {
      return open(id, '<stop offset="0" stop-color="#cdefd0"/><stop offset=".5" stop-color="#7bc87f"/><stop offset="1" stop-color="#1a5c2e"/>')
        + '<circle cx="310" cy="90" r="38" fill="#f4ffe0" opacity=".7"/>'
        + '<path d="M0 200 Q100 150 200 195 T400 185 V340 H0Z" fill="#3f9b52"/>'
        + '<path d="M0 250 Q120 210 240 250 T400 245 V340 H0Z" fill="#2b7a3e"/>'
        + '<path d="M0 300 Q140 270 280 300 T400 300 V340 H0Z" fill="#16532b"/></svg>';
    },
    beach(id) {
      return open(id, '<stop offset="0" stop-color="#89d7f2"/><stop offset=".5" stop-color="#3fb0d8"/><stop offset="1" stop-color="#0a6e8f"/>')
        + '<circle cx="90" cy="90" r="40" fill="#fff2b0" opacity=".9"/>'
        + '<path d="M0 235 H400 V300 H0Z" fill="#1f8fbf"/>'
        + '<path d="M0 285 Q200 265 400 285 V340 H0Z" fill="#f3e0a8"/>'
        + '<g fill="#1b3b2a"><rect x="300" y="150" width="7" height="130"/>'
        + '<path d="M303 150 Q265 135 250 155 Q285 145 303 162Z"/><path d="M303 150 Q341 135 356 155 Q321 145 303 162Z"/>'
        + '<path d="M303 152 Q290 120 270 112 Q300 128 303 160Z"/><path d="M303 152 Q316 120 336 112 Q306 128 303 160Z"/></g></svg>';
    },
    city(id) {
      let win = '';
      for (let i = 0; i < 60; i++) win += `<rect x="${40 + (i * 37) % 340}" y="${150 + ((i * 53) % 150)}" width="4" height="6" fill="#ffd86b" opacity=".7"/>`;
      return open(id, '<stop offset="0" stop-color="#1a2a5e"/><stop offset=".55" stop-color="#3b3b7a"/><stop offset="1" stop-color="#6a4b8a"/>')
        + '<circle cx="320" cy="80" r="30" fill="#fdf3c0" opacity=".85"/>'
        + '<g fill="#141a38">'
        + '<polygon points="188,60 196,60 200,300 184,300"/>'  // tall spire (Burj-like)
        + '<rect x="40" y="180" width="34" height="120"/><rect x="80" y="150" width="28" height="150"/>'
        + '<rect x="112" y="200" width="30" height="100"/><rect x="150" y="170" width="26" height="130"/>'
        + '<rect x="210" y="140" width="30" height="160"/><rect x="246" y="195" width="26" height="105"/>'
        + '<rect x="278" y="165" width="32" height="135"/><rect x="316" y="205" width="28" height="95"/><rect x="350" y="175" width="26" height="125"/>'
        + '</g>' + win + '</svg>';
    },
    pyramids(id) {
      return open(id, '<stop offset="0" stop-color="#ffd98a"/><stop offset=".5" stop-color="#f0b45e"/><stop offset="1" stop-color="#b5763a"/>')
        + '<circle cx="90" cy="95" r="38" fill="#fff0c0" opacity=".9"/>'
        + '<polygon points="230,300 300,150 370,300" fill="#a9743a"/>'
        + '<polygon points="120,300 210,120 300,300" fill="#c98f4c"/>'
        + '<polygon points="210,120 300,300 258,300" fill="#b07d3f"/>'
        + '<path d="M0 290 Q200 275 400 292 V340 H0Z" fill="#8a5a2c"/></svg>';
    },
    domes(id) {
      return open(id, '<stop offset="0" stop-color="#ffb37a"/><stop offset=".45" stop-color="#c8628f"/><stop offset="1" stop-color="#5a2a6e"/>')
        + '<circle cx="315" cy="95" r="30" fill="#ffe6c0" opacity=".85"/>'
        + '<g fill="#2c1440">'
        + '<rect x="120" y="200" width="160" height="100"/>'
        + '<path d="M120 200 Q200 120 280 200Z"/>'  // big dome
        + '<circle cx="200" cy="118" r="8"/><rect x="197" y="96" width="6" height="22"/>'
        + '<rect x="96" y="150" width="14" height="150"/><path d="M96 150 Q103 130 110 150Z"/>'  // minaret L
        + '<rect x="290" y="150" width="14" height="150"/><path d="M290 150 Q297 130 304 150Z"/>' // minaret R
        + '</g></svg>';
    },
    mountain(id) {
      return open(id, '<stop offset="0" stop-color="#bfe6ff"/><stop offset=".55" stop-color="#7db4d8"/><stop offset="1" stop-color="#2f6f8f"/>')
        + '<ellipse cx="110" cy="90" rx="46" ry="16" fill="#ffffff" opacity=".55"/>'
        + '<ellipse cx="300" cy="70" rx="38" ry="13" fill="#ffffff" opacity=".45"/>'
        + '<path d="M40 210 L60 150 L340 150 L360 210 Z" fill="#3a5a4a"/>'  // flat-top (Table) mountain
        + '<rect x="60" y="150" width="280" height="6" fill="#2d4a3c"/>'
        + '<path d="M0 250 Q200 225 400 250 V340 H0Z" fill="#245a4a"/></svg>';
    },
    river(id) {
      return open(id, '<stop offset="0" stop-color="#bfe8c2"/><stop offset=".5" stop-color="#6bbf8a"/><stop offset="1" stop-color="#12603f"/>')
        + '<circle cx="310" cy="90" r="36" fill="#fff6c8" opacity=".8"/>'
        + '<path d="M150 340 C150 250 260 240 250 160 C244 110 300 90 330 60 L400 60 L400 340Z" fill="#2f9bd0" opacity=".85"/>'
        + '<path d="M150 340 C150 250 260 240 250 160 C244 110 300 90 330 60" fill="none" stroke="#bfeeff" stroke-width="4" opacity=".6"/>'
        + '<path d="M0 210 Q90 180 150 210 T260 200 V340 H0Z" fill="#2e8a5a"/></svg>';
    },
  };

  window.jamboTripArt = function (theme) {
    const fn = scenes[theme] || scenes.savanna;
    return fn("tg" + (++_n));
  };
})();
