/* Prompt template + builder UI.
 * buildPrompt(fw, values) returns the agent prompt text; mount(el, opts) renders an interactive builder.
 */
(function () {
  "use strict";
  var PF = window.PF, esc = window.PFDiagrams.esc;

  var FIELDS = [
    { id: "topic",      label: "Topic / title",            ph: "e.g. Migrating our CRM to the cloud", type: "input" },
    { id: "audience",   label: "Audience",                 ph: "e.g. executive leadership team",      type: "input" },
    { id: "goal",       label: "Goal",                     ph: "e.g. get approval for the budget",    type: "input" },
    { id: "duration",   label: "Duration",                 ph: "e.g. 15 minutes",                     type: "input" },
    { id: "slideCount", label: "Approx. number of slides", ph: "e.g. 10–12",                          type: "input" },
    { id: "keyMessage", label: "Key message (one sentence)", ph: "The one thing the audience must remember", type: "input" },
    { id: "context",    label: "Context, data & source material", ph: "Paste facts, numbers, notes, or say \"use the attached document\"", type: "textarea" }
  ];

  function stageList(fw) {
    return fw.structure.map(function (st, i) {
      return (i + 1) + ". **" + st.name + "**: " + st.purpose + " (" + st.slides + ")";
    }).join("\n");
  }

  // Shared with the agent skill export (skill.js).
  var SLIDE_FORMAT = [
    "- **Slide N, [Stage]**",
    "- **Title**: a clear headline (a full-sentence takeaway where the framework calls for it)",
    "- **On-slide content**: at most 40 words, in short bullets or phrases",
    "- **Visual**: a specific chart, diagram, image, or layout suggestion",
    "- **Speaker notes**: 2–4 sentences of what to say"
  ];
  var CHECKS = [
    "Every slide maps to exactly one framework stage, and all stages are present in order.",
    "The key message is unmistakable by the end of the deck.",
    "Do not invent statistics. Where data is missing, insert a clearly marked [PLACEHOLDER]."
  ];

  // Returns the template with {{placeholders}}.
  function template(fw) {
    return [
      "You are an expert presentation strategist and slide designer.",
      "Create a slide deck using the **" + fw.name + "** framework (" + fw.tagline.replace(/\.$/, "") + ").",
      "",
      "## Brief",
      "- Topic: {{topic}}",
      "- Audience: {{audience}}",
      "- Goal: {{goal}}",
      "- Duration: {{duration}} (about {{slideCount}} slides)",
      "- Key message: {{keyMessage}}",
      "- Context and source material: {{context}}",
      "",
      "## About the framework",
      fw.summary,
      "",
      "## Required structure (follow this order)",
      stageList(fw),
      "",
      "## Framework rules",
      fw.rules.map(function (r) { return "- " + r; }).join("\n"),
      "",
      "## Avoid these pitfalls",
      fw.pitfalls.map(function (r) { return "- " + r; }).join("\n"),
      "",
      "## Process",
      "1. First, write a 3–5 sentence storyline that maps my content onto each stage of the " + fw.name + " framework.",
      "2. Then produce the slides. Label each slide with the framework stage it belongs to.",
      "3. Finally, list any assumptions you made and any data or assets you still need from me.",
      "",
      "## Output format for each slide",
      SLIDE_FORMAT.join("\n"),
      "",
      "## Quality checklist (verify before answering)",
      "- " + CHECKS[0],
      "- " + CHECKS[1],
      "- Content is tailored to {{audience}} and fits {{duration}}.",
      "- " + CHECKS[2]
    ].join("\n");
  }

  function fill(text, values, html) {
    return text.replace(/\{\{(\w+)\}\}/g, function (_, k) {
      var v = (values && values[k] || "").trim();
      if (html) return v ? '<span class="filled">' + esc(v) + "</span>" : '<span class="ph">[' + k + "]</span>";
      return v || "[" + k + "]";
    });
  }

  function buildPrompt(fw, values) { return fill(template(fw), values, false); }

  function copyText(text, toastEl) {
    function done() { if (toastEl) { toastEl.classList.add("show"); setTimeout(function () { toastEl.classList.remove("show"); }, 1600); } }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    } else { fallback(text); done(); }
  }
  function fallback(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) { /* user can still select manually */ }
    document.body.removeChild(ta);
  }
  function download(name, data, type) {
    var blob = new Blob([data], { type: type });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  // Shared values so the builder remembers input across views during a session.
  var shared = {};

  /* opts: { frameworkId, values, allowSelect } */
  function mount(root, opts) {
    opts = opts || {};
    var fwId = opts.frameworkId || PF.FRAMEWORKS[0].id;
    var values = Object.assign({}, shared, opts.values || {});
    var uid = "pb" + Math.random().toString(36).slice(2, 7);

    var selectHtml = "";
    if (opts.allowSelect) {
      selectHtml = '<div class="field"><label for="' + uid + '-fw">Framework</label><select id="' + uid + '-fw">' +
        Object.keys(PF.CATEGORIES).map(function (c) {
          return '<optgroup label="' + esc(PF.CATEGORIES[c].label) + '">' + PF.FRAMEWORKS.filter(function (f) { return f.category === c; }).map(function (f) {
            return '<option value="' + f.id + '"' + (f.id === fwId ? " selected" : "") + ">" + esc(f.name) + "</option>";
          }).join("") + "</optgroup>";
        }).join("") + "</select></div>";
    }

    root.innerHTML =
      '<div class="builder">' +
        '<div class="card pad"><form class="form" autocomplete="off">' + selectHtml +
          FIELDS.map(function (f) {
            var id = uid + "-" + f.id, val = esc(values[f.id] || "");
            return '<div class="field"><label for="' + id + '">' + f.label + "</label>" +
              (f.type === "textarea"
                ? '<textarea id="' + id + '" data-k="' + f.id + '" placeholder="' + esc(f.ph) + '">' + val + "</textarea>"
                : '<input id="' + id + '" data-k="' + f.id + '" placeholder="' + esc(f.ph) + '" value="' + val + '">') + "</div>";
          }).join("") +
        "</form></div>" +
        '<div class="prompt-out">' +
          '<div class="prompt-actions">' +
            '<button type="button" class="btn btn-primary btn-sm" data-act="copy">⧉ Copy prompt</button>' +
            '<button type="button" class="btn btn-sm" data-act="skill">↓ Download agent skill</button>' +
            '<span class="toast" role="status">Copied!</span>' +
            '<span class="muted" style="margin-left:auto;font-size:.8rem"><span class="ph" style="padding:0 4px">[field]</span> still to fill</span>' +
          "</div>" +
          '<details class="skill-help"><summary>How to use the agent skill</summary>' +
            "<p>The download is a <code>.zip</code> holding a reusable skill in the open <a href=\"https://agentskills.io\" target=\"_blank\" rel=\"noopener\">Agent Skills</a> format. It asks for your brief each time, so the form fields aren't saved in it.</p>" +
            "<ul>" +
              "<li><b>Claude (web or desktop)</b>: open Plugins (or Customize → Skills) and upload the zip. Code execution must be turned on.</li>" +
              "<li><b>Claude Code</b>: unzip into <code>~/.claude/skills/</code></li>" +
              "<li><b>OpenAI Codex, Gemini CLI, GitHub Copilot</b>: unzip into <code>~/.agents/skills/</code></li>" +
              "<li><b>Other agents</b>: unzip into the tool's skills folder, or attach <code>SKILL.md</code> to the chat.</li>" +
            "</ul></details>" +
          '<pre tabindex="0" aria-label="Generated prompt"></pre>' +
        "</div>" +
      "</div>";

    var pre = root.querySelector("pre"), toast = root.querySelector(".toast");
    function current() { return PF.FRAMEWORKS.filter(function (f) { return f.id === fwId; })[0]; }
    function render() { pre.innerHTML = fill(esc(template(current())), values, true); }

    root.querySelector("form").addEventListener("input", function (e) {
      var k = e.target.getAttribute("data-k");
      if (k) { values[k] = e.target.value; shared[k] = e.target.value; render(); }
    });
    var sel = root.querySelector("#" + uid + "-fw");
    if (sel) sel.addEventListener("change", function () { fwId = sel.value; render(); });
    root.querySelector('[data-act="copy"]').addEventListener("click", function () { copyText(buildPrompt(current(), values), toast); });
    root.querySelector('[data-act="skill"]').addEventListener("click", function () {
      var fw = current();
      download(window.PFSkill.name(fw) + ".zip", window.PFSkill.build(fw), "application/zip");
    });
    render();

    return { setFramework: function (id) { fwId = id; if (sel) sel.value = id; render(); } };
  }

  window.PFPrompt = { buildPrompt: buildPrompt, template: template, mount: mount, FIELDS: FIELDS, stageList: stageList, SLIDE_FORMAT: SLIDE_FORMAT, CHECKS: CHECKS };
})();
