/* Quick Guides · building blocks: the shared isometric brick kit.
   Geometry from the Building Blocks lesson (iso projection, studs as cylinders) and the website's LoT
   stage (cf_website stage-data.ts: brick 1.2 studs tall, plate 0.4, stud r 0.3 h 0.18, the four hues
   and stickers). Everything is SVG strings built before the timeline, so frames are deterministic.

   Units are studs. x runs down-right, y runs down-left, z is up. A scene makes one kit:
     const K = BB.kit({ U: 44, ox: 1100, oy: 300 });
   and asks it for pieces, each a <g> at its seat, ready for GSAP to move on x / y / scale. */
(function () {
  var C = Math.cos(Math.PI / 6), S = 0.5;
  var BRICK_H = 1.2, PLATE_H = 0.4, STUD_R = 0.3, STUD_H = 0.18, TILE_H = 0.4, DOT_H = 0.4;

  /* The LoT page's clay bricks: one base colour per piece (cf_website tokens.css, the 700 status hues the
     page's stage reads), lit from the upper left. Everything else is the abyss neutrals; orange marks only
     a topic and the moment data lands. */
  var HUES = {
    connector: { b: "#2C7F16" },
    model: { b: "#0C796B" },
    action: { b: "#7E22CE" },
    rule: { b: "#0A6DEB" },
    grey: { b: "#55757E" },
    green: { b: "#2C7F16" },
    yellow: { b: "#FFC600" },
    plate: { b: "#11272D" },
    tile: { b: "#E4ECEE" },
    orange: { b: "#FA6317" },
    orangeHi: { b: "#FC925D" },
    orangeHi2: { b: "#FDBA92" },
    field: { b: "#4DB6AA" },
    box: { b: "#234048" }
  };
  /* Website sizes (BRICKS): Connector 6×2, Model and Action 4×2, Rule 2×2. */
  var SIZES = { connector: [6, 2], model: [4, 2], action: [4, 2], rule: [2, 2] };
  /* Sticker art and native size (stage-data.ts). */
  var STICKERS = {
    connector: { src: "sticker-connector.svg", w: 1168.72, h: 407.44 },
    model: { src: "sticker-model.svg", w: 794.21, h: 433.47 },
    action: { src: "sticker-action.svg", w: 805.9, h: 454.87 },
    rule: { src: "sticker-rule.svg", w: 716.62, h: 454.12 }
  };

  function hex(c) { c = c.replace("#", ""); return [0, 2, 4].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function mix(a, b, t) {
    var A = hex(a), B = hex(b);
    return "#" + A.map(function (v, i) { var n = Math.round(v + (B[i] - v) * t); return (n < 16 ? "0" : "") + n.toString(16); }).join("");
  }
  /* Clay light: the top catches the key, the left face is the base colour, the right face sits in a soft
     shade. Low contrast between faces, as on the LoT page. */
  function faces(h) { return { top: mix(h.b, "#ffffff", 0.14), left: h.b, right: mix(h.b, "#010c10", 0.3), studTop: mix(h.b, "#ffffff", 0.24), studSide: mix(h.b, "#010c10", 0.12) }; }
  function f(n) { return (Math.round(n * 10) / 10).toString(); }
  function f2(n) { return (Math.round(n * 10000) / 10000).toString(); }

  function kit(opt) {
    var U = opt.U || 44, ox = opt.ox || 0, oy = opt.oy || 0, base = opt.assets || "../shared/assets/";
    function P(x, y, z) { return [ox + (x - y) * U * C, oy + (x + y) * U * S - (z || 0) * U]; }
    function pts(list) { return list.map(function (p) { return f(p[0]) + "," + f(p[1]); }).join(" "); }
    function poly(list, fill) { return '<polygon points="' + pts(list) + '" fill="' + fill + '"/>'; }

    function stud(x, y, z, fc, cls) {
      var c = P(x, y, z), rx = STUD_R * U * Math.SQRT2 * C, ry = STUD_R * U * Math.SQRT2 * S, h = STUD_H * U;
      return '<g class="stud ' + (cls || "") + '"><path d="M' + f(c[0] - rx) + " " + f(c[1] - h) + "L" + f(c[0] - rx) + " " + f(c[1]) +
        "A" + f(rx) + " " + f(ry) + " 0 0 0 " + f(c[0] + rx) + " " + f(c[1]) + "L" + f(c[0] + rx) + " " + f(c[1] - h) + 'Z" fill="' + fc.studSide + '"/>' +
        '<ellipse cx="' + f(c[0]) + '" cy="' + f(c[1] - h) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="' + fc.studTop + '"/></g>';
    }

    /* A box with studs on top. o: { x, y, z, w, d, h, hue, studs: true|false } */
    function box(o) {
      var x = o.x, y = o.y, z = o.z || 0, w = o.w, d = o.d, h = o.h, zt = z + h, fc = faces(o.hue), s = "";
      s += poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, zt), P(x, y + d, zt)], fc.left);
      s += poly([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, zt), P(x + w, y, zt)], fc.right);
      s += poly([P(x, y, zt), P(x + w, y, zt), P(x + w, y + d, zt), P(x, y + d, zt)], fc.top);
      /* a hairline on the two near top edges, so stacked bricks read apart */
      s += '<polyline points="' + pts([P(x, y + d, zt), P(x + w, y + d, zt), P(x + w, y, zt)]) + '" fill="none" stroke="' + mix(o.hue.b, "#ffffff", 0.3) + '" stroke-opacity="0.45" stroke-width="1"/>';
      if (o.studs !== false) {
        var list = [];
        for (var i = 0; i < w; i++) for (var j = 0; j < d; j++) list.push([i, j]);
        list.sort(function (a, b) { return a[0] + a[1] - (b[0] + b[1]); });
        list.forEach(function (c) { s += stud(x + c[0] + 0.5, y + c[1] + 0.5, zt, fc); });
      }
      return s;
    }

    /* The sticker on a brick's left face (the face toward the viewer's left), sized as the website
       does, clamp(w × 0.9, 2.5, 3.4) studs wide, then fitted inside the face and centred. */
    function sticker(entity, x, y, z, w, d) {
      var st = STICKERS[entity], sw = Math.min(Math.min(Math.max(w * 0.9, 2.5), 3.4), w * 0.88) * U, sh = sw * st.h / st.w;
      /* inside its own face, so stacked bricks never share a sticker's space */
      if (sh > BRICK_H * U * 1.02) { sw *= BRICK_H * U * 1.02 / sh; sh = BRICK_H * U * 1.02; }
      var org = P(x, y + d, z + BRICK_H);
      var cx = (w * U - sw) / 2, cy = (BRICK_H * U - sh) / 2 + 2;
      return '<g transform="matrix(' + C + "," + S + ",0,1," + f(org[0]) + "," + f(org[1]) + ')"><image href="' + base + st.src +
        '" x="' + f(cx) + '" y="' + f(cy) + '" width="' + f(sw) + '" height="' + f(sh) + '"/></g>';
    }

    /* A Coreflux block at its seat: { id, entity, x, y, lv } where lv counts brick layers above the plate. */
    function block(o) {
      var sz = SIZES[o.entity], w = o.w || sz[0], d = o.d || sz[1], z = PLATE_H + (o.lv || 0) * BRICK_H;
      var hue = HUES[o.hue || o.entity];
      var s = box({ x: o.x, y: o.y, z: z, w: w, d: d, h: BRICK_H, hue: hue });
      if (o.sticker === true) s += sticker(o.entity, o.x, o.y, z, w, d);
      else if (o.sticker !== false) s += face(o.x, o.y, z, w, d, o.label || "DEFINE " + o.entity.toUpperCase(), "bb-def");
      /* slightly translucent, as clay under glass; the glow copy lights it when it acts */
      var glow = o.glow ? '<g class="glow-act" opacity="0">' + box({ x: o.x, y: o.y, z: z, w: w, d: d, h: BRICK_H, hue: { b: mix(hue.b, "#ffffff", 0.35) } }) + "</g>" : "";
      return '<g id="' + o.id + '" class="piece ' + o.entity + '"><g class="body" opacity="' + (o.alpha || 0.94) + '">' + s + "</g>" + glow + "</g>";
    }

    /* Text printed flat on a brick's left face (the +y face), centred. */
    function face(x, y, z, w, d, text, cls) {
      var org = P(x, y + d, z + BRICK_H);
      return '<text transform="matrix(' + C + "," + S + ",0,1," + f(org[0]) + "," + f(org[1]) + ')" x="' + f(w * U / 2) + '" y="' + f(BRICK_H * U / 2 + 7) +
        '" text-anchor="middle" class="' + cls + '">' + text + "</text>";
    }

    /* A plain brick for a device, app or client, its name on the left face. */
    function plain(o) {
      var w = o.w || 2, d = o.d || 2, z = PLATE_H + (o.lv || 0) * BRICK_H, hue = HUES[o.hue || "grey"];
      var s = box({ x: o.x, y: o.y, z: z, w: w, d: d, h: BRICK_H, hue: hue });
      var org = P(o.x, o.y + d, z + BRICK_H);
      s += '<text transform="matrix(' + C + "," + S + ",0,1," + f(org[0]) + "," + f(org[1]) + ')" x="' + f(w * U / 2) + '" y="' + f(BRICK_H * U / 2 + 7) +
        '" text-anchor="middle" class="bb-name">' + o.label + "</text>";
      return '<g id="' + o.id + '" class="piece plain">' + s + "</g>";
    }

    /* A device, app or service: a thin 2x2 plate, two studs on its back row and a printed tile on its front
       row carrying the name. Slightly translucent. Two hidden copies tint it: .glow-ok (green, it received)
       and .glow-off (orange, it went offline). Data lands on its back-right stud, (x + 1.5, y + 0.5). */
    function device(o) {
      var x = o.x, y = o.y, z = o.z == null ? PLATE_H : o.z, TT = 0.16;
      function geom(hue, print) {
        var fc = faces(hue), s = box({ x: x, y: y, z: z, w: 2, d: 2, h: PLATE_H, hue: hue, studs: false });
        s += stud(x + 0.5, y + 0.5, z + PLATE_H, fc) + stud(x + 1.5, y + 0.5, z + PLATE_H, fc);
        s += box({ x: x + 0.08, y: y + 1.04, z: z + PLATE_H, w: 1.84, d: 0.88, h: TT, hue: { b: mix(hue.b, "#ffffff", 0.1) }, studs: false });
        if (print) {
          var org = P(x + 0.08, y + 1.04, z + PLATE_H + TT);
          s += '<text transform="matrix(' + C + "," + S + "," + (-C) + "," + S + "," + f(org[0]) + "," + f(org[1]) + ')" x="' + f(0.92 * U) + '" y="' + f(0.44 * U + 7) +
            '" text-anchor="middle" class="bb-dev">' + o.label + "</text>";
        }
        return s;
      }
      return '<g id="' + o.id + '" class="piece device"><g class="body" opacity="' + (o.alpha || 0.88) + '">' + geom(HUES[o.hue || "grey"], true) + "</g>" +
        '<g class="glow-ok" opacity="0">' + geom(HUES.green, true) + "</g>" +
        '<g class="glow-off" opacity="0">' + geom(HUES.orange, false) + "</g></g>";
    }

    /* A LoT pill, flat to the screen, as on the LoT page: a white base with a little thickness, the coloured
       body raised on it, an optional darker chip on the left. Centred on (cx, cy). */
    function pill(o) {
      var fs = o.fs || 18, h = o.h || 34, cw = o.chip ? o.chip.length * fs * 0.62 + 22 : 0, tw = (o.text || "").length * fs * 0.6 + (o.text ? 26 : 0);
      var w = Math.max(o.minW || 0, cw + tw + (o.chip ? 10 : 0) + (o.text ? 0 : 0)), x = o.cx - w / 2, y = o.cy - h / 2, r = h / 2, b = o.body || "#2C7F16";
      var s = "";
      s += '<rect x="' + f(x - 5) + '" y="' + f(y - 5 + 6) + '" width="' + f(w + 10) + '" height="' + f(h + 10) + '" rx="' + f(r + 5) + '" fill="#9fb8c0"/>';
      s += '<rect x="' + f(x - 5) + '" y="' + f(y - 5) + '" width="' + f(w + 10) + '" height="' + f(h + 10) + '" rx="' + f(r + 5) + '" fill="#f5f8f9"/>';
      s += '<rect x="' + f(x) + '" y="' + f(y + 4) + '" width="' + f(w) + '" height="' + f(h) + '" rx="' + f(r) + '" fill="' + mix(b, "#010c10", 0.35) + '"/>';
      s += '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" rx="' + f(r) + '" fill="' + b + '"/>';
      if (o.chip) {
        s += '<rect x="' + f(x + 5) + '" y="' + f(y + 5) + '" width="' + f(cw) + '" height="' + f(h - 10) + '" rx="' + f((h - 10) / 2) + '" fill="' + (o.chipFill || mix(b, "#010c10", 0.45)) + '"/>';
        s += '<text x="' + f(x + 5 + cw / 2) + '" y="' + f(o.cy + fs * 0.34) + '" text-anchor="middle" class="bb-chip" style="font-size:' + f(fs * 0.8) + 'px">' + o.chip + "</text>";
      }
      if (o.text) s += '<text x="' + f(x + (o.chip ? cw + 5 : 0) + (w - (o.chip ? cw + 5 : 0)) / 2) + '" y="' + f(o.cy + fs * 0.36) + '" text-anchor="middle" class="bb-pill-x" style="font-size:' + fs + "px;fill:" + (o.ink || "#ffffff") + '">' + o.text + "</text>";
      return '<g id="' + o.id + '" class="bb-lpill" opacity="' + (o.opacity == null ? 1 : o.opacity) + '">' + s + "</g>";
    }

    /* A message tile: flat 2×1, no studs, its payload printed on top. */
    function tile(o) {
      var w = o.w || 2, d = o.d || 1, z = o.z == null ? PLATE_H + STUD_H : o.z;
      var s = box({ x: o.x, y: o.y, z: z, w: w, d: d, h: TILE_H, hue: HUES[o.hue || "tile"], studs: false });
      var org = P(o.x, o.y, z + TILE_H);
      s += '<text transform="matrix(' + C + "," + S + "," + (-C) + "," + S + "," + f(org[0]) + "," + f(org[1]) + ')" x="' + f(w * U / 2) + '" y="' + f(d * U / 2 + 6) +
        '" text-anchor="middle" class="bb-msg">' + (o.label || "") + "</text>";
      return '<g id="' + o.id + '" class="piece tile">' + s + "</g>";
    }

    /* The broker baseplate: w × d studs, squircle corners, printed with the glyph, Coreflux and
       Programmable MQTT Broker along its front edge. Studs skip the print band and any seat in skip. */
    function plate(o) {
      var w = o.w, d = o.d, r = o.r || 1.6, k = 0.82, fc = faces(HUES.plate), s = "";
      /* squircle outline in plan studs: straight edges, corners pulled further than a circle */
      var q = r * (1 - k);
      var path = "M" + r + " 0H" + (w - r) + "C" + (w - q) + " 0 " + w + " " + q + " " + w + " " + r + "V" + (d - r) + "C" + w + " " + (d - q) + " " + (w - q) + " " + d + " " + (w - r) + " " + d +
        "H" + r + "C" + q + " " + d + " 0 " + (d - q) + " 0 " + (d - r) + "V" + r + "C0 " + q + " " + q + " 0 " + r + " 0Z";
      function plan(dz, fill, extra) {
        var o0 = P(0, 0, dz);
        return '<path transform="matrix(' + f(U * C) + "," + f(U * S) + "," + f(-U * C) + "," + f(U * S) + "," + f(o0[0]) + "," + f(o0[1]) + ')" d="' + path + '" fill="' + fill + '"' + (extra || "") + "/>";
      }
      var n = 10;
      for (var i = 0; i <= n; i++) s += plan(PLATE_H * i / n, i === 0 ? mix(fc.right, "#000000", 0.25) : mix(fc.right, fc.left, i / n));
      s += plan(PLATE_H, fc.top, ' stroke="' + mix(HUES.plate.b, "#ffffff", 0.18) + '" stroke-width="0.03"');
      var band = o.band == null ? 2 : o.band, skip = o.skip || {};
      var list = [];
      for (var a = 0; a < w; a++) for (var b = 0; b < d - band; b++) {
        var cx = a + 0.5, cy = b + 0.5;
        /* keep studs off the rounded corners */
        if ((a === 0 || a === w - 1) && (b === 0 || b === d - band - 1) && r > 1.2 && (b === 0)) continue;
        if (skip[a + "," + b]) continue;
        list.push([cx, cy]);
      }
      list.sort(function (p, q2) { return p[0] + p[1] - (q2[0] + q2[1]); });
      list.forEach(function (p) { s += stud(p[0], p[1], PLATE_H, fc, "plate-stud"); });
      /* the print: on the plate's top, in the front band, reading along x */
      if (o.print === false) return '<g id="' + (o.id || "plate") + '" class="piece plate">' + s + "</g>";
      var po = P(0.9, d - band + 0.35, PLATE_H);
      s += '<g class="print" transform="matrix(' + C + "," + S + "," + (-C) + "," + S + "," + f(po[0]) + "," + f(po[1]) + ')">' +
        '<image href="' + base + 'glyph-orange.png" x="0" y="' + f(U * 0.1) + '" width="' + f(U * 1.2) + '" height="' + f(U * 1.2) + '"/>' +
        '<text x="' + f(U * 1.55) + '" y="' + f(U * 0.72) + '" class="bb-print-name">Coreflux</text>' +
        '<text x="' + f(U * 1.58) + '" y="' + f(U * 1.18) + '" class="bb-print-sub">Programmable MQTT Broker</text></g>';
      return '<g id="' + (o.id || "plate") + '" class="piece plate">' + s + "</g>";
    }

    /* A topic is an address built from pieces, one per level, each a lighter shade of orange as the path goes
       up. demo/hello is a thin orange 2x1 plate (demo) with a lighter stud dot on its right stud (/hello); the
       payload goes into that dot. A topic added beside it on the same plate (demo/ping) is a one-stud plate,
       leaf(), on the other stud, drawn before /hello so it reads as standing behind it. topic() hidden copies
       of the dot: .topic-qos (QoS yellow), .topic-held (light: it holds a retained value). A data dot resting
       on the /hello dot sits at z = base + PLATE_H + 2 STUD_H + DOT_H; on a leaf plate's stud, base + 2
       PLATE_H + STUD_H. */
    function leaf(o) {
      var x = o.x, y = o.y, z = o.z, hue = HUES[o.hue || "orangeHi"];
      function geom(h) { return box({ x: x, y: y, z: z, w: 1, d: 1, h: PLATE_H, hue: h, studs: false }) + stud(x + 0.5, y + 0.5, z + PLATE_H, faces(h)); }
      var c = P(x + 0.5, y + 0.5, z + PLATE_H * 0.5);
      return '<g id="' + o.id + '" class="piece leaf">' +
        '<ellipse class="dot-halo" cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" rx="' + f(U * 0.95) + '" ry="' + f(U * 0.55) + '" opacity="0"/>' +
        geom(hue) + '<g class="dot-hot" opacity="0">' + geom(HUES.orange) + "</g></g>";
    }
    function topic(o) {
      var x = o.sx, y = o.sy, zb = o.z == null ? PLATE_H : o.z, dz = zb + PLATE_H + STUD_H, fo = faces(HUES.orange);
      var s = '<g class="topic-base">' + box({ x: x, y: y, z: zb, w: 2, d: 1, h: PLATE_H, hue: HUES.orange, studs: false }) + stud(x + 0.5, y + 0.5, zb + PLATE_H, fo) + "</g>";
      s += '<g class="topic-leaf">' + dot({ id: o.id + "-leaf", x: x + 1.5, y: y + 0.5, z: dz, hue: "orangeHi" }) + "</g>";
      s += '<g class="topic-qos" opacity="0">' + dot({ id: o.id + "-qos", x: x + 1.5, y: y + 0.5, z: dz, hue: "yellow" }) + "</g>";
      s += '<g class="topic-held" opacity="0">' + dot({ id: o.id + "-held", x: x + 1.5, y: y + 0.5, z: dz, hue: "tile" }) + "</g>";
      var base = P(x + 1, y + 0.5, zb);
      s += '<g class="topic-label">' + pill({ id: o.id + "-pill", cx: base[0], cy: base[1] + (o.dy || 50), chip: "topic", text: o.name, body: "#FA6317", fs: 18 }) + "</g>";
      return '<g id="' + o.id + '" class="piece topic">' + s + "</g>";
    }

    /* The click: a thin ring on the footprint's top face, to scale up and fade as a piece lands. */
    function ring(o) {
      var sz = o.entity ? SIZES[o.entity] : [o.w || 2, o.d || 2], w = o.w || sz[0], d = o.d || sz[1];
      var z = PLATE_H + (o.lv || 0) * BRICK_H, c = P(o.x + w / 2, o.y + d / 2, z);
      var path = [P(o.x, o.y, z), P(o.x + w, o.y, z), P(o.x + w, o.y + d, z), P(o.x, o.y + d, z)];
      return '<g id="' + o.id + '" class="bb-ring" style="transform-origin:' + f(c[0]) + "px " + f(c[1]) + 'px"><polygon points="' + pts(path) + '"/></g>';
    }

    /* A cable from a seat on the plate to a point off it, sagging like the lesson's. */
    function cable(o) {
      var a = P(o.x, o.y, o.z == null ? PLATE_H + BRICK_H * 0.6 : o.z), b = o.to, mx = (a[0] + b[0]) / 2, my = Math.max(a[1], b[1]) + (o.sag || 60);
      var d = "M" + f(a[0]) + " " + f(a[1]) + "Q" + f(mx) + " " + f(my) + " " + f(b[0]) + " " + f(b[1]);
      return '<g id="' + o.id + '" class="bb-cable"><path class="c-out" d="' + d + '"/><path class="c-in" d="' + d + '" pathLength="1"/></g>';
    }

    /* An upright cylinder: side wall, then the top ellipse. */
    function cyl(x, y, z, r, h, fc) {
      var c = P(x, y, z), rx = r * U * Math.SQRT2 * C, ry = r * U * Math.SQRT2 * S, hh = h * U;
      return '<path d="M' + f(c[0] - rx) + " " + f(c[1] - hh) + "L" + f(c[0] - rx) + " " + f(c[1]) + "A" + f(rx) + " " + f(ry) + " 0 0 0 " + f(c[0] + rx) + " " + f(c[1]) +
        "L" + f(c[0] + rx) + " " + f(c[1] - hh) + 'Z" fill="' + fc.left + '"/>' +
        '<path d="M' + f(c[0]) + " " + f(c[1] + ry) + "A" + f(rx) + " " + f(ry) + " 0 0 0 " + f(c[0] + rx) + " " + f(c[1]) + "L" + f(c[0] + rx) + " " + f(c[1] - hh) + "L" + f(c[0]) + " " + f(c[1] - hh + ry) + 'Z" fill="' + fc.right + '"/>' +
        '<ellipse cx="' + f(c[0]) + '" cy="' + f(c[1] - hh) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="' + fc.top + '"/>';
    }

    /* Data: a round 1x1 dot with one stud, centred on (x, y) at height z. Stack dots with z += DOT_H. */
    function dot(o) {
      var fc = faces(HUES[o.hue || "tile"]), hot = faces(HUES.orange), z = o.z == null ? PLATE_H + STUD_H : o.z;
      var c = P(o.x, o.y, z + DOT_H * 0.5);
      /* the blink: an orange copy of the dot over it, and a soft halo, both hidden until data lands */
      return '<g id="' + o.id + '" class="piece dot">' +
        '<ellipse class="dot-halo" cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" rx="' + f(U * 0.95) + '" ry="' + f(U * 0.55) + '" opacity="0"/>' +
        cyl(o.x, o.y, z, 0.44, DOT_H, fc) + stud(o.x, o.y, z + DOT_H, fc) +
        '<g class="dot-hot" opacity="0">' + cyl(o.x, o.y, z, 0.44, DOT_H, hot) + stud(o.x, o.y, z + DOT_H, hot) + "</g></g>";
    }

    /* A Rule: a smooth tile, no studs, laid over a zone of the plate (lv 0) or on a brick. */
    function cover(o) {
      var z = o.z == null ? PLATE_H + (o.lv || 0) * BRICK_H : o.z, hue = HUES[o.hue || "rule"];
      var s = box({ x: o.x, y: o.y, z: z, w: o.w, d: o.d, h: 0.22, hue: hue, studs: false });
      if (o.label) {
        var org = P(o.x, o.y, z + 0.22);
        s += '<text transform="matrix(' + C + "," + S + "," + (-C) + "," + S + "," + f(org[0]) + "," + f(org[1]) + ')" x="' + f(o.w * U / 2) + '" y="' + f(o.d * U / 2 + 7) +
          '" text-anchor="middle" class="bb-cover">' + o.label + "</text>";
      }
      return '<g id="' + o.id + '" class="piece cover">' + s + "</g>";
    }

    /* Connector special pieces. kind: jumper (1x2 plate, one centred stud), side (1x2 brick, studs on its
       front face), round (2x2 round brick, axle hole), headlight (1x1 brick, stud on its front face),
       pin (2x2 brick with a pin out of its front face). */
    function special(o) {
      var hue = HUES[o.hue || "connector"], fc = faces(hue), z = o.z == null ? PLATE_H + (o.lv || 0) * BRICK_H : o.z, x = o.x, y = o.y, s = "";
      function frontStud(px, pz, len) {
        /* a stud standing out of the left face (the +y face): a circle in the face's own plane, swept
           along +y in a few slices so its side reads as a cylinder */
        var n = 6, L = len || STUD_H, r = STUD_R * U, out = "";
        for (var i = 0; i <= n; i++) {
          var o0 = P(px, y + o.d0 + L * i / n, pz);
          out += '<g transform="matrix(' + C + "," + S + ",0,1," + f(o0[0]) + "," + f(o0[1]) + ')"><circle r="' + f(r) + '" fill="' + (i === n ? fc.studTop : fc.studSide) + '"/></g>';
        }
        return out;
      }
      if (o.kind === "jumper") {
        s += box({ x: x, y: y, z: z, w: 2, d: 1, h: PLATE_H, hue: hue, studs: false }) + stud(x + 1, y + 0.5, z + PLATE_H, fc);
      } else if (o.kind === "side") {
        s += box({ x: x, y: y, z: z, w: 2, d: 1, h: BRICK_H, hue: hue });
        o.d0 = 1; s += frontStud(x + 0.5, z + BRICK_H / 2) + frontStud(x + 1.5, z + BRICK_H / 2);
      } else if (o.kind === "headlight") {
        s += box({ x: x, y: y, z: z, w: 1, d: 1, h: BRICK_H, hue: hue });
        o.d0 = 1; s += frontStud(x + 0.5, z + BRICK_H / 2);
      } else if (o.kind === "round") {
        s += cyl(x + 1, y + 1, z, 0.98, BRICK_H, fc);
        var c = P(x + 1, y + 1, z + BRICK_H), k = U * 0.16;
        s += '<path d="M' + f(c[0] - 2.4 * k) + " " + f(c[1]) + "H" + f(c[0] + 2.4 * k) + "M" + f(c[0]) + " " + f(c[1] - 1.3 * k) + "V" + f(c[1] + 1.3 * k) + '" stroke="' + fc.right + '" stroke-width="' + f(k) + '" stroke-linecap="round"/>';
      } else if (o.kind === "pin") {
        s += box({ x: x, y: y, z: z, w: 2, d: 2, h: BRICK_H, hue: hue });
        o.d0 = 2; s += frontStud(x + 1, z + BRICK_H / 2, 0.7);
      }
      return '<g id="' + o.id + '" class="piece special ' + o.kind + '">' + s + "</g>";
    }

    /* A flexible tube: a black ribbed hose between two studs. Each end is a rigid upright cap that plugs
       down onto a stud; the hose leaves the top of each cap straight up, then droops between them.
       o: { id, a: [x, y, z], b: [x, y, z] } with z the top of the stud's piece, or from / to screen points. */
    function tube(o) {
      var body = o.color || "#26343a", CAP = 0.55, R = 0.34, caps = "", a, b;
      function cap(e) { return cyl(e[0], e[1], e[2], R, CAP, { left: "#2a3a3f", right: "#162226", top: "#4f6369" }); }
      if (o.a) { a = P(o.a[0], o.a[1], o.a[2] + CAP); b = P(o.b[0], o.b[1], o.b[2] + CAP); caps = cap(o.a) + cap(o.b); }
      else { a = o.from; b = o.to; }
      var rise = o.rise || 70;
      function c(dx, dy) { return "M" + f(a[0] + dx) + " " + f(a[1] + dy) + "C" + f(a[0] + dx) + " " + f(a[1] - rise + dy) + " " + f(b[0] + dx) + " " + f(b[1] - rise + dy) + " " + f(b[0] + dx) + " " + f(b[1] + dy); }
      return '<g id="' + o.id + '" class="bb-tube"><g class="caps">' + caps + "</g>" +
        '<path d="' + c(4, 14) + '" stroke="rgba(1,12,16,.45)" stroke-width="14" style="filter:blur(6px)"/>' +
        '<path d="' + c(0, 0) + '" stroke="#0b1316" stroke-width="13"/>' +
        '<path d="' + c(0, 0) + '" stroke="' + body + '" stroke-width="9"/>' +
        '<path d="' + c(0, 0) + '" stroke="rgba(0,0,0,.55)" stroke-width="11" stroke-dasharray="1.6 3.2"/>' +
        '<path d="' + c(-1.5, -2) + '" stroke="rgba(255,255,255,.22)" stroke-width="2.2" stroke-dasharray="2 2.8"/>' +
        "</g>";
    }

    /* A dashboard piece: a w x 2 slope, its sloped face carrying a screen drawn in the face's own plane, after
       the website's Hub dashboards: a chart with a soft area, a gauge arc, bars, or a status list.
       screen: "chart" | "gauge" | "bars" | "list". */
    function slope(o) {
      var hue = HUES[o.hue || "grey"], fc = faces(hue), x = o.x, y = o.y, w = o.w || 2, z = o.z == null ? PLATE_H + (o.lv || 0) * BRICK_H : o.z, s = "";
      var hb = BRICK_H * 0.35, ht = BRICK_H;
      var A = P(x, y + 2, z), B = P(x + w, y + 2, z), Bt = P(x + w, y + 2, z + hb), At = P(x, y + 2, z + hb);
      var Rt = P(x + w, y, z + ht), R2 = P(x + w, y + 0.5, z + ht), L2 = P(x, y + 0.5, z + ht);
      s += poly([A, B, Bt, At], fc.left);
      s += poly([P(x + w, y, z), B, Bt, R2, Rt], fc.right);
      s += poly([P(x, y, z + ht), Rt, R2, L2], fc.top);
      s += poly([At, Bt, R2, L2], mix(hue.b, "#ffffff", 0.18));
      /* the screen's own frame: origin at the top-left of the sloped face, W x H local units */
      var W = 50 * w, H = 64, id = o.id, ink = o.ink || "#FA6317";
      var m = [(R2[0] - L2[0]) / W, (R2[1] - L2[1]) / W, (At[0] - L2[0]) / H, (At[1] - L2[1]) / H, L2[0], L2[1]];
      var g = '<defs><linearGradient id="' + id + '-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14272d"/><stop offset="1" stop-color="#050f13"/></linearGradient>' +
        '<linearGradient id="' + id + '-ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + ink + '" stop-opacity=".55"/><stop offset="1" stop-color="' + ink + '" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="' + id + '-in" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + ink + '"/><stop offset="1" stop-color="' + mix(ink, "#ffffff", 0.4) + '"/></linearGradient></defs>';
      g += '<rect x="5" y="6" width="' + (W - 10) + '" height="' + (H - 12) + '" rx="5" fill="url(#' + id + '-bg)" stroke="rgba(255,255,255,.12)" stroke-width="0.8"/>';
      var X0 = 11, X1 = W - 11, Y0 = 13, Y1 = H - 12, sc = o.screen || "chart";
      if (sc === "chart") {
        [0.25, 0.5, 0.75].forEach(function (k) { g += '<line x1="' + X0 + '" x2="' + X1 + '" y1="' + f(Y0 + (Y1 - Y0) * k) + '" y2="' + f(Y0 + (Y1 - Y0) * k) + '" stroke="rgba(159,184,192,.14)" stroke-width="0.6"/>'; });
        var vals = [0.55, 0.4, 0.62, 0.35, 0.5, 0.28, 0.42, 0.18], n = vals.length, ptsC = vals.map(function (v, i2) { return [X0 + (X1 - X0) * i2 / (n - 1), Y0 + (Y1 - Y0) * v]; });
        var line = ptsC.map(function (p2, i2) { return (i2 ? "L" : "M") + f(p2[0]) + " " + f(p2[1]); }).join("");
        g += '<path d="' + line + "L" + X1 + " " + Y1 + "L" + X0 + " " + Y1 + 'Z" fill="url(#' + id + '-ar)"/>';
        g += '<path d="' + line + '" fill="none" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>';
        var e = ptsC[n - 1]; g += '<circle cx="' + f(e[0]) + '" cy="' + f(e[1]) + '" r="5" fill="' + ink + '" opacity=".3"/><circle cx="' + f(e[0]) + '" cy="' + f(e[1]) + '" r="2.2" fill="#ffffff"/>';
      } else if (sc === "gauge") {
        var cx = W / 2, cy = Y1 - 4, r = Math.min(W / 2 - 16, 24), arc = "M" + f(cx - r) + " " + f(cy) + "A" + r + " " + r + " 0 0 1 " + f(cx + r) + " " + f(cy);
        g += '<path d="' + arc + '" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="6" stroke-linecap="round"/>';
        g += '<path d="' + arc + '" fill="none" stroke="url(#' + id + '-in)" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="68 100"/>';
        g += '<text x="' + f(cx) + '" y="' + f(cy - 2) + '" text-anchor="middle" class="bb-scr-v">68<tspan class="bb-scr-u">%</tspan></text>';
      } else if (sc === "bars") {
        var bv = [0.45, 0.7, 0.55, 0.85, 0.6, 0.95], bw = (X1 - X0) / bv.length;
        bv.forEach(function (v, i2) { var h2 = (Y1 - Y0) * v; g += '<rect x="' + f(X0 + i2 * bw + bw * 0.2) + '" y="' + f(Y1 - h2) + '" width="' + f(bw * 0.6) + '" height="' + f(h2) + '" rx="1.5" fill="url(#' + id + '-ar)" stroke="' + ink + '" stroke-opacity="' + (i2 === bv.length - 1 ? 1 : 0.45) + '" stroke-width="0.8"/>'; });
      } else {
        [["#9dee87", 0.8], [ink, 0.55], ["#9fb8c0", 0.35]].forEach(function (r2, i2) {
          var yy = Y0 + 4 + i2 * 13;
          g += '<circle cx="' + (X0 + 3) + '" cy="' + yy + '" r="2.6" fill="' + r2[0] + '"/>' +
            '<rect x="' + (X0 + 10) + '" y="' + (yy - 2.5) + '" width="' + (X1 - X0 - 10) + '" height="5" rx="2.5" fill="rgba(255,255,255,.08)"/>' +
            '<rect x="' + (X0 + 10) + '" y="' + (yy - 2.5) + '" width="' + f((X1 - X0 - 10) * r2[1]) + '" height="5" rx="2.5" fill="url(#' + id + '-in)" opacity="' + (i2 ? 0.6 : 1) + '"/>';
        });
      }
      s += '<g transform="matrix(' + m.map(f2).join(",") + ')">' + g + "</g>";
      return '<g id="' + o.id + '" class="piece slope">' + s + "</g>";
    }

    /* The kit box: a flat set box. The front carries the print: an orange header with the glyph, a set number,
       a picture of the finished build, the title; the side repeats the header over the parts. */
    function kitbox(o) {
      var x = o.x, y = o.y, z = o.z || 0, w = o.w || 6, d = o.d || 1.4, h = o.h || 4, id = o.id, s = "";
      s += box({ x: x, y: y, z: z, w: w, d: d, h: h, hue: HUES[o.hue || "box"], studs: false });
      var FW = w * U, FH = h * U, org = P(x, y + d, z + h), band = FH * 0.2;
      var g = '<defs><linearGradient id="' + id + '-f" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#1b3a42"/><stop offset="1" stop-color="#06161b"/></linearGradient>' +
        '<linearGradient id="' + id + '-o" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fa6317"/><stop offset="1" stop-color="#fc925d"/></linearGradient>' +
        '<radialGradient id="' + id + '-glow" cx="0.62" cy="0.62" r="0.5"><stop offset="0" stop-color="#fa6317" stop-opacity=".35"/><stop offset="1" stop-color="#fa6317" stop-opacity="0"/></radialGradient></defs>';
      g += '<rect width="' + f(FW) + '" height="' + f(FH) + '" fill="url(#' + id + '-f)"/>';
      g += '<rect y="' + f(band) + '" width="' + f(FW) + '" height="' + f(FH - band) + '" fill="url(#' + id + '-glow)"/>';
      g += '<rect width="' + f(FW) + '" height="' + f(band) + '" fill="url(#' + id + '-o)"/>';
      g += '<image href="' + base + 'glyph-white.png" x="' + f(U * 0.25) + '" y="' + f(band * 0.2) + '" width="' + f(band * 0.6) + '" height="' + f(band * 0.6) + '"/>';
      g += '<text x="' + f(U * 0.25 + band * 0.75) + '" y="' + f(band * 0.66) + '" class="bb-box-b">Coreflux</text>';
      g += '<rect x="' + f(FW - U * 1.25) + '" y="' + f(band * 0.18) + '" width="' + f(U * 1.0) + '" height="' + f(band * 0.64) + '" rx="5" fill="#ffffff"/>';
      g += '<text x="' + f(FW - U * 0.75) + '" y="' + f(band * 0.66) + '" text-anchor="middle" class="bb-box-n">' + (o.num || "01") + "</text>";
      /* the finished build, small, in the box art */
      var mk = kit({ U: U * 0.3, ox: FW * 0.6, oy: band + 6, assets: base });
      g += mk.plate({ id: id + "-mp", w: 8, d: 6, band: 0, print: false }) + mk.block({ id: id + "-ma", entity: "action", x: 1, y: 1, sticker: false }) +
        mk.block({ id: id + "-mm", entity: "model", x: 4, y: 3, sticker: false }) + mk.cover({ id: id + "-mr", x: 6, y: 0, w: 2, d: 2 }) +
        mk.special({ id: id + "-mj", kind: "jumper", x: 1, y: 4 });
      g += '<text x="' + f(U * 0.3) + '" y="' + f(FH - U * 0.62) + '" class="bb-box-t">' + (o.title || "") + "</text>";
      g += '<text x="' + f(U * 0.32) + '" y="' + f(FH - U * 0.25) + '" class="bb-box-s">' + (o.sub || "") + "</text>";
      s += '<g transform="matrix(' + C + "," + S + ",0,1," + f(org[0]) + "," + f(org[1]) + ')">' + g + "</g>";
      /* the side panel: the header band again, then the parts in a row */
      var so = P(x + w, y, z + h), sw = d * U;
      var sg = '<rect width="' + f(sw) + '" height="' + f(band) + '" fill="' + mix("#fa6317", "#010c10", 0.25) + '"/>';
      sg += '<rect y="' + f(band) + '" width="' + f(sw) + '" height="' + f(FH - band) + '" fill="#0a1d22" opacity=".55"/>';
      [["#7E22CE", 0.3], ["#0C796B", 0.5], ["#0A6DEB", 0.7]].forEach(function (c2) { sg += '<rect x="' + f(sw * 0.3) + '" y="' + f(FH * c2[1]) + '" width="' + f(sw * 0.4) + '" height="' + f(FH * 0.1) + '" rx="3" fill="' + c2[0] + '"/>'; });
      s += '<g transform="matrix(' + (-C) + "," + S + ",0,1," + f(so[0]) + "," + f(so[1]) + ')">' + sg + "</g>";
      /* the lid's front edge catches the light */
      s += '<polyline points="' + pts([P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y, z + h)]) + '" fill="none" stroke="#fc925d" stroke-opacity=".6" stroke-width="1.5"/>';
      return '<g id="' + o.id + '" class="piece kitbox">' + s + "</g>";
    }

    /* A page of building instructions, flat to the screen, as a brick set's booklet: a big step number, a
       parts call-out with counts, the build so far with the new part hovering over its place and an arrow,
       and the matching LoT line at the foot. o: { id, x, y, w, h, step, title, entity, line, count } */
    function manual(o) {
      var x = o.x, y = o.y, w = o.w || 380, h = o.h || 320, ent = o.entity || "model", s = "";
      s += '<rect x="' + f(x + 6) + '" y="' + f(y + 10) + '" width="' + w + '" height="' + h + '" rx="6" fill="rgba(1,12,16,.5)" style="filter:blur(8px)"/>';
      s += '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + w + '" height="' + h + '" rx="6" fill="#f4f8f9"/>';
      s += '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + w + '" height="6" rx="3" fill="' + HUES[ent].b + '"/>';
      s += '<text x="' + f(x + 22) + '" y="' + f(y + 78) + '" class="bb-man-n">' + (o.step || 1) + "</text>";
      /* parts call-out */
      var bx = x + 96, by = y + 22, bw = 132, bh = 96;
      s += '<rect x="' + f(bx) + '" y="' + f(by) + '" width="' + bw + '" height="' + bh + '" rx="10" fill="#dcecef" stroke="' + mix(HUES[ent].b, "#ffffff", 0.35) + '" stroke-width="1.5"/>';
      var pk = kit({ U: 22, ox: bx + bw / 2 + 4, oy: by + 22 });
      s += pk.box({ x: 0, y: 0, z: 0, w: 2, d: 1, h: BRICK_H, hue: HUES[ent] });
      s += '<text x="' + f(bx + 12) + '" y="' + f(by + bh - 12) + '" class="bb-man-c">' + (o.count || 1) + "x</text>";
      /* the build so far, the new part above its place, an arrow down */
      var mk = kit({ U: 26, ox: x + w * 0.6, oy: y + 156 });
      s += mk.box({ x: 0, y: 0, z: 0, w: 5, d: 3, h: PLATE_H, hue: { b: "#9FB8C0" } });
      s += mk.box({ x: 0, y: 0, z: PLATE_H, w: 2, d: 1, h: BRICK_H, hue: HUES[ent] });
      s += mk.box({ x: 3, y: 1, z: PLATE_H + 2.6, w: 2, d: 1, h: BRICK_H, hue: HUES[ent] });
      var a0 = mk.P(4, 1.5, PLATE_H + 2.4), a1 = mk.P(4, 1.5, PLATE_H + 0.35);
      s += '<path d="M' + f(a0[0]) + " " + f(a0[1]) + "L" + f(a1[0]) + " " + f(a1[1] - 10) + '" stroke="#fa6317" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M' + f(a1[0] - 9) + " " + f(a1[1] - 16) + "L" + f(a1[0]) + " " + f(a1[1] - 2) + "L" + f(a1[0] + 9) + " " + f(a1[1] - 16) + 'Z" fill="#fa6317"/>';
      s += '<text x="' + f(x + w - 18) + '" y="' + f(y + h - 22) + '" text-anchor="end" class="bb-man-t">' + (o.title || "") + "</text>";
      s += '<line x1="' + f(x + 18) + '" x2="' + f(x + w - 18) + '" y1="' + f(y + h - 50) + '" y2="' + f(y + h - 50) + '" stroke="#c9d6da"/>';
      s += '<text x="' + f(x + 22) + '" y="' + f(y + h - 22) + '" class="bb-man-l">' + (o.line || "") + "</text>";
      return '<g id="' + o.id + '" class="bb-manual">' + s + "</g>";
    }

    return { U: U, P: P, plate: plate, block: block, plain: plain, device: device, pill: pill, tile: tile, topic: topic, leaf: leaf, ring: ring, cable: cable, box: box, stud: stud, faces: faces,
      cyl: cyl, dot: dot, cover: cover, special: special, tube: tube, slope: slope, kitbox: kitbox, manual: manual };
  }

  /* Styles every scene needs for kit output. Fonts come from the scene (Degular, Degular Mono). */
  var CSS =
    ".bb-name{font-family:var(--display);font-weight:700;font-size:21px;fill:#f5f8f9}" +
    ".bb-def{font-family:var(--mono);font-weight:700;font-size:17px;letter-spacing:.06em;fill:#ffffff;fill-opacity:.92}" +
    ".bb-dev{font-family:var(--display);font-weight:700;font-size:19px;fill:#f5f8f9}" +
    ".bb-chip{font-family:var(--mono);font-weight:700;letter-spacing:.06em;fill:#ffffff;text-transform:uppercase}" +
    ".bb-pill-x{font-family:var(--mono);font-weight:700}" +
    ".dot-halo{fill:#fa6317;filter:blur(10px)}" +
    ".bb-msg{font-family:var(--mono);font-weight:600;font-size:17px;fill:#11272d}" +
    ".bb-print-name{font-family:var(--display);font-weight:700;font-size:30px;fill:#c9d6da}" +
    ".bb-print-sub{font-family:var(--mono);font-weight:500;font-size:18px;fill:#55757e;letter-spacing:.02em}" +
    ".bb-lead{stroke:#fa6317;stroke-width:2;fill:none;opacity:.8}.bb-lead-dot{fill:#fa6317}" +
    ".bb-pill{fill:#0f1d21;stroke:#fa6317;stroke-width:1.5}" +
    ".bb-pill-t{font-family:var(--mono);font-weight:600;font-size:19px;fill:#fc833b}" +
    ".bb-ring polygon{fill:none;stroke:#f5f8f9;stroke-width:2.5}.bb-ring{opacity:0}" +
    ".bb-cover{font-family:var(--mono);font-weight:700;font-size:17px;fill:#e6f2fa}" +
    ".bb-tube > path{fill:none;stroke-linecap:round}.bb-tube .t-out{stroke:rgba(159,184,192,.22);stroke-width:16}.bb-tube .t-in{stroke:rgba(201,214,218,.42);stroke-width:9}" +
    ".bb-tube .t-rib{stroke:rgba(255,255,255,.45);stroke-width:12;stroke-dasharray:.006 .012}.bb-tube .t-end{fill:rgba(201,214,218,.6)}" +
    ".bb-box-t{font-family:var(--display);font-weight:800;font-size:22px;fill:#ffffff}.bb-box-s{font-family:var(--mono);font-weight:500;font-size:15px;fill:#9fb8c0}" +
    ".bb-box-b{font-family:var(--display);font-weight:700;font-size:20px;fill:#ffffff}.bb-box-n{font-family:var(--display);font-weight:800;font-size:20px;fill:#11272d}" +
    ".bb-tube > path{fill:none;stroke-linecap:round}" +
    ".bb-scr-v{font-family:var(--display);font-weight:700;font-size:14px;fill:#ffffff}.bb-scr-u{font-size:8px;fill:#9fb8c0}" +
    ".bb-man-n{font-family:var(--display);font-weight:800;font-size:68px;fill:#11272d}.bb-man-c{font-family:var(--display);font-weight:800;font-size:20px;fill:#11272d}" +
    ".bb-man-t{font-family:var(--display);font-weight:700;font-size:16px;fill:#55757e}.bb-man-l{font-family:var(--mono);font-weight:700;font-size:16px;fill:#234048}" +
    ".bb-cable path{fill:none;stroke-linecap:round}.bb-cable .c-out{stroke:#0a1a1e;stroke-width:12}.bb-cable .c-in{stroke:#42aa34;stroke-width:6}";

  window.BB = { kit: kit, HUES: HUES, SIZES: SIZES, BRICK_H: BRICK_H, PLATE_H: PLATE_H, DOT_H: DOT_H, CSS: CSS, mix: mix };
})();
