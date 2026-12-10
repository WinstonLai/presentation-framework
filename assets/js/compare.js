/* Compare view: heatmap matrix, radar side-by-side, decision tree. Also exports radar() for detail view. */
(function () {
  "use strict";
  var PF = window.PF, esc = window.PFDiagrams.esc, UI = window.PFUI;
  var SERIES = ["var(--s1)", "var(--s4)", "var(--s5)"];

  /* Radar chart for 1–3 frameworks. */
  function radar(fws, opts) {
    opts = opts || {};
    var size = opts.size || 420, cx = size / 2, cy = size / 2, r = size / 2 - 40, n = PF.CRITERIA.length, out = "";
    function pt(i, v) {
      var a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      return [cx + r * (v / 5) * Math.cos(a), cy + r * (v / 5) * Math.sin(a)];
    }
    for (var lv = 1; lv <= 5; lv++) {
      var ring = [];
      for (var i = 0; i < n; i++) ring.push(pt(i, lv).join(","));
      out += '<polygon points="' + ring.join(" ") + '" fill="none" stroke="var(--border)" stroke-width="1"/>';
    }
    PF.CRITERIA.forEach(function (c, i) {
      var e = pt(i, 5), l = pt(i, 6.1);
      out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + e[0] + '" y2="' + e[1] + '" stroke="var(--border)"/>';
      var anchor = Math.abs(l[0] - cx) < 8 ? "middle" : (l[0] > cx ? "start" : "end");
      out += '<text x="' + l[0] + '" y="' + l[1] + '" font-size="11" fill="var(--muted)" text-anchor="' + anchor + '" dominant-baseline="middle">' + esc(c.label) + "</text>";
    });
    fws.forEach(function (fw, k) {
      var pts = PF.CRITERIA.map(function (c, i) { return pt(i, fw.scores[c.id]).join(","); }).join(" ");
      out += '<polygon class="series" points="' + pts + '" fill="' + SERIES[k] + '" fill-opacity="0.18" stroke="' + SERIES[k] + '" stroke-width="2.5" stroke-linejoin="round"/>';
      PF.CRITERIA.forEach(function (c, i) {
        var p = pt(i, fw.scores[c.id]);
        out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="' + SERIES[k] + '"><title>' + esc(fw.name + " · " + c.label + ": " + fw.scores[c.id] + "/5") + "</title></circle>";
      });
    });
    return '<svg viewBox="-120 -24 ' + (size + 240) + " " + (size + 48) + '" role="img" aria-label="' + (fws.length ? "Radar chart of " + esc(fws.map(function (f) { return f.name; }).join(", ")) : "Empty radar chart") + '">' + out + "</svg>";
  }

  /* Heatmap */
  var sortKey = null, filterCat = "all";
  function heatColor(v) {
    return "background:color-mix(in srgb, var(--accent) " + [0, 8, 22, 42, 66, 92][v] + "%, var(--surface-2));color:" + (v >= 4 ? "var(--bg)" : "var(--fg)");
  }
  function renderHeat(root) {
    var list = PF.FRAMEWORKS.slice();
    if (sortKey) list.sort(function (a, b) { return b.scores[sortKey] - a.scores[sortKey] || a.name.localeCompare(b.name); });
    var head = '<tr><th scope="col">Framework</th>' + PF.CRITERIA.map(function (c) {
      return '<th scope="col" class="rot" data-k="' + c.id + '"' + (sortKey === c.id ? ' aria-sort="descending"' : "") + ' title="Sort by ' + esc(c.label) + '"><div>' + esc(c.label) + (sortKey === c.id ? " ▼" : "") + "</div></th>";
    }).join("") + "</tr>";
    var body = list.map(function (fw) {
      var dim = filterCat !== "all" && fw.category !== filterCat;
      return '<tr class="' + (dim ? "dim" : "") + '"><th scope="row"><a href="#/framework/' + fw.id + '">' + esc(fw.name) + "</a></th>" +
        PF.CRITERIA.map(function (c) {
          var v = fw.scores[c.id];
          return '<td style="' + heatColor(v) + '" title="' + esc(fw.name + " · " + c.label + ": " + v + "/5") + '">' + v + "</td>";
        }).join("") + "</tr>";
    }).join("");
    root.querySelector("table.heat").innerHTML = "<thead>" + head + "</thead><tbody>" + body + "</tbody>";
  }

  /* Decision tree */
  var TREE = [
    { q: "Get a decision", c: "var(--c1)", leaves: [["bluf", "Little time, busy execs"], ["pyramid", "Complex recommendation"], ["scqa", "Need to frame the problem first"], ["options", "Choosing between alternatives"]] },
    { q: "Persuade or sell", c: "var(--c2)", leaves: [["monroe", "Move a crowd to act"], ["pas", "Strong, felt pain point"], ["psb", "Rational B2B or internal case"], ["bab", "Show a transformation"]] },
    { q: "Inspire", c: "var(--c3)", leaves: [["sparkline", "Vision or change keynote"], ["golden-circle", "Purpose, mission, recruiting"], ["heros-journey", "Customer-centred story"]] },
    { q: "Teach", c: "var(--c4)", leaves: [["assertion-evidence", "Technical or scientific"], ["4mat", "Hands-on workshop"], ["tell-tell-tell", "General training"]] },
    { q: "Report or update", c: "var(--c5)", leaves: [["what-so-what", "Findings or metrics"], ["past-present-future", "Progress review"], ["star", "Case study or results"]] },
    { q: "Pitch", c: "var(--c6)", leaves: [["pitch-deck", "Raise investment"], ["aida", "Market a product"]] }
  ];
  function tree() {
    return '<div class="tree"><div class="tree-root">What must your presentation achieve?</div><div class="tree-branches">' +
      TREE.map(function (b) {
        return '<div class="branch"><div class="branch-q" style="background:' + b.c + '">' + esc(b.q) + "</div>" +
          b.leaves.map(function (l) {
            var fw = UI.byId(l[0]);
            return '<a class="leaf" href="#/framework/' + fw.id + '"><small>' + esc(l[1]) + "</small><b>" + esc(fw.name) + "</b></a>";
          }).join("") + "</div>";
      }).join("") + "</div></div>";
  }

  var selected = ["pyramid", "sparkline", "4mat"];
  function renderRadar(root) {
    var fws = selected.map(UI.byId);
    root.querySelector("#cmpRadar").innerHTML = radar(fws, { size: 460 });
    root.querySelector("#cmpCount").textContent = fws.length + " of 3 selected";
    root.querySelector("#cmpReset").disabled = !fws.length;
    root.querySelectorAll(".pick-list input").forEach(function (inp) {
      var k = selected.indexOf(inp.value);
      inp.checked = k >= 0;
      inp.disabled = k < 0 && selected.length >= 3;
      inp.parentNode.querySelector(".sw").style.background = k >= 0 ? SERIES[k] : "var(--border)";
    });
    var rows = [["Tagline", "tagline"], ["Best for", "bestFor"], ["Avoid when", "avoidWhen"], ["Stages", null]];
    root.querySelector("#cmpTable").innerHTML = fws.length ?
      '<div class="heat-wrap"><table class="cmp-table"><thead><tr><th></th>' + fws.map(function (f, k) { return '<th style="color:' + SERIES[k] + '"><a href="#/framework/' + f.id + '" style="color:inherit">' + esc(f.name) + "</a></th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) {
        return '<tr><th scope="row">' + r[0] + "</th>" + fws.map(function (f) {
          return "<td>" + esc(r[1] ? f[r[1]] : f.structure.map(function (s) { return s.name; }).join(" → ")) + "</td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>" : '<p class="muted">Select up to 3 frameworks.</p>';
  }

  function render() {
    var root = document.getElementById("compareRoot");
    if (root.getAttribute("data-ready")) return;
    root.setAttribute("data-ready", "1");
    root.innerHTML =
      '<div class="eyebrow">Evaluation</div><h1>Compare frameworks</h1>' +
      '<p class="muted" style="max-width:720px">Each framework is scored from 1 to 5 on 13 criteria covering outcome, style, audience, length and effort. Use the decision tree for a quick answer, the heatmap to scan everything at once, or the radar to compare up to three frameworks side by side. For a personalised ranking, <a href="#/wizard">use the picker</a>.</p>' +

      '<div class="section"><div class="section-head"><div><div class="eyebrow">Quick answer</div><h2>Decision tree</h2><p class="muted">Start from your goal, then pick the situation that matches.</p></div></div>' +
        '<div class="card pad">' + tree() + "</div></div>" +

      '<div class="section"><div class="section-head"><div><div class="eyebrow">At a glance</div><h2>Strength heatmap</h2><p class="muted">Click a column heading to sort by it. Click a framework name to open it.</p></div>' +
        '<div class="legend">1 <i style="' + heatColor(1) + '"></i><i style="' + heatColor(2) + '"></i><i style="' + heatColor(3) + '"></i><i style="' + heatColor(4) + '"></i><i style="' + heatColor(5) + '"></i> 5</div></div>' +
        '<div class="chips" id="heatChips" style="margin-bottom:12px"><button type="button" class="chip" data-cat="all" aria-pressed="true">All</button>' +
          Object.keys(PF.CATEGORIES).map(function (k) { return '<button type="button" class="chip" data-cat="' + k + '" aria-pressed="false">' + esc(PF.CATEGORIES[k].label) + "</button>"; }).join("") +
          '<button type="button" class="chip" id="heatReset">Reset sort</button></div>' +
        '<div class="card pad heat-wrap"><table class="heat"></table></div></div>' +

      '<div class="section"><div class="section-head"><div><div class="eyebrow">Side by side</div><h2>Radar comparison</h2><p class="muted">Pick up to 3 frameworks.</p></div></div>' +
        '<div class="radar-wrap"><div class="card pad">' +
          '<div class="pick-head"><span class="muted" id="cmpCount" role="status"></span><button type="button" class="btn btn-sm" id="cmpReset">✕ Reset selection</button></div>' +
          '<div class="pick-list">' +
          PF.FRAMEWORKS.map(function (f) { return '<label><input type="checkbox" value="' + f.id + '"><span class="sw"></span>' + esc(f.name) + "</label>"; }).join("") +
        '</div></div><div class="card pad"><div class="radar" id="cmpRadar"></div><div id="cmpTable"></div></div></div></div>';

    renderHeat(root);
    root.querySelector("table.heat").addEventListener("click", function (e) {
      var th = e.target.closest("th[data-k]"); if (!th) return;
      sortKey = th.getAttribute("data-k"); renderHeat(root);
    });
    root.querySelector("#heatChips").addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      if (b.id === "heatReset") { sortKey = null; renderHeat(root); return; }
      filterCat = b.getAttribute("data-cat");
      root.querySelectorAll("#heatChips .chip[data-cat]").forEach(function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); });
      renderHeat(root);
    });
    root.querySelector(".pick-list").addEventListener("change", function (e) {
      var v = e.target.value, k = selected.indexOf(v);
      if (e.target.checked && k < 0 && selected.length < 3) selected.push(v);
      if (!e.target.checked && k >= 0) selected.splice(k, 1);
      renderRadar(root);
    });
    root.querySelector("#cmpReset").addEventListener("click", function () {
      selected = [];
      renderRadar(root);
    });
    renderRadar(root);
  }

  window.PFCompare = { render: render, radar: radar };
})();
