/* Shared UI helpers + home view (hero, catalog with filters). */
(function () {
  "use strict";
  var PF = window.PF, D = window.PFDiagrams, esc = D.esc;

  var GOALS = { decide: "Get a decision", persuade: "Persuade / sell", inspire: "Inspire", teach: "Teach", report: "Report / update", inform: "Inform", pitch: "Pitch" };
  var AUDS = { exec: "Executives", technical: "Technical", general: "General public", investor: "Investors", team: "Internal team", customers: "Customers" };

  function byId(id) { return PF.FRAMEWORKS.filter(function (f) { return f.id === id; })[0]; }
  function catTag(fw) {
    var c = PF.CATEGORIES[fw.category];
    return '<span class="tag cat-tag" style="background:' + c.color + '">' + esc(c.label) + "</span>";
  }

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); } });
  }, { threshold: 0.1 }) : null;

  // Start "in-view" animations when hosts scroll into view.
  function observe(scope) {
    (scope || document).querySelectorAll(".dg-host:not(.in-view), .anim-host:not(.in-view)").forEach(function (h) {
      if (reduced || !io) h.classList.add("static", "in-view"); else io.observe(h);
    });
  }
  function replay(host) {
    host.classList.remove("in-view"); void host.getBoundingClientRect(); host.classList.add("in-view");
  }

  /* ── Hero ── */
  var heroTimer = null;
  function initHero() {
    var picks = ["pyramid", "sparkline", "golden-circle", "monroe", "4mat", "bab"].map(byId);
    var host = document.getElementById("heroDiagram"), cap = document.getElementById("heroCaption"), i = 0;
    function show() {
      var fw = picks[i % picks.length];
      host.innerHTML = D.render(fw);
      cap.innerHTML = esc(fw.name) + " <span>· " + esc(fw.tagline) + "</span>";
      host.classList.remove("in-view"); void host.offsetWidth;
      host.classList.add("in-view"); if (reduced) host.classList.add("static");
      i++;
    }
    show();
    if (!reduced) heroTimer = setInterval(function () { if (!document.hidden && host.offsetParent) show(); }, 4200);

    var nCats = Object.keys(PF.CATEGORIES).length;
    document.getElementById("heroStats").innerHTML =
      "<div><b>" + PF.FRAMEWORKS.length + "</b><span>frameworks</span></div>" +
      "<div><b>" + nCats + "</b><span>categories</span></div>" +
      "<div><b>" + PF.FRAMEWORKS.reduce(function (a, f) { return a + f.example.slides.length; }, 0) + "</b><span>example slides</span></div>" +
      "<div><b>" + PF.CRITERIA.length + "</b><span>evaluation criteria</span></div>";
  }

  /* ── Catalog ── */
  var state = { q: "", cat: "all", goal: "", aud: "" };

  function card(fw) {
    return '<a class="card fw-card" href="#/framework/' + fw.id + '">' +
      '<div class="thumb dg-host">' + D.render(fw, { mini: true }) + "</div>" +
      '<div class="body">' + "<div>" + catTag(fw) + "</div>" +
      "<h3>" + esc(fw.name) + "</h3><p>" + esc(fw.tagline) + "</p>" +
      '<div class="tags">' + fw.goals.map(function (g) { return '<span class="tag">' + esc(GOALS[g] || g) + "</span>"; }).join("") + "</div>" +
      "</div></a>";
  }

  function matches(fw) {
    if (state.cat !== "all" && fw.category !== state.cat) return false;
    if (state.goal && fw.goals.indexOf(state.goal) < 0) return false;
    if (state.aud && fw.audiences.indexOf(state.aud) < 0) return false;
    if (state.q) {
      var hay = [fw.name, fw.tagline, fw.summary, fw.bestFor, fw.origin, fw.structure.map(function (s) { return s.name; }).join(" ")].join(" ").toLowerCase();
      return state.q.toLowerCase().split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
    }
    return true;
  }

  function renderGrid() {
    var list = PF.FRAMEWORKS.filter(matches), grid = document.getElementById("catalogGrid");
    grid.innerHTML = list.length ? list.map(card).join("") :
      '<div class="empty card" style="grid-column:1/-1">No frameworks match those filters. <a href="#/wizard">Try the picker →</a></div>';
    observe(grid);
  }

  function initCatalog() {
    var chips = document.getElementById("catChips");
    chips.innerHTML = '<button type="button" class="chip" data-cat="all" aria-pressed="true">All</button>' +
      Object.keys(PF.CATEGORIES).map(function (k) {
        return '<button type="button" class="chip" data-cat="' + k + '" aria-pressed="false">' + esc(PF.CATEGORIES[k].label) + "</button>";
      }).join("");
    chips.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      state.cat = b.getAttribute("data-cat");
      chips.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); });
      renderGrid();
    });
    function opts(map, all) { return '<option value="">' + all + "</option>" + Object.keys(map).map(function (k) { return '<option value="' + k + '">' + map[k] + "</option>"; }).join(""); }
    var gf = document.getElementById("goalFilter"), af = document.getElementById("audFilter");
    gf.innerHTML = opts(GOALS, "Any goal"); af.innerHTML = opts(AUDS, "Any audience");
    gf.addEventListener("change", function () { state.goal = gf.value; renderGrid(); });
    af.addEventListener("change", function () { state.aud = af.value; renderGrid(); });
    document.getElementById("search").addEventListener("input", function (e) { state.q = e.target.value.trim(); renderGrid(); });
    renderGrid();
  }

  window.PFUI = { byId: byId, catTag: catTag, observe: observe, replay: replay, GOALS: GOALS, AUDS: AUDS, reduced: reduced };
  window.PFHome = { init: function () { initHero(); initCatalog(); } };
})();
