/* Inline-SVG diagram generators. Each returns an SVG string.
 * Elements with class "dg-el" fade in with stagger (--i); "dg-draw" paths draw their stroke.
 * Animations only run once the parent gets the "in-view" class (see app.js).
 */
(function () {
  "use strict";

  var W = 400, H = 240;

  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function col(i) { return "var(--s" + ((i % 6) + 1) + ")"; }
  function el(i) { return ' class="dg-el" style="--i:' + i + '"'; }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.anchor || "middle") + '" dominant-baseline="middle"' +
      ' font-size="' + (o.size || 13) + '" font-weight="' + (o.weight || 600) + '" fill="' + (o.fill || "var(--on-accent)") + '"' +
      (o.cls ? ' class="' + o.cls + '"' : "") + '>' + esc(s) + "</text>";
  }
  function wrap(svgInner, mini, label) {
    return '<svg class="dg' + (mini ? " dg-mini" : "") + '" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(label || "Framework diagram") + '" preserveAspectRatio="xMidYMid meet">' +
      '<defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--muted)"/></marker></defs>' +
      svgInner + "</svg>";
  }

  var R = {};

  R.pyramid = function (L, mini) {
    var n = L.length, top = 14, base = 226, half = 180, gap = 4, out = "";
    var h = (base - top) / n;
    for (var i = 0; i < n; i++) {
      var y0 = top + i * h + (i ? gap / 2 : 0), y1 = top + (i + 1) * h - gap / 2;
      var w0 = 26 + (y0 - top) / (base - top) * (half - 26), w1 = 26 + (y1 - top) / (base - top) * (half - 26);
      out += "<g" + el(i) + '><polygon points="' + (200 - w0) + "," + y0 + " " + (200 + w0) + "," + y0 + " " + (200 + w1) + "," + y1 + " " + (200 - w1) + "," + y1 + '" fill="' + col(i) + '"/>';
      if (!mini) out += txt(200, (y0 + y1) / 2, L[i], { size: i === 0 ? 11.5 : 13 });
      out += "</g>";
    }
    return out;
  };

  R.steps = function (L, mini) {
    var n = L.length, gap = 6, w = (W - 20 - gap * (n - 1)) / n, y = 80, h = 80, notch = 18, out = "";
    var size = n >= 5 ? 10.5 : n === 4 ? 12 : 14;
    for (var i = 0; i < n; i++) {
      var x = 10 + i * (w + gap);
      var pts = i === 0
        ? [x, y, x + w, y, x + w + notch, y + h / 2, x + w, y + h, x, y + h]
        : [x, y, x + w, y, x + w + notch, y + h / 2, x + w, y + h, x, y + h, x + notch, y + h / 2];
      if (i === n - 1) pts = [x, y, x + w + notch * 0.2, y, x + w + notch * 0.2, y + h, x, y + h, x + notch, y + h / 2];
      out += "<g" + el(i) + '><polygon points="' + pts.join(",") + '" fill="' + col(i) + '"/>';
      if (!mini) {
        out += txt(x + w / 2 + (i ? notch / 2 : 0), y + h / 2, L[i], { size: size });
        out += txt(x + w / 2 + (i ? notch / 2 : 0), y + h + 26, String(i + 1), { size: 12, fill: "var(--muted)" });
      }
      out += "</g>";
    }
    return out;
  };

  R.funnel = function (L, mini) {
    var n = L.length, top = 16, h = (H - 32) / n, out = "";
    for (var i = 0; i < n; i++) {
      var y0 = top + i * h, y1 = y0 + h - 5;
      var w0 = 190 - i * (130 / n), w1 = 190 - (i + 1) * (130 / n);
      out += "<g" + el(i) + '><polygon points="' + (200 - w0) + "," + y0 + " " + (200 + w0) + "," + y0 + " " + (200 + w1) + "," + y1 + " " + (200 - w1) + "," + y1 + '" fill="' + col(i) + '"/>';
      if (!mini) out += txt(200, (y0 + y1) / 2, L[i], { size: 13 });
      out += "</g>";
    }
    return out;
  };

  R.split3 = function (L, mini) {
    var out = "", w = 108, gap = 18, x0 = (W - (3 * w + 2 * gap)) / 2;
    for (var i = 0; i < 3; i++) {
      var x = x0 + i * (w + gap), rec = i === 2;
      out += "<g" + el(i) + '><rect x="' + x + '" y="30" width="' + w + '" height="140" rx="10" fill="var(--surface-2)" stroke="' + (rec ? "var(--s5)" : "var(--border)") + '" stroke-width="' + (rec ? 3 : 1.5) + '"/>' +
        '<rect x="' + x + '" y="30" width="' + w + '" height="34" rx="10" fill="' + col(i) + '"/><rect x="' + x + '" y="54" width="' + w + '" height="10" fill="' + col(i) + '"/>';
      if (!mini) out += txt(x + w / 2, 47, L[i], { size: 13 });
      for (var k = 0; k < 4; k++) {
        var filled = rec ? 4 - (k === 3 ? 1 : 0) : (i === 0 ? 2 - (k % 2) : 3 - (k === 0 ? 1 : 0));
        for (var d = 0; d < 4; d++) out += '<circle cx="' + (x + 22 + d * 21) + '" cy="' + (88 + k * 21) + '" r="6" fill="' + (d < filled ? col(i) : "var(--border)") + '"/>';
      }
      out += "</g>";
    }
    out += "<g" + el(3) + '><path d="M' + (x0 + 2 * (w + gap) + w / 2) + ',178 v18" stroke="var(--s5)" stroke-width="2.5" marker-end="url(#arr)"/>';
    if (!mini) out += txt(x0 + 2 * (w + gap) + w / 2, 214, "✓ Recommended", { size: 13, fill: "var(--s5)" });
    out += "</g>";
    return out;
  };

  // Generic curve: values are y fractions (0 = top/positive, 1 = bottom).
  function curve(L, vals, mini, fillArea) {
    var n = L.length, x0 = 34, x1 = W - 34, pts = [];
    for (var i = 0; i < n; i++) pts.push([x0 + (x1 - x0) * (n === 1 ? 0.5 : i / (n - 1)), 30 + vals[i] * 160]);
    var d = "M" + pts[0][0] + "," + pts[0][1];
    for (var j = 1; j < n; j++) {
      var p = pts[j - 1], q = pts[j], mx = (p[0] + q[0]) / 2;
      d += " C" + mx + "," + p[1] + " " + mx + "," + q[1] + " " + q[0] + "," + q[1];
    }
    var out = "";
    if (fillArea) out += '<path d="' + d + " L" + x1 + "," + 205 + " L" + x0 + "," + 205 + ' Z" fill="var(--accent-soft)" class="dg-el" style="--i:0"/>';
    out += '<path class="dg-draw" pathLength="1" d="' + d + '" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"/>';
    pts.forEach(function (p, i) {
      out += "<g" + el(i + 1) + '><circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="' + col(i) + '" stroke="var(--surface)" stroke-width="3"/>';
      if (!mini) {
        var below = vals[i] < 0.55;
        out += txt(p[0], p[1] + (below ? 26 : -22), L[i], { size: n > 4 ? 11 : 13, fill: "var(--fg)" });
      }
      out += "</g>";
    });
    return out;
  }
  R.arc3 = function (L, mini) { return curve(L, [0.45, 0.85, 0.12], mini, false); };
  R.arc = function (L, mini) { return curve(L, [0.55, 0.85, 0.6, 0.45, 0.3, 0.05], mini, false); };

  R.sparkline = function (L, mini) {
    var top = 50, bot = 180, out = "";
    out += '<line x1="20" x2="380" y1="' + top + '" y2="' + top + '" stroke="var(--s3)" stroke-dasharray="6 6" stroke-width="1.5"/>';
    out += '<line x1="20" x2="380" y1="' + bot + '" y2="' + bot + '" stroke="var(--s1)" stroke-dasharray="6 6" stroke-width="1.5"/>';
    if (!mini) {
      out += txt(24, top - 14, L[1] || "What could be", { anchor: "start", size: 12, fill: "var(--s3)" });
      out += txt(24, bot + 16, L[0] || "What is", { anchor: "start", size: 12, fill: "var(--s1)" });
    }
    var xs = [30, 80, 125, 170, 215, 260, 305, 350], ys = [bot, top + 20, bot - 5, top + 10, bot - 10, top, bot - 20, top - 20];
    var d = "M" + xs[0] + "," + ys[0];
    for (var i = 1; i < xs.length; i++) {
      var mx = (xs[i - 1] + xs[i]) / 2;
      d += " C" + mx + "," + ys[i - 1] + " " + mx + "," + ys[i] + " " + xs[i] + "," + ys[i];
    }
    out += '<path class="dg-draw" pathLength="1" d="' + d + '" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"/>';
    for (var k = 0; k < xs.length; k++) out += '<circle' + el(k) + ' cx="' + xs[k] + '" cy="' + ys[k] + '" r="5" fill="' + (ys[k] < 120 ? "var(--s3)" : "var(--s1)") + '"/>';
    out += "<g" + el(9) + '><circle cx="372" cy="' + (top - 20) + '" r="12" fill="var(--s5)"/>';
    if (!mini) out += txt(372, top - 20, "★", { size: 13 }) + txt(340, top + 2, "New bliss", { size: 11, fill: "var(--s5)" });
    out += "</g>";
    return out;
  };

  R.bridge = function (L, mini) {
    var out = "";
    out += "<g" + el(0) + '><path d="M10,230 L10,150 L120,150 L130,230 Z" fill="' + col(0) + '"/>';
    if (!mini) out += txt(65, 185, L[0], { size: 14 });
    out += "</g>";
    out += "<g" + el(2) + '><path d="M390,230 L390,95 L280,95 L270,230 Z" fill="' + col(4) + '"/>';
    if (!mini) out += txt(335, 160, L[2], { size: 14 });
    out += "</g>";
    out += '<path class="dg-draw" pathLength="1" d="M120,150 Q200,60 280,95" fill="none" stroke="var(--accent)" stroke-width="6" stroke-linecap="round"/>';
    for (var i = 0; i < 7; i++) {
      var t = (i + 1) / 8, x = (1 - t) * (1 - t) * 120 + 2 * (1 - t) * t * 200 + t * t * 280, y = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * 60 + t * t * 95;
      out += '<line' + el(1) + ' x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y + 16) + '" stroke="var(--accent)" stroke-width="2"/>';
    }
    if (!mini) out += "<g" + el(3) + ">" + txt(200, 70, L[1], { size: 15, fill: "var(--accent)" }) + "</g>";
    return out;
  };

  R.circles = function (L, mini) {
    var out = "", r = [100, 66, 32];
    for (var i = 2; i >= 0; i--) {
      out += "<g" + el(2 - i) + '><circle cx="200" cy="120" r="' + r[2 - i] + '" fill="' + col(4 - i * 2) + '" stroke="var(--surface)" stroke-width="3"/>';
      out += "</g>";
    }
    if (!mini) {
      out += "<g" + el(3) + ">" + txt(200, 120, L[0], { size: 14 }) + txt(200, 72, L[1], { size: 13 }) + txt(200, 38, L[2], { size: 13 }) + "</g>";
      out += "<g" + el(4) + '><path d="M310,120 h60" stroke="var(--muted)" stroke-width="1.5" marker-start="url(#arr)"/>' + txt(340, 106, "start here", { size: 11, fill: "var(--muted)" }) + '<path d="M232,120 L310,120" stroke="var(--muted)" stroke-dasharray="3 3"/></g>';
    }
    return out;
  };

  R.three = function (L, mini) {
    var out = "", xs = [10, 92, 166, 240, 322], ws = [68, 62, 62, 62, 68];
    for (var i = 0; i < 5; i++) {
      var edge = i === 0 || i === 4;
      out += "<g" + el(i) + '><rect x="' + xs[i] + '" y="' + (edge ? 70 : 60) + '" width="' + ws[i] + '" height="' + (edge ? 100 : 120) + '" rx="10" fill="' + (edge ? "var(--surface-2)" : col(i)) + '" stroke="' + (edge ? "var(--border)" : "none") + '" stroke-width="1.5"/>';
      if (edge) for (var d = 0; d < 3; d++) out += '<circle cx="' + (xs[i] + 18 + d * 16) + '" cy="140" r="5" fill="' + col(d + 1) + '"/>';
      if (!mini) out += txt(xs[i] + ws[i] / 2, edge ? 105 : 120, L[i], { size: 11.5, fill: edge ? "var(--fg)" : "var(--on-accent)" });
      out += "</g>";
      if (i < 4) out += '<path' + el(i) + ' d="M' + (xs[i] + ws[i] + 2) + ',120 h' + (xs[i + 1] - xs[i] - ws[i] - 6) + '" stroke="var(--muted)" stroke-width="1.5" marker-end="url(#arr)"/>';
    }
    return out;
  };

  R.cycle = function (L, mini) {
    var out = "", n = L.length, cx = 200, cy = 120, rr = 82;
    out += '<circle class="dg-draw" pathLength="1" cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="none" stroke="var(--border)" stroke-width="3"/>';
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (i / n) * Math.PI * 2, x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a);
      var a2 = a + Math.PI / n, ax = cx + rr * Math.cos(a2), ay = cy + rr * Math.sin(a2);
      out += '<path' + el(i) + ' d="M' + ax + "," + ay + " l" + (-Math.sin(a2) * 0.01) + "," + (Math.cos(a2) * 0.01) + '" stroke="var(--muted)" stroke-width="2" marker-end="url(#arr)"/>';
      out += "<g" + el(i) + '><circle cx="' + x + '" cy="' + y + '" r="34" fill="' + col(i) + '" stroke="var(--surface)" stroke-width="3"/>';
      if (!mini) out += txt(x, y, L[i], { size: 13 });
      out += "</g>";
    }
    return out;
  };

  R.slide = function (L, mini) {
    var out = "";
    out += "<g" + el(0) + '><rect x="40" y="16" width="320" height="208" rx="10" fill="var(--surface)" stroke="var(--border)" stroke-width="2"/></g>';
    out += "<g" + el(1) + '><rect x="58" y="32" width="284" height="38" rx="6" fill="' + col(0) + '"/>';
    if (!mini) out += txt(200, 51, "Assertion: one full-sentence claim", { size: 13 });
    out += "</g>";
    var bars = [40, 62, 54, 96, 120];
    for (var i = 0; i < bars.length; i++) out += '<rect' + el(i + 2) + ' x="' + (90 + i * 44) + '" y="' + (205 - bars[i]) + '" width="30" height="' + bars[i] + '" rx="4" fill="' + (i === 4 ? col(3) : "var(--border)") + '"/>';
    out += "<g" + el(8) + '><path class="dg-draw" pathLength="1" d="M128,96 Q230,80 268,92" fill="none" stroke="' + col(3) + '" stroke-width="2.5" marker-end="url(#arr)"/>';
    if (!mini) out += txt(110, 100, "Evidence", { size: 12, fill: col(3) });
    out += "</g>";
    return out;
  };

  R.timeline = function (L, mini) {
    var out = '<line class="dg-draw" pathLength="1" x1="30" y1="120" x2="370" y2="120" stroke="var(--border)" stroke-width="4"/>';
    var xs = [70, 200, 330], rs = [18, 28, 18];
    for (var i = 0; i < 3; i++) {
      out += "<g" + el(i) + '><circle cx="' + xs[i] + '" cy="120" r="' + rs[i] + '" fill="' + (i === 2 ? "var(--surface)" : col(i * 2)) + '" stroke="' + col(i * 2) + '" stroke-width="3"' + (i === 2 ? ' stroke-dasharray="5 4"' : "") + (i === 1 ? ' class="pulse"' : "") + "/>";
      if (!mini) out += txt(xs[i], 170, L[i], { size: 15, fill: "var(--fg)" }) + txt(xs[i], 194, ["where we were", "where we are", "where we're going"][i], { size: 11, weight: 400, fill: "var(--muted)" });
      out += "</g>";
    }
    out += '<path d="M352,120 h14" stroke="var(--border)" stroke-width="4" marker-end="url(#arr)"/>';
    return out;
  };

  R.grid = function (L, mini) {
    var out = "", cols = 5, w = 70, h = 84, gap = 8, x0 = (W - (cols * w + (cols - 1) * gap)) / 2, y0 = 30;
    for (var i = 0; i < L.length; i++) {
      var c = i % cols, r = Math.floor(i / cols), x = x0 + c * (w + gap), y = y0 + r * (h + gap);
      out += "<g" + el(i) + '><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="' + col(i) + '"/>';
      if (!mini) out += txt(x + w / 2, y + 26, String(i + 1), { size: 18, weight: 700 }) + txt(x + w / 2, y + 58, L[i], { size: L[i].length > 10 ? 9.5 : 11 });
      out += "</g>";
    }
    return out;
  };

  var seq = 0;
  function render(fw, opts) {
    opts = opts || {};
    var type = fw.diagram.type, labels = fw.diagram.labels || fw.structure.map(function (s) { return s.name; });
    var fn = R[type] || R.steps;
    var uid = "arr" + (++seq);
    return wrap(fn(labels, !!opts.mini), !!opts.mini, fw.name + " diagram: " + labels.join(", "))
      .replace(/id="arr"/g, 'id="' + uid + '"').replace(/url\(#arr\)/g, "url(#" + uid + ")");
  }

  window.PFDiagrams = { render: render, esc: esc };
})();
