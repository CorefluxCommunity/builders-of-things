/* Block 1, MQTT foundation: the 3D brick scenes, drawn with the Quick Guides brick kit (bricks/bricks.js).
   Each <div class="scene" data-scene="name"> gets one SVG. Labels come from window.SCENE_LABELS, set by the
   page in its own language. The SVG is measured off screen, then fitted to its box. */
(function () {
  if (!window.BB) return;
  var BASE = (function () {
    var s = document.currentScript && document.currentScript.src;
    return s ? s.replace(/[^\/]*$/, "") + "bricks/" : "../assets/bricks/";
  })();
  var PH = BB.PLATE_H, BH = BB.BRICK_H;
  BB.HUES.qos = { b: "#B8860B" };
  BB.HUES.pub = { b: "#C3330B" };
  BB.HUES.flow = { b: "#55757E" };
  BB.HUES.ret = { b: "#2F5560" };

  /* A flat orange trace on the plate top, from point to point (studs). */
  function trace(K, list) {
    var p = list.map(function (q) { var c = K.P(q[0], q[1], PH + 0.02); return c[0].toFixed(1) + "," + c[1].toFixed(1); }).join(" ");
    return '<polyline class="sc-trace" points="' + p + '"/>';
  }
  /* A flat label above a point: a pill from the kit, lifted by dy pixels. */
  function tag(K, id, x, y, z, text, o) {
    var c = K.P(x, y, z);
    o = o || {};
    return K.pill({ id: id, cx: c[0], cy: c[1] - (o.dy == null ? 34 : o.dy), chip: o.chip, text: text, body: o.body || "#FA6317", fs: o.fs || 17, h: 32 });
  }

  var SCENES = {
    /* Publish once: a press publishes one topic, three subscribers receive it. */
    publish: function (K, L) {
      var s = K.plate({ id: "pl-pub", w: 13, d: 9 });
      s += trace(K, [[2, 3], [6, 3.5]]);
      s += trace(K, [[6, 3.5], [8.5, 1], [11, 1]]) + trace(K, [[6, 3.5], [11, 4]]) + trace(K, [[6, 3.5], [8, 6], [10, 6]]);
      s += K.device({ id: "d-press", x: 1, y: 2, label: L.press, hue: "box" });
      s += K.topic({ id: "t-vib", sx: 5, sy: 3, name: L.topic, dy: 58 });
      s += K.device({ id: "d-screen", x: 10, y: 0, label: L.screen });
      s += K.device({ id: "d-hist", x: 10, y: 3, label: L.historian });
      s += K.device({ id: "d-agent", x: 9, y: 5, label: L.agent });
      s += tag(K, "g-pub", 2, 3, PH + 0.6, L.publishes, { dy: 62, body: "#11272d" });
      s += tag(K, "g-sub", 11, 1, PH + 0.6, L.subscribe, { dy: 62, body: "#11272d" });
      return s;
    },

    /* MQTT is only the baseplate: a press publishes one topic on the plate; the bricks that do the work
       float above it, not yet clicked in. */
    baseplate: function (K, L) {
      var s = K.plate({ id: "pl-base", w: 15, d: 9 });
      s += trace(K, [[2, 6], [7, 6.5], [12, 6]]);
      s += K.device({ id: "b-press", x: 1, y: 5, label: L.press, hue: "box" });
      s += K.topic({ id: "b-topic", sx: 6, sy: 6, name: L.topic, dy: 58 });
      s += K.device({ id: "b-screen", x: 11, y: 5, label: L.screen });
      /* one row above the back of the plate, so every brick shows its face */
      [["connector", 0, 4, "CONNECTOR"], ["model", 5, 3, "MODEL"], ["action", 9, 3, "ACTION"], ["rule", 13, 2, "RULE"]].forEach(function (g) {
        s += K.block({ id: "g-" + g[0], entity: g[0], x: g[1], y: 0, w: g[2], d: 2, lv: 1.5, label: g[3], alpha: 0.55 });
      });
      return s;
    },

    /* The day: MQTT as the plate, the four LoT bricks on it, and what the day builds on top of them. */
    day: function (K, L) {
      var s = K.plate({ id: "pl-day", w: 15, d: 9 });
      s += K.block({ id: "da", entity: "action", x: 1, y: 0 });
      s += K.plain({ id: "dg", x: 1, y: 0, w: 3, d: 2, lv: 1, label: L.agents, hue: "box" });
      s += K.block({ id: "dr", entity: "rule", x: 7, y: 0, w: 3, label: "DEFINE RULE" });
      s += K.plain({ id: "dh", x: 11, y: 0, w: 3, d: 2, label: L.historian, hue: "box" });
      s += K.block({ id: "dc", entity: "connector", x: 0, y: 4 });
      s += K.block({ id: "dm", entity: "model", x: 8, y: 4 });
      s += K.slope({ id: "ds", x: 8, y: 4, w: 2, lv: 1, screen: "chart", hue: "box" });
      return s;
    }
  };

  var NS = "http://www.w3.org/2000/svg";
  var STYLE = BB.CSS +
    ".scene svg{--display:var(--font-display);--mono:var(--font-mono)}" +
    ".scene .bb-def{font-size:15px}.scene .bb-dev{font-size:12.5px}.scene .bb-name{font-size:17px}" +
    ".scene .bb-print-name{font-size:26px}.scene .bb-print-sub{font-size:15px}" +
    ".sc-trace{fill:none;stroke:#fa6317;stroke-width:3;stroke-dasharray:2 7;stroke-linecap:round;opacity:.9}";

  function mount(el) {
    var name = el.getAttribute("data-scene"), build = SCENES[name], L = (window.SCENE_LABELS || {})[name] || {};
    if (!build) return;
    var K = BB.kit({ U: 40, ox: 0, oy: 0, assets: BASE });
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("role", "img");
    if (el.getAttribute("aria-label")) svg.setAttribute("aria-label", el.getAttribute("aria-label"));
    svg.innerHTML = '<g class="sc">' + build(K, L) + "</g>";
    /* measure off screen: hidden slides are display:none, where getBBox reads zero */
    var probe = document.createElement("div");
    probe.className = "scene";
    probe.style.cssText = "position:absolute;left:-99999px;top:0;width:1200px;height:800px;visibility:hidden";
    probe.appendChild(svg);
    document.body.appendChild(probe);
    var b = svg.querySelector(".sc").getBBox(), pad = 14;
    svg.setAttribute("viewBox", [b.x - pad, b.y - pad, b.width + 2 * pad, b.height + 2 * pad].map(function (n) { return n.toFixed(1); }).join(" "));
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    el.appendChild(svg);
    probe.remove();
  }

  var css = document.createElement("style");
  css.textContent = STYLE;
  document.head.appendChild(css);
  function all() { document.querySelectorAll(".scene[data-scene]").forEach(mount); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(all); else all();
})();
