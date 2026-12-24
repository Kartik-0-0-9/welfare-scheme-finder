// Screen tests without a browser. Needs jsdom:
//   npm install jsdom@24        (in any folder)
//   JSDOM_PATH=/that/folder/node_modules/jsdom node tests/test_screens.js
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require(process.env.JSDOM_PATH || "jsdom");
const dir = path.join(__dirname, "..");

function load(stub) {
  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8")
    .replace('<script src="rules.js"></script>', () => "<script>" + fs.readFileSync(path.join(dir, "rules.js"), "utf8") + "</script>")
    .replace('<script src="app.js"></script>', () => "<script>" + fs.readFileSync(path.join(dir, "app.js"), "utf8") + "</script>");
  const errors = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", e => errors.push(e.message));
  const dom = new JSDOM(html, {
    runScripts: "dangerously", virtualConsole: vc, url: "https://example.test/",
    beforeParse(w) { w.scrollTo = () => {}; if (stub) stub(w); }
  });
  return { w: dom.window, d: dom.window.document, errors, html };
}

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log("FAIL  " + msg); } }

function helpers(d, w) {
  const q = text => [...d.querySelectorAll(".q")].find(n => n.querySelector(".qt").textContent.includes(text));
  const tap = (qtext, opt) => {
    const box = q(qtext); if (!box) throw new Error("no question: " + qtext);
    const b = [...box.querySelectorAll(".opt")].find(x => x.textContent === opt);
    if (!b) throw new Error("no option " + opt + " in " + qtext);
    b.click();
  };
  const age = v => { const a = d.getElementById("age"); a.value = v; a.dispatchEvent(new w.Event("input")); };
  return { q, tap, age };
}

// 1. Widow path, Hindi, then language switch on results, back, reset.
{
  const { w, d, errors, html } = load();
  const { q, tap, age } = helpers(d, w);
  ok(!/fonts\.googleapis|fonts\.gstatic|https?:\/\/(?!schema)[^"']*\.(js|css)/.test(html.replace(/href="https:[^"]+"/g, "")), "page loads no outside scripts, styles or fonts");
  ok(d.getElementById("progress").textContent.length > 0, "progress line shown");
  ok(!q("विधवा"), "widow question hidden before gender");
  age("65");
  tap("महिला हैं या पुरुष", "महिला");
  ok(!!q("विधवा"), "widow question shows for a woman");
  tap("विधवा", "हाँ"); tap("गर्भवती", "नहीं"); tap("BPL", "हाँ"); tap("बचत खाता", "नहीं");
  ok(d.querySelector('[data-k="bpl:y"]').getAttribute("aria-pressed") === "true", "chosen answer is marked pressed");
  tap("BPL", "हाँ");
  ok(d.querySelector('[data-k="bpl:y"]').getAttribute("aria-pressed") === "false", "tapping a chosen answer again clears it");
  tap("BPL", "हाँ");
  d.getElementById("see").click();
  const r = d.getElementById("results");
  ok(!r.hidden && d.getElementById("form").hidden, "results replace the form");
  ok(d.activeElement && d.activeElement.id === "res-head", "focus moves to the results heading");
  const may = [...d.querySelectorAll(".card.may h3")].map(n => n.textContent);
  ok(may.length === 2 && may.some(x => x.includes("वृद्धावस्था")) && may.some(x => x.includes("विधवा")), "widow 65 BPL gets old age and widow pension");
  ok(d.querySelector("details.nolist") && !d.querySelector("details.nolist").open, "'probably not' schemes are folded away");
  ok(/सवाल खाली/.test(r.textContent), "results say some questions were left blank");
  ok([...d.querySelectorAll(".card.may a")].every(a => a.href.startsWith("https://")), "every link is https");
  d.getElementById("lang").click();
  ok(/eligible/.test(d.querySelector("#results h2").textContent), "language switch redraws results in English");
  ok(d.documentElement.lang === "en", "page language attribute follows the switch");
  [...r.querySelectorAll("button")].find(b => b.textContent === "Change answers").click();
  ok(!d.getElementById("form").hidden && d.querySelector('[data-k="bpl:y"]').getAttribute("aria-pressed") === "true", "changing answers keeps them");
  d.getElementById("reset").click();
  ok(d.getElementById("age").value === "" && !d.querySelector('[aria-pressed="true"]'), "start again clears everything");
  ok(errors.length === 0, "no script errors: " + errors.join("; "));
}

// 2. Disability path with "don't know" answers, in English.
{
  const { w, d, errors } = load();
  d.getElementById("lang").click();
  const { q, tap, age } = helpers(d, w);
  age("30");
  tap("Is there a disability", "Yes");
  ok(!!q("percentage"), "disability follow-ups appear");
  tap("percentage", "80% or more"); tap("UDID", "Don't know"); tap("Total income", "Up to ₹22,500"); tap("last 3 years", "No");
  tap("below poverty line", "Yes");
  d.getElementById("see").click();
  const statusOf = name => { const c = [...d.querySelectorAll(".card")].find(x => x.querySelector("h3").textContent.includes(name)); return c && c.className.replace("card ", ""); };
  ok(statusOf("Disability Pension") === "may", "80% BPL adult: disability pension may");
  ok(statusOf("Aids and appliances") === "check", "UDID unknown: ADIP says check");
  ok(statusOf("UDID") === "check", "UDID unknown: UDID card says check");
  tap; // keep linter quiet
  ok(errors.length === 0, "no script errors: " + errors.join("; "));
}

// 3. Hidden follow-ups drop their answers when the parent answer changes.
{
  const { w, d } = load();
  const { q, tap } = helpers(d, w);
  tap("मुख्य कमाने", "हाँ");
  tap("क्या मृत्यु के समय", "हाँ");
  tap("मुख्य कमाने", "नहीं");
  ok(!q("मृत्यु के समय"), "follow-up hides when the answer changes");
  tap("मुख्य कमाने", "हाँ");
  ok(q("मृत्यु के समय").querySelector('[aria-pressed="true"]') === null, "hidden answer was dropped, not kept");
}

// 4. Empty form still gives a safe result.
{
  const { d } = load();
  d.getElementById("see").click();
  ok(d.querySelectorAll(".card.may").length === 0, "no 'may be eligible' with no answers");
  ok(d.querySelectorAll(".card.check").length > 0, "empty answers lead to 'check'");
}

// 5. Every visible text has Hindi and English; no question is missing a label.
{
  const { w, d } = load();
  const hiText = d.body.textContent;
  d.getElementById("lang").click();
  ok(d.body.textContent !== hiText, "English switch changes the text");
  ok([...d.querySelectorAll(".q")].every(b => b.getAttribute("aria-labelledby") && d.getElementById(b.getAttribute("aria-labelledby"))), "every question group has a label");
  ok([...d.querySelectorAll("button")].every(b => b.textContent.trim().length > 0), "every button has text");
}

// 6. Read aloud: only with a voice stored on the device, never an online one.
{
  const spoken = [];
  const fake = (voices) => (w) => {
    w.SpeechSynthesisUtterance = function (t) { this.text = t; };
    w.speechSynthesis = { speaking: false, getVoices: () => voices, cancel() {}, speak(u) { spoken.push(u); }, addEventListener() {} };
  };
  let r = load(fake([{ lang: "hi-IN", localService: false, name: "online" }]));
  ok(r.d.querySelectorAll(".listen").length === 0, "no Listen button when only an online voice exists");
  r = load(fake([{ lang: "hi-IN", localService: true, name: "device" }]));
  const btns = r.d.querySelectorAll(".listen");
  ok(btns.length > 5, "Listen buttons appear with a device voice");
  btns[0].click();
  ok(spoken.length === 1 && /उम्र/.test(spoken[0].text) && spoken[0].voice.name === "device", "Listen reads the question with the device voice");
  r.d.getElementById("lang").click();
  ok(r.d.querySelectorAll(".listen").length === 0, "no English Listen buttons without an English device voice");
}

console.log(`${pass} screen checks passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
