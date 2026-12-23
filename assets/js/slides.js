/* Example-slide renderer. Turns one slide from examples.js into a finished-looking slide.
 * Each visual is `{ type, ...data }`; add a visual by adding a function to V.
 * Text sizes are in em, relative to .slide-frame, which scales with the frame width.
 */
(function () {
  "use strict";
  var esc = window.PFDiagrams.esc;
  var V = {};

  // Escape, then allow **bold**.
  function rich(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }
  function tone(t) { return " t-" + (t || "lo"); }
  function map(a, fn) { return (a || []).map(fn).join(""); }
  function fmt(v, o) { return (o.pre || "") + (o.dec === undefined ? v : v.toFixed(o.dec)) + (o.suf || ""); }
  function r1(n) { return Math.round(n * 10) / 10; }
  function pick(items, k) { // with no explicit emphasis, every mark is emphasised
    return items.some(function (it) { return it[k]; }) ? "lo" : "hi";
  }

  /* ── SVG charts, all drawn in a 400×240 box ── */
  function svg(inner, cls) {
    return '<svg class="vz ' + (cls || "") + '" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + inner + "</svg>";
  }
  function text(x, y, s, cls, anchor) {
    var lines = String(s).split("\n");
    return '<text x="' + r1(x) + '" y="' + r1(y) + '" class="' + (cls || "") + '" text-anchor="' + (anchor || "middle") + '">' +
      lines.map(function (l, i) { return '<tspan x="' + r1(x) + '" dy="' + (i ? 14 : 0) + '">' + esc(l) + "</tspan>"; }).join("") + "</text>";
  }
  function line(x1, y1, x2, y2, cls) {
    return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" class="' + cls + '"/>';
  }
  function bar(x, y, w, h, t, title) {
    return '<rect class="mk' + tone(t) + '" x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(Math.max(h, 1)) + '" rx="3"><title>' + esc(title) + "</title></rect>";
  }

  // items: [label, value, tone?]; ref: { v, t } draws a dashed reference line
  V.bars = function (o) {
    var n = o.items.length, slot = 380 / n, w = Math.min(56, slot * 0.62), base = 200, top = 30, out = "", def = pick(o.items, 2);
    var max = Math.max.apply(null, o.items.map(function (i) { return i[1]; }).concat(o.ref ? [o.ref.v] : []));
    function y(v) { return base - v / max * (base - top); }
    if (o.ref) out += line(10, y(o.ref.v), 390, y(o.ref.v), "ref") + text(10, y(o.ref.v) - 6, o.ref.t, "sm", "start");
    o.items.forEach(function (it, i) {
      var cx = 10 + slot * (i + 0.5), v = fmt(it[1], o);
      out += bar(cx - w / 2, y(it[1]), w, base - y(it[1]), it[2] || def, it[0].replace("\n", " ") + ": " + v) +
        text(cx, y(it[1]) - 7, v, "val") + text(cx, base + 17, it[0], "lab");
    });
    return svg(line(10, base, 390, base, "axis") + out);
  };

  // items: [label, delta, "total"?]; totals are drawn from zero
  V.waterfall = function (o) {
    var n = o.items.length, slot = 380 / n, w = Math.min(56, slot * 0.66), base = 200, run = 0, out = "";
    var max = Math.max.apply(null, o.items.map(function (i) { return i[2] ? i[1] : 0; }));
    function y(v) { return base - v / max * 165; }
    o.items.forEach(function (it, i) {
      var cx = 10 + slot * (i + 0.5), from = it[2] ? 0 : run, to = it[2] ? it[1] : run + it[1];
      var hi = Math.max(from, to), lo = Math.min(from, to);
      var label = it[2] ? fmt(it[1], o) : (it[1] < 0 ? "−" : "+") + fmt(Math.abs(it[1]), o);
      out += bar(cx - w / 2, y(hi), w, y(lo) - y(hi), it[2] ? (i ? "hi" : "lo") : (it[1] < 0 ? "good" : "bad"), it[0].replace("\n", " ") + ": " + label) +
        text(cx, y(hi) - 7, label, "val") + text(cx, base + 17, it[0], "lab");
      if (i < n - 1) out += line(cx + w / 2, y(to), cx + slot - w / 2, y(to), "ref");
      run = to;
    });
    return svg(line(10, base, 390, base, "axis") + out);
  };

  // series: { name, d[], tone }; target: { v, t }; mark: { i, t } annotates one x position
  V.line = function (o) {
    var L = 14, R = 306, T = 34, B = 200, n = o.x.length, all = [];
    o.series.forEach(function (s) { all = all.concat(s.d); });
    if (o.target) all.push(o.target.v);
    var max = o.max || Math.max.apply(null, all), min = o.min || 0, out = "";
    function x(i) { return L + 14 + i * (R - L - 14) / (n - 1); }
    function y(v) { return B - (v - min) / (max - min) * (B - T); }
    [0, 0.5, 1].forEach(function (f) { out += line(L, B - f * (B - T), R, B - f * (B - T), f ? "grid" : "axis"); });
    if (o.mark) out += line(x(o.mark.i), T - 12, x(o.mark.i), B, "ref") + text(x(o.mark.i) + 6, T - 14, o.mark.t, "sm", "start");
    if (o.target) out += line(L, y(o.target.v), R, y(o.target.v), "ref") + text(L, y(o.target.v) - 6, o.target.t, "sm", "start");
    o.series.forEach(function (s, k) {
      var t = s.tone || "hi", last = s.d.length - 1;
      out += '<polyline class="ln' + tone(t) + '" points="' + s.d.map(function (v, i) { return r1(x(i)) + "," + r1(y(v)); }).join(" ") + '"/>';
      s.d.forEach(function (v, i) {
        out += '<circle class="mk' + tone(t) + '" cx="' + r1(x(i)) + '" cy="' + r1(y(v)) + '" r="' + (i === last ? 5 : 4) + '"><title>' + esc(s.name + ", " + o.x[i] + ": " + fmt(v, o)) + "</title></circle>";
      });
      if (k === 0) out += text(x(0), y(s.d[0]) - 11, fmt(s.d[0], o), "val");
      out += text(R + 10, y(s.d[last]) - 1, fmt(s.d[last], o), "val", "start") + text(R + 10, y(s.d[last]) + 13, s.name, "sm", "start");
    });
    o.x.forEach(function (l, i) { out += text(x(i), B + 17, l, "lab"); });
    return svg(out);
  };

  // items: [label, share, tone?]; shares should add up to 100
  V.donut = function (o) {
    var c = 2 * Math.PI * 70, at = 0, total = o.items.reduce(function (a, i) { return a + i[1]; }, 0);
    var arcs = map(o.items, function (it, i) {
      var len = it[1] / total * c;
      var s = '<circle class="arc sh' + i + tone(it[2] || "hi") + '" cx="100" cy="100" r="70" stroke-dasharray="' + r1(Math.max(len - 3, 1)) + " " + r1(c) + '" stroke-dashoffset="' + r1(-at) + '"><title>' + esc(it[0] + ": " + fmt(it[1], o)) + "</title></circle>";
      at += len; return s;
    });
    return '<div class="v-donut"><svg class="vz" viewBox="0 0 200 200" aria-hidden="true"><g transform="rotate(-90 100 100)">' + arcs + "</g>" +
      text(100, 104, o.center, "ctr") + (o.sub ? text(100, 124, o.sub, "sm") : "") + '</svg><ul class="v-key">' +
      map(o.items, function (it, i) { return '<li><i class="sw sh' + i + tone(it[2] || "hi") + '"></i><b>' + esc(fmt(it[1], o)) + "</b> " + esc(it[0]) + "</li>"; }) + "</ul></div>";
  };

  // axes: x/y = [low label, high label]; pts: [x 0–100, y 0–100, label, tone?]; zones: risk-matrix shading
  V.quad = function (o) {
    var L = 34, T = 10, S = 350, H = 196, out = "";
    out += '<rect x="' + L + '" y="' + T + '" width="' + S + '" height="' + H + '" class="plot" rx="6"/>' +
      '<rect x="' + (L + S / 2) + '" y="' + T + '" width="' + S / 2 + '" height="' + H / 2 + '" class="zone' + tone(o.zone || "hi") + '" rx="6"/>' +
      line(L + S / 2, T, L + S / 2, T + H, "grid") + line(L, T + H / 2, L + S, T + H / 2, "grid") +
      text(L, 226, o.x[0], "sm", "start") + text(L + S, 226, o.x[1], "sm", "end") +
      '<g transform="rotate(-90 22 ' + (T + H) + ')">' + text(22, T + H, o.y[0], "sm", "start") + "</g>" +
      '<g transform="rotate(-90 22 ' + T + ')">' + text(22, T, o.y[1], "sm", "end") + "</g>";
    o.pts.forEach(function (p) {
      var cx = L + p[0] / 100 * S, cy = T + H - p[1] / 100 * H, left = p[0] > 62;
      out += '<circle class="mk' + tone(p[3]) + '" cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="8"/>' + text(cx + (left ? -13 : 13), cy + 4, p[2], "val", left ? "end" : "start");
    });
    return svg(out);
  };

  // pts: [x, y] on equal axes from o.min to o.max, with a y = x line
  V.scatter = function (o) {
    var L = 60, S = 300, T = 10, B = 196;
    function x(v) { return L + (v - o.min) / (o.max - o.min) * S; }
    function y(v) { return B - (v - o.min) / (o.max - o.min) * (B - T); }
    var out = line(L, B, L + S, B, "axis") + line(L, T, L, B, "axis") + line(x(o.min), y(o.min), x(o.max), y(o.max), "ref") +
      text(L + S, T + 100, "dashed = exact match", "sm", "end");
    [o.min, (o.min + o.max) / 2, o.max].forEach(function (v) { out += text(x(v), B + 15, v + o.suf, "lab") + text(L - 6, y(v) + 4, v + o.suf, "lab", "end"); });
    o.pts.forEach(function (p) { out += '<circle class="mk t-hi" cx="' + r1(x(p[0])) + '" cy="' + r1(y(p[1])) + '" r="6"><title>' + esc(o.xl + " " + p[0] + o.suf + ", " + o.yl + " " + p[1] + o.suf) + "</title></circle>"; });
    return svg(out + text(L + S / 2, 232, o.xl, "sm") + '<g transform="rotate(-90 14 103)">' + text(14, 103, o.yl, "sm") + "</g>");
  };

  // Nested market circles, largest first: [value, label]
  V.nested = function (o) {
    var rs = [112, 78, 42], out = "";
    o.items.forEach(function (it, i) {
      var cy = 232 - rs[i], ly = 232 - 2 * rs[i] + (i === 2 ? 38 : 24);
      out += '<circle class="ring r' + i + '" cx="122" cy="' + cy + '" r="' + rs[i] + '"/>' +
        line(122 + (i === 2 ? 34 : 50), ly, 246, ly, "ref") + text(252, ly, it[0], "val big", "start") + text(252, ly + 15, it[1], "sm", "start");
    });
    return svg(out);
  };

  // panels: { t, g: "3 4 5/3 4 5" }; each digit 0–9 is a heat level, shown as cells
  V.heatgrid = function (o) {
    return '<div class="v-heatgrid">' + map(o.panels, function (p) {
      var rows = p.g.split("/");
      return '<figure><div class="hg" style="grid-template-columns:repeat(' + rows[0].length + ',1fr)">' + map(rows.join("").split(""), function (d) {
        return '<i style="--h:' + d + '"></i>';
      }) + '</div><figcaption><b class="' + tone(p.tone).trim() + ' ink">' + esc(p.t) + "</b> " + esc(p.d || "") + "</figcaption></figure>";
    }) + (o.scale ? '<div class="hg-scale"><span>' + esc(o.scale[0]) + '</span><i></i><span>' + esc(o.scale[1]) + "</span></div>" : "") + "</div>";
  };

  /* ── HTML blocks ── */
  // items: [label, value, tone?, note?]
  V.hbars = function (o) {
    var max = o.max || Math.max.apply(null, o.items.map(function (i) { return i[1]; })), def = pick(o.items, 2);
    var note = Math.max.apply(null, o.items.map(function (i) { return (i[3] || "").length; })); // same column on every row, so bars share one scale
    return '<div class="v-hbars"' + (note ? ' style="--nw:' + r1(note * 0.6 + 0.9) + 'em"' : "") + ">" + map(o.items, function (it) {
      return '<div><span class="hl">' + esc(it[0]) + '</span><span class="ht"><i class="fill' + tone(it[2] || def) + '" style="width:' + r1(it[1] / max * 100) + '%"></i></span><b>' + esc(o.comma ? it[1].toLocaleString("en-US") : fmt(it[1], o)) + "</b>" +
        (it[3] ? '<em class="' + tone(it[2]).trim() + ' ink">' + esc(it[3]) + "</em>" : "") + "</div>";
    }) + "</div>";
  };
  // One segmented bar. items: [label, share, tone?]
  V.stack = function (o) {
    return '<div class="v-stack"><div class="sb">' + map(o.items, function (it, i) {
      return '<i class="fill sh' + i + tone(it[2] || "hi") + '" style="flex:' + it[1] + '"></i>';
    }) + '</div><ul class="v-key">' + map(o.items, function (it, i) {
      return '<li><i class="sw sh' + i + tone(it[2] || "hi") + '"></i><b>' + esc(fmt(it[1], o)) + "</b> " + esc(it[0]) + "</li>";
    }) + "</ul></div>";
  };
  // items: [value, label, tone?]
  V.kpis = function (o) {
    return '<div class="v-kpis" style="--n:' + o.items.length + '">' + map(o.items, function (it) {
      return '<div class="box"><b class="' + tone(it[2] || "hi").trim() + ' ink">' + esc(it[0]) + "</b><span>" + rich(it[1]) + "</span></div>";
    }) + "</div>";
  };
  V.big = function (o) {
    return '<div class="v-big"><b class="' + tone(o.tone || "hi").trim() + ' ink">' + esc(o.n) + "</b><span>" + rich(o.t) + "</span></div>";
  };
  // Cells are strings or [text, tone]. hl = highlighted column, hlRow = highlighted row.
  V.table = function (o) {
    function cell(c, i, tag, row) {
      var t = Array.isArray(c) ? c : [c];
      return "<" + tag + (tag === "th" ? ' scope="' + (row ? "row" : "col") + '"' : "") + ' class="' + (i === o.hl ? "hl " : "") + (t[1] ? "ink" + tone(t[1]) : "") + '">' + rich(t[0]) + "</" + tag + ">";
    }
    return '<table class="v-table"><thead><tr>' + map(o.head, function (c, i) { return cell(c, i, "th"); }) + "</tr></thead><tbody>" +
      map(o.rows, function (r, k) { return "<tr" + (k === o.hlRow ? ' class="hl"' : "") + ">" + map(r, function (c, i) { return cell(c, i, i ? "td" : "th", true); }) + "</tr>"; }) + "</tbody></table>";
  };
  // items: { i: icon, t: title, d: text, tag }
  V.cards = function (o) {
    return '<div class="v-cards" style="--n:' + (o.cols || o.items.length) + '">' + map(o.items, function (c) {
      return '<div class="box' + (c.tone ? " edge" + tone(c.tone) : "") + '">' + (c.i ? '<span class="ci" aria-hidden="true">' + c.i + "</span>" : "") + "<b>" + esc(c.t) + "</b>" + (c.d ? "<span>" + rich(c.d) + "</span>" : "") + (c.tag ? "<em>" + esc(c.tag) + "</em>" : "") + "</div>";
    }) + "</div>";
  };
  // items: [quote, who]
  V.quotes = function (o) {
    return '<div class="v-quotes">' + map(o.items, function (q) { return '<blockquote class="box">“' + rich(q[0]) + "”<cite>" + esc(q[1]) + "</cite></blockquote>"; }) + "</div>";
  };
  // items: [date, label, tone?]
  V.timeline = function (o) {
    return '<ol class="v-timeline">' + map(o.items, function (it) { return '<li class="' + tone(it[2] || "hi").trim() + '"><b>' + esc(it[0]) + "</b><span>" + rich(it[1]) + "</span></li>"; }) + "</ol>";
  };
  // rows: [label, start column, span, text?, tone?]
  V.gantt = function (o) {
    var n = o.cols.length;
    return '<div class="v-gantt" style="--n:' + n + '"><div class="gr gh"><span></span><div>' + map(o.cols, function (c) { return "<em>" + esc(c) + "</em>"; }) + "</div></div>" +
      map(o.rows, function (r) {
        return '<div class="gr"><span>' + esc(r[0]) + '</span><div><i class="fill' + tone(r[4] || "hi") + '" style="grid-column:' + (r[1] + 1) + " / span " + r[2] + '">' + esc(r[3] || "") + "</i></div></div>";
      }) + "</div>";
  };
  // items: [text, owner / due, done?]
  V.checklist = function (o) {
    return '<ul class="v-check">' + map(o.items, function (it) { return '<li class="box' + (it[2] ? " done" : "") + '"><i aria-hidden="true">' + (it[2] ? "✓" : "") + "</i><span>" + rich(it[0]) + "</span>" + (it[1] ? "<em>" + esc(it[1]) + "</em>" : "") + "</li>"; }) + "</ul>";
  };
  // a / b: { t, big?, items[], tone }
  V.versus = function (o) {
    return '<div class="v-versus">' + map([o.a, o.b], function (p) {
      return '<div class="box edge' + tone(p.tone) + '"><b>' + esc(p.t) + "</b>" + (p.big ? '<strong class="ink' + tone(p.tone) + '">' + esc(p.big) + "</strong>" : "") +
        (p.v ? render(p.v) : "") + (p.items ? "<ul>" + map(p.items, function (x) { return "<li>" + rich(x) + "</li>"; }) + "</ul>" : "") + "</div>";
    }) + "</div>";
  };
  // items: [title, text]
  V.flow = function (o) {
    return '<ol class="v-flow">' + map(o.items, function (it, i) { return '<li class="box"><i>' + (o.icons ? o.icons[i] : i + 1) + "</i><b>" + esc(it[0]) + "</b><span>" + rich(it[1] || "") + "</span></li>"; }) + "</ol>";
  };
  // lanes: { t, nodes: [[label, tone?]], note }
  V.lanes = function (o) {
    return '<div class="v-lanes">' + map(o.lanes, function (l) {
      return "<div><b>" + esc(l.t) + '</b><div class="ln-row">' + l.nodes.map(function (n) { return '<span class="node' + tone(n[1]) + '">' + esc(n[0]) + "</span>"; }).join('<i aria-hidden="true">→</i>') + "</div>" + (l.note ? "<em>" + rich(l.note) + "</em>" : "") + "</div>";
    }) + "</div>";
  };
  V.code = function (o) {
    return '<div class="v-code"><div class="bar"><i></i><i></i><i></i><span>' + esc(o.file) + "</span></div><pre>" + map(o.lines, function (l, i) {
      var hl = l.charAt(0) === ">"; // a leading ">" highlights the line
      return '<span class="cl' + (hl ? " on" : "") + '"><em>' + (i + 1) + "</em>" + esc(hl ? l.slice(1) : l) + "\n</span>";
    }) + "</pre></div>";
  };
  // An email with numbered red flags. lines: [text, flag number?]
  V.mail = function (o) {
    function row(l) { return esc(l[0]) + (l[1] ? ' <mark>' + l[1] + "</mark>" : ""); }
    return '<div class="v-mail"><div class="mh"><b>' + row(o.from) + "</b><span>" + row(o.subject) + "</span></div>" + map(o.lines, function (l) { return "<p" + (l[2] ? ' class="lnk"' : "") + ">" + row(l) + "</p>"; }) + "</div>";
  };
  // Browser window that holds other visuals
  V.app = function (o) {
    return '<div class="v-app"><div class="bar"><i></i><i></i><i></i><span>' + esc(o.url) + '</span></div><div class="ab">' +
      (o.nav ? "<nav>" + map(o.nav, function (n, i) { return "<span" + (i ? "" : ' class="on"') + ">" + esc(n) + "</span>"; }) + "</nav>" : "") + "<div>" + map(o.body, render) + "</div></div></div>";
  };
  V.phone = function (o) { return '<div class="v-phone"><div class="ph"><b>' + esc(o.t) + "</b>" + map(o.body, render) + (o.cta ? '<span class="cta">' + esc(o.cta) + "</span>" : "") + "</div></div>"; };
  V.cta = function (o) { return '<div class="v-cta"><b>' + esc(o.t) + '</b><span class="cta">' + esc(o.b) + "</span><em>" + esc(o.d) + "</em></div>"; };
  // items: [speaker, text]; the second speaker is right-aligned
  V.chat = function (o) {
    var first = o.items[0][0];
    return '<div class="v-chat">' + map(o.items, function (m) { return '<p class="' + (m[0] === first ? "me" : "you") + '"><small>' + esc(m[0]) + "</small>" + rich(m[1]) + "</p>"; }) + "</div>";
  };
  // rows: [label, "xxo.."]; x = lost, o = good, w = normal, . = free
  V.days = function (o) {
    return '<div class="v-days">' + map(o.rows, function (r, k) {
      return "<div><span>" + esc(r[0]) + "</span><div>" + map(r[1].split(""), function (c, i) { return '<i class="' + ({ x: "bad", o: "good", w: "work", ".": "off" })[c] + '">' + (o.names ? o.names[i] : k * r[1].length + i + 1) + "</i>"; }) + "</div></div>";
    }) + (o.key ? "<em>" + esc(o.key) + "</em>" : "") + "</div>";
  };
  // Decorative code (not scannable) with the address spelled out beside it
  V.qr = function (o) {
    var n = 21, out = "", seed = 7;
    function finder(x, y) { return (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8); }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      if (!finder(x, y) && seed / 2147483648 > 0.52) out += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    }
    [[0, 0], [14, 0], [0, 14]].forEach(function (p) { out += '<path d="M' + p[0] + " " + p[1] + "h7v7h-7zm1 1v5h5v-5zm1 1h3v3h-3z" + '" fill-rule="evenodd"/>'; });
    return '<div class="v-qr"><svg viewBox="-2 -2 25 25" aria-hidden="true"><rect x="-2" y="-2" width="25" height="25" rx="1.5" fill="#fff"/><g fill="#161a2c">' + out + "</g></svg><b>" + esc(o.t) + "</b><span>" + esc(o.d) + "</span></div>";
  };
  // rows of [label, start %, width %, tone?]
  V.flame = function (o) {
    return '<div class="v-flame">' + map(o.rows, function (r) {
      return "<div>" + map(r, function (s) { return '<i class="fill' + tone(s[3]) + '" style="left:' + s[1] + "%;width:" + s[2] + '%">' + esc(s[0]) + "</i>"; }) + "</div>";
    }) + "</div>";
  };

  // Mismatched interface parts, for "before" slides
  V.swatches = function () {
    var b = [["Book now", "#1d4ed8", 4], ["BOOK NOW", "#0f766e", 0], ["Book", "#ea580c", 99], ["Reserve →", "#7c3aed", 12], ["Continue", "#475569", 2], ["Buy ticket", "#be123c", 8], ["book now", "#15803d", 20], ["Go!", "#a16207", 5]];
    return '<div class="v-swatches"><div>' + map(b, function (x) { return '<span style="background:' + x[1] + ";border-radius:" + x[2] + 'px">' + x[0] + "</span>"; }) +
      '</div><div class="df">' + map(["05/12/26", "12 May 2026", "2026-05-12 ▾"], function (d) { return "<span>📅 " + d + "</span>"; }) + "</div></div>";
  };
  // Cold plate, top view: serpentine channel under a grid of cells
  V.plate = function () {
    var out = '<rect class="plot" x="50" y="14" width="336" height="186" rx="10"/>', d = "M10,32", r, c;
    for (r = 0; r < 8; r++) for (c = 0; c < 12; c++) out += '<circle class="cell" cx="' + (78 + c * 25.5) + '" cy="' + (27 + r * 22.9) + '" r="8.5"/>';
    for (r = 0; r < 6; r++) d += (r % 2 ? " H64" : " H372") + (r < 5 ? " v30" : "");
    out += '<path class="coolant" d="' + d + ' H10"/>';
    return svg(out + text(10, 22, "Cool in", "sm", "start") + text(10, 204, "Warm out", "sm", "start") + text(218, 226, "96 cells above one 2 mm channel, six passes", "sm"));
  };

  /* ── Illustrations, used where a real deck would have a photo ── */
  var S = {};
  function rect(x, y, w, h, f, rx) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '" rx="' + (rx || 0) + '"/>'; }
  function circ(x, y, r, f) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>'; }
  function path(d, f, extra) { return '<path d="' + d + '" fill="' + f + '" ' + (extra || "") + "/>"; }
  function person(x, y, k, shirt, skin, hair, long, sad) { // y = shoulder line
    return '<g transform="translate(' + x + " " + y + ") scale(" + k + ')">' +
      (long ? path("M-21,-30 C-24,-62 24,-62 21,-30 L24,4 L-24,4 z", hair) : "") +
      path("M-40,70 C-40,18 -26,4 0,4 C26,4 40,18 40,70 z", shirt) + rect(-7, -14, 14, 24, skin, 6) + circ(0, -28, 18, skin) +
      path("M-19,-28 C-20,-54 20,-54 19,-28 C12,-38 -6,-40 -19,-28 z", hair) +
      circ(-6, -27, 1.8, "#2b2233") + circ(6, -27, 1.8, "#2b2233") + '<path d="' + (sad ? "M-6,-16 Q0,-20 6,-16 M-10,-33 L-4,-35 M10,-33 L4,-35" : "M-6,-19 Q0,-14 6,-19") + '" fill="none" stroke="#2b2233" stroke-width="1.6" stroke-linecap="round"/></g>';
  }
  S.solar = function () {
    var p = "";
    for (var r = 0; r < 3; r++) for (var c = -1; c < 5; c++) {
      var k = 0.7 + r * 0.3, x = c * 105 * k + r * 12 - 10, y = 142 + r * 32;
      p += '<g transform="translate(' + x + " " + y + ") scale(" + k + ')">' + path("M14,0 L92,0 L78,30 L0,30 z", "#1e3a8a") + '<path d="M40,0 L26,30 M66,0 L52,30 M7,15 L85,15" stroke="#7da2ff" stroke-width="1.4"/>' + rect(40, 30, 3, 9, "#475569") + "</g>";
    }
    return rect(0, 0, 400, 240, "#fcd9a0") + rect(0, 0, 400, 70, "#f9b97a") + circ(292, 84, 60, "#fde9b8") + circ(292, 84, 36, "#fff7dc") +
      path("M0,120 Q90,76 190,116 T400,100 V240 H0 z", "#5f9e7a") + path("M0,138 Q140,112 400,134 V240 H0 z", "#3f7d5d") + p;
  };
  S.outage = function () {
    var out = rect(0, 0, 400, 240, "#0b1026") + circ(330, 44, 18, "#e8e6d0"), hs = [84, 120, 70, 140, 104, 156, 92, 128, 76, 112];
    hs.forEach(function (h, i) {
      var x = i * 41 - 4; out += rect(x, 240 - h, 36, h, i < 4 ? "#28315c" : "#141a35");
      for (var wy = 240 - h + 10; wy < 228; wy += 16) for (var wx = 0; wx < 3; wx++) out += rect(x + 6 + wx * 9, wy, 5, 8, i < 4 && (wx + wy + i) % 4 ? "#ffd56b" : "#1f2748");
    });
    return out + '<path d="M172,30 L160,88 L176,84 L164,150" fill="none" stroke="#ff7a59" stroke-width="4" stroke-linejoin="round" stroke-dasharray="1 0"/>';
  };
  S.maya = function () {
    return rect(0, 0, 400, 240, "#dbe4ff") + rect(232, 26, 126, 98, "#fff", 6) + rect(238, 32, 114, 86, "#a9d4f5", 3) + path("M250,118 V84 L280,60 L310,84 V118 z", "#f4a261") + rect(272, 94, 16, 24, "#7c4a2d") + circ(334, 50, 10, "#fff3c4") +
      rect(0, 196, 400, 44, "#b08968") + person(136, 142, 1.35, "#4f46e5", "#c98d62", "#2b1b17", true) + path("M196,196 L206,150 H274 L264,196 z", "#475569") + rect(290, 178, 20, 18, "#e76f51", 3);
  };
  S.keys = function () {
    return rect(0, 0, 400, 240, "#ffe8cc") + circ(70, 56, 26, "#fff4d6") + rect(0, 190, 400, 50, "#7fb685") + path("M186,100 L280,34 L374,100 z", "#b5523b") + rect(202, 98, 156, 94, "#fffaf0") + rect(262, 132, 34, 60, "#4f46e5", 3) + circ(289, 164, 3, "#ffd56b") +
      rect(216, 116, 32, 30, "#a9d4f5", 2) + rect(312, 116, 32, 30, "#a9d4f5", 2) + person(112, 162, 1.2, "#0e7490", "#c98d62", "#2b1b17", true) +
      '<g transform="translate(166 116) rotate(25)" fill="none" stroke="#d99a1c" stroke-width="6"><circle cx="0" cy="0" r="11"/><path d="M11,0 H42 M32,0 V11 M41,0 V11"/></g>';
  };
  S.rent = function () {
    var w = ""; for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) w += rect(228 + c * 34, 42 + r * 40, 20, 24, (r * 3 + c) % 5 ? "#5b6785" : "#f3d58a", 2);
    return rect(0, 0, 400, 240, "#8d99b8") + rect(212, 24, 152, 196, "#3b4563") + w + rect(0, 214, 400, 26, "#59637f") + rect(40, 98, 104, 54, "#fff", 4) + rect(88, 150, 7, 66, "#475069") +
      '<text x="92" y="122" text-anchor="middle" font-size="15" font-weight="800" fill="#b91c1c">RENT DUE</text><text x="92" y="141" text-anchor="middle" font-size="13" font-weight="700" fill="#3b4563">$1,900</text>';
  };
  S.manual = function () {
    var p = ""; for (var i = 0; i < 5; i++) p += rect(118 + (i % 2) * 8, 172 - i * 25, 172, 22, ["#8b5e3c", "#1f5f6b", "#a4442f", "#5a4b81", "#8b5e3c"][i], 3) + rect(126 + (i % 2) * 8, 177 - i * 25, 156, 3, "#efe3c8") + rect(126 + (i % 2) * 8, 184 - i * 25, 156, 3, "#efe3c8");
    return rect(0, 0, 400, 240, "#cfd6dd") + rect(0, 194, 400, 46, "#6b7785") + p + rect(300, 160, 58, 34, "#d2452d", 4) + rect(318, 150, 22, 12, "#8f2c1c", 4) + circ(74, 178, 17, "#4a5563") + circ(74, 178, 7, "#cfd6dd") + rect(150, 42, 96, 26, "#fff8dc", 2) + '<text x="198" y="60" text-anchor="middle" font-size="13" font-weight="800" fill="#5b4630">400 pages</text>';
  };
  S.technician = function () {
    return rect(0, 0, 400, 240, "#cdeae5") + rect(236, 36, 128, 170, "#5c7480", 8) + rect(250, 52, 100, 44, "#17323c", 4) + '<path d="M256,78 L276,78 L284,62 L296,88 L306,74 L344,74" fill="none" stroke="#5eead4" stroke-width="3"/>' + circ(268, 124, 12, "#f59e0b") + circ(300, 124, 12, "#34d399") + circ(332, 124, 12, "#34d399") + rect(250, 150, 100, 8, "#42565f") + rect(250, 166, 100, 8, "#42565f") + rect(0, 204, 400, 36, "#7fa8a3") +
      person(120, 146, 1.35, "#f97316", "#8d5a3b", "#241611") + path("M94,92 C94,62 146,62 146,92 z", "#facc15") + rect(88, 90, 64, 6, "#eab308", 3) + rect(172, 138, 24, 42, "#161a2c", 4) + rect(175, 142, 18, 32, "#8b93ff", 2) + path("M196,112 h32 v22 h-22 l-10,9 z", "#fff");
  };
  S.team = function () {
    return rect(0, 0, 400, 240, "#d9ead3") + circ(330, 52, 28, "#fff3c4") + path("M0,150 Q120,108 240,142 T400,126 V240 H0 z", "#8dbf8b") +
      person(66, 168, 1.05, "#be185d", "#f0c19d", "#6b3a1e", true) + person(142, 158, 1.1, "#0e7490", "#8d5a3b", "#1f1512") + person(222, 160, 1.1, "#7c3aed", "#d9a066", "#241a17", true) + person(300, 162, 1.1, "#c2410c", "#f3cfb0", "#a0522d") + person(364, 174, 0.95, "#047857", "#6f4427", "#17100d");
  };
  S.tired = function () {
    return rect(0, 0, 400, 240, "#262b45") + rect(250, 26, 110, 84, "#0f1430", 5) + circ(334, 50, 10, "#e8e6d0") + rect(304, 26, 3, 84, "#3a4163") + rect(0, 192, 400, 48, "#4b3b39") + path("M150,192 L170,80 L260,192 z", "#ffd56b", 'opacity=".16"') +
      person(118, 146, 1.3, "#64748b", "#d9a066", "#2a1c18", false, true) + rect(186, 138, 82, 54, "#94a3b8", 4) + rect(191, 143, 72, 40, "#dbe4ff", 2) + rect(290, 150, 56, 9, "#e2e8f0") + rect(286, 160, 62, 9, "#cbd5e1") + rect(292, 170, 54, 9, "#e2e8f0") + rect(288, 180, 60, 12, "#cbd5e1") + '<text x="305" y="138" text-anchor="middle" font-size="13" font-weight="700" fill="#ffd56b">9:47 pm</text>';
  };
  V.scene = function (o) {
    return '<svg class="v-scene" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + S[o.name]() + "</svg>";
  };
  V.duo = function (o) {
    return '<div class="v-duo">' + map([o.a, o.b], function (p) { return "<figure>" + V.scene(p) + '<figcaption class="edge' + tone(p.tone) + '"><b>' + esc(p.t) + "</b><span>" + rich(p.d) + "</span></figcaption></figure>"; }) + "</div>";
  };

  function render(v) {
    if (!V[v.type]) throw new Error("Unknown slide visual: " + v.type);
    return V[v.type](v);
  }

  /* Layouts: split (points left, visual right), wide (visual above a row of points),
   * photo (illustration fills the slide), statement (one centred line). */
  function slide(fw, i) {
    var ex = fw.example, s = ex.slides[i], st = fw.structure[s.s], layout = s.layout || "split";
    var color = st ? "var(--s" + ((s.s % 6) + 1) + ")" : "var(--s1)";
    var points = s.points && s.points.length ? '<ul class="sf-points">' + map(s.points, function (p) { return "<li>" + rich(p) + "</li>"; }) + "</ul>" : "";
    var visual = s.v ? '<div class="sf-visual" role="group" aria-label="' + esc(s.visual) + '">' + render(s.v) + "</div>" : "";
    return '<div class="slide-frame l-' + layout + '" style="--stage:' + color + '">' +
      '<div class="sf-head"><span class="sf-stage">' + esc(st ? st.name : s.label || "Slide " + (i + 1)) + "</span><span>" + esc(ex.company) + "</span></div>" +
      '<h3 class="sf-title">' + esc(s.title) + "</h3>" +
      '<div class="sf-body">' + (layout === "split" ? points + visual : visual + points) + "</div>" +
      '<div class="sf-foot"><span>' + (s.source ? "Source: " + esc(s.source) : "") + "</span><span>" + (i + 1) + " / " + ex.slides.length + "</span></div></div>";
  }

  window.PFSlides = { slide: slide, types: Object.keys(V), layouts: ["split", "wide", "photo", "statement"] };
})();
