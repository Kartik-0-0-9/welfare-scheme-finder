/*
 * Benefits finder: scheme rules.
 * No AI and no network calls. Every rule below was read on the official
 * page named in `source` on the date in `checked`. Edit this file to
 * change a rule, then run: node tests/test_rules.js
 *
 * Each condition returns true (met), false (not met) or null (we can't tell).
 * Result: any false -> "no", else any null -> "check", else "may".
 */
(function (root) {
  "use strict";

  var CHECKED = "2026-12-22";

  var NSAP_SOURCES = [
    { url: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc2025117686801.pdf", name: "PIB: National Social Assistance Programme (2025)" },
    { url: "https://ssepd.odisha.gov.in/sites/default/files/2024-04/Guideline%20on%20National%20Social%20Assistance%20Programme%20-%20NSAP.pdf", name: "NSAP Guidelines, Ministry of Rural Development (2014)" }
  ];
  var NSAP_APPLY = {
    hi: "अपनी ग्राम पंचायत या नगर पालिका में आवेदन करें। आवेदन फ़ॉर्म मुफ़्त मिलता है।",
    en: "Apply at your gram panchayat or municipality. The application form is free."
  };

  // Small helpers. They return null when the answer is missing or "u" (don't know).
  function yes(v) { return v === "y" ? true : v === "n" ? false : null; }
  function no(v) { return v === "n" ? true : v === "y" ? false : null; }
  function ageIn(a, lo, hi) {
    if (a === null || a === undefined || a === "" || isNaN(a)) return null;
    a = Number(a);
    return a >= lo && a <= hi;
  }
  function is(v, want) { return v === undefined || v === null || v === "" || v === "u" ? null : v === want; }

  var SCHEMES = [
    {
      id: "ignoaps",
      name: { hi: "इंदिरा गांधी राष्ट्रीय वृद्धावस्था पेंशन (IGNOAPS)", en: "Indira Gandhi National Old Age Pension (IGNOAPS)" },
      benefit: {
        hi: "केंद्र सरकार का हिस्सा: 60 से 79 साल पर ₹200 महीना, 80 साल या ऊपर पर ₹500 महीना। आपका राज्य अलग राशि दे सकता है।",
        en: "Central share: ₹200 a month at 60 to 79, ₹500 a month at 80 or above. Your state may pay a different amount."
      },
      apply: NSAP_APPLY,
      sources: NSAP_SOURCES,
      checked: CHECKED,
      conditions: function (a) {
        return [
          [ageIn(a.age, 60, 200), { hi: "उम्र 60 साल या ज़्यादा", en: "Age 60 or above" }],
          [yes(a.bpl), { hi: "गरीबी रेखा से नीचे (BPL) परिवार", en: "Below poverty line (BPL) family" }]
        ];
      }
    },
    {
      id: "ignwps",
      name: { hi: "इंदिरा गांधी राष्ट्रीय विधवा पेंशन (IGNWPS)", en: "Indira Gandhi National Widow Pension (IGNWPS)" },
      benefit: {
        hi: "केंद्र सरकार का हिस्सा: 40 से 79 साल पर ₹300 महीना, 80 साल या ऊपर पर ₹500 महीना। आपका राज्य अलग राशि दे सकता है।",
        en: "Central share: ₹300 a month at 40 to 79, ₹500 a month at 80 or above. Your state may pay a different amount."
      },
      apply: NSAP_APPLY,
      sources: NSAP_SOURCES,
      checked: CHECKED,
      conditions: function (a) {
        return [
          [is(a.gender, "f"), { hi: "महिला", en: "Woman" }],
          [a.gender === "f" ? yes(a.widow) : is(a.gender, "f"), { hi: "विधवा", en: "Widow" }],
          [ageIn(a.age, 40, 200), { hi: "उम्र 40 साल या ज़्यादा", en: "Age 40 or above" }],
          [yes(a.bpl), { hi: "गरीबी रेखा से नीचे (BPL) परिवार", en: "Below poverty line (BPL) family" }]
        ];
      }
    },
    {
      id: "igndps",
      name: { hi: "इंदिरा गांधी राष्ट्रीय दिव्यांगता पेंशन (IGNDPS)", en: "Indira Gandhi National Disability Pension (IGNDPS)" },
      benefit: {
        hi: "केंद्र सरकार का हिस्सा: 18 से 79 साल पर ₹300 महीना, 80 साल या ऊपर पर ₹500 महीना। केवल गंभीर (80% या ज़्यादा) या एक से ज़्यादा दिव्यांगता के लिए।",
        en: "Central share: ₹300 a month at 18 to 79, ₹500 a month at 80 or above. Only for severe (80% or more) or multiple disability."
      },
      apply: NSAP_APPLY,
      sources: NSAP_SOURCES,
      checked: CHECKED,
      conditions: function (a) {
        // NSAP Guidelines 2014, sec 1.2.5 and 2.3: severe = 80% or more;
        // "multiple disabilities" (two or more) also count, so below 80% we can't tell.
        var severe = a.disab === "n" ? false : a.disabPct === "80up" ? true : null;
        return [
          [ageIn(a.age, 18, 200), { hi: "उम्र 18 साल या ज़्यादा", en: "Age 18 or above" }],
          [yes(a.disab), { hi: "दिव्यांगता है", en: "Has a disability" }],
          [severe, { hi: "दिव्यांगता 80% या ज़्यादा है, या एक से ज़्यादा दिव्यांगताएँ हैं", en: "Disability is 80% or more, or there are multiple disabilities" }],
          [yes(a.bpl), { hi: "गरीबी रेखा से नीचे (BPL) परिवार", en: "Below poverty line (BPL) family" }]
        ];
      }
    },
    {
      id: "nfbs",
      name: { hi: "राष्ट्रीय परिवार लाभ योजना (NFBS)", en: "National Family Benefit Scheme (NFBS)" },
      benefit: { hi: "एक बार ₹20,000 की सहायता।", en: "A one-time payment of ₹20,000." },
      apply: NSAP_APPLY,
      sources: NSAP_SOURCES,
      checked: CHECKED,
      conditions: function (a) {
        return [
          [yes(a.earnerDied), { hi: "परिवार के मुख्य कमाने वाले (घर सँभालने वाली महिला भी) की मृत्यु हुई है", en: "The family's main earner (a homemaker counts too) has died" }],
          [a.earnerDied === "n" ? false : yes(a.earnerAge), { hi: "मृत्यु के समय उनकी उम्र 18 से 59 साल थी", en: "They were 18 to 59 years old at death" }],
          [yes(a.bpl), { hi: "गरीबी रेखा से नीचे (BPL) परिवार", en: "Below poverty line (BPL) family" }]
        ];
      }
    },
    {
      id: "pmkisan",
      name: { hi: "प्रधानमंत्री किसान सम्मान निधि (PM-KISAN)", en: "PM Kisan Samman Nidhi (PM-KISAN)" },
      benefit: { hi: "₹6,000 हर साल, तीन बराबर किस्तों में, सीधे बैंक खाते में।", en: "₹6,000 a year in three equal instalments, paid into the bank account." },
      apply: { hi: "जानकारी और पंजीकरण के लिए आधिकारिक वेबसाइट pmkisan.gov.in देखें।", en: "See the official website pmkisan.gov.in for details and registration." },
      applyUrl: "https://pmkisan.gov.in/",
      sources: [
        { url: "https://pib.gov.in/PressReleasePage.aspx?PRID=2146932", name: "PIB release on PM-KISAN (22 July 2025)" },
        { url: "https://fw.pmkisan.gov.in/Documents/FAQPMKISAN.pdf", name: "PM-KISAN FAQ (exclusions)" }
      ],
      checked: CHECKED,
      conditions: function (a) {
        return [
          [yes(a.land), { hi: "परिवार के नाम पर खेती की ज़मीन, भूमि रिकॉर्ड में दर्ज", en: "Family owns cultivable land, recorded in land records" }],
          [no(a.famExcl), { hi: "परिवार में कोई सरकारी या सरकारी उपक्रम का कर्मचारी (अभी या रिटायर), ₹10,000+ पेंशन वाला, संवैधानिक पद, MP/MLA/मंत्री/मेयर/ज़िला पंचायत अध्यक्ष (अभी या पहले), या पंजीकृत डॉक्टर/इंजीनियर/वकील/CA/आर्किटेक्ट नहीं है", en: "No one in the family is a serving or retired government or public sector employee, gets a ₹10,000+ pension, holds or held a constitutional post or was an MP/MLA/minister/mayor/district panchayat chair, or is a registered doctor, engineer, lawyer, CA or architect" }],
          [no(a.famTax), { hi: "पिछले साल परिवार में किसी ने आयकर नहीं भरा", en: "No one in the family paid income tax last year" }]
        ];
      }
    },
    {
      id: "pmjjby",
      name: { hi: "प्रधानमंत्री जीवन ज्योति बीमा योजना (PMJJBY)", en: "PM Jeevan Jyoti Bima Yojana (PMJJBY)" },
      benefit: { hi: "किसी भी कारण से मृत्यु पर परिवार को ₹2 लाख। प्रीमियम ₹436 हर साल, खाते से अपने आप कटता है।", en: "₹2 lakh to the family on death from any cause. Premium ₹436 a year, debited from the account." },
      apply: { hi: "अपने बैंक या डाकघर में जहाँ बचत खाता है।", en: "At the bank or post office where you have a savings account." },
      sources: [{ url: "https://financialservices.gov.in/pmjjby", name: "Department of Financial Services: PMJJBY" }],
      checked: CHECKED,
      conditions: function (a) {
        return [
          [ageIn(a.age, 18, 50), { hi: "उम्र 18 से 50 साल", en: "Age 18 to 50" }],
          [yes(a.bank), { hi: "बैंक या डाकघर में बचत खाता है", en: "Has a bank or post office savings account" }]
        ];
      }
    },
    {
      id: "pmsby",
      name: { hi: "प्रधानमंत्री सुरक्षा बीमा योजना (PMSBY)", en: "PM Suraksha Bima Yojana (PMSBY)" },
      benefit: { hi: "दुर्घटना में मृत्यु या गंभीर दिव्यांगता पर ₹2 लाख, कुछ कम दिव्यांगता पर ₹1 लाख। प्रीमियम ₹20 हर साल।", en: "₹2 lakh for accidental death or severe disability, ₹1 lakh for some disabilities. Premium ₹20 a year." },
      apply: { hi: "अपने बैंक या डाकघर में जहाँ बचत खाता है।", en: "At the bank or post office where you have a savings account." },
      sources: [{ url: "https://financialservices.gov.in/pmsby", name: "Department of Financial Services: PMSBY" }],
      checked: CHECKED,
      conditions: function (a) {
        return [
          [ageIn(a.age, 18, 70), { hi: "उम्र 18 से 70 साल", en: "Age 18 to 70" }],
          [yes(a.bank), { hi: "बैंक या डाकघर में बचत खाता है", en: "Has a bank or post office savings account" }]
        ];
      }
    },
    {
      id: "apy",
      name: { hi: "अटल पेंशन योजना (APY)", en: "Atal Pension Yojana (APY)" },
      benefit: { hi: "60 साल के बाद हर महीने तय पेंशन, ₹1,000 से ₹5,000 तक, जितनी आप चुनें। इसके लिए हर महीने थोड़ी राशि जमा करनी होती है।", en: "A fixed pension of ₹1,000 to ₹5,000 a month from age 60, as you choose. You pay a small amount each month." },
      apply: { hi: "अपने बैंक या डाकघर में जहाँ बचत खाता है।", en: "At the bank or post office where you have a savings account." },
      sources: [{ url: "https://pfrda.org.in/en/web/pfrda/schemes/atal-pension-yojana-apy", name: "PFRDA: Atal Pension Yojana" }],
      checked: CHECKED,
      conditions: function (a) {
        return [
          [ageIn(a.age, 18, 40), { hi: "उम्र 18 से 40 साल", en: "Age 18 to 40" }],
          [yes(a.bank), { hi: "बैंक या डाकघर में बचत खाता है", en: "Has a bank or post office savings account" }],
          [no(a.taxEver), { hi: "कभी आयकर नहीं भरा", en: "Has never paid income tax" }]
        ];
      }
    },
    {
      id: "eshram",
      name: { hi: "ई-श्रम पंजीकरण (e-Shram)", en: "e-Shram registration" },
      benefit: { hi: "असंगठित मज़दूरों का राष्ट्रीय पंजीकरण। पंजीकरण मुफ़्त है।", en: "National registration for unorganised workers. Registration is free." },
      apply: { hi: "आधिकारिक वेबसाइट eshram.gov.in पर। पंजीकरण मुफ़्त है, कोई पैसा न दें।", en: "On the official website eshram.gov.in. Registration is free, so don't pay anyone." },
      applyUrl: "https://eshram.gov.in/",
      sources: [{ url: "https://eshram.gov.in/faqs", name: "e-Shram FAQs" }],
      checked: CHECKED,
      conditions: function (a) {
        return [
          [ageIn(a.age, 16, 59), { hi: "उम्र 16 से 59 साल", en: "Age 16 to 59" }],
          [yes(a.unorg), { hi: "असंगठित क्षेत्र में काम (दिहाड़ी, घर से काम, या अपना काम)", en: "Works in the unorganised sector (wage, home-based or self-employed)" }],
          [no(a.pfEsic), { hi: "PF (EPFO) या ESIC के सदस्य नहीं", en: "Not an EPFO (PF) or ESIC member" }],
          [a.taxEver === "n" ? true : a.taxEver === "y" ? no(a.taxNow) : null, { hi: "अभी आयकर नहीं भरते", en: "Not an income tax payer now" }]
        ];
      }
    },
    {
      id: "adip",
      name: { hi: "दिव्यांगजनों के लिए सहायक उपकरण (ADIP योजना)", en: "Aids and appliances for persons with disabilities (ADIP)" },
      benefit: {
        hi: "सहायक उपकरण (जैसे व्हीलचेयर, कान की मशीन)। मासिक आय ₹22,500 तक: पूरा खर्च। ₹22,501 से ₹30,000: आधा खर्च। भारतीय नागरिकों के लिए।",
        en: "Aids and appliances (such as wheelchairs or hearing aids). Monthly income up to ₹22,500: full cost. ₹22,501 to ₹30,000: half the cost. For Indian citizens."
      },
      apply: { hi: "adip.depwd.gov.in पर। UDID कार्ड या उसका नामांकन नंबर चाहिए।", en: "On adip.depwd.gov.in. You need a UDID card or its enrolment number." },
      applyUrl: "https://adip.depwd.gov.in/",
      sources: [{ url: "https://adip.depwd.gov.in/files/ADIP_English.pdf", name: "Revised ADIP scheme, from 1 April 2024" }],
      checked: CHECKED,
      conditions: function (a) {
        var pct = a.disab === "n" ? false
          : (a.disabPct === "40to79" || a.disabPct === "80up") ? true
          : a.disabPct === "lt40" ? false : null;
        var inc = a.income === "le22500" || a.income === "le30000" ? true : a.income === "gt30000" ? false : null;
        return [
          [yes(a.disab), { hi: "दिव्यांगता है", en: "Has a disability" }],
          [pct, { hi: "दिव्यांगता प्रमाणपत्र में कम से कम 40%", en: "Disability certificate shows at least 40%" }],
          [inc, { hi: "कुल मासिक आय ₹30,000 तक (बच्चों के लिए माता-पिता की आय)", en: "Total monthly income up to ₹30,000 (parents' income for dependants)" }],
          [a.disab === "n" ? false : a.udid === "y" ? true : a.udid === "n" ? null : null, { hi: "UDID कार्ड या उसका नामांकन नंबर (न हो तो पहले UDID के लिए आवेदन करें)", en: "A UDID card or its enrolment number (if not, apply for UDID first)" }],
          [no(a.aidRecent), { hi: "पिछले 3 साल में इसी काम के लिए कहीं से सहायता नहीं मिली (12 साल से छोटे बच्चों के लिए 1 साल)", en: "No help for the same purpose in the last 3 years from any source (1 year for children under 12)" }]
        ];
      }
    },
    {
      id: "udid",
      name: { hi: "विशिष्ट दिव्यांगता पहचान पत्र (UDID कार्ड)", en: "Unique Disability ID card (UDID)" },
      benefit: { hi: "दिव्यांगता प्रमाणपत्र और एक पहचान पत्र, जो कई योजनाओं (जैसे ADIP) के लिए चाहिए।", en: "A disability certificate and ID card, needed for many schemes such as ADIP." },
      apply: { hi: "swavlambancard.gov.in पर पंजीकरण करें।", en: "Register on swavlambancard.gov.in." },
      applyUrl: "https://www.swavlambancard.gov.in/",
      sources: [{ url: "https://depwd.gov.in/unique-disability-id-udid/", name: "Department of Empowerment of Persons with Disabilities: UDID" }],
      checked: CHECKED,
      conditions: function (a) {
        return [
          [yes(a.disab), { hi: "दिव्यांगता है", en: "Has a disability" }],
          [a.disab === "n" ? null : no(a.udid), { hi: "अभी UDID कार्ड नहीं है", en: "Does not have a UDID card yet" }]
        ];
      }
    },
    {
      id: "pmmvy",
      name: { hi: "प्रधानमंत्री मातृ वंदना योजना (PMMVY)", en: "PM Matru Vandana Yojana (PMMVY)" },
      benefit: { hi: "पहले बच्चे पर ₹5,000। दूसरा बच्चा बेटी हो तो ₹6,000।", en: "₹5,000 for the first child. ₹6,000 if the second child is a girl." },
      apply: { hi: "आंगनवाड़ी केंद्र पर या आशा या ANM कार्यकर्ता के ज़रिए आवेदन करें, और सरकारी अस्पताल या केंद्र में गर्भावस्था दर्ज कराएँ। कुछ और शर्तें भी हो सकती हैं जो इस ऐप में नहीं जाँची गईं।", en: "Apply at your anganwadi centre or through your ASHA or ANM worker, and register the pregnancy at a government health facility. There may be other conditions this app does not check." },
      sources: [
        { url: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/aug/doc2025825619601.pdf", name: "PIB backgrounder on PMMVY (24 August 2025)" },
        { url: "https://wcd.nic.in/sites/default/files/FINAL%20PMMVY%20%28FAQ%29%20BOOKELT_0.pdf", name: "Ministry of Women and Child Development: PMMVY FAQ booklet (2017)" }
      ],
      checked: CHECKED,
      conditions: function (a) {
        var order = a.child === "first" || a.child === "secondGirl" ? true : a.child === "other" ? false : null;
        return [
          [is(a.gender, "f"), { hi: "महिला", en: "Woman" }],
          [a.gender === "f" ? yes(a.mother) : is(a.gender, "f"), { hi: "गर्भवती हैं या बच्चे को दूध पिलाती हैं", en: "Pregnant or breastfeeding" }],
          [a.gender === "f" && a.mother === "y" ? order : (a.mother === "n" ? false : null), { hi: "पहला बच्चा, या दूसरा बच्चा बेटी", en: "First child, or second child is a girl" }]
        ];
      }
    }
  ];

  // Schemes shown only as links, because we could not confirm their rules.
  var LINK_ONLY = [
    {
      name: { hi: "आयुष्मान भारत (PM-JAY) स्वास्थ्य बीमा", en: "Ayushman Bharat (PM-JAY) health cover" },
      note: { hi: "पात्रता परिवारों की सूची पर आधारित है, इसलिए यह ऐप इसे नहीं जाँचता। आधिकारिक पेज पर जाँचें।", en: "Eligibility depends on official family lists, so this app does not check it. Check on the official page." },
      url: "https://www.myscheme.gov.in/schemes/ab-pmjay"
    },
    {
      name: { hi: "प्रधानमंत्री उज्ज्वला योजना (LPG कनेक्शन)", en: "PM Ujjwala Yojana (LPG connection)" },
      note: { hi: "गरीब परिवार की वयस्क महिला के नाम पर कनेक्शन। पूरी शर्तें हम पक्का नहीं कर पाए।", en: "Connection in the name of an adult woman from a poor household. We could not confirm the full conditions." },
      url: "https://www.pmuy.gov.in/index.html"
    },
    {
      name: { hi: "और योजनाएँ खोजें: myScheme", en: "Find more schemes: myScheme" },
      note: { hi: "सरकार का अपना योजना खोज पोर्टल, राज्य की योजनाओं के साथ।", en: "The government's own scheme search, including state schemes." },
      url: "https://www.myscheme.gov.in/"
    }
  ];

  function evaluate(scheme, answers) {
    var conds = scheme.conditions(answers || {});
    var failed = conds.filter(function (c) { return c[0] === false; });
    var unknown = conds.filter(function (c) { return c[0] === null; });
    var status = failed.length ? "no" : unknown.length ? "check" : "may";
    return { id: scheme.id, status: status, failed: failed.map(function (c) { return c[1]; }), unknown: unknown.map(function (c) { return c[1]; }), met: conds.filter(function (c) { return c[0] === true; }).map(function (c) { return c[1]; }) };
  }

  function evaluateAll(answers) {
    return SCHEMES.map(function (s) { return evaluate(s, answers); });
  }

  var api = { SCHEMES: SCHEMES, LINK_ONLY: LINK_ONLY, evaluate: evaluate, evaluateAll: evaluateAll, CHECKED: CHECKED };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BF = api;
})(this);
