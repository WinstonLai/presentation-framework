/* Hash router + theme toggle + bootstrapping. Routes: #/, #/framework/:id, #/compare, #/wizard, #/builder */
(function () {
  "use strict";
  var PF = window.PF;
  var builderMounted = false;

  function showView(name) {
    document.querySelectorAll(".view").forEach(function (v) { v.classList.toggle("active", v.id === "view-" + name); });
    var navKey = name === "detail" ? "home" : name;
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      var on = a.getAttribute("data-nav") === navKey;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }

  function route() {
    var h = location.hash || "#/";
    if (h.indexOf("#/") !== 0) return; // in-page anchor; handled by click interception
    var parts = h.slice(2).split("/");
    window.PFDetail.stop();
    var title = "Presentation Frameworks";
    switch (parts[0]) {
      case "framework":
        window.PFDetail.render(decodeURIComponent(parts[1] || ""));
        showView("detail");
        var fw = window.PFUI.byId(parts[1]);
        if (fw) title = fw.name + " · " + title;
        break;
      case "compare": window.PFCompare.render(); showView("compare"); title = "Compare · " + title; break;
      case "wizard": window.PFWizard.render(); showView("wizard"); title = "Find my framework · " + title; break;
      case "builder":
        if (!builderMounted) {
          window.PFPrompt.mount(document.getElementById("builderRoot"), { frameworkId: parts[1] || "pyramid", allowSelect: true });
          builderMounted = true;
        }
        showView("builder"); title = "AI prompt builder · " + title; break;
      default: showView("home");
    }
    document.title = title;
    window.scrollTo(0, 0);
    window.PFUI.observe(document);
  }

  // In-page anchors (href="#something") scroll without breaking the router.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var href = a.getAttribute("href");
    if (href.indexOf("#/") === 0 || href === "#") return;
    var target = document.getElementById(href.slice(1));
    if (!target) return;
    e.preventDefault();
    if (!target.closest(".view.active")) { location.hash = "#/"; }
    setTimeout(function () { target.scrollIntoView({ behavior: window.PFUI.reduced ? "auto" : "smooth", block: "start" }); }, 80);
  });

  // Theme toggle: explicit choice is stored; otherwise follows the OS.
  function initTheme() {
    var btn = document.getElementById("themeToggle");
    function isDark() {
      var t = document.documentElement.getAttribute("data-theme");
      if (t) return t === "dark";
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    function label() { btn.textContent = isDark() ? "☀" : "☾"; btn.setAttribute("aria-label", isDark() ? "Switch to light mode" : "Switch to dark mode"); }
    btn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("pf-theme", next); } catch (e) { /* storage unavailable */ }
      label();
    });
    label();
  }

  function boot() {
    if (!PF || !PF.FRAMEWORKS) return;
    initTheme();
    window.PFHome.init();
    window.addEventListener("hashchange", route);
    route();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
