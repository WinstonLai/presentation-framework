/* Agent skill export: packages a framework as an Agent Skills zip (https://agentskills.io/specification):
 *   <name>/SKILL.md + <name>/references/example-outline.md
 */
(function () {
  "use strict";
  var PF = window.PF, P = window.PFPrompt;

  var MAX_DESC = 200; // claude.ai's documented limit; the open spec allows 1024

  function skillName(fw) { return fw.id + "-presentation"; }

  function description(fw) {
    var text = "Plan, write or review slide decks using the " + fw.name + " framework. Use for: " + fw.bestFor;
    if (text.length <= MAX_DESC) return text;
    return text.slice(0, MAX_DESC).replace(/[\s,;:(]+\S*$/, "") + ".";
  }

  function bullets(arr) { return arr.map(function (x) { return "- " + x; }).join("\n"); }

  function skillMd(fw) {
    return [
      "---",
      "name: " + skillName(fw),
      "description: " + JSON.stringify(description(fw)), // a JSON string is a valid quoted YAML scalar
      "---",
      "",
      "# " + fw.name + " presentations",
      "",
      "**" + fw.tagline + "**",
      "",
      fw.summary,
      "",
      "Origin: " + fw.origin + ".",
      "",
      "## When to use it",
      "",
      "- Best for: " + fw.bestFor,
      "- Avoid when: " + fw.avoidWhen,
      "",
      "If the request falls under \"Avoid when\", say so before continuing and let the user decide.",
      "",
      "## Get the brief",
      "",
      "Take what you can from the conversation and any attached material. Ask once, in a single message, for whatever is still missing:",
      "",
      bullets(P.FIELDS.map(function (f) { return f.label; })),
      "",
      "If the user wants you to go ahead without some of these, choose sensible values and list them as assumptions.",
      "",
      "## Required structure (follow this order)",
      "",
      P.stageList(fw),
      "",
      "## Framework rules",
      "",
      bullets(fw.rules),
      "",
      "## Tips",
      "",
      bullets(fw.tips),
      "",
      "## Pitfalls to avoid",
      "",
      bullets(fw.pitfalls),
      "",
      "## Process",
      "",
      "1. Write a 3–5 sentence storyline that maps the user's content onto each stage.",
      "2. Produce the slides, labelling each with its stage. If you have a tool that creates slide files and the user wants one, build the file; otherwise reply in Markdown.",
      "3. List the assumptions you made and any data or assets you still need.",
      "",
      "To review an existing deck instead, map each slide to a stage, then report missing, out-of-order or unmapped slides and any broken rules, with a fix for each.",
      "",
      "## Output format for each slide",
      "",
      P.SLIDE_FORMAT.join("\n"),
      "",
      "## Quality checklist (verify before answering)",
      "",
      bullets(P.CHECKS),
      "- Content is tailored to the audience and fits the time available.",
      "",
      "## Example",
      "",
      "For a worked slide-by-slide outline, read [references/example-outline.md](references/example-outline.md). It shows the shape of a good answer; never reuse its facts or numbers.",
      ""
    ].join("\n");
  }

  function exampleMd(fw) {
    var ex = fw.example;
    return [
      "# Example: " + ex.title,
      "",
      ex.scenario,
      "",
      ex.brief,
      "",
      "This is an illustration. Its company, facts and numbers are not real data.",
      ""
    ].concat(ex.slides.map(function (s, i) {
      var st = fw.structure[s.s];
      return [
        "## Slide " + (i + 1) + (st ? ", " + st.name : ""),
        "",
        "- **Title**: " + s.title,
      ].concat(s.points.length ? ["- **On-slide points**:"].concat(s.points.map(function (p) { return "  - " + p; })) : [], [
        "- **Visual**: " + s.visual,
        "- **Speaker notes**: " + s.say,
        ""
      ]).join("\n");
    })).join("\n");
  }

  function files(fw) {
    var dir = skillName(fw) + "/";
    return [
      { path: dir + "SKILL.md", text: skillMd(fw) },
      { path: dir + "references/example-outline.md", text: exampleMd(fw) }
    ];
  }

  /* ── Minimal zip writer (stored, no compression) so the site stays dependency-free ── */
  var CRC = [];
  for (var n = 0; n < 256; n++) {
    var c = n;
    for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    CRC[n] = c >>> 0;
  }
  function crc32(bytes) {
    var crc = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) crc = CRC[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }

  // Little-endian record: each field is [value, byteLength].
  function record(fields) {
    var out = [];
    fields.forEach(function (f) { for (var i = 0; i < f[1]; i++) out.push((f[0] >>> (8 * i)) & 0xff); });
    return new Uint8Array(out);
  }

  function zip(entries) {
    var enc = new TextEncoder(), local = [], central = [], offset = 0, centralSize = 0, d = new Date();
    var time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    var date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();

    entries.forEach(function (e) {
      var name = enc.encode(e.path), data = enc.encode(e.text);
      // version needed, flags (UTF-8 names), method, time, date, crc, sizes, name length, extra length
      var common = [[20, 2], [0x0800, 2], [0, 2], [time, 2], [date, 2], [crc32(data), 4], [data.length, 4], [data.length, 4], [name.length, 2], [0, 2]];
      var head = record([[0x04034b50, 4]].concat(common));
      // central directory adds: comment length, disk, internal attrs, external attrs, local header offset
      var cd = record([[0x02014b50, 4], [20, 2]].concat(common, [[0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]]));
      local.push(head, name, data);
      central.push(cd, name);
      offset += head.length + name.length + data.length;
      centralSize += cd.length + name.length;
    });

    var end = record([[0x06054b50, 4], [0, 2], [0, 2], [entries.length, 2], [entries.length, 2], [centralSize, 4], [offset, 4], [0, 2]]);
    var parts = local.concat(central, [end]);
    var out = new Uint8Array(offset + centralSize + end.length), at = 0;
    parts.forEach(function (p) { out.set(p, at); at += p.length; });
    return out;
  }

  window.PFSkill = {
    name: skillName,
    files: files,
    build: function (fw) { return zip(files(fw)); }
  };
})();
