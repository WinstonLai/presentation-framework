#!/usr/bin/env node
/* Validates assets/js/data.js and sanity-checks wizard rankings. Usage: node scripts/validate.js */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const ctx = { window: {}, console, TextEncoder };
ctx.window.matchMedia = () => ({ matches: false });
vm.createContext(ctx);
for (const f of ["data.js", "examples.js", "diagrams.js", "slides.js"]) vm.runInContext(fs.readFileSync(path.join(root, "assets/js", f), "utf8"), ctx);
// Minimal stubs so wizard/prompt modules can load headless.
ctx.window.PFUI = { byId: id => ctx.window.PF.FRAMEWORKS.find(f => f.id === id) };
vm.runInContext(fs.readFileSync(path.join(root, "assets/js/prompt.js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(root, "assets/js/skill.js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(root, "assets/js/wizard.js"), "utf8"), ctx);

const PF = ctx.window.PF;
const errors = [];
const REQ = ["id", "name", "category", "origin", "tagline", "summary", "goals", "audiences", "diagram", "structure", "bestFor", "avoidWhen", "tips", "pitfalls", "rules", "scores", "example"];
const ids = new Set();
for (const fw of PF.FRAMEWORKS) {
  for (const k of REQ) if (fw[k] === undefined || fw[k] === "") errors.push(`${fw.id}: missing ${k}`);
  if (ids.has(fw.id)) errors.push(`duplicate id ${fw.id}`);
  ids.add(fw.id);
  if (!PF.CATEGORIES[fw.category]) errors.push(`${fw.id}: unknown category ${fw.category}`);
  for (const c of PF.CRITERIA) {
    const v = fw.scores[c.id];
    if (!Number.isInteger(v) || v < 1 || v > 5) errors.push(`${fw.id}: bad score ${c.id}=${v}`);
  }
  if (!fw.example.slides || fw.example.slides.length < 5) errors.push(`${fw.id}: example needs ≥5 slides`);
  for (const k of ["title", "company", "scenario", "brief"]) if (!fw.example[k]) errors.push(`${fw.id}: example missing ${k}`);
  fw.example.slides.forEach((s, i) => {
    const at = `${fw.id} slide ${i + 1}`;
    for (const k of ["title", "points", "visual", "say"]) if (!s[k]) errors.push(`${at}: missing ${k}`);
    if (!Number.isInteger(s.s) || s.s < -1 || s.s >= fw.structure.length) errors.push(`${at}: bad stage index ${s.s}`);
    if (s.s === -1 && !s.label) errors.push(`${at}: needs a label when not tied to a stage`);
    if (s.layout && !ctx.window.PFSlides.layouts.includes(s.layout)) errors.push(`${at}: unknown layout ${s.layout}`);
    if (!s.v && s.layout !== "statement") errors.push(`${at}: missing visual data`);
    try {
      if (/undefined|NaN|\[object|\*\*/.test(ctx.window.PFSlides.slide(fw, i))) errors.push(`${at}: broken slide markup`);
    } catch (e) { errors.push(`${at}: ${e.message}`); }
  });
  const svg = ctx.window.PFDiagrams.render(fw);
  if (!svg.startsWith("<svg") || svg.includes("undefined") || svg.includes("NaN")) errors.push(`${fw.id}: diagram render problem`);
  const prompt = ctx.window.PFPrompt.buildPrompt(fw, { topic: "T", audience: "A", goal: "G", duration: "D", slideCount: "N", keyMessage: "K", context: "C" });
  const left = prompt.match(/\{\{\w+\}\}|\[(topic|audience|goal|duration|slideCount|keyMessage|context)\]/g);
  if (left) errors.push(`${fw.id}: unfilled placeholders ${left.join(",")}`);
  // Agent Skills spec: name is lowercase/digits/single hyphens and matches the folder; description stays within claude.ai's 200.
  const name = ctx.window.PFSkill.name(fw);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) errors.push(`${fw.id}: invalid skill name ${name}`);
  const md = ctx.window.PFSkill.files(fw)[0];
  if (md.path !== `${name}/SKILL.md`) errors.push(`${fw.id}: skill folder must match its name`);
  const front = md.text.match(/^---\nname: (.+)\ndescription: (".*")\n---\n/);
  if (!front || front[1] !== name || JSON.parse(front[2]).length > 200) errors.push(`${fw.id}: bad skill frontmatter`);
  for (const f of ctx.window.PFSkill.files(fw)) if (/undefined|NaN|\{\{/.test(f.text)) errors.push(`${fw.id}: broken text in ${f.path}`);
}
for (const q of PF.WIZARD) for (const o of q.options) for (const k of Object.keys(o.w)) if (!PF.CRITERIA.find(c => c.id === k)) errors.push(`wizard ${q.id}.${o.id}: unknown criterion ${k}`);

// Persona sanity checks: expected framework must appear in the top 3.
const personas = [
  { name: "Exec decision, 5 min", a: { goal: "decide", audience: "exec", time: "short", stance: "aligned", tone: "analytical", data: "some" }, expect: ["bluf", "pyramid", "scqa"] },
  { name: "Investor pitch", a: { goal: "pitch", audience: "investor", time: "short", stance: "skeptical", tone: "balanced", data: "some" }, expect: ["pitch-deck"] },
  { name: "Inspire general audience", a: { goal: "inspire", audience: "general", time: "long", stance: "neutral", tone: "emotional", data: "light" }, expect: ["sparkline", "golden-circle", "heros-journey"] },
  { name: "Technical teaching", a: { goal: "teach", audience: "technical", time: "long", stance: "neutral", tone: "analytical", data: "heavy" }, expect: ["assertion-evidence", "4mat"] },
  { name: "Team status report", a: { goal: "report", audience: "team", time: "mid", stance: "aligned", tone: "balanced", data: "some" }, expect: ["what-so-what", "past-present-future", "star"] },
  { name: "Sell to customers", a: { goal: "persuade", audience: "customers", time: "short", stance: "neutral", tone: "emotional", data: "light" }, expect: ["pas", "aida", "bab", "monroe"] }
];
for (const p of personas) {
  const r = ctx.window.PFWizard.score(p.a);
  const top = r.slice(0, 3).map(x => `${x.fw.id}(${x.pct}%)`);
  const ok = r.slice(0, 3).some(x => p.expect.includes(x.fw.id));
  console.log(`${ok ? "✓" : "✗"} ${p.name}: ${top.join(", ")}`);
  if (!ok) errors.push(`persona "${p.name}" expected one of ${p.expect} in top 3`);
}

console.log(`${PF.FRAMEWORKS.length} frameworks, ${PF.FRAMEWORKS.reduce((a, f) => a + f.example.slides.length, 0)} example slides`);
if (errors.length) { console.error("\n" + errors.join("\n")); process.exit(1); }
console.log("All checks passed.");
