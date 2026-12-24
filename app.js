/* Welfare Scheme Finder: screen logic. No AI, no network calls, nothing saved. */
(function () {
  "use strict";
  var BF = window.BF;
  var lang = "hi";
  var answers = {};

  var YN = [["y", { hi: "हाँ", en: "Yes" }], ["n", { hi: "नहीं", en: "No" }], ["u", { hi: "पता नहीं", en: "Don't know" }]];
  var YN2 = [["y", { hi: "हाँ", en: "Yes" }], ["n", { hi: "नहीं", en: "No" }]];

  // Each question: id, text, options (or type "age"), optional help, and when it shows.
  var QUESTIONS = [
    { group: { hi: "आपके बारे में", en: "About you" } },
    { id: "age", type: "age", q: { hi: "उम्र कितनी है (साल में)?", en: "Age (in years)?" } },
    { id: "gender", q: { hi: "आप महिला हैं या पुरुष?", en: "Woman or man?" }, opts: [["f", { hi: "महिला", en: "Woman" }], ["m", { hi: "पुरुष", en: "Man" }], ["o", { hi: "अन्य", en: "Other" }]] },
    { id: "widow", q: { hi: "क्या आप विधवा हैं?", en: "Are you a widow?" }, opts: YN2, show: function (a) { return a.gender === "f"; } },
    { id: "mother", q: { hi: "क्या आप गर्भवती हैं, या बच्चे को दूध पिलाती हैं?", en: "Are you pregnant, or breastfeeding a baby?" }, opts: YN2, show: function (a) { return a.gender === "f"; } },
    { id: "child", q: { hi: "यह आपका कौन सा बच्चा है?", en: "Which child is this?" }, opts: [["first", { hi: "पहला बच्चा", en: "First child" }], ["secondGirl", { hi: "दूसरा बच्चा, बेटी", en: "Second child, a girl" }], ["u", { hi: "दूसरा बच्चा, अभी पता नहीं", en: "Second child, not known yet" }], ["other", { hi: "दूसरा बच्चा बेटा, या तीसरा बच्चा", en: "Second child a boy, or a third child" }]], show: function (a) { return a.gender === "f" && a.mother === "y"; } },

    { group: { hi: "परिवार और पैसा", en: "Family and money" } },
    { id: "bpl", q: { hi: "क्या आपका परिवार गरीबी रेखा से नीचे (BPL) की सूची में है?", en: "Is your family on the below poverty line (BPL) list?" }, opts: YN },
    { id: "bank", q: { hi: "क्या आपका बैंक या डाकघर में बचत खाता है?", en: "Do you have a savings account in a bank or post office?" }, opts: YN, help: { hi: "जन धन खाता भी बचत खाता है।", en: "A Jan Dhan account is a savings account too." } },
    { id: "taxEver", q: { hi: "क्या आपने कभी आयकर (इनकम टैक्स) भरा है?", en: "Have you ever paid income tax?" }, opts: YN },
    { id: "taxNow", q: { hi: "क्या आप अभी भी आयकर भरते हैं?", en: "Do you still pay income tax now?" }, opts: YN, show: function (a) { return a.taxEver === "y"; } },
    { id: "earnerDied", q: { hi: "क्या परिवार के मुख्य कमाने वाले की मृत्यु हुई है?", en: "Has your family's main earner died?" }, opts: YN2, help: { hi: "घर सँभालने वाली महिला भी कमाने वाली मानी जाती है।", en: "A woman who runs the home also counts as an earner." } },
    { id: "earnerAge", q: { hi: "क्या मृत्यु के समय उनकी उम्र 18 से 59 साल के बीच थी?", en: "Were they between 18 and 59 years old when they died?" }, opts: YN, show: function (a) { return a.earnerDied === "y"; } },

    { group: { hi: "काम और खेती", en: "Work and farming" } },
    { id: "unorg", q: { hi: "क्या आप दिहाड़ी मज़दूरी, घर से काम, या अपना छोटा काम करते हैं?", en: "Do you do daily wage work, work from home, or run your own small work?" }, opts: YN, help: { hi: "इसे असंगठित क्षेत्र का काम कहते हैं।", en: "This is called unorganised sector work." } },
    { id: "pfEsic", q: { hi: "क्या आपको काम पर PF (EPFO) या ESIC मिलता है?", en: "Do you get PF (EPFO) or ESIC at work?" }, opts: YN, show: function (a) { return a.unorg !== "n"; } },
    { id: "land", q: { hi: "क्या आपके परिवार के नाम पर खेती की ज़मीन है, जो भूमि रिकॉर्ड में दर्ज है?", en: "Does your family own farm land that is in the land records?" }, opts: YN },
    { id: "famExcl", q: { hi: "क्या परिवार में कोई इनमें से है?", en: "Is anyone in your family one of these?" }, opts: YN, show: function (a) { return a.land !== "n"; },
      list: [
        { hi: "सरकारी या सरकारी उपक्रम का कर्मचारी (अभी या रिटायर)", en: "A government or public sector employee (now or retired)" },
        { hi: "₹10,000 या ज़्यादा महीने की पेंशन वाला", en: "Someone with a pension of ₹10,000 a month or more" },
        { hi: "MP, MLA, मंत्री, मेयर, ज़िला पंचायत अध्यक्ष, या कोई संवैधानिक पद (अभी या पहले)", en: "An MP, MLA, minister, mayor, district panchayat chair or holder of a constitutional post (now or before)" },
        { hi: "पंजीकृत डॉक्टर, इंजीनियर, वकील, CA या आर्किटेक्ट", en: "A registered doctor, engineer, lawyer, CA or architect" }
      ],
      help: { hi: "मल्टी टास्किंग स्टाफ, चतुर्थ श्रेणी या ग्रुप D कर्मचारी इसमें नहीं गिने जाते।", en: "Multi-tasking staff, Class IV and Group D employees don't count." } },
    { id: "famTax", q: { hi: "क्या पिछले साल परिवार में किसी ने आयकर भरा?", en: "Did anyone in your family pay income tax last year?" }, opts: YN, show: function (a) { return a.land !== "n"; } },

    { group: { hi: "दिव्यांगता (विकलांगता)", en: "Disability" } },
    { id: "disab", q: { hi: "क्या कोई दिव्यांगता (विकलांगता) है?", en: "Is there a disability?" }, opts: YN2 },
    { id: "disabPct", q: { hi: "दिव्यांगता प्रमाणपत्र में कितना प्रतिशत लिखा है?", en: "What percentage does the disability certificate show?" }, opts: [["lt40", { hi: "40% से कम", en: "Below 40%" }], ["40to79", { hi: "40% से 79%", en: "40% to 79%" }], ["80up", { hi: "80% या ज़्यादा", en: "80% or more" }], ["u", { hi: "प्रमाणपत्र नहीं है / पता नहीं", en: "No certificate / don't know" }]], show: function (a) { return a.disab === "y"; } },
    { id: "udid", q: { hi: "क्या UDID कार्ड (दिव्यांगता पहचान पत्र) है?", en: "Is there a UDID card (disability ID)?" }, opts: [["y", { hi: "हाँ, कार्ड या नामांकन नंबर है", en: "Yes, a card or enrolment number" }], ["n", { hi: "नहीं", en: "No" }], ["u", { hi: "पता नहीं", en: "Don't know" }]], show: function (a) { return a.disab === "y"; } },
    { id: "income", q: { hi: "हर तरह की कमाई मिलाकर, महीने की कुल आय कितनी है?", en: "Total income a month, from all sources?" }, opts: [["le22500", { hi: "₹22,500 तक", en: "Up to ₹22,500" }], ["le30000", { hi: "₹22,501 से ₹30,000", en: "₹22,501 to ₹30,000" }], ["gt30000", { hi: "₹30,000 से ज़्यादा", en: "More than ₹30,000" }], ["u", { hi: "पता नहीं", en: "Don't know" }]], show: function (a) { return a.disab === "y"; }, help: { hi: "बच्चे के लिए देख रहे हैं तो माता-पिता की कमाई बताएँ।", en: "For a child, give the parents' income." } },
    { id: "aidRecent", q: { hi: "क्या पिछले 3 साल में इसी काम के लिए कहीं से कोई उपकरण या मदद मिली?", en: "Was an aid or help for the same need received from anywhere in the last 3 years?" }, opts: YN, show: function (a) { return a.disab === "y"; }, help: { hi: "12 साल से छोटे बच्चे के लिए: पिछले 1 साल में।", en: "For a child under 12: in the last 1 year." } }
  ];

  var T = {
    title: { hi: "सरकारी योजना खोज", en: "Welfare Scheme Finder" },
    tagline: { hi: "कुछ आसान सवालों के जवाब दें और देखें कि आप किन सरकारी योजनाओं के लिए पात्र हो सकते हैं।", en: "Answer a few simple questions to see which government schemes you may qualify for." },
    privacy: { hi: "हम नाम, फ़ोन या आधार नहीं माँगते। आपके जवाब इसी फ़ोन पर रहते हैं, कहीं भेजे या सहेजे नहीं जाते।", en: "We never ask for your name, phone or Aadhaar. Your answers stay on this phone and are not sent or saved anywhere." },
    forOther: { hi: "किसी और के लिए देख रहे हैं? तो उन्हीं के बारे में जवाब दें। जो पता न हो, उस पर \"पता नहीं\" दबाएँ।", en: "Checking for someone else? Answer about them. If you don't know an answer, tap \"Don't know\"." },
    see: { hi: "नतीजे देखें", en: "See results" },
    reset: { hi: "फिर से शुरू करें", en: "Start again" },
    back: { hi: "जवाब बदलें", en: "Change answers" },
    progress: { hi: "{n} में से {a} सवालों के जवाब दिए गए", en: "{a} of {n} questions answered" },
    may: { hi: "आप पात्र हो सकते हैं", en: "You may be eligible" },
    check: { hi: "पक्का नहीं कह सकते, आधिकारिक पेज पर जाँचें", en: "We can't tell, check the official page" },
    no: { hi: "शायद पात्र नहीं", en: "Probably not eligible" },
    sumMay: { hi: "{n} योजनाओं में आप पात्र हो सकते हैं", en: "{n} schemes you may be eligible for" },
    sumMay1: { hi: "1 योजना में आप पात्र हो सकते हैं", en: "1 scheme you may be eligible for" },
    sumNone: { hi: "आपके जवाबों से कोई योजना पक्की नहीं दिखी", en: "No scheme clearly matched your answers" },
    sumCheck: { hi: "{n} योजनाओं के लिए और जानकारी चाहिए", en: "{n} schemes need more information" },
    unanswered: { hi: "{n} सवाल खाली छोड़े गए, इसलिए कुछ नतीजे \"जाँचें\" दिख रहे हैं।", en: "{n} questions were left blank, so some results say \"check\"." },
    noList: { hi: "शायद पात्र नहीं ({n}): कारण देखें", en: "Probably not eligible ({n}): see why" },
    because: { hi: "कारण:", en: "Because:" },
    unknown: { hi: "पता नहीं चला:", en: "Not known:" },
    benefit: { hi: "क्या मिलता है:", en: "What you get:" },
    apply: { hi: "कैसे आवेदन करें:", en: "How to apply:" },
    source: { hi: "आधिकारिक जानकारी:", en: "Official information:" },
    checked: { hi: "नियम जाँचे गए:", en: "Rules checked:" },
    more: { hi: "इन्हें भी देखें", en: "Also look at" },
    disclaimer: { hi: "यह एक स्वतंत्र छात्र परियोजना है, सरकारी सेवा नहीं। यह केवल जानकारी देता है। अंतिम फ़ैसला संबंधित सरकारी विभाग का होता है। नियम बदल सकते हैं, इसलिए आवेदन से पहले आधिकारिक पेज ज़रूर देखें। किसी योजना के लिए किसी को पैसे न दें।", en: "This is an independent student project, not a government service. It only gives information. The government department makes the final decision. Rules can change, so always check the official page before applying. Don't pay anyone to get a scheme." },
    help: { hi: "मदद चाहिए? अपनी ग्राम पंचायत, नगर पालिका, आंगनवाड़ी केंद्र या नज़दीकी कॉमन सर्विस सेंटर (CSC) से पूछें।", en: "Need help? Ask at your gram panchayat, municipality, anganwadi centre or nearest Common Service Centre (CSC)." },
    ageHint: { hi: "जैसे 45", en: "e.g. 45" },
    minor: { hi: "18 साल से कम उम्र है तो किसी बड़े (माता-पिता या अभिभावक) के साथ देखें।", en: "If under 18, look at this with a parent or guardian." },
    listen: { hi: "सुनें", en: "Listen" },
    copy: { hi: "सूची कॉपी करें", en: "Copy the list" },
    copied: { hi: "सूची कॉपी हो गई। इसे किसी मददगार को भेज सकते हैं।", en: "List copied. You can send it to someone who is helping you." },
    copyFail: { hi: "कॉपी नहीं हो सका। नीचे की सूची को दबाकर रखें और चुनें।", en: "Couldn't copy. Press and hold the list below to select it." },
    listTitle: { hi: "सरकारी योजना खोज: जिन योजनाओं में आप पात्र हो सकते हैं", en: "Welfare Scheme Finder: schemes you may be eligible for" },
    listCheck: { hi: "और जाँचने लायक", en: "Worth checking" }
  };

  function t(o) { return o[lang] || o.en; }
  function fill(s, vars) { return s.replace(/\{(\w+)\}/g, function (_, k) { return vars[k]; }); }
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) { if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }

  var form = document.getElementById("form");
  var results = document.getElementById("results");
  var actions = document.getElementById("actions");
  var progress = document.getElementById("progress");

  /* ---------- Read aloud, only with voices stored on the device ---------- */
  var synth = window.speechSynthesis;
  function voiceFor() {
    if (!synth || !synth.getVoices) return null;
    var want = lang === "hi" ? "hi" : "en";
    var vs = synth.getVoices().filter(function (v) { return v.localService && (v.lang || "").toLowerCase().indexOf(want) === 0; });
    return vs.length ? vs[0] : null;
  }
  function speak(text) {
    var v = voiceFor();
    if (!v) return;
    try {
      synth.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.voice = v; u.lang = v.lang; u.rate = 0.9;
      synth.speak(u);
    } catch (e) {}
  }
  function listenBtn(getText) {
    if (!voiceFor()) return null;
    var b = el("button", { type: "button", class: "listen", text: t(T.listen) });
    b.addEventListener("click", function () {
      if (synth.speaking) { synth.cancel(); return; }
      speak(getText());
    });
    return b;
  }
  if (synth && synth.addEventListener) {
    synth.addEventListener("voiceschanged", function () { renderForm(); if (!results.hidden) showResults(false); });
  }

  /* ---------- Questions ---------- */
  function visibleQuestions() {
    return QUESTIONS.filter(function (q) { return q.id && (!q.show || q.show(answers)); });
  }

  function updateProgress() {
    var vis = visibleQuestions();
    var done = vis.filter(function (q) { return answers[q.id] !== undefined; }).length;
    progress.textContent = fill(t(T.progress), { a: done, n: vis.length });
  }

  function renderText() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach(function (n) { n.textContent = t(T[n.getAttribute("data-t")]); });
    var lb = document.getElementById("lang");
    lb.textContent = lang === "hi" ? "English" : "हिंदी";
    lb.setAttribute("lang", lang === "hi" ? "en" : "hi");
  }

  function renderForm() {
    form.innerHTML = "";
    var section = null;
    QUESTIONS.forEach(function (q) {
      if (q.group) { section = el("fieldset", { class: "group" }, [el("legend", { text: t(q.group) })]); form.appendChild(section); return; }
      if (q.show && !q.show(answers)) { delete answers[q.id]; return; }
      var box = el("div", { class: "q", role: "group", "aria-labelledby": "q-" + q.id });
      var head = el("div", { class: "qhead" }, [el("p", { class: "qt", id: "q-" + q.id, text: t(q.q) })]);
      var lb = listenBtn(function () {
        var parts = [t(q.q)];
        if (q.list) q.list.forEach(function (i) { parts.push(t(i)); });
        if (q.help) parts.push(t(q.help));
        if (q.opts) parts.push(q.opts.map(function (o) { return t(o[1]); }).join(", "));
        return parts.join(". ");
      });
      if (lb) head.appendChild(lb);
      box.appendChild(head);
      if (q.list) box.appendChild(list(q.list, "qlist"));
      if (q.help) box.appendChild(el("p", { class: "help", text: t(q.help) }));
      if (q.type === "age") {
        var inp = el("input", { id: "age", type: "number", inputmode: "numeric", min: "0", max: "120", step: "1", placeholder: t(T.ageHint), "aria-labelledby": "q-age", autocomplete: "off" });
        if (answers.age !== undefined) inp.value = answers.age;
        var minor = el("p", { class: "help", text: t(T.minor) });
        minor.hidden = !(answers.age !== undefined && answers.age < 18);
        inp.addEventListener("input", function () {
          var v = parseInt(inp.value, 10);
          if (isNaN(v) || v < 0 || v > 120) delete answers.age; else answers.age = v;
          minor.hidden = !(answers.age !== undefined && answers.age < 18);
          updateProgress();
        });
        box.appendChild(inp);
        box.appendChild(minor);
      } else {
        var row = el("div", { class: "opts" });
        q.opts.forEach(function (o) {
          var on = answers[q.id] === o[0];
          var b = el("button", { type: "button", "aria-pressed": String(on), class: "opt", "data-k": q.id + ":" + o[0], text: t(o[1]) });
          b.addEventListener("click", function () {
            if (answers[q.id] === o[0]) delete answers[q.id]; else answers[q.id] = o[0];
            var y = window.scrollY;
            renderForm();
            window.scrollTo(0, y);
            var again = form.querySelector('[data-k="' + q.id + ":" + o[0] + '"]');
            if (again) again.focus({ preventScroll: true });
          });
          row.appendChild(b);
        });
        box.appendChild(row);
      }
      section.appendChild(box);
    });
    updateProgress();
  }

  function list(items, cls) {
    var ul = el("ul", { class: cls });
    items.forEach(function (i) { ul.appendChild(el("li", { text: t(i) })); });
    return ul;
  }

  /* ---------- Results ---------- */
  function fmtDate(iso) {
    var p = iso.split("-");
    var m = { hi: ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"], en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] };
    return Number(p[2]) + " " + m[lang][Number(p[1]) - 1] + " " + p[0];
  }
  function shortUrl(u) { return u.replace(/^https:\/\/(www\.)?/, "").replace(/\/(index\.html)?$/, ""); }

  function card(scheme, r) {
    var c = el("article", { class: "card " + r.status });
    var head = el("div", { class: "qhead" }, [el("p", { class: "badge", text: t(T[r.status]) })]);
    c.appendChild(head);
    c.appendChild(el("h3", { text: t(scheme.name) }));
    var spoken = [t(T[r.status]), t(scheme.name)];
    if (r.status === "no" && r.failed.length) { c.appendChild(el("p", { class: "lbl", text: t(T.because) })); c.appendChild(list(r.failed, "x")); spoken.push(t(T.because)); r.failed.forEach(function (f) { spoken.push(t(f)); }); }
    if (r.status === "check" && r.unknown.length) { c.appendChild(el("p", { class: "lbl", text: t(T.unknown) })); c.appendChild(list(r.unknown, "u")); spoken.push(t(T.unknown)); r.unknown.forEach(function (f) { spoken.push(t(f)); }); }
    if (r.status !== "no") {
      c.appendChild(el("p", {}, [el("b", { text: t(T.benefit) + " " }), t(scheme.benefit)]));
      c.appendChild(el("p", {}, [el("b", { text: t(T.apply) + " " }), t(scheme.apply)]));
      spoken.push(t(T.benefit), t(scheme.benefit), t(T.apply), t(scheme.apply));
    }
    var links = el("div", { class: "links" }, [el("p", { class: "lbl", text: t(T.source) })]);
    var ul = el("ul", {});
    scheme.sources.forEach(function (s) { ul.appendChild(el("li", {}, [el("a", { href: s.url, target: "_blank", rel: "noopener", text: s.name })])); });
    if (scheme.applyUrl && r.status !== "no") ul.appendChild(el("li", {}, [el("a", { href: scheme.applyUrl, target: "_blank", rel: "noopener", text: shortUrl(scheme.applyUrl) })]));
    links.appendChild(ul);
    c.appendChild(links);
    c.appendChild(el("p", { class: "date", text: t(T.checked) + " " + fmtDate(scheme.checked) }));
    var lb = listenBtn(function () { return spoken.join(". "); });
    if (lb) head.appendChild(lb);
    return c;
  }

  function summaryText(res, byId) {
    var lines = [t(T.listTitle)];
    res.filter(function (r) { return r.status === "may"; }).forEach(function (r) {
      var s = byId[r.id]; lines.push("- " + t(s.name) + ": " + (s.applyUrl || s.sources[0].url));
    });
    var chk = res.filter(function (r) { return r.status === "check"; });
    if (chk.length) {
      lines.push("", t(T.listCheck) + ":");
      chk.forEach(function (r) { var s = byId[r.id]; lines.push("- " + t(s.name) + ": " + (s.applyUrl || s.sources[0].url)); });
    }
    lines.push("", t(T.disclaimer));
    return lines.join("\n");
  }

  function showResults(moveFocus) {
    var res = BF.evaluateAll(answers);
    var byId = {};
    BF.SCHEMES.forEach(function (s) { byId[s.id] = s; });
    results.innerHTML = "";
    var may = res.filter(function (r) { return r.status === "may"; });
    var chk = res.filter(function (r) { return r.status === "check"; });
    var no = res.filter(function (r) { return r.status === "no"; });
    var vis = visibleQuestions();
    var blank = vis.filter(function (q) { return answers[q.id] === undefined; }).length;

    var h = el("h2", { id: "res-head", tabindex: "-1", text: may.length === 1 ? t(T.sumMay1) : may.length ? fill(t(T.sumMay), { n: may.length }) : t(T.sumNone) });
    results.appendChild(h);
    if (chk.length) results.appendChild(el("p", { class: "sub", text: fill(t(T.sumCheck), { n: chk.length }) }));
    if (blank) results.appendChild(el("p", { class: "help", text: fill(t(T.unanswered), { n: blank }) }));

    var tools = el("div", { class: "tools" });
    var copyBtn = el("button", { type: "button", class: "ghost", text: t(T.copy) });
    var copyMsg = el("p", { class: "help", role: "status" });
    var pre = el("pre", { class: "copytext" });
    pre.hidden = true;
    var txt = summaryText(res, byId);
    pre.textContent = txt;
    copyBtn.addEventListener("click", function () {
      var ok = function () { copyMsg.textContent = t(T.copied); };
      var bad = function () { copyMsg.textContent = t(T.copyFail); pre.hidden = false; };
      try { navigator.clipboard.writeText(txt).then(ok, bad); } catch (e) { bad(); }
    });
    tools.appendChild(copyBtn);
    results.appendChild(tools);
    results.appendChild(copyMsg);
    results.appendChild(pre);

    var grid = el("div", { class: "cards" });
    may.concat(chk).forEach(function (r) { grid.appendChild(card(byId[r.id], r)); });
    results.appendChild(grid);

    if (no.length) {
      var det = el("details", { class: "nolist" }, [el("summary", { text: fill(t(T.noList), { n: no.length }) })]);
      var g2 = el("div", { class: "cards" });
      no.forEach(function (r) { g2.appendChild(card(byId[r.id], r)); });
      det.appendChild(g2);
      results.appendChild(det);
    }

    results.appendChild(el("h2", { text: t(T.more) }));
    var more = el("div", { class: "cards" });
    BF.LINK_ONLY.forEach(function (l) {
      more.appendChild(el("article", { class: "card link" }, [el("h3", { text: t(l.name) }), el("p", { text: t(l.note) }), el("p", { class: "links" }, [el("a", { href: l.url, target: "_blank", rel: "noopener", text: shortUrl(l.url) })])]));
    });
    results.appendChild(more);
    results.appendChild(el("p", { class: "helpbox", text: t(T.help) }));
    var back = el("button", { type: "button", class: "ghost", text: t(T.back) });
    back.addEventListener("click", function () {
      if (synth) synth.cancel();
      results.hidden = true; form.hidden = false; actions.hidden = false;
      document.getElementById("see").focus();
    });
    results.appendChild(back);
    form.hidden = true; actions.hidden = true; results.hidden = false;
    if (moveFocus !== false) { window.scrollTo(0, results.offsetTop - 8); h.focus({ preventScroll: true }); }
  }

  document.getElementById("see").addEventListener("click", function () { showResults(true); });
  document.getElementById("reset").addEventListener("click", function () {
    if (synth) synth.cancel();
    answers = {}; results.hidden = true; form.hidden = false; actions.hidden = false; renderForm();
    window.scrollTo(0, 0);
    var a = document.getElementById("age"); if (a) a.focus({ preventScroll: true });
  });
  document.getElementById("lang").addEventListener("click", function () {
    if (synth) synth.cancel();
    lang = lang === "hi" ? "en" : "hi";
    renderText(); renderForm();
    if (!results.hidden) showResults(false);
  });

  renderText();
  renderForm();

  // Works offline after the first visit, when served over https.
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    try { navigator.serviceWorker.register("sw.js").catch(function () {}); } catch (e) {}
  }
})();
