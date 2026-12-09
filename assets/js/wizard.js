/* "Find my framework" wizard: questions → weighted scoring → ranked results → prefilled prompt builder. */
(function () {
  "use strict";
  var PF = window.PF, esc = window.PFDiagrams.esc, UI = window.PFUI;
  var step = 0, answers = {};

  function optionFor(qid, oid) {
    var q = PF.WIZARD.filter(function (x) { return x.id === qid; })[0];
    return q && q.options.filter(function (o) { return o.id === oid; })[0];
  }

  /* Score every framework against the answer weights. Returns sorted [{fw, pct, reasons, cons}]. */
  function score(ans) {
    var weights = {};
    Object.keys(ans).forEach(function (qid) {
      var o = optionFor(qid, ans[qid]); if (!o) return;
      Object.keys(o.w).forEach(function (k) { weights[k] = (weights[k] || 0) + o.w[k]; });
    });
    var total = Object.keys(weights).reduce(function (a, k) { return a + weights[k]; }, 0) || 1;
    var labels = {}; PF.CRITERIA.forEach(function (c) { labels[c.id] = c.label; });

    return PF.FRAMEWORKS.map(function (fw) {
      var raw = 0, contrib = [];
      Object.keys(weights).forEach(function (k) {
        raw += weights[k] * fw.scores[k];
        contrib.push({ k: k, v: weights[k] * fw.scores[k], s: fw.scores[k], w: weights[k] });
      });
      var base = raw / (total * 5);                         // 0.2 – 1.0
      var bonus = 0;
      if (ans.goal && fw.goals.indexOf(ans.goal) >= 0) bonus += fw.goals[0] === ans.goal ? 0.1 : 0.06;
      if (ans.audience && fw.audiences.indexOf(ans.audience) >= 0) bonus += 0.04;
      var pct = Math.round(Math.min(0.99, Math.max(0, (base - 0.2) / 0.8 * 0.85 + bonus)) * 100);

      var reasons = [];
      if (ans.goal && fw.goals.indexOf(ans.goal) >= 0) reasons.push("Built to " + (window.PF.PROMPT_LABELS.goal[ans.goal] || ans.goal));
      contrib.filter(function (c) { return c.s >= 4; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 3).forEach(function (c) {
        reasons.push("Strong on " + labels[c.k].toLowerCase() + " (" + c.s + "/5)");
      });
      var cons = contrib.filter(function (c) { return c.w >= 3 && c.s <= 2; }).map(function (c) {
        return "Weaker on " + labels[c.k].toLowerCase() + " (" + c.s + "/5)";
      }).slice(0, 2);
      return { fw: fw, pct: pct, reasons: reasons, cons: cons };
    }).sort(function (a, b) { return b.pct - a.pct; });
  }

  function root() { return document.getElementById("wizardRoot"); }

  function renderStep() {
    var q = PF.WIZARD[step], n = PF.WIZARD.length;
    root().innerHTML =
      '<div class="wizard"><div class="eyebrow">Find my framework · Question ' + (step + 1) + " of " + n + "</div>" +
      '<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + step + '"><i style="width:' + (step / n * 100) + '%"></i></div>' +
      '<div class="wz-step"><h1 style="font-size:clamp(1.5rem,3.5vw,2.2rem)">' + esc(q.title) + "</h1>" +
      '<div class="options" role="radiogroup" aria-label="' + esc(q.title) + '">' +
        q.options.map(function (o) {
          var sel = answers[q.id] === o.id;
          return '<button type="button" class="option" role="radio" aria-checked="' + sel + '" data-o="' + o.id + '"><span class="ico" aria-hidden="true">' + o.icon + "</span><span><b>" + esc(o.label) + "</b><small>" + esc(o.desc) + "</small></span></button>";
        }).join("") +
      "</div></div>" +
      '<div class="wz-nav"><button type="button" class="btn" data-a="back"' + (step === 0 ? " disabled" : "") + '>← Back</button>' +
      '<button type="button" class="btn btn-primary" data-a="next"' + (answers[q.id] ? "" : " disabled") + ">" + (step === n - 1 ? "See my matches →" : "Next →") + "</button></div></div>";

    var r = root();
    setTimeout(function () { var p = r.querySelector(".progress i"); if (p) p.style.width = (step / n * 100) + "%"; }, 20);
    r.querySelector(".options").addEventListener("click", function (e) {
      var b = e.target.closest(".option"); if (!b) return;
      answers[q.id] = b.getAttribute("data-o");
      r.querySelectorAll(".option").forEach(function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false"); });
      r.querySelector('[data-a="next"]').disabled = false;
      setTimeout(next, 260); // auto-advance after a choice
    });
    r.querySelector(".options").addEventListener("keydown", function (e) {
      if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].indexOf(e.key) < 0) return;
      var opts = Array.prototype.slice.call(r.querySelectorAll(".option")), i = opts.indexOf(document.activeElement);
      var d = (e.key === "ArrowDown" || e.key === "ArrowRight") ? 1 : -1;
      opts[(i + d + opts.length) % opts.length].focus(); e.preventDefault();
    });
    r.querySelector('[data-a="back"]').addEventListener("click", function () { if (step > 0) { step--; renderStep(); } });
    r.querySelector('[data-a="next"]').addEventListener("click", next);
    var first = r.querySelector('.option[aria-checked="true"]') || r.querySelector(".option");
    if (first && document.activeElement && document.activeElement.closest && document.activeElement.closest("#wizardRoot")) first.focus();
  }

  function next() {
    var q = PF.WIZARD[step];
    if (!answers[q.id]) return;
    if (step < PF.WIZARD.length - 1) { step++; renderStep(); } else renderResults();
  }

  function renderResults() {
    var ranked = score(answers), top = ranked.slice(0, 3), rest = ranked.slice(3, 6), L = PF.PROMPT_LABELS;
    root().innerHTML =
      '<div class="wizard"><div class="eyebrow">Your matches</div><h1 style="font-size:clamp(1.6rem,4vw,2.4rem)">Best frameworks for your presentation</h1>' +
      '<div class="answers-summary">' + PF.WIZARD.map(function (q) { var o = optionFor(q.id, answers[q.id]); return '<span class="tag">' + o.icon + " " + esc(o.label) + "</span>"; }).join("") + "</div>" +
      '<div class="progress"><i style="width:100%"></i></div>' +
      '<div class="results">' + top.map(function (r, i) {
        return '<div class="card result' + (i === 0 ? " top" : "") + '">' +
          '<div class="dg-host">' + window.PFDiagrams.render(r.fw, { mini: true }) + "</div>" +
          '<div><div class="rank">' + ["Best match", "Strong alternative", "Also consider"][i] + "</div>" +
          "<h2 style=\"margin:.2em 0\">" + esc(r.fw.name) + '</h2><p class="muted" style="margin:0">' + esc(r.fw.tagline) + "</p>" +
          '<div class="match"><div class="bar"><i data-w="' + r.pct + '"></i></div><b>' + r.pct + "% match</b></div>" +
          '<ul class="reasons">' + r.reasons.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + r.cons.map(function (x) { return '<li class="con">' + esc(x) + "</li>"; }).join("") + "</ul>" +
          '<div class="result-actions"><a class="btn btn-sm" href="#/framework/' + r.fw.id + '">Learn more &amp; example</a>' +
          '<button type="button" class="btn btn-sm btn-primary" data-use="' + r.fw.id + '">Use in prompt ↓</button></div></div></div>';
      }).join("") + "</div>" +
      '<p class="muted" style="margin-top:14px">Other options: ' + rest.map(function (r) { return '<a href="#/framework/' + r.fw.id + '">' + esc(r.fw.name) + "</a> (" + r.pct + "%)"; }).join(", ") + "</p>" +
      '<div class="wz-nav" style="margin-top:8px"><button type="button" class="btn" data-a="restart">↺ Start over</button><a class="btn" href="#/compare">Compare all frameworks</a></div>' +
      '<div class="section" id="wizardPrompt"><div class="eyebrow">Next step</div><h2>Build your AI prompt</h2>' +
      '<p class="muted">Your answers have been filled in. Add your topic, key message and source material, then copy the prompt into your AI agent.</p><div id="wizardBuilder"></div></div></div>';

    var r = root();
    UI.observe(r);
    setTimeout(function () { r.querySelectorAll(".match .bar i").forEach(function (b) { b.style.width = b.getAttribute("data-w") + "%"; }); }, 60);
    var builder = window.PFPrompt.mount(r.querySelector("#wizardBuilder"), {
      frameworkId: top[0].fw.id, allowSelect: true,
      values: { audience: L.audience[answers.audience], goal: L.goal[answers.goal], duration: L.time[answers.time], slideCount: L.slides[answers.time] }
    });
    r.querySelectorAll("[data-use]").forEach(function (b) {
      b.addEventListener("click", function () {
        builder.setFramework(b.getAttribute("data-use"));
        document.getElementById("wizardPrompt").scrollIntoView({ behavior: UI.reduced ? "auto" : "smooth" });
      });
    });
    r.querySelector('[data-a="restart"]').addEventListener("click", function () { step = 0; answers = {}; renderStep(); window.scrollTo(0, 0); });
    window.scrollTo(0, 0);
  }

  function render() {
    if (!root().innerHTML) renderStep();
  }

  window.PFWizard = { render: render, score: score };
})();
