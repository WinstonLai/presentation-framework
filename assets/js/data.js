/* Presentation Frameworks: single source of truth.
 * To add a framework: append one object to FRAMEWORKS (see README for the field reference).
 */
(function () {
  "use strict";

  // Evaluation criteria. Every framework scores 1–5 on each.
  var CRITERIA = [
    { id: "decision",   label: "Drives a decision",   group: "Outcome" },
    { id: "persuasion", label: "Persuasion",          group: "Outcome" },
    { id: "emotion",    label: "Emotional pull",      group: "Outcome" },
    { id: "teaching",   label: "Teaching / learning", group: "Outcome" },
    { id: "clarity",    label: "Logical clarity",     group: "Style" },
    { id: "data",       label: "Handles dense data",  group: "Style" },
    { id: "exec",       label: "Executives",          group: "Audience" },
    { id: "technical",  label: "Technical experts",   group: "Audience" },
    { id: "general",    label: "General public",      group: "Audience" },
    { id: "investor",   label: "Investors / buyers",  group: "Audience" },
    { id: "short",      label: "Short slot (≤10 min)", group: "Length" },
    { id: "long",       label: "Long slot (30+ min)", group: "Length" },
    { id: "ease",       label: "Easy to apply",       group: "Effort" }
  ];

  var ORDER = CRITERIA.map(function (c) { return c.id; });
  // s(decision, persuasion, emotion, teaching, clarity, data, exec, technical, general, investor, short, long, ease)
  function s() {
    var o = {};
    for (var i = 0; i < ORDER.length; i++) o[ORDER[i]] = arguments[i];
    return o;
  }

  var CATEGORIES = {
    executive: { label: "Executive & decisions", color: "var(--c1)" },
    persuade:  { label: "Persuasion & sales",    color: "var(--c2)" },
    story:     { label: "Storytelling & vision", color: "var(--c3)" },
    teach:     { label: "Teaching & informing",  color: "var(--c4)" },
    report:    { label: "Reporting & updates",   color: "var(--c5)" },
    pitch:     { label: "Pitching",              color: "var(--c6)" }
  };

  var FRAMEWORKS = [
    /* ───────────── Executive & decisions ───────────── */
    {
      id: "pyramid",
      name: "Pyramid Principle",
      category: "executive",
      origin: "Barbara Minto, McKinsey (1970s)",
      tagline: "Lead with the answer, then support it with grouped arguments.",
      summary: "Start with the governing thought (your answer or recommendation), then give 3–5 key arguments that support it, each backed by data. Every level summarises the ideas grouped below it, so a busy reader can stop at any depth and still have the point.",
      goals: ["decide", "inform", "report"],
      audiences: ["exec", "team"],
      diagram: { type: "pyramid" },
      structure: [
        { name: "Governing thought", purpose: "The single answer or recommendation, stated up front.", slides: "1 slide: the answer as a full-sentence headline." },
        { name: "Key line", purpose: "3–5 mutually exclusive, collectively exhaustive (MECE) arguments that prove it.", slides: "1 overview slide listing the arguments." },
        { name: "Supporting data", purpose: "Evidence for each argument: facts, analysis, examples.", slides: "1–2 slides per argument, each headline a claim." },
        { name: "Next steps", purpose: "What you need from the audience.", slides: "1 slide: decision and owners." }
      ],
      bestFor: "Board updates, steering committees, recommendations to senior leaders who want the bottom line first.",
      avoidWhen: "The audience is hostile to the conclusion and must be led there gradually, or the talk is meant to inspire.",
      tips: ["Write every slide title as a full-sentence claim; reading the titles alone should tell the story.", "Check that arguments are MECE: no overlaps, no gaps.", "Put detailed data in the appendix and keep it ready for questions."],
      pitfalls: ["Burying the answer on slide 12.", "Arguments that overlap or are really the same point.", "Topic titles like \"Market\" instead of claims like \"The market is growing 18% a year\"."],
      rules: ["Slide 1 states the recommendation as a one-sentence headline.", "Group supporting arguments into 3–5 MECE pillars; one section per pillar.", "Every slide title is an action title (a complete-sentence claim), never a topic label.", "Within each pillar, order evidence from strongest to weakest.", "End with an explicit decision request and next steps; move detail to an appendix."],
      scores: s(5, 4, 1, 3, 5, 5, 5, 4, 2, 4, 4, 4, 3),
      example: {
        title: "Recommend entering the Southeast Asian market",
        scenario: "Strategy team presenting to the executive committee (15 min).",
        slides: [
          { s: 0, title: "We should enter Vietnam and Indonesia in Q3 to capture $40M by 2028", content: "Recommendation, investment ask ($6M), and expected return.", visual: "Big-number headline with three supporting icons" },
          { s: 1, title: "Three reasons support entry now", content: "1) Demand is surging 2) We have a cost advantage 3) The competitive window is closing.", visual: "Three-pillar diagram" },
          { s: 2, title: "Demand for our category is growing 22% a year in both markets", content: "Market sizing, growth drivers, customer survey results.", visual: "Bar chart of market size, 2022–2028" },
          { s: 2, title: "Our cost-to-serve is 30% below local competitors", content: "Unit economics comparison, supply chain leverage.", visual: "Waterfall chart" },
          { s: 2, title: "Two global rivals plan entry in 2027, so the window is 18 months", content: "Competitive intel, timing risk.", visual: "Timeline with competitor milestones" },
          { s: 2, title: "Risks are manageable with a phased rollout", content: "Regulatory, FX, talent; mitigations for each.", visual: "Risk matrix (likelihood × impact)" },
          { s: 3, title: "Decision needed today: approve $6M phase-1 budget", content: "Owners, milestones, next checkpoint.", visual: "Gantt-style roadmap" }
        ]
      }
    },
    {
      id: "scqa",
      name: "SCQA",
      category: "executive",
      origin: "Barbara Minto, from the Pyramid Principle",
      tagline: "Situation → Complication → Question → Answer.",
      summary: "A short narrative introduction that earns attention before the answer. Describe the stable situation everyone agrees on, introduce the complication that disrupts it, raise the question it creates, then answer it. It works as an opening for the Pyramid Principle or as a whole short deck.",
      goals: ["decide", "inform", "persuade"],
      audiences: ["exec", "team", "customers"],
      diagram: { type: "steps", labels: ["Situation", "Complication", "Question", "Answer"] },
      structure: [
        { name: "Situation", purpose: "The undisputed context the audience already accepts.", slides: "1 slide." },
        { name: "Complication", purpose: "What changed or what's at risk, creating tension.", slides: "1–2 slides with evidence." },
        { name: "Question", purpose: "The question the complication raises (can be implicit).", slides: "1 slide or a transition line." },
        { name: "Answer", purpose: "Your recommendation and its support.", slides: "Remaining slides, pyramid-style." }
      ],
      bestFor: "Problem-solving proposals, consulting readouts, memos, and the opening 60 seconds of any business talk.",
      avoidWhen: "There is no real tension, or the audience needs a step-by-step tutorial.",
      tips: ["Keep the Situation short; it should prompt nods, not debate.", "Make the Complication concrete: numbers, deadlines, customer quotes.", "Frame the Question exactly as the decision-maker would ask it."],
      pitfalls: ["A Situation so long the audience disengages.", "A Complication that isn't really a problem.", "An Answer that doesn't address the Question asked."],
      rules: ["Open with a Situation slide containing only facts the audience already agrees with.", "Follow with 1–2 Complication slides that quantify what changed or what is at stake.", "State the key Question explicitly as a slide title or transition.", "Answer it directly, then support the answer with 2–4 evidence slides.", "Keep the S-C-Q part under 25% of the deck."],
      scores: s(5, 4, 3, 3, 5, 4, 5, 4, 3, 4, 5, 3, 4),
      example: {
        title: "Fix customer churn in the SMB segment",
        scenario: "Product lead briefing the leadership team (10 min).",
        slides: [
          { s: 0, title: "SMB customers have been our fastest-growing segment for three years", content: "Situation: 45% of new ARR, strong NPS.", visual: "Growth line chart" },
          { s: 1, title: "But churn doubled to 4.1% a month since the pricing change", content: "Complication: cohort data, churn reasons.", visual: "Cohort retention curves with the inflection highlighted" },
          { s: 1, title: "At this rate we lose $3.2M ARR by year end", content: "Complication: financial impact.", visual: "Projected ARR gap" },
          { s: 2, title: "How do we stop the churn without reversing the price increase?", content: "The Question.", visual: "Single question on a clean slide" },
          { s: 3, title: "Introduce a Starter tier and an onboarding concierge", content: "Answer with expected impact.", visual: "Before/after pricing table" },
          { s: 3, title: "Pilots cut churn 40% in six weeks", content: "Evidence from A/B test.", visual: "A/B result bars" },
          { s: 3, title: "Approve rollout to all SMB accounts in January", content: "Ask, timeline, owners.", visual: "Three-step roadmap" }
        ]
      }
    },
    {
      id: "bluf",
      name: "BLUF",
      category: "executive",
      origin: "U.S. military communication",
      tagline: "Bottom Line Up Front: conclusion, then only the essential background.",
      summary: "Put the conclusion, request, or decision in the very first sentence or slide. Follow with the minimum context needed to act on it. It's built for audiences with very little time who may only hear the first minute.",
      goals: ["decide", "report", "inform"],
      audiences: ["exec", "team"],
      diagram: { type: "funnel", labels: ["Bottom line", "Key facts", "Background", "Details"] },
      structure: [
        { name: "Bottom line", purpose: "The decision, request, or conclusion in one sentence.", slides: "1 slide." },
        { name: "Key facts", purpose: "The 2–3 facts that justify it.", slides: "1 slide." },
        { name: "Background", purpose: "Only the context needed to act.", slides: "1–2 slides." },
        { name: "Details / appendix", purpose: "Reference material for questions.", slides: "Appendix." }
      ],
      bestFor: "Status escalations, decision requests, 5-minute slots, incident reports, async decks read on a phone.",
      avoidWhen: "The conclusion will trigger resistance without context, or you need an emotional journey.",
      tips: ["Test it: if the meeting ended after slide 1, would they know what to do?", "Use explicit labels like \"Decision needed\" or \"FYI only\".", "Quantify the bottom line where possible."],
      pitfalls: ["Starting with background \"to set the scene\".", "A vague bottom line (\"We have some concerns\").", "Too many slides after the bottom line."],
      rules: ["Slide 1 title: the bottom line (decision, request, or conclusion) in one sentence, with a label like DECISION NEEDED or FYI.", "Slide 2: the 2–3 key facts that justify it, as bullets with numbers.", "Use at most 2 background slides; cut anything not needed to act.", "Put all supporting detail in an appendix.", "Keep the main deck to 5 slides or fewer."],
      scores: s(5, 3, 1, 2, 5, 3, 5, 4, 2, 3, 5, 2, 5),
      example: {
        title: "Delay the mobile app launch by two weeks",
        scenario: "Engineering manager escalating to the VP (5 min).",
        slides: [
          { s: 0, title: "DECISION NEEDED: Move mobile launch from Mar 3 to Mar 17", content: "Reason in one line: critical payment bug on Android 14.", visual: "Bold headline, old vs new date" },
          { s: 1, title: "Three facts behind the recommendation", content: "Bug affects 18% of Android users; fix ETA 8 days; app store review 4 days.", visual: "Three numbered stat callouts" },
          { s: 2, title: "Impact of delaying is small; impact of shipping is high", content: "Delay costs ~$20K in campaign rescheduling; shipping risks a 1-star wave.", visual: "Side-by-side cost comparison" },
          { s: 0, title: "What we need from you by Friday", content: "Approval and marketing alignment.", visual: "Checklist" },
          { s: 3, title: "Appendix: bug details and test plan", content: "Technical root cause, QA matrix.", visual: "Table" }
        ]
      }
    },
    {
      id: "what-so-what",
      name: "What? So What? Now What?",
      category: "executive",
      origin: "Rolfe et al. reflective model (2001), adopted for business briefings",
      tagline: "Facts → their meaning → the action they call for.",
      summary: "Three simple moves that turn information into action. What: the facts or findings. So what: why they matter to this audience. Now what: the action, decision, or next step. It keeps data-heavy updates from becoming data dumps.",
      goals: ["report", "inform", "decide"],
      audiences: ["exec", "team", "technical"],
      diagram: { type: "steps", labels: ["What?", "So what?", "Now what?"] },
      structure: [
        { name: "What?", purpose: "The facts, findings, or results — neutral and clear.", slides: "1–3 slides." },
        { name: "So what?", purpose: "Interpretation: implications, risks, opportunities for this audience.", slides: "1–2 slides." },
        { name: "Now what?", purpose: "Recommended actions, owners, and timing.", slides: "1–2 slides." }
      ],
      bestFor: "Research readouts, analytics findings, retrospectives, monthly metric reviews.",
      avoidWhen: "You need a long persuasive argument or rich storytelling.",
      tips: ["For every chart, write its So What in the title.", "Spend more time on So What than What; that's where the value is.", "Make each Now What specific: owner, date, measurable outcome."],
      pitfalls: ["Stopping at What, which becomes a data dump.", "A So What that only restates the data.", "A Now What with no owner."],
      rules: ["Organise the deck in three labelled sections: What?, So What?, Now What?.", "What? slides present facts neutrally, with one clear chart each.", "So What? slides interpret those facts for the audience: impact, risk, opportunity.", "Now What? slides list actions with owner, deadline, and success metric.", "Each chart title should state its implication, not describe the chart."],
      scores: s(4, 3, 2, 3, 5, 5, 4, 5, 3, 3, 5, 3, 5),
      example: {
        title: "Q2 user research findings on onboarding",
        scenario: "UX researcher presenting to the product squad (15 min).",
        slides: [
          { s: 0, title: "What we did: 24 interviews and 1,200 survey responses", content: "Method, sample, timing.", visual: "Method icons with sample sizes" },
          { s: 0, title: "What we found: 62% abandon at the data-import step", content: "Funnel and top quotes.", visual: "Funnel chart with the drop-off highlighted" },
          { s: 0, title: "What we found: users expect templates, not a blank canvas", content: "Theme frequency and quotes.", visual: "Quote cards" },
          { s: 1, title: "So what: import friction costs ~900 activations a month", content: "Revenue impact estimate.", visual: "Impact calculation" },
          { s: 1, title: "So what: the template gap is also our top competitive weakness", content: "Competitor comparison.", visual: "Feature comparison grid" },
          { s: 2, title: "Now what: three experiments for Q3", content: "Guided import, starter templates, progress checklist; owners and metrics.", visual: "Experiment cards with owner avatars" }
        ]
      }
    },
    {
      id: "options",
      name: "Options & Recommendation",
      category: "executive",
      origin: "Classic consulting / business-case structure",
      tagline: "Frame the choice, compare options on agreed criteria, recommend one.",
      summary: "Define the decision and the criteria that matter, lay out 2–4 realistic options (including doing nothing), evaluate each against those criteria, and recommend one with its risks. Showing the options makes the recommendation more credible.",
      goals: ["decide", "persuade"],
      audiences: ["exec", "technical", "team"],
      diagram: { type: "split3", labels: ["Option A", "Option B", "Option C"] },
      structure: [
        { name: "Decision & criteria", purpose: "What must be decided and how options will be judged.", slides: "1–2 slides." },
        { name: "Options", purpose: "2–4 realistic alternatives, including the status quo.", slides: "1 slide per option." },
        { name: "Evaluation", purpose: "Side-by-side comparison against the criteria.", slides: "1 matrix slide." },
        { name: "Recommendation", purpose: "Preferred option, rationale, risks, and next steps.", slides: "1–2 slides." }
      ],
      bestFor: "Technology selection, build vs buy, vendor choices, architecture decisions, budget trade-offs.",
      avoidWhen: "There is really only one viable option, or the decision is already made.",
      tips: ["Agree on the criteria before revealing the options.", "Always include \"do nothing\" as a baseline.", "Be fair to the options you don't recommend; it builds trust."],
      pitfalls: ["Straw-man options that make the choice look rigged.", "Criteria chosen after the fact to favour one option.", "No weighting, so all criteria look equally important."],
      rules: ["Open with the decision to be made and the weighted criteria.", "Present 2–4 options, including do-nothing, one slide each, with pros and cons.", "Include a comparison matrix slide that scores every option against every criterion.", "Recommend one option and state the deciding factors.", "Close with risks, mitigations, and the decision request."],
      scores: s(5, 4, 1, 3, 5, 5, 5, 5, 2, 4, 3, 4, 4),
      example: {
        title: "Choose a data warehouse platform",
        scenario: "Data platform lead presenting to the CTO and finance (20 min).",
        slides: [
          { s: 0, title: "We must choose a warehouse by June to meet the analytics roadmap", content: "Context and deadline.", visual: "Timeline" },
          { s: 0, title: "Five criteria, weighted by stakeholder input", content: "Cost 30%, performance 25%, ecosystem 20%, governance 15%, migration effort 10%.", visual: "Weighted criteria bar" },
          { s: 1, title: "Option A: stay on the on-prem cluster", content: "Pros, cons, cost.", visual: "Option card" },
          { s: 1, title: "Option B: Cloud warehouse X", content: "Pros, cons, cost.", visual: "Option card" },
          { s: 1, title: "Option C: Lakehouse platform Y", content: "Pros, cons, cost.", visual: "Option card" },
          { s: 2, title: "Option C scores highest on four of five criteria", content: "Weighted scoring.", visual: "Heatmap comparison matrix" },
          { s: 3, title: "Recommendation: Option C, with a 3-month phased migration", content: "Rationale, risks, mitigations.", visual: "Roadmap with risk callouts" },
          { s: 3, title: "Decision needed: approve PoC budget of $80K", content: "Next steps.", visual: "Checklist" }
        ]
      }
    },

    /* ───────────── Persuasion & sales ───────────── */
    {
      id: "monroe",
      name: "Monroe's Motivated Sequence",
      category: "persuade",
      origin: "Alan H. Monroe, Purdue University (1930s)",
      tagline: "Attention → Need → Satisfaction → Visualization → Action.",
      summary: "A five-step persuasive structure based on how people move toward action. Grab attention, establish a need the audience feels, offer your solution, help them picture the future with and without it, then ask for a specific action.",
      goals: ["persuade", "inspire"],
      audiences: ["general", "customers", "team"],
      diagram: { type: "steps", labels: ["Attention", "Need", "Satisfaction", "Visualize", "Action"] },
      structure: [
        { name: "Attention", purpose: "Hook: a startling fact, story, or question.", slides: "1 slide." },
        { name: "Need", purpose: "Show the problem is real and affects the audience.", slides: "1–3 slides." },
        { name: "Satisfaction", purpose: "Present your solution and how it meets the need.", slides: "2–3 slides." },
        { name: "Visualization", purpose: "Paint the future with the solution (and without it).", slides: "1–2 slides." },
        { name: "Action", purpose: "A specific, easy next step.", slides: "1 slide." }
      ],
      bestFor: "Internal change proposals, fundraising appeals, sales talks, policy advocacy, motivational speeches.",
      avoidWhen: "The audience wants the answer immediately (executives on a tight agenda) or the talk is purely informative.",
      tips: ["Make the Need personal to this audience, not abstract.", "Use both positive and negative visualization for contrast.", "Make the Action concrete and doable today."],
      pitfalls: ["A weak hook that opens with an agenda.", "Rushing the Need, so the solution feels unnecessary.", "A vague call to action (\"think about it\")."],
      rules: ["Slide 1 is a hook: a striking statistic, short story, or provocative question. No agenda slide.", "Need slides make the problem tangible for this specific audience, with evidence.", "Satisfaction slides present the solution and show how it resolves each aspect of the need.", "Visualization slides contrast the future with the solution against the future without it.", "Final slide is a single, specific call to action."],
      scores: s(3, 5, 4, 2, 4, 2, 3, 2, 5, 4, 4, 4, 4),
      example: {
        title: "Adopt a four-day work week pilot",
        scenario: "HR director at a company all-hands (15 min).",
        slides: [
          { s: 0, title: "Last year, 1 in 3 of us considered quitting", content: "Attention: internal survey stat.", visual: "Large number over a team photo" },
          { s: 1, title: "Burnout is costing us talent and money", content: "Need: attrition rate, replacement cost $1.2M.", visual: "Rising attrition chart" },
          { s: 1, title: "And it's getting worse in our most critical teams", content: "Need: engineering and support data.", visual: "Team heatmap" },
          { s: 2, title: "A 32-hour week, with no pay cut, for 6 months", content: "Satisfaction: how the pilot works.", visual: "Weekly calendar comparison" },
          { s: 2, title: "Companies that tried it kept productivity and cut sick days 65%", content: "Satisfaction: external evidence.", visual: "Case-study logos with stats" },
          { s: 3, title: "Imagine next summer: full teams, fresh energy", content: "Visualization: positive and negative futures.", visual: "Split image: thriving vs depleted" },
          { s: 4, title: "Sign up your team for the pilot by Oct 15", content: "Action: link and QR code.", visual: "QR code and deadline" }
        ]
      }
    },
    {
      id: "pas",
      name: "Problem–Agitate–Solve",
      category: "persuade",
      origin: "Direct-response copywriting (Dan Kennedy and others)",
      tagline: "Name the pain, make it felt, then relieve it.",
      summary: "State a problem the audience has, agitate it by showing its consequences and emotional cost, then present your solution as the relief. It's short and emotionally direct, and works well for sales and product launches.",
      goals: ["persuade"],
      audiences: ["customers", "general", "investor"],
      diagram: { type: "arc3", labels: ["Problem", "Agitate", "Solve"] },
      structure: [
        { name: "Problem", purpose: "Name a specific pain the audience recognises.", slides: "1 slide." },
        { name: "Agitate", purpose: "Amplify consequences: cost, frustration, risk of inaction.", slides: "1–3 slides." },
        { name: "Solve", purpose: "Introduce the solution, proof, and next step.", slides: "2–4 slides." }
      ],
      bestFor: "Sales demos, product launches, short pitches, marketing webinars.",
      avoidWhen: "The audience is analytical and sceptical of emotional framing, or the problem is minor.",
      tips: ["Use the customer's own words for the problem.", "Agitate with real stories or data, not exaggeration.", "Show proof (testimonials, metrics) in the Solve section."],
      pitfalls: ["Over-agitating until it feels manipulative.", "A solution that doesn't map to the agitated pains.", "No proof."],
      rules: ["Slide 1 names one specific problem in the audience's language.", "Agitate slides quantify consequences and include a relatable story or quote.", "Solve slides map each pain to a feature or benefit of the solution.", "Include at least one proof slide (testimonial, metric, case study).", "End with a clear next step and low-friction offer."],
      scores: s(3, 5, 4, 1, 3, 2, 3, 2, 4, 4, 5, 2, 5),
      example: {
        title: "Launch of an automated expense tool",
        scenario: "Sales webinar for finance managers (10 min).",
        slides: [
          { s: 0, title: "Month-end close still takes your team 9 days", content: "Problem: industry benchmark.", visual: "Calendar with 9 days crossed out" },
          { s: 1, title: "That's 300 hours a quarter chasing receipts", content: "Agitate: time and cost math.", visual: "Stacked hours chart" },
          { s: 1, title: "\"I spend my weekends reconciling spreadsheets\"", content: "Agitate: customer quote, error risk, audit exposure.", visual: "Quote with photo" },
          { s: 2, title: "Meet AutoExpense: receipts matched in seconds", content: "Solve: how it works in 3 steps.", visual: "3-step product flow" },
          { s: 2, title: "Customers close in 3 days, not 9", content: "Solve: proof from case studies.", visual: "Before/after bar chart" },
          { s: 2, title: "Start a free 30-day trial today", content: "Offer and next step.", visual: "CTA button mockup" }
        ]
      }
    },
    {
      id: "aida",
      name: "AIDA",
      category: "persuade",
      origin: "E. St. Elmo Lewis (1898), advertising",
      tagline: "Attention → Interest → Desire → Action.",
      summary: "The classic marketing funnel turned into a talk. Capture attention, build interest with relevant information, turn interest into desire by showing benefits and proof, then prompt action. Each step narrows the audience toward commitment.",
      goals: ["persuade", "pitch"],
      audiences: ["customers", "general", "investor"],
      diagram: { type: "funnel", labels: ["Attention", "Interest", "Desire", "Action"] },
      structure: [
        { name: "Attention", purpose: "A bold opener that stops the scroll.", slides: "1 slide." },
        { name: "Interest", purpose: "Relevant facts or insights that make them lean in.", slides: "1–3 slides." },
        { name: "Desire", purpose: "Benefits, proof, and an emotional connection: \"I want this\".", slides: "2–3 slides." },
        { name: "Action", purpose: "One clear, urgent call to action.", slides: "1 slide." }
      ],
      bestFor: "Marketing presentations, product pitches, conference sponsor talks, landing-page-style decks.",
      avoidWhen: "The goal is a nuanced decision among options or a deep technical review.",
      tips: ["Lead Desire with benefits, not features.", "Add urgency or scarcity to Action, honestly.", "Use social proof to bridge Interest and Desire."],
      pitfalls: ["A clickbait attention grab that doesn't connect to the topic.", "A feature list instead of desire.", "Several competing calls to action."],
      rules: ["Slide 1: a bold attention hook (surprising stat, image, or question).", "Interest slides: 1–3 insights that are relevant and new to the audience.", "Desire slides: benefits over features, social proof, and an emotional payoff.", "End with exactly one call to action that has a deadline or incentive."],
      scores: s(2, 5, 4, 2, 3, 2, 2, 2, 5, 4, 5, 2, 5),
      example: {
        title: "Sponsor talk: AI-powered support chatbot",
        scenario: "Conference vendor session (8 min).",
        slides: [
          { s: 0, title: "Your customers wait 11 hours for a reply. Your competitors answer in 11 seconds.", content: "Attention.", visual: "Two clocks side by side" },
          { s: 1, title: "68% of customers switch brands after one slow support experience", content: "Interest: research data.", visual: "Pie chart" },
          { s: 1, title: "Most tickets are the same 20 questions", content: "Interest: insight from 10M tickets.", visual: "Pareto chart" },
          { s: 2, title: "Resolve 70% of tickets instantly, 24/7", content: "Desire: benefits.", visual: "Product screenshot" },
          { s: 2, title: "Acme cut support costs 45% in 3 months", content: "Desire: case study.", visual: "Logo and metrics" },
          { s: 3, title: "Book a demo at booth 42 for 3 months free", content: "Action.", visual: "QR code" }
        ]
      }
    },
    {
      id: "bab",
      name: "Before–After–Bridge",
      category: "persuade",
      origin: "Copywriting formula",
      tagline: "Here's your world now, here's how it could be, here's how to get there.",
      summary: "Describe the audience's current world and its frustrations (Before), paint the improved world (After), then show your solution as the Bridge between them. It's a short transformation story, and the contrast does the persuading.",
      goals: ["persuade", "inspire"],
      audiences: ["customers", "team", "general"],
      diagram: { type: "bridge", labels: ["Before", "Bridge", "After"] },
      structure: [
        { name: "Before", purpose: "Today's reality and its pain.", slides: "1–2 slides." },
        { name: "After", purpose: "The desirable future state.", slides: "1–2 slides." },
        { name: "Bridge", purpose: "How your solution or plan gets them there.", slides: "2–3 slides." }
      ],
      bestFor: "Transformation programmes, product value stories, change management, case studies.",
      avoidWhen: "The audience needs detailed comparisons or rigorous data analysis.",
      tips: ["Make Before and After visually contrasting, side by side if possible.", "The After should be concrete: numbers, a day in the life.", "Keep the Bridge simple: 3 steps is ideal."],
      pitfalls: ["An After that is vague (\"better efficiency\").", "A Bridge that's too complex to believe.", "A Before that insults the audience's current choices."],
      rules: ["Open with Before: describe the audience's current situation and pain with specifics.", "Show After: a concrete, measurable picture of the improved state.", "Present the Bridge: your solution as 3 clear steps from Before to After.", "Use visually contrasting before/after slides, side by side where possible.", "Close with the first step across the bridge."],
      scores: s(3, 5, 4, 2, 4, 2, 3, 2, 4, 4, 5, 2, 5),
      example: {
        title: "Migrating the team to a shared design system",
        scenario: "Design lead pitching to product and engineering (10 min).",
        slides: [
          { s: 0, title: "Today: 14 button styles, 3 date pickers, and endless redlines", content: "Before: screenshots of inconsistency.", visual: "Collage of mismatched UI" },
          { s: 0, title: "Every feature costs ~2 extra days of UI rework", content: "Before: cost.", visual: "Time breakdown bar" },
          { s: 1, title: "Imagine: ship a new screen in hours, consistent by default", content: "After: concrete future.", visual: "Clean, unified UI mockup" },
          { s: 2, title: "Three steps to get there", content: "Bridge: audit, build core library, migrate top 10 screens.", visual: "Three-step bridge diagram" },
          { s: 2, title: "Start with the audit next sprint", content: "First step and owners.", visual: "Checklist" }
        ]
      }
    },
    {
      id: "psb",
      name: "Problem–Solution–Benefit",
      category: "persuade",
      origin: "Sales and business-proposal convention",
      tagline: "Here's the problem, here's what we'll do, here's what you get.",
      summary: "A rational, low-drama persuasive structure. Define the problem clearly, describe the proposed solution, then spell out the concrete benefits for the audience. It's less emotional than PAS and better suited to B2B and internal proposals.",
      goals: ["persuade", "decide"],
      audiences: ["exec", "customers", "team", "technical"],
      diagram: { type: "steps", labels: ["Problem", "Solution", "Benefit"] },
      structure: [
        { name: "Problem", purpose: "Clear, evidence-based problem statement.", slides: "1–2 slides." },
        { name: "Solution", purpose: "What you propose and how it works.", slides: "2–3 slides." },
        { name: "Benefit", purpose: "Measurable outcomes for this audience.", slides: "1–2 slides." }
      ],
      bestFor: "Internal proposals, B2B sales, grant applications, project kick-offs.",
      avoidWhen: "You need to inspire, or the audience must weigh several options.",
      tips: ["Quantify benefits in the audience's own metrics.", "Address \"how\" enough to be credible, not exhaustive.", "Mention costs and risks openly in Benefit."],
      pitfalls: ["A solution in search of a problem.", "Benefits that are features in disguise.", "Ignoring cost."],
      rules: ["Open with a clear, evidence-backed problem statement.", "Describe the solution and how it works in plain language, using at most 3 slides.", "Translate the solution into measurable benefits in the audience's own KPIs.", "Acknowledge cost and risk, then close with the ask."],
      scores: s(4, 4, 2, 2, 5, 3, 4, 4, 4, 4, 5, 3, 5),
      example: {
        title: "Proposal: self-service analytics portal",
        scenario: "BI team proposal to department heads (12 min).",
        slides: [
          { s: 0, title: "Data requests wait 6 days on average", content: "Problem: request backlog data.", visual: "Backlog trend chart" },
          { s: 0, title: "70% are repeat questions about the same 5 metrics", content: "Problem: root cause.", visual: "Request category breakdown" },
          { s: 1, title: "A self-service portal with certified dashboards", content: "Solution overview.", visual: "Portal mockup" },
          { s: 1, title: "How it works: certified data, guided filters, scheduled reports", content: "Solution detail.", visual: "Architecture sketch" },
          { s: 2, title: "Answers in minutes, 40% fewer tickets, analysts freed for deep work", content: "Benefits with numbers.", visual: "Three KPI tiles" },
          { s: 2, title: "Cost: 2 analysts × 1 quarter. Approve to start in Q2.", content: "Cost and ask.", visual: "Cost vs savings bar" }
        ]
      }
    },

    /* ───────────── Storytelling & vision ───────────── */
    {
      id: "heros-journey",
      name: "Hero's Journey (Customer as Hero)",
      category: "story",
      origin: "Joseph Campbell (1949); simplified for business by Donald Miller's StoryBrand",
      tagline: "Your audience is the hero; you are the guide.",
      summary: "Cast the audience (or customer) as the hero with a goal, facing a problem and a villain. You appear as the guide who has empathy and authority, gives them a plan, and calls them to act, helping them avoid failure and reach success. It turns a pitch into a story they can see themselves in.",
      goals: ["inspire", "persuade", "pitch"],
      audiences: ["general", "customers", "team"],
      diagram: { type: "arc", labels: ["Hero & goal", "Problem", "Guide", "Plan", "Call to action", "Success"] },
      structure: [
        { name: "Hero & goal", purpose: "Who the hero is and what they want.", slides: "1 slide." },
        { name: "Problem / villain", purpose: "External, internal, and philosophical problems.", slides: "1–2 slides." },
        { name: "Guide", purpose: "You: empathy and authority.", slides: "1 slide." },
        { name: "Plan", purpose: "A simple 3-step path.", slides: "1–2 slides." },
        { name: "Call to action", purpose: "Direct and transitional actions.", slides: "1 slide." },
        { name: "Stakes: failure vs success", purpose: "What's at risk and what the win looks like.", slides: "1–2 slides." }
      ],
      bestFor: "Keynotes, brand and product storytelling, change programmes, customer-facing vision talks.",
      avoidWhen: "Formal decision meetings, technical reviews, or audiences who want data first.",
      tips: ["Never make your company the hero.", "Name the villain, whether a frustration or an outdated way of working.", "Use a real customer story as the spine."],
      pitfalls: ["Making yourself the hero.", "Too many characters or sub-plots.", "Skipping the stakes, which leaves no tension."],
      rules: ["Cast the audience or a representative customer as the hero; the presenter or company is the guide.", "Introduce the hero's goal, then the problem/villain at external, internal, and philosophical levels.", "Show the guide's empathy (\"we understand\") and authority (proof, credentials).", "Present a simple 3-step plan.", "Include a clear call to action, and contrast the failure and success outcomes.", "Use a narrative visual (story arc) and real human images or quotes."],
      scores: s(2, 5, 5, 3, 2, 2, 2, 2, 5, 3, 3, 5, 3),
      example: {
        title: "Brand keynote for a personal finance app",
        scenario: "Product keynote at a user conference (20 min).",
        slides: [
          { s: 0, title: "Meet Maya: 29, ambitious, wants to buy her first home", content: "The hero and her goal.", visual: "Portrait with goal caption" },
          { s: 1, title: "But money feels confusing, and every app makes her feel behind", content: "Problem at three levels: external, internal, philosophical.", visual: "Three-layer problem graphic" },
          { s: 2, title: "We've been there too, and we've helped 2M people like Maya", content: "Guide: empathy and authority.", visual: "Founder photo and stats" },
          { s: 3, title: "The plan: connect, automate, grow", content: "Simple 3-step plan.", visual: "Three-step icons" },
          { s: 4, title: "Start your plan today in 5 minutes", content: "Call to action.", visual: "App screen with CTA" },
          { s: 5, title: "Without a plan: another year renting. With one: keys in hand.", content: "Failure vs success stakes.", visual: "Split image" },
          { s: 5, title: "Maya bought her home 18 months later", content: "Resolution and success.", visual: "Photo of keys" }
        ]
      }
    },
    {
      id: "sparkline",
      name: "Sparkline (What Is / What Could Be)",
      category: "story",
      origin: "Nancy Duarte, Resonate (2010)",
      tagline: "Alternate between today's reality and a better future, then end with the new bliss.",
      summary: "Duarte found that great speeches (MLK, Steve Jobs) move back and forth between what is and what could be. The repeated contrast creates tension and pulls the audience toward the future you describe. The talk opens with a call to adventure and ends on a vision of 'new bliss'.",
      goals: ["inspire", "persuade"],
      audiences: ["general", "team", "investor"],
      diagram: { type: "sparkline", labels: ["What is", "What could be"] },
      structure: [
        { name: "Beginning: What is", purpose: "Establish the familiar status quo.", slides: "1–2 slides." },
        { name: "Call to adventure", purpose: "The first contrast: what could be.", slides: "1 slide." },
        { name: "Middle: contrasts", purpose: "Alternate repeatedly between is and could be, raising tension.", slides: "4–8 slides." },
        { name: "Call to action", purpose: "What the audience must do.", slides: "1 slide." },
        { name: "End: New bliss", purpose: "A vivid picture of the transformed world.", slides: "1 slide." }
      ],
      bestFor: "Vision and strategy keynotes, all-hands, fundraising, TED-style talks, change leadership.",
      avoidWhen: "Short operational updates or detailed analysis.",
      tips: ["Plot your talk on paper first; the line should zigzag.", "Include at least one memorable \"S.T.A.R. moment\" (Something They'll Always Remember).", "End on new bliss, not on Q&A logistics."],
      pitfalls: ["Staying in \"what is\" too long.", "Contrasts that are abstract instead of concrete.", "Ending on a flat summary."],
      rules: ["Open with What Is: the current reality the audience recognises.", "Introduce a Call to Adventure: the first glimpse of What Could Be.", "Structure the middle as alternating pairs of What Is and What Could Be slides, each pair sharper than the last.", "Include one dramatic S.T.A.R. moment (Something They'll Always Remember).", "End with a call to action followed by a vivid New Bliss closing slide."],
      scores: s(2, 5, 5, 2, 2, 2, 3, 1, 5, 4, 2, 5, 2),
      example: {
        title: "Company vision: AI for every frontline worker",
        scenario: "CEO at the annual kickoff (25 min).",
        slides: [
          { s: 0, title: "Today, our field technicians carry 400-page manuals", content: "What is.", visual: "Photo of a worn manual" },
          { s: 1, title: "What if every answer was one question away?", content: "Call to adventure.", visual: "Technician talking to a phone" },
          { s: 2, title: "Today: 3 hours to diagnose a fault", content: "What is.", visual: "Clock graphic" },
          { s: 2, title: "Could be: 10 minutes, guided step by step", content: "What could be.", visual: "Product demo still" },
          { s: 2, title: "Today: expertise retires with our veterans", content: "What is.", visual: "Retirement statistic" },
          { s: 2, title: "Could be: their knowledge, available to everyone, forever", content: "What could be. The S.T.A.R. moment: a veteran's recorded tip played live.", visual: "Video clip" },
          { s: 3, title: "Join the pilot teams: 50 volunteers by March", content: "Call to action.", visual: "Sign-up QR code" },
          { s: 4, title: "A world where no technician works alone", content: "New bliss.", visual: "Inspiring full-bleed photo" }
        ]
      }
    },
    {
      id: "golden-circle",
      name: "Golden Circle (Why–How–What)",
      category: "story",
      origin: "Simon Sinek, Start With Why (2009)",
      tagline: "Start with purpose, then the approach, then the product.",
      summary: "Most presentations go from What to How and rarely reach Why. Sinek's argument is that people buy into why you do something, so start with the purpose or belief, explain how you deliver on it (your differentiating approach), and finish with what you offer.",
      goals: ["inspire", "persuade", "pitch"],
      audiences: ["general", "team", "customers", "investor"],
      diagram: { type: "circles", labels: ["Why", "How", "What"] },
      structure: [
        { name: "Why", purpose: "Purpose, cause, or belief that drives you.", slides: "1–2 slides." },
        { name: "How", purpose: "Your unique approach or principles.", slides: "1–3 slides." },
        { name: "What", purpose: "The product, service, or proposal itself, plus proof.", slides: "2–3 slides." }
      ],
      bestFor: "Mission and brand talks, team kick-offs, recruiting, founder pitches, culture presentations.",
      avoidWhen: "The audience needs a fast operational decision or already shares your purpose.",
      tips: ["The Why is a belief, not \"to make money\".", "Make the How distinctive: what do you do that others don't?", "Keep the What concrete and short."],
      pitfalls: ["A generic Why (\"we value quality\").", "Jumping straight to features.", "A Why disconnected from the What."],
      rules: ["Start with Why: the purpose or belief, in one bold statement, with a story that shows it.", "Then How: 2–3 distinctive principles or methods that set you apart.", "Then What: the concrete product or proposal, with proof.", "Keep the Why → How → What order strictly; no feature slides before the Why.", "Close by tying What back to Why."],
      scores: s(2, 4, 5, 3, 3, 1, 3, 2, 5, 4, 4, 3, 4),
      example: {
        title: "Recruiting talk for a climate-tech startup",
        scenario: "Founder at a university career fair (10 min).",
        slides: [
          { s: 0, title: "We believe clean energy should be cheaper than dirty energy, everywhere", content: "Why: belief statement.", visual: "Full-bleed solar field" },
          { s: 0, title: "Why it matters: the grid is the world's largest machine, and it's breaking", content: "Why: story of a blackout.", visual: "Night map of an outage" },
          { s: 1, title: "How: software-first, open standards, utility partnerships", content: "How: three principles.", visual: "Three-principle icons" },
          { s: 2, title: "What: a platform that balances the grid in real time", content: "What: product.", visual: "Dashboard screenshot" },
          { s: 2, title: "Already running in 4 countries, saving 2 GWh a month", content: "What: proof.", visual: "World map with pins" },
          { s: 0, title: "Help us make clean energy the cheapest energy", content: "Back to Why and the call to join.", visual: "Team photo with careers URL" }
        ]
      }
    },

    /* ───────────── Teaching & informing ───────────── */
    {
      id: "tell-tell-tell",
      name: "Tell–Tell–Tell (Rule of Three)",
      category: "teach",
      origin: "Classical rhetoric; popularised as \"Tell them what you'll tell them\"",
      tagline: "Preview, deliver three key points, recap.",
      summary: "Tell them what you'll tell them, tell them, then tell them what you told them. Organise the body into three main points, since three is easy to remember and feels complete. The repetition aids retention, which suits training and general information sessions.",
      goals: ["teach", "inform"],
      audiences: ["general", "team", "technical", "customers"],
      diagram: { type: "three", labels: ["Preview", "Point 1", "Point 2", "Point 3", "Recap"] },
      structure: [
        { name: "Preview", purpose: "Hook plus the three points you'll cover.", slides: "1–2 slides." },
        { name: "Three main points", purpose: "Each point with explanation, example, and evidence.", slides: "2–4 slides per point." },
        { name: "Recap", purpose: "Restate the three points and the takeaway.", slides: "1–2 slides." }
      ],
      bestFor: "Training sessions, lectures, onboarding, internal knowledge sharing, explainer talks.",
      avoidWhen: "Persuasive or high-stakes decision meetings where repetition feels slow.",
      tips: ["Use the same three labels and icons in preview, body, and recap.", "Give each point a concrete example.", "End with the one thing to remember if they forget everything else."],
      pitfalls: ["Forcing content into three points when it's really five.", "A recap that introduces new material.", "Inconsistent wording across preview and recap."],
      rules: ["Slide 2 previews exactly three key points, each with a short label and icon.", "Body: one section per point (2–4 slides), each with explanation, example, and evidence.", "Reuse the same labels and icons throughout as signposts.", "Final section recaps the three points and states one memorable takeaway.", "Add a progress tracker showing which of the three points is current."],
      scores: s(2, 2, 2, 5, 4, 3, 3, 4, 5, 2, 4, 5, 5),
      example: {
        title: "Security awareness training: phishing",
        scenario: "IT security training for all staff (20 min).",
        slides: [
          { s: 0, title: "One click cost a company like ours $4.5M last year", content: "Hook.", visual: "News headline" },
          { s: 0, title: "Today: Spot it, Stop it, Report it", content: "Preview of the three points.", visual: "Three icons" },
          { s: 1, title: "1. Spot it: the 5 red flags of a phishing email", content: "Explanation with a real example.", visual: "Annotated email screenshot" },
          { s: 1, title: "2. Stop it: don't click, verify via a second channel", content: "What to do instead.", visual: "Decision flowchart" },
          { s: 1, title: "3. Report it: one button, 10 seconds", content: "How to report.", visual: "Outlook button screenshot" },
          { s: 2, title: "Recap: Spot it, Stop it, Report it", content: "Repeat the three points.", visual: "Same three icons" },
          { s: 2, title: "If in doubt, report it", content: "The one takeaway.", visual: "Big single line" }
        ]
      }
    },
    {
      id: "4mat",
      name: "4MAT",
      category: "teach",
      origin: "Bernice McCarthy (1980), based on Kolb's learning styles",
      tagline: "Why? → What? → How? → What if?",
      summary: "4MAT is built around four types of learner. Answer Why it matters (motivation), What it is (concepts and facts), How to use it (practice), and What if (application, edge cases, next steps). Covering all four keeps everyone engaged.",
      goals: ["teach", "inform"],
      audiences: ["team", "technical", "general"],
      diagram: { type: "cycle", labels: ["Why?", "What?", "How?", "What if?"] },
      structure: [
        { name: "Why?", purpose: "Relevance and motivation: why should they care?", slides: "1–2 slides." },
        { name: "What?", purpose: "Concepts, facts, definitions, theory.", slides: "2–4 slides." },
        { name: "How?", purpose: "Steps, demo, hands-on practice.", slides: "2–4 slides." },
        { name: "What if?", purpose: "Application, variations, Q&A, next steps.", slides: "1–2 slides." }
      ],
      bestFor: "Workshops, technical enablement, product training, teaching new processes or tools.",
      avoidWhen: "Executive decision meetings or very short talks.",
      tips: ["Spend real time on Why; it decides whether people listen to the rest.", "Make How interactive: demo, exercise, or worked example.", "Use What If to address the \"but in my situation…\" questions."],
      pitfalls: ["Skipping Why and diving straight into the theory.", "A How that is just more What.", "No time left for What If."],
      rules: ["Section 1, Why?: relevance to the learners, with a relatable problem.", "Section 2, What?: core concepts with clear definitions and one diagram.", "Section 3, How?: step-by-step instructions, a demo, or a worked example; include a practice exercise slide.", "Section 4, What if?: applications, edge cases, FAQs, and next steps.", "Label each section clearly and use a cycle diagram as a progress indicator."],
      scores: s(1, 2, 3, 5, 4, 3, 2, 5, 4, 1, 2, 5, 4),
      example: {
        title: "Workshop: getting started with feature flags",
        scenario: "Platform team enablement for developers (45 min).",
        slides: [
          { s: 0, title: "Why: last quarter's 3 rollbacks took 14 hours combined", content: "Why: pain and motivation.", visual: "Incident timeline" },
          { s: 1, title: "What: a feature flag decouples deploy from release", content: "Concept definition.", visual: "Deploy vs release diagram" },
          { s: 1, title: "What: flag types: release, experiment, ops, permission", content: "Taxonomy.", visual: "Four-quadrant grid" },
          { s: 2, title: "How: create a flag in 3 lines of code", content: "Code walkthrough.", visual: "Code snippet" },
          { s: 2, title: "How: roll out to 5% → 50% → 100%", content: "Live demo.", visual: "Rollout slider screenshot" },
          { s: 2, title: "Exercise: flag your own feature in the sandbox (10 min)", content: "Hands-on practice.", visual: "Instructions with timer" },
          { s: 3, title: "What if: flag debt, testing, and kill switches", content: "Edge cases and best practices.", visual: "FAQ cards" },
          { s: 3, title: "Next steps: docs, office hours, Slack channel", content: "Resources.", visual: "Links" }
        ]
      }
    },
    {
      id: "assertion-evidence",
      name: "Assertion–Evidence",
      category: "teach",
      origin: "Michael Alley, Penn State (2000s)",
      tagline: "Each slide: a full-sentence claim headline, backed by visual evidence.",
      summary: "Each slide has a one- or two-line sentence headline stating the main claim, supported by visual evidence (a chart, photo, diagram, or equation) instead of bullet points. Research shows audiences understand and remember more this way. It's popular in engineering and science.",
      goals: ["teach", "inform", "report"],
      audiences: ["technical", "exec"],
      diagram: { type: "slide", labels: ["Assertion headline", "Visual evidence"] },
      structure: [
        { name: "Assertion headline", purpose: "A complete sentence stating the slide's takeaway (≤2 lines).", slides: "Every slide." },
        { name: "Visual evidence", purpose: "Chart, image, or diagram that proves the assertion; no bullets.", slides: "Every slide." },
        { name: "Logical sequence", purpose: "Headlines read in order form the argument.", slides: "Whole deck." }
      ],
      bestFor: "Scientific talks, engineering design reviews, thesis defences, technical conference talks, data-heavy briefings.",
      avoidWhen: "Highly emotional or motivational talks, or when you lack visual evidence.",
      tips: ["Read only the headlines in sequence; they should tell the whole story.", "Annotate charts to point at the evidence.", "Put the detail in speaker notes or handouts, not on the slide."],
      pitfalls: ["Falling back to bullets under the headline.", "Headlines that are topics, not claims.", "Visuals that decorate rather than prove."],
      rules: ["Every slide title is a complete-sentence assertion of at most 2 lines.", "Every slide body is visual evidence (chart, diagram, photo, equation), with no bullet lists.", "Annotate visuals with arrows or highlights that point to the evidence for the assertion.", "Read in order, the headlines form a coherent argument; open with a summary assertion and close with a conclusion assertion.", "Put detailed explanations in speaker notes."],
      scores: s(3, 3, 1, 5, 5, 5, 4, 5, 3, 3, 3, 5, 3),
      example: {
        title: "Design review: battery thermal management",
        scenario: "Engineering design review (30 min).",
        slides: [
          { s: -1, title: "A liquid-cooled plate keeps cells below 40 °C at 3C discharge", content: "Summary assertion.", visual: "Thermal map of the pack" },
          { s: -1, title: "Air cooling lets hot spots exceed 55 °C at peak load", content: "Baseline problem.", visual: "Annotated temperature chart" },
          { s: -1, title: "Serpentine channels distribute coolant evenly across all 96 cells", content: "Design.", visual: "CAD cross-section" },
          { s: -1, title: "Simulated max temperature drops 17 °C versus air cooling", content: "Evidence.", visual: "CFD comparison" },
          { s: -1, title: "Bench tests confirm simulation within 2 °C", content: "Validation.", visual: "Sim vs test scatter plot" },
          { s: -1, title: "Added mass of 1.8 kg is within the vehicle budget", content: "Trade-off.", visual: "Mass budget bar" },
          { s: -1, title: "We recommend proceeding to prototype build", content: "Conclusion assertion.", visual: "Timeline" }
        ]
      }
    },

    /* ───────────── Reporting & updates ───────────── */
    {
      id: "past-present-future",
      name: "Past–Present–Future",
      category: "report",
      origin: "Chronological structure (classical rhetoric)",
      tagline: "Where we were → where we are → where we're going.",
      summary: "A chronological structure that gives the audience a sense of progress and direction. Recap where you started, show the current status honestly, then lay out the plan ahead. It's intuitive and fits updates, retrospectives, and strategy reviews.",
      goals: ["report", "inform", "inspire"],
      audiences: ["team", "exec", "general", "investor"],
      diagram: { type: "timeline", labels: ["Past", "Present", "Future"] },
      structure: [
        { name: "Past", purpose: "Starting point, original goals, key milestones.", slides: "1–2 slides." },
        { name: "Present", purpose: "Current status, wins, gaps, and lessons.", slides: "2–3 slides." },
        { name: "Future", purpose: "Plan, priorities, and what you need.", slides: "2–3 slides." }
      ],
      bestFor: "Quarterly business reviews, project updates, annual reviews, investor updates, retrospectives.",
      avoidWhen: "The audience mainly needs a decision; lead with BLUF instead.",
      tips: ["Keep Past short; the audience cares most about Present and Future.", "Be honest about misses in Present.", "Tie Future priorities to lessons from Present."],
      pitfalls: ["Spending half the talk on history.", "Only reporting wins.", "A Future with no asks or owners."],
      rules: ["Past (≤20% of slides): original goals and key milestones on a timeline.", "Present: current status against goals, including wins, misses, and lessons learned, with metrics.", "Future: priorities for the next period, linked to lessons, with owners and asks.", "Use a consistent timeline visual as the section divider.", "End with explicit asks or decisions needed."],
      scores: s(3, 2, 3, 4, 4, 3, 4, 3, 4, 4, 4, 4, 5),
      example: {
        title: "Q3 business review: customer success team",
        scenario: "CS director presenting to the leadership team (20 min).",
        slides: [
          { s: 0, title: "In Q1 we set out to cut churn to 2% and launch health scores", content: "Past: goals.", visual: "Timeline with milestones" },
          { s: 1, title: "Churn now 2.4%, down from 3.1%: progress, not yet at goal", content: "Present: status.", visual: "Churn trend vs target" },
          { s: 1, title: "Health scores live for 80% of accounts", content: "Present: win.", visual: "Adoption gauge" },
          { s: 1, title: "Enterprise renewals slipped: lessons learned", content: "Present: misses and lessons.", visual: "Lessons cards" },
          { s: 2, title: "Q4 priorities: executive sponsors, renewal playbook, health score v2", content: "Future: plan.", visual: "Roadmap" },
          { s: 2, title: "We need 2 more CSMs to reach 2% by Q1", content: "Future: ask.", visual: "Headcount vs coverage chart" }
        ]
      }
    },
    {
      id: "star",
      name: "STAR",
      category: "report",
      origin: "Behavioural interviewing (DDI, 1970s), adapted for case studies",
      tagline: "Situation → Task → Action → Result.",
      summary: "A clear way to tell what happened and what came of it. Set the Situation, define the Task or challenge, explain the Actions you took and why, and quantify the Result. It's ideal for case studies, project showcases, and award or promotion pitches.",
      goals: ["report", "persuade", "inform"],
      audiences: ["exec", "customers", "team", "investor"],
      diagram: { type: "steps", labels: ["Situation", "Task", "Action", "Result"] },
      structure: [
        { name: "Situation", purpose: "Context: who, where, when.", slides: "1 slide." },
        { name: "Task", purpose: "The challenge or goal you faced.", slides: "1 slide." },
        { name: "Action", purpose: "What you did, key decisions and why.", slides: "2–3 slides." },
        { name: "Result", purpose: "Measurable outcomes and lessons.", slides: "1–2 slides." }
      ],
      bestFor: "Customer case studies, project showcases, post-mortems, interview presentations, award submissions.",
      avoidWhen: "Forward-looking proposals with no track record yet.",
      tips: ["Quantify the Result: percentages, money, time.", "In Action, highlight decisions and trade-offs, not just tasks.", "Add a \"what we learned\" slide to the Result."],
      pitfalls: ["A Situation and Task that drag on.", "Vague actions (\"we worked hard\").", "Unquantified results."],
      rules: ["Situation slide: context in 2–3 facts.", "Task slide: the specific challenge or goal with its success criteria.", "Action slides (2–3): key decisions, approach, and rationale; use a process visual.", "Result slides: quantified outcomes compared with the goal, plus lessons learned.", "Optionally end with how this applies to the audience's situation."],
      scores: s(3, 4, 3, 3, 4, 3, 4, 3, 4, 4, 5, 3, 5),
      example: {
        title: "Case study: cutting checkout latency for a retail client",
        scenario: "Consultancy pitch to a prospective client (10 min).",
        slides: [
          { s: 0, title: "Situation: a top-20 retailer losing sales on slow mobile checkout", content: "Context.", visual: "Client logo and stats" },
          { s: 1, title: "Task: halve checkout latency before Black Friday (10 weeks)", content: "Challenge and success criteria.", visual: "Countdown graphic" },
          { s: 2, title: "Action: profiled 40 services, found 3 accounting for 70% of delay", content: "Diagnosis.", visual: "Flame graph" },
          { s: 2, title: "Action: edge caching, async fraud check, payment API batching", content: "Key changes and trade-offs.", visual: "Before/after architecture" },
          { s: 3, title: "Result: latency down 62%, conversion up 9%, +$14M in holiday revenue", content: "Quantified outcomes.", visual: "Three KPI tiles" },
          { s: 3, title: "Lessons and how we'd apply them to your platform", content: "Transfer to the prospect.", visual: "Checklist" }
        ]
      }
    },

    /* ───────────── Pitching ───────────── */
    {
      id: "pitch-deck",
      name: "Investor Pitch Deck",
      category: "pitch",
      origin: "Venture capital convention (Sequoia, Y Combinator templates)",
      tagline: "Problem, solution, market, product, traction, model, team, ask.",
      summary: "The standard ~10–12-slide storyline investors expect. It answers the questions every investor asks in a predictable order: is the problem big, does the solution work, is the market large, is there traction, how do you make money, why this team, and what do you need.",
      goals: ["pitch", "persuade"],
      audiences: ["investor", "exec"],
      diagram: { type: "grid", labels: ["Problem", "Solution", "Why now", "Market", "Product", "Traction", "Model", "Competition", "Team", "Ask"] },
      structure: [
        { name: "Problem", purpose: "The pain, who has it, how big it is.", slides: "1 slide." },
        { name: "Solution", purpose: "Your answer and why it's 10× better.", slides: "1 slide." },
        { name: "Why now", purpose: "The trend or shift that makes this possible now.", slides: "1 slide." },
        { name: "Market size", purpose: "TAM / SAM / SOM.", slides: "1 slide." },
        { name: "Product", purpose: "Demo or key screenshots.", slides: "1–2 slides." },
        { name: "Traction", purpose: "Revenue, users, growth, logos.", slides: "1 slide." },
        { name: "Business model", purpose: "How you make money; unit economics.", slides: "1 slide." },
        { name: "Competition", purpose: "Landscape and your edge.", slides: "1 slide." },
        { name: "Team", purpose: "Why you will win.", slides: "1 slide." },
        { name: "The ask", purpose: "Amount, use of funds, milestones.", slides: "1 slide." }
      ],
      bestFor: "Fundraising, startup competitions, internal venture pitches, accelerator applications.",
      avoidWhen: "Non-investment contexts; the structure is tuned to investor questions.",
      tips: ["Lead with your strongest slide; if traction is great, move it up.", "One idea per slide, big numbers, minimal text.", "Know your numbers cold: CAC, LTV, burn, runway."],
      pitfalls: ["Inflated top-down market sizing.", "\"We have no competitors\".", "An ask without milestones."],
      rules: ["Follow this order: Title, Problem, Solution, Why Now, Market Size, Product, Traction, Business Model, Competition, Team, Ask (10–12 slides).", "One idea per slide with a big number or visual; at most 30 words per slide.", "Market sizing uses bottom-up TAM/SAM/SOM.", "Competition is shown as a 2×2 positioning chart or feature table.", "The Ask slide states the amount, use of funds (pie), and milestones it unlocks."],
      scores: s(4, 5, 3, 3, 4, 1, 4, 2, 2, 5, 5, 2, 4),
      example: {
        title: "Seed pitch: AI scheduling for clinics",
        scenario: "Founder pitching seed investors (10 min).",
        slides: [
          { s: -1, title: "ClinicFlow: no more empty appointment slots", content: "Title and one-liner.", visual: "Logo and tagline" },
          { s: 0, title: "Clinics lose 18% of revenue to no-shows", content: "Problem.", visual: "Big stat" },
          { s: 1, title: "AI predicts no-shows and auto-fills slots from waitlists", content: "Solution.", visual: "Before/after calendar" },
          { s: 2, title: "Why now: EHR APIs opened up in 2024", content: "Why now.", visual: "Regulatory timeline" },
          { s: 3, title: "$4.2B serviceable market across 230K US clinics", content: "Market.", visual: "TAM/SAM/SOM circles" },
          { s: 5, title: "$38K MRR, growing 22% month over month", content: "Traction.", visual: "Hockey-stick chart" },
          { s: 6, title: "SaaS at $299 per clinic per month; LTV/CAC = 6×", content: "Business model.", visual: "Unit economics table" },
          { s: 7, title: "The only player combining prediction and auto-fill", content: "Competition.", visual: "2×2 positioning chart" },
          { s: 8, title: "Ex-Epic engineers and a practising physician", content: "Team.", visual: "Headshots" },
          { s: 9, title: "Raising $3M to reach $2M ARR in 18 months", content: "Ask.", visual: "Use-of-funds pie with milestones" }
        ]
      }
    }
  ];

  // Wizard: each answer adds weight to criteria; frameworks are scored against those weights.
  var WIZARD = [
    {
      id: "goal", title: "What's the main goal of your presentation?",
      options: [
        { id: "decide",   label: "Get a decision",          icon: "⚖️", desc: "Approval, budget, a choice between options", w: { decision: 3, clarity: 2, exec: 1 } },
        { id: "persuade", label: "Persuade or sell",        icon: "🎯", desc: "Change minds, win buy-in, close a deal",       w: { persuasion: 3, emotion: 1 } },
        { id: "inspire",  label: "Inspire or rally",        icon: "🔥", desc: "Vision, change, motivation",                  w: { emotion: 3, persuasion: 1, general: 1 } },
        { id: "teach",    label: "Teach or train",          icon: "🎓", desc: "Build skills or understanding",               w: { teaching: 3, clarity: 2 } },
        { id: "report",   label: "Report or update",        icon: "📊", desc: "Status, results, findings",                   w: { clarity: 2, data: 2, ease: 1 } },
        { id: "pitch",    label: "Pitch for investment",    icon: "🚀", desc: "Fundraise or win sponsorship",                w: { investor: 3, persuasion: 2 } }
      ]
    },
    {
      id: "audience", title: "Who is your primary audience?",
      options: [
        { id: "exec",      label: "Executives / leadership", icon: "👔", desc: "Busy, results-focused",       w: { exec: 3, decision: 1 } },
        { id: "technical", label: "Technical experts",       icon: "🛠️", desc: "Engineers, scientists, analysts", w: { technical: 3, data: 1, clarity: 1 } },
        { id: "general",   label: "General / mixed public",  icon: "👥", desc: "Conference, all-hands, community", w: { general: 3, emotion: 1 } },
        { id: "investor",  label: "Investors / buyers",      icon: "💼", desc: "Evaluating where to put money",  w: { investor: 3, persuasion: 1 } },
        { id: "team",      label: "Internal team / peers",   icon: "🤝", desc: "Colleagues you work with",       w: { ease: 1, clarity: 1, teaching: 1 } },
        { id: "customers", label: "Customers / prospects",   icon: "🛒", desc: "People who might buy or use it", w: { persuasion: 2, general: 1 } }
      ]
    },
    {
      id: "time", title: "How much time do you have?",
      options: [
        { id: "short", label: "5–10 minutes",  icon: "⏱️", desc: "Lightning talk or agenda slot",   w: { short: 3, ease: 1 } },
        { id: "mid",   label: "15–25 minutes", icon: "🕒", desc: "Standard meeting or session",      w: { short: 1, long: 1 } },
        { id: "long",  label: "30+ minutes",   icon: "📅", desc: "Keynote, workshop, deep dive",     w: { long: 3 } }
      ]
    },
    {
      id: "stance", title: "How does the audience feel about your topic?",
      options: [
        { id: "aligned",   label: "Already on board",       icon: "👍", desc: "They agree; just need the details", w: { clarity: 2, decision: 1 } },
        { id: "neutral",   label: "Neutral or unaware",     icon: "🤔", desc: "Need to be engaged and informed",    w: { persuasion: 1, teaching: 1, emotion: 1 } },
        { id: "skeptical", label: "Sceptical or resistant", icon: "🙅", desc: "Need to be won over",                 w: { persuasion: 2, data: 1, emotion: 1 } }
      ]
    },
    {
      id: "tone", title: "What tone fits best?",
      options: [
        { id: "analytical", label: "Analytical",  icon: "🧮", desc: "Logic, evidence, structure", w: { clarity: 2, data: 2 } },
        { id: "balanced",   label: "Balanced",    icon: "⚖️", desc: "Facts plus a human angle",   w: { clarity: 1, emotion: 1 } },
        { id: "emotional",  label: "Story-driven", icon: "💬", desc: "Narrative, emotion, vision", w: { emotion: 3 } }
      ]
    },
    {
      id: "data", title: "How much data or evidence will you show?",
      options: [
        { id: "heavy", label: "Lots of data", icon: "📈", desc: "Charts, numbers, analysis",     w: { data: 3, clarity: 1 } },
        { id: "some",  label: "Some",         icon: "📉", desc: "A few key stats and charts",    w: { data: 1 } },
        { id: "light", label: "Very little",  icon: "🖼️", desc: "Mostly ideas, stories, images", w: { emotion: 1, general: 1, ease: 1 } }
      ]
    }
  ];

  // Labels used by the prompt builder for wizard answers.
  var PROMPT_LABELS = {
    goal: { decide: "get a decision", persuade: "persuade the audience", inspire: "inspire and rally the audience", teach: "teach a skill or concept", report: "report status and results", pitch: "pitch for investment" },
    audience: { exec: "executives / senior leadership", technical: "technical experts", general: "a general, mixed audience", investor: "investors", team: "an internal team", customers: "customers and prospects" },
    time: { short: "5–10 minutes", mid: "15–25 minutes", long: "30–45 minutes" },
    slides: { short: "6–8", mid: "10–14", long: "18–25" }
  };

  window.PF = {
    CRITERIA: CRITERIA,
    CATEGORIES: CATEGORIES,
    FRAMEWORKS: FRAMEWORKS,
    WIZARD: WIZARD,
    PROMPT_LABELS: PROMPT_LABELS
  };
})();
