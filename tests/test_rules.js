// Run: node tests/test_rules.js   (from the benefits-finder folder)
// Each made-up person lists the expected result for the schemes we care about.
"use strict";
const path = require("path");
const BF = require(path.join(__dirname, "..", "rules.js"));

const people = [
  { who: "Poor widow, 65, BPL, no bank account",
    a: { age: 65, gender: "f", widow: "y", bpl: "y", bank: "n", disab: "n", earnerDied: "n", land: "n", mother: "n" },
    expect: { ignoaps: "may", ignwps: "may", pmjjby: "no", pmsby: "no", apy: "no", igndps: "no", udid: "no", pmmvy: "no", nfbs: "no" } },
  { who: "Man, 59, BPL (one year short of old age pension)",
    a: { age: 59, gender: "m", bpl: "y" },
    expect: { ignoaps: "no", ignwps: "no", pmmvy: "no" } },
  { who: "Man exactly 60, BPL",
    a: { age: 60, gender: "m", bpl: "y" }, expect: { ignoaps: "may" } },
  { who: "Woman 60, not BPL", a: { age: 60, gender: "f", bpl: "n" }, expect: { ignoaps: "no", ignwps: "no" } },
  { who: "Woman 70, doesn't know BPL status", a: { age: 70, gender: "f", bpl: "u", widow: "y" }, expect: { ignoaps: "check", ignwps: "check" } },
  { who: "Widow 39, BPL", a: { age: 39, gender: "f", widow: "y", bpl: "y" }, expect: { ignwps: "no" } },
  { who: "Widow exactly 40, BPL", a: { age: 40, gender: "f", widow: "y", bpl: "y" }, expect: { ignwps: "may" } },
  { who: "Disabled adult 30, BPL, 85% certificate, income 8000, no aid, no UDID",
    a: { age: 30, gender: "m", bpl: "y", disab: "y", disabPct: "80up", income: "le22500", aidRecent: "n", udid: "n", bank: "y", taxEver: "n" },
    expect: { igndps: "may", adip: "check", udid: "may", pmjjby: "may", pmsby: "may", apy: "may" } },
  { who: "Same person, now has a UDID card", a: { age: 30, bpl: "y", disab: "y", disabPct: "80up", income: "le22500", aidRecent: "n", udid: "y" }, expect: { adip: "may", udid: "no", igndps: "may" } },
  { who: "Disabled adult, 60% certificate, BPL (could be multiple disabilities)", a: { age: 40, bpl: "y", disab: "y", disabPct: "40to79", udid: "y", income: "le22500", aidRecent: "n" }, expect: { igndps: "check", adip: "may" } },
  { who: "Disabled adult, 85%, not BPL", a: { age: 40, bpl: "n", disab: "y", disabPct: "80up" }, expect: { igndps: "no" } },
  { who: "Disabled, 35% certificate", a: { age: 25, disab: "y", disabPct: "lt40", income: "le22500", aidRecent: "n", udid: "y" },
    expect: { adip: "no", udid: "no" } },
  { who: "Disabled, income above 30,000", a: { age: 25, disab: "y", disabPct: "40to79", udid: "y", income: "gt30000", aidRecent: "n" }, expect: { adip: "no" } },
  { who: "Disabled, income 22,501 to 30,000 (half cost)", a: { age: 25, disab: "y", disabPct: "40to79", udid: "y", income: "le30000", aidRecent: "n" }, expect: { adip: "may" } },
  { who: "Disabled, got a hearing aid 2 years ago", a: { age: 25, disab: "y", disabPct: "40to79", udid: "y", income: "le22500", aidRecent: "y" }, expect: { adip: "no" } },
  { who: "Disabled child 10, doesn't know percentage", a: { age: 10, disab: "y", disabPct: "u", income: "le22500", aidRecent: "n" }, expect: { adip: "check", igndps: "no" } },
  { who: "Farmer family, no exclusions", a: { age: 45, land: "y", famExcl: "n", famTax: "n" }, expect: { pmkisan: "may" } },
  { who: "Farmer family, son is a government teacher", a: { age: 45, land: "y", famExcl: "y", famTax: "n" }, expect: { pmkisan: "no" } },
  { who: "Farmer family, paid income tax last year", a: { age: 45, land: "y", famExcl: "n", famTax: "y" }, expect: { pmkisan: "no" } },
  { who: "Landless labourer 30, wage work, no PF, no tax, has Jan Dhan account",
    a: { age: 30, gender: "m", land: "n", unorg: "y", pfEsic: "n", taxEver: "n", bank: "y" },
    expect: { pmkisan: "no", eshram: "may", apy: "may", pmjjby: "may", pmsby: "may" } },
  { who: "Factory worker 30 with PF", a: { age: 30, unorg: "y", pfEsic: "y", taxEver: "n", bank: "y" }, expect: { eshram: "no", apy: "may" } },
  { who: "Age 41 with bank account", a: { age: 41, bank: "y", taxEver: "n" }, expect: { apy: "no", pmjjby: "may" } },
  { who: "Age 51 with bank account", a: { age: 51, bank: "y" }, expect: { pmjjby: "no", pmsby: "may" } },
  { who: "Age 70 with bank account", a: { age: 70, bank: "y" }, expect: { pmsby: "may" } },
  { who: "Age 71 with bank account", a: { age: 71, bank: "y" }, expect: { pmsby: "no" } },
  { who: "Age 17", a: { age: 17, bank: "y", unorg: "y", pfEsic: "n", taxEver: "n" }, expect: { pmsby: "no", apy: "no", eshram: "may" } },
  { who: "Age 60, unorganised worker", a: { age: 60, unorg: "y", pfEsic: "n", taxEver: "n" }, expect: { eshram: "no" } },
  { who: "Paid income tax years ago, not now, 30", a: { age: 30, bank: "y", taxEver: "y", taxNow: "n", unorg: "y", pfEsic: "n" }, expect: { apy: "no", eshram: "may" } },
  { who: "Pays income tax now, 30", a: { age: 30, bank: "y", taxEver: "y", taxNow: "y", unorg: "y", pfEsic: "n" }, expect: { apy: "no", eshram: "no" } },
  { who: "Paid tax once, doesn't say about now", a: { age: 30, taxEver: "y", unorg: "y", pfEsic: "n" }, expect: { eshram: "check" } },
  { who: "Mother, second child, sex not known yet", a: { age: 26, gender: "f", mother: "y", child: "u" }, expect: { pmmvy: "check" } },
  { who: "Woman, not pregnant or breastfeeding", a: { age: 26, gender: "f", mother: "n" }, expect: { pmmvy: "no" } },
  { who: "Gender not answered", a: { age: 30, mother: "y", child: "first" }, expect: { pmmvy: "check", ignwps: "no" } },
  { who: "Woman, widow not answered, 50, BPL", a: { age: 50, gender: "f", bpl: "y" }, expect: { ignwps: "check" } },
  { who: "Pregnant woman, first child", a: { age: 24, gender: "f", mother: "y", child: "first" }, expect: { pmmvy: "may" } },
  { who: "Mother, second child a girl", a: { age: 27, gender: "f", mother: "y", child: "secondGirl" }, expect: { pmmvy: "may" } },
  { who: "Mother, second child a boy", a: { age: 27, gender: "f", mother: "y", child: "other" }, expect: { pmmvy: "no" } },
  { who: "Man asks about maternity scheme", a: { age: 27, gender: "m" }, expect: { pmmvy: "no", ignwps: "no" } },
  { who: "Family lost main earner aged 45, BPL", a: { earnerDied: "y", earnerAge: "y", bpl: "y" }, expect: { nfbs: "may" } },
  { who: "Family lost main earner aged 65, BPL", a: { earnerDied: "y", earnerAge: "n", bpl: "y" }, expect: { nfbs: "no" } },
  { who: "Nothing answered", a: {}, expect: { ignoaps: "check", pmjjby: "check", adip: "check", pmkisan: "check", eshram: "check" } }
];

let pass = 0, fail = 0;
for (const p of people) {
  const res = Object.fromEntries(BF.evaluateAll(p.a).map(r => [r.id, r.status]));
  for (const [id, want] of Object.entries(p.expect)) {
    if (res[id] === want) pass++;
    else { fail++; console.log(`FAIL  ${p.who}: ${id} expected ${want}, got ${res[id]}`); }
  }
}

// Every scheme must name an official source and a check date.
for (const s of BF.SCHEMES) {
  const ok = Array.isArray(s.sources) && s.sources.length && s.sources.every(x => /^https:\/\//.test(x.url) && x.name) && /^\d{4}-\d{2}-\d{2}$/.test(s.checked)
    && s.name.hi && s.name.en && s.benefit.hi && s.benefit.en && s.apply.hi && s.apply.en;
  if (!ok) { fail++; console.log(`FAIL  ${s.id}: missing source, date or Hindi/English text`); } else pass++;
}

console.log(`${pass} checks passed, ${fail} failed, ${people.length} made-up people, ${BF.SCHEMES.length} schemes`);
process.exit(fail ? 1 : 0);
