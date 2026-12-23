/* Framework detail view: explanation, animated diagram, stages, example deck player, guidance, prompt. */
(function () {
  "use strict";
  var PF = window.PF, D = window.PFDiagrams, esc = D.esc, UI = window.PFUI;
  var playTimer = null;

  function similar(fw) {
    return PF.FRAMEWORKS.filter(function (f) { return f.id !== fw.id; }).map(function (f) {
      var d = 0; PF.CRITERIA.forEach(function (c) { d += Math.pow(f.scores[c.id] - fw.scores[c.id], 2); });
      return { f: f, d: d };
    }).sort(function (a, b) { return a.d - b.d; }).slice(0, 3).map(function (x) { return x.f; });
  }

  function render(id) {
    var fw = UI.byId(id), root = document.getElementById("detailRoot");
    if (playTimer) { clearInterval(playTimer); playTimer = null; }
    if (!fw) { root.innerHTML = '<p class="empty">Framework not found. <a href="#/">Back to all frameworks</a></p>'; return; }

    var stagesHtml = fw.structure.map(function (st, i) {
      return '<div class="card stage" style="--i:' + i + '"><div class="dot" style="background:var(--s' + ((i % 6) + 1) + ')">' + (i + 1) + "</div>" +
        "<div><h4>" + esc(st.name) + "</h4><p>" + esc(st.purpose) + '</p><div class="slides-hint">' + esc(st.slides) + "</div></div></div>";
    }).join("");

    function list(arr) { return "<ul>" + arr.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; }

    root.innerHTML =
      '<a class="back" href="#/">← All frameworks</a>' +
      '<div class="detail-head">' +
        "<div>" +
          '<div class="meta">' + UI.catTag(fw) + '<span class="tag">' + esc(fw.origin) + "</span></div>" +
          "<h1>" + esc(fw.name) + "</h1>" +
          '<p class="tagline">' + esc(fw.tagline) + "</p>" +
          "<p>" + esc(fw.summary) + "</p>" +
          '<div class="hero-actions"><a class="btn btn-primary" href="#prompt-' + fw.id + '">Get the AI prompt ↓</a><a class="btn" href="#example-' + fw.id + '">See worked example</a></div>' +
        "</div>" +
        '<div class="card diagram-card"><button class="btn btn-sm replay" type="button" aria-label="Replay diagram animation">↻ Replay</button><div class="dg-host" id="detailDiagram">' + D.render(fw) + "</div></div>" +
      "</div>" +

      '<div class="section"><div class="section-head"><div><div class="eyebrow">Structure</div><h2>The ' + fw.structure.length + " stages</h2></div></div>" +
        '<div class="stages anim-host">' + stagesHtml + "</div></div>" +

      '<div class="section" id="example-' + fw.id + '"><div class="section-head"><div><div class="eyebrow">Worked example</div><h2>' + esc(fw.example.title) + '</h2><p class="muted">' + esc(fw.example.scenario) + "</p></div></div>" +
        '<p class="case-brief"><b>The case.</b> ' + esc(fw.example.brief) + ' <span class="muted">The company and its figures are fictional.</span></p>' +
        '<div class="deck"><div><div class="slide-wrap" id="slideFrame" aria-live="polite"></div>' +
          '<div class="deck-controls"><button class="btn btn-sm" data-d="prev" type="button" aria-label="Previous slide">←</button>' +
          '<button class="btn btn-sm btn-primary" data-d="play" type="button">▶ Play</button>' +
          '<button class="btn btn-sm" data-d="next" type="button" aria-label="Next slide">→</button>' +
          '<div class="deck-progress"><i></i></div><span class="muted" id="deckCount"></span></div>' +
          '<div class="deck-notes" id="deckNotes"></div></div>' +
          '<div class="thumbs-wrap"><div class="thumbs">' + fw.example.slides.map(function (s, i) {
            var st = fw.structure[s.s];
            return '<button type="button" class="thumb-btn" data-i="' + i + '" style="--stage:' + (st ? "var(--s" + ((s.s % 6) + 1) + ")" : "var(--s1)") + '"><span class="n">' + (i + 1) + "</span><span><small>" + esc(st ? st.name : s.label || "") + "</small>" + esc(s.title) + "</span></button>";
          }).join("") + "</div></div></div></div>" +

      '<div class="section"><div class="section-head"><div><div class="eyebrow">Evaluation</div><h2>When to use it</h2></div></div>' +
        '<div class="two-col">' +
          '<div class="card pad info-card good"><h3>✓ Best for</h3><p>' + esc(fw.bestFor) + "</p></div>" +
          '<div class="card pad info-card warn"><h3>✕ Avoid when</h3><p>' + esc(fw.avoidWhen) + "</p></div>" +
          '<div class="card pad info-card"><h3>💡 Tips</h3>' + list(fw.tips) + "</div>" +
          '<div class="card pad info-card"><h3>⚠ Common pitfalls</h3>' + list(fw.pitfalls) + "</div>" +
        "</div>" +
        '<div class="two-col" style="margin-top:18px">' +
          '<div class="card pad"><h3>Strength profile</h3><p class="muted" style="font-size:.9rem">Scores from 1 to 5 on each evaluation criterion.</p><div class="radar" id="detailRadar"></div></div>' +
          '<div class="card pad"><h3>Similar frameworks</h3><p class="muted" style="font-size:.9rem">Closest strength profiles. <a href="#/compare">Compare all →</a></p><div class="similar">' +
            similar(fw).map(function (f) { return '<a class="card" href="#/framework/' + f.id + '"><b>' + esc(f.name) + "</b><small>" + esc(f.tagline) + "</small></a>"; }).join("") +
          "</div></div>" +
        "</div></div>" +

      '<div class="section" id="prompt-' + fw.id + '"><div class="section-head"><div><div class="eyebrow">For AI agents</div><h2>Prompt template</h2>' +
        '<p class="muted">Fill in the fields and the prompt updates as you type. Paste it into your AI assistant or slide-building agent to get a deck structured in the ' + esc(fw.name) + " framework.</p></div></div>" +
        '<div id="detailBuilder"></div></div>';

    // Diagram + stage animations
    UI.observe(root);
    root.querySelector(".replay").addEventListener("click", function () { UI.replay(document.getElementById("detailDiagram")); });

    // Radar
    if (window.PFCompare) document.getElementById("detailRadar").innerHTML = window.PFCompare.radar([fw], { size: 340 });

    // Prompt builder
    window.PFPrompt.mount(document.getElementById("detailBuilder"), { frameworkId: fw.id });

    // Deck player
    var idx = 0, slides = fw.example.slides, frame = document.getElementById("slideFrame");
    var thumbs = root.querySelectorAll(".thumb-btn"), playBtn = root.querySelector('[data-d="play"]');
    function show(i) {
      idx = (i + slides.length) % slides.length;
      var s = slides[idx], st = fw.structure[s.s];
      frame.classList.remove("animate"); void frame.offsetWidth; frame.classList.add("animate");
      frame.innerHTML = window.PFSlides.slide(fw, idx);
      document.getElementById("deckNotes").innerHTML =
        (st ? "<div><b>Why this slide</b><p>" + esc(st.name) + ": " + esc(st.purpose) + "</p></div>" : "") +
        "<div><b>What the presenter says</b><p>" + esc(s.say) + "</p></div>";
      thumbs.forEach(function (t, k) { t.setAttribute("aria-current", k === idx ? "true" : "false"); });
      root.querySelector(".deck-progress i").style.width = ((idx + 1) / slides.length * 100) + "%";
      document.getElementById("deckCount").textContent = (idx + 1) + "/" + slides.length;
      var active = thumbs[idx];
      if (active && active.parentNode.scrollHeight > active.parentNode.clientHeight + 4) {
        active.parentNode.scrollTop = active.offsetTop - active.parentNode.offsetTop - 60;
      }
    }
    function stop() { if (playTimer) { clearInterval(playTimer); playTimer = null; } playBtn.textContent = "▶ Play"; }
    root.querySelector('[data-d="prev"]').addEventListener("click", function () { stop(); show(idx - 1); });
    root.querySelector('[data-d="next"]').addEventListener("click", function () { stop(); show(idx + 1); });
    playBtn.addEventListener("click", function () {
      if (playTimer) return stop();
      playBtn.textContent = "❚❚ Pause";
      if (idx === slides.length - 1) show(0);
      playTimer = setInterval(function () {
        if (!frame.isConnected) return stop();
        if (idx === slides.length - 1) return stop();
        show(idx + 1);
      }, 8000);
    });
    thumbs.forEach(function (t) { t.addEventListener("click", function () { stop(); show(+t.getAttribute("data-i")); }); });
    frame.tabIndex = 0;
    frame.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { stop(); show(idx + 1); }
      if (e.key === "ArrowLeft") { stop(); show(idx - 1); }
    });
    show(0);
  }

  window.PFDetail = { render: render, stop: function () { if (playTimer) { clearInterval(playTimer); playTimer = null; } } };
})();
