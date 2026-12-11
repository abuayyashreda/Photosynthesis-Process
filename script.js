"use strict";

/* ===================== Utilities ===================== */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const LEVELS = ["منخفض", "متوسط", "مرتفع"];
const LEVELS_F = ["منخفضة", "متوسطة", "مرتفعة"];
const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const toArabicNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[+d]);

/* ===================== Loader ===================== */
window.addEventListener("load", () => {
  setTimeout(() => $("#loader").classList.add("done"), prefersReducedMotion ? 0 : 700);
});

/* ===================== Navigation ===================== */
const nav = $("#nav");
const navToggle = $("#navToggle");
const navLinks = $("#navLinks");

navToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  navToggle.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "إغلاق قائمة التنقل" : "فتح قائمة التنقل");
});
navLinks.addEventListener("click", (e) => {
  if (e.target.closest("a")) {
    navLinks.classList.remove("open");
    navToggle.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }
});

const sections = $$("main section[id], header[id]");
const setActiveLink = () => {
  const navH = nav.offsetHeight + 80;
  let current = sections[0]?.id;
  for (const sec of sections) {
    if (sec.getBoundingClientRect().top <= navH) current = sec.id;
  }
  $$(".nav-link").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === `#${current}`);
  });
};
const onScrollNav = () => nav.classList.toggle("scrolled", window.scrollY > 30);
window.addEventListener("scroll", () => { onScrollNav(); setActiveLink(); }, { passive: true });
onScrollNav(); setActiveLink();

/* ===================== Reveal on scroll ===================== */
const revealObserver = new IntersectionObserver(
  (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visible"); revealObserver.unobserve(en.target); } }),
  { threshold: 0.12 }
);
$$(".reveal").forEach((el) => revealObserver.observe(el));

/* ===================== Hero particles & bubbles ===================== */
function spawnBubbles(container, count, min, max) {
  for (let i = 0; i < count; i++) {
    const b = document.createElement("span");
    b.className = "bubble";
    const size = min + Math.random() * (max - min);
    b.style.width = `${size}px`;
    b.style.height = `${size}px`;
    b.style.left = `${Math.random() * 96}%`;
    b.style.animationDuration = `${6 + Math.random() * 8}s`;
    b.style.animationDelay = `${Math.random() * 10}s`;
    container.appendChild(b);
  }
}
function spawnParticles(container, count) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.className = "particle";
    p.style.left = `${Math.random() * 100}%`;
    p.style.top = `${Math.random() * 90}%`;
    p.style.animationDuration = `${3 + Math.random() * 5}s`;
    p.style.animationDelay = `${Math.random() * 4}s`;
    const s = 3 + Math.random() * 4;
    p.style.width = `${s}px`; p.style.height = `${s}px`;
    container.appendChild(p);
  }
}
if (!prefersReducedMotion) {
  spawnBubbles($("#heroBubbles"), 12, 8, 26);
  spawnParticles($("#heroParticles"), 18);
}

/* ===================== Discover: interactive cards ===================== */
const IO_DETAILS = {
  light: {
    title: "ضوء الشمس — وقود العملية",
    text: "ضوء الشمس هو مصدر الطاقة الذي تلتقطه صبغة الكلوروفيل في البلاستيدات الخضراء. هذه الطاقة تُستخدم لتفكيك جزيئات الماء (في تفاعل يسمى التحليل الضوئي) ثم لتركيب الجلوكوز. بدون ضوء، تتوقف التفاعلات الضوئية تماماً — لهذا تنمو النباتات نحو النوافذ!"
  },
  water: {
    title: "الماء — مادة الخام الأولى",
    text: "يمتص النبات الماء من التربة عبر الجذور، فيصعد عبر الساق حتى يصل إلى الأوراق. داخل الورقة يفقد الماء إلكتروناته تحت تأثير الضوء، وتنطلق منه ذرات الهيدروجين اللازمة لصنع السكر، ويتحرر الأكسجين كبخار جانبي ثماري نستفيد منه نحن!"
  },
  co2: {
    title: "ثاني أكسيد الكربون — مادة الخام الثانية",
    text: "يدخل ثاني أكسيد الكربون من الهواء عبر فتحات مجهرية في الأوراق تُسمى الثغور. في سلسلة تفاعلات تُسمى «دورة كالفن»، يثبّت النبات ذرات الكربون منه ويحوّلها — بمساعدة طاقة الضوء والهيدروجين القادم من الماء — إلى جلوكوز، وهو الغذاء الذي يبني به أنسجته."
  },
  glucose: {
    title: "الجلوكوز — غذاء الحياة",
    text: "الجلوكوز هو سكر بسيط تخزّن فيه النبات طاقة الشمس على شكل روابط كيميائية. يستخدمه النبات فوراً في التنفس لإنتاج الطاقة، أو يحوّله إلى نشا للتخزين، أو إلى سلولوز لبناء جدران خلاياه. وهو أساس السلسلة الغذائية: كل كائن حي — حتىنا نحن — يحصل على طاقته في النهاية من هذا السكر."
  },
  o2: {
    title: "الأكسجين — نَفَس الكوكب",
    text: "الأكسجين ناتج جانبي عن تفكيك الماء أثناء البناء الضوئي، لكنه الأهم لكائنات الأرض كلها. يطلقه النبات إلى الهواء عبر الثغور، ونستنشقه نحن والحيوانات للتنفس. الغلاف الجوي الغني بالأكسجين الذي نتنفسه اليوم هو ثمرة مليارات السنين من البناء الضوئي."
  }
};
const ioDetail = $("#ioDetail");
$$(".io-card").forEach((card) => {
  card.addEventListener("click", () => {
    const key = card.dataset.io;
    const d = IO_DETAILS[key];
    if (!d) return;
    card.classList.remove("pressed");
    void card.offsetWidth;
    card.classList.add("pressed");
    $("#ioDetailTitle").textContent = d.title;
    $("#ioDetailText").textContent = d.text;
    ioDetail.hidden = false;
    ioDetail.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion ? "auto" : "smooth" });
  });
});
$(".io-detail-close").addEventListener("click", () => { ioDetail.hidden = true; });

/* ===================== Simulator ===================== */
const FACTOR_META = {
  light: { slider: $("#sliderLight"), val: $("#valLight"), labels: LEVELS, name: "شدة ضوء الشمس", lowName: "الضوء" },
  water: { slider: $("#sliderWater"), val: $("#valWater"), labels: LEVELS_F, name: "كمية الماء", lowName: "الماء" },
  co2: { slider: $("#sliderCO2"), val: $("#valCO2"), labels: LEVELS, name: "تركيز ثاني أكسيد الكربون", lowName: "ثاني أكسيد الكربون" }
};
const simStage = $("#simStage");
const simPlant = $("#simPlant");
const simSun = $("#simSun");
const simRays = $("#simRays");
const simBubbles = $("#simBubbles");
const simStatus = $("#simStatus");
const simFeedback = $("#simFeedback");
const simRateFill = $("#simRateFill");
const simGlucoseFill = $("#simGlucoseFill");
const simO2Fill = $("#simO2Fill");
const simRateValue = $("#simRateValue");

// populate oxygen bubbles in simulator once
spawnBubbles(simBubbles, 9, 6, 18);

function levelName(factor, idx) {
  return FACTOR_META[factor].labels[idx];
}
function updateSliderFill(slider) {
  const pct = ((+slider.value - +slider.min) / (+slider.max - +slider.min)) * 100;
  slider.style.setProperty("--fill", `${pct}%`);
}

function simUpdate() {
  const vals = {
    light: +FACTOR_META.light.slider.value,
    water: +FACTOR_META.water.slider.value,
    co2: +FACTOR_META.co2.slider.value
  };

  for (const f of Object.keys(FACTOR_META)) {
    FACTOR_META[f].val.textContent = levelName(f, vals[f]);
    updateSliderFill(FACTOR_META[f].slider);
  }

  // Simplified limiting-factor model: rate scales with the least available input.
  // Map levels 0,1,2 -> availability 0.15, 0.55, 1.0
  const avail = { light: [0.15, 0.55, 1][vals.light], water: [0.15, 0.55, 1][vals.water], co2: [0.15, 0.55, 1][vals.co2] };
  const limitingKey = Object.keys(avail).reduce((a, b) => (avail[a] <= avail[b] ? a : b));
  const rate = Math.round(avail[limitingKey] * 100);

  simRateFill.style.width = `${rate}%`;
  simGlucoseFill.style.width = `${rate}%`;
  simO2Fill.style.width = `${rate}%`;
  simRateValue.textContent = `${toArabicNum(rate)}٪`;

  // Visuals: sun brightness + rays
  const lightPct = [20, 60, 100][vals.light];
  simSun.style.opacity = String(0.25 + vals.light * 0.375);
  simSun.style.transform = `scale(${0.7 + vals.light * 0.2})`;
  simSun.style.filter = `brightness(${0.6 + (lightPct / 100) * 0.6})`;
  $$("#simRays span").forEach((ray, i) => {
    ray.style.opacity = vals.light === 0 ? 0 : (vals.light === 1 ? 0.35 : 0.9);
    ray.style.animationDelay = `${i * 0.3}s`;
  });
  simStage.style.background = vals.light === 0
    ? "linear-gradient(180deg, #6b7a86 0%, #7d8a7f 55%, #4a6a4c 100%)"
    : vals.light === 1
      ? "linear-gradient(180deg, #bfe3f2 0%, #dcefdd 55%, #9cc79b 100%)"
      : "linear-gradient(180deg, #cdeafb 0%, #e4f5dc 55%, #8fd08f 100%)";

  // Plant health driven by the limiting factor
  const health = rate >= 75 ? "high" : rate >= 40 ? "mid" : "low";
  simPlant.dataset.health = health;
  simPlant.classList.toggle("is-drooping", health === "low");
  simPlant.classList.toggle("is-thriving", rate >= 90);

  const bubbleCount = simBubbles.children.length;
  [...simBubbles.children].forEach((b, i) => {
    b.style.animationDuration = `${(14 - vals.light * 3 - vals.co2 * 2) + (i % 3)}s`;
  });
  void bubbleCount;

  // Status + feedback
  const FEEDBACK = {
    light: {
      low: "ضوء الشمس منخفض جداً! الضوء هو مصدر الطاقة للعملية، وبدونه لا تستطيع البلاستيدات الخضراء تفكيك الماء أو تصنيع السكر. لاحظ أن النبات بدأ يذبل وأن معدل البناء الضوئي انخفض بشدة.",
      mid: "الضوء متوسط الشدة — العملية تجري لكن بوتيرة معتدلة. جرّب رفع الشدة وراقب الفرق!",
      high: "ضوء الشمس قوي وممتاز! البلاستيدات الخضراء تعمل بكامل طاقتها."
    },
    water: {
      low: "الماء شبه منقطع! الماء هو مادة الخام التي يأتي منها الهيدروجين اللازم لصنع الجلوكوز، ومنه يتحرر الأكسجين. بدون ماء تذبل الأوراق وتغلق الثغور فيتعطّل دخول ثاني أكسيد الكربون أيضاً.",
      mid: "كمية الماء متوسطة — النبات يستطيع العمل، لكنه ليس في أفضل حالاته.",
      high: "الماء متوفر بكثرة! الجذور تضخ الماء صعوداً والأوراق تنتج الغذاء بيقين."
    },
    co2: {
      low: "تركيز ثاني أكسيد الكربون منخفض! هذا الغاز هو مصدر ذرات الكربون التي يُبنى منها سكر الجلوكوز. وحتى لو كان الضوء والماء متوفرين، فإن ندرة هذا الغاز تحدّ من العملية — إنه العامل المحدِّد هنا.",
      mid: "تركيز الغاز متوسط — سلسلة تصنيع السكر تعمل بوتيرة جيدة.",
      high: "ثاني أكسيد الكربون متوفر بكثرة! الثغور تعمل بلا توقف وتدخل جزيئات الغاز إلى الأوراق."
    }
  };

  const others = ["light", "water", "co2"].filter((k) => k !== limitingKey);
  const allHigh = vals.light === 2 && vals.water === 2 && vals.co2 === 2;
  let feedback;
  if (allHigh) {
    feedback = "كل العوامل متوفرة بأعلى مستوى! يعمل النبات بكامل طاقته: يفكك الماء، ويمتص ثاني أكسيد الكربون، ويصنع الجلوكوز ويطلق الأكسجين بأعلى معدل ممكن في هذه المحاكاة. لاحظ الزهرة الصغيرة — النبات سعيد!";
  } else {
    feedback = `<strong>${FACTOR_META[limitingKey].name} هو العامل المحدِّد الآن.</strong> ${FEEDBACK[limitingKey].low ? "" : ""}${FEEDBACK[limitingKey][levelName(limitingKey, vals[limitingKey]) === "منخفض" || levelName(limitingKey, vals[limitingKey]) === "منخفضة" ? "low" : levelName(limitingKey, vals[limitingKey]) === "متوسط" || levelName(limitingKey, vals[limitingKey]) === "متوسطة" ? "mid" : "high"]}`;
    void others;
  }

  const statuses = {
    low: rate <= 20 ? "النبات في خطر — العملية شبه متوقفة!" : "النبات متعب — العملية بطيئة جداً",
    mid: "النبات نشط — معدل معتدل للعملية",
    high: "النبات سليم ونشيط"
  };
  simStatus.textContent = statuses[health];
  simFeedback.innerHTML = feedback;
}

for (const f of Object.values(FACTOR_META)) {
  f.slider.addEventListener("input", simUpdate);
}
$("#simReset").addEventListener("click", () => {
  FACTOR_META.light.slider.value = 1;
  FACTOR_META.water.slider.value = 1;
  FACTOR_META.co2.slider.value = 1;
  simUpdate();
});
simUpdate();

/* ===================== Lab: missing factors ===================== */
const labStage = $("#labStage");
const labPlant = $("#labPlant");
const labLight = $("#labLight");
const labWaterDrops = $("#labWaterDrops");
const labCO2 = $("#labCO2");
const labO2 = $("#labO2");
const labChloro = $("#labChloro");
const labTag = $("#labTag");
const labResult = $("#labResult");

const LAB_EXP = {
  light: {
    factor: "ضوء الشمس",
    process: "تتوقف العملية توقفاً شبه كامل — التفاعلات الضوئية لا تبدأ أصلاً دون طاقة ضوئية تمتصها صبغة الكلوروفيل.",
    glucose: "يتوقف إنتاج الجلوكوز تماماً، لأن طاقة الضوء ضرورية لتصنيعه من الماء وثاني أكسيد الكربون.",
    oxygen: "يتوقف إنتاج الأكسجين، لأن الأكسجين يتحرر من تفكيك الماء الذي لا يحدث إلا بوجود الضوء.",
    explain: "الضوء هو مفتاح التشغيل: عند سقوطه على الورقة تمتص الكلوروفيل طاقته فتنطلق سلسلة التفاعلات الضوئية. في الظلام يبقى النبات قادراً على التنفس (حرق المخزون) لكنه لا ينتج غذاء جديداً، وإن استمر الظلام لأيام أفقر النبات مخزونه وذبل. عادةً لا يحدث هذا في الطبيعة إلا ليلاً أو في الطقس الغائم لفترات طويلة.",
    plantClass: "state-dark",
    tag: "ظلام تام — لا ضوء يصل إلى النبات"
  },
  water: {
    factor: "الماء",
    process: "تتعطل عملية البناء الضوئي وتتباطأ جداً، لأن الماء مادة الخام الأساسية التي يأتي منها الهيدروجين اللازم لتصنيع السكر.",
    glucose: "يتوقف إنتاج الجلوكوز تقريباً مع جفاف النبات، لأنه لا يوجد هيدروجين يُبنى منه السكر.",
    oxygen: "ينخفض إنتاج الأكسجين إلى الصفر تقريباً، لأن الأكسجين يتحرر أصلاً من تفكيك جزيئات الماء.",
    explain: "عند انقطاع الماء تفقد الخلايا ضغطها الممادي فتذبل الأوراق وتغلق الثغور منعاً لفقد المزيد من الماء. لكن إغلاق الثغور يمنع أيضاً دخول ثاني أكسيد الكربون! فيتوقف عاملان معاً: الماء والغاز معاً. لهذا يذبل النبات بسرعة في الجفاف.",
    plantClass: "state-wilting",
    tag: "جفاف — الماء انقطع عن النبات"
  },
  co2: {
    factor: "ثاني أكسيد الكربون",
    process: "يتوقف تصنيع السكر رغم استمرار وجود الضوء والماء — لأن الجلوكوز يُبنى من ذرات الكربون التي لا مصدر لها إلا هذا الغاز.",
    glucose: "لا يُنتج أي جلوكوز جديد مهما سطع الضوء، فالنبات يظل «يضيء المصنع» دون مواد خام لبناء المنتج.",
    oxygen: "ينخفض إنتاج الأكسجين بشدة، لأن تفكيك الماء يتوقف تراكمياً عندما تتوقف دورة كالفن عن استهلاك الطاقة المنتجة.",
    explain: "ثاني أكسيد الكربون هو مصدر الكربون والهيدروجين في جزيء السكر (لاحظ أن صيغته C₆H₁₂O₆ تحتوي ٦ ذرات كربون). حتى مع وفرة الضوء والماء، لا شيء يُبنى دون هذه «الطوب» الأساسية. في التجارب الحقيقية يُستخدم هذا المبدأ: بإزالة CO₂ داخل جرس زجاجي تتوقف العملية — وهكذا أثبت العلماء أن الغاز ضروري.",
    plantClass: "state-sick",
    tag: "لا يوجد ثاني أكسيد الكربون في الهواء"
  },
  chloro: {
    factor: "الكلوروفيل",
    process: "تتوقف العملية تماماً — لا توجد صبغة خضراء لالتقاط طاقة الضوء، فيظل المصنع كله بلا مفتاح تشغيل.",
    glucose: "يتوقف إنتاج الجلوكوز نهائياً، لأن أول خطوة (امتصاص الضوء) أصبحت مستحيلة.",
    oxygen: "يتوقف إنتاج الأكسجين كلياً، لأن تفكيك الماء يحتاج الطاقة الضوئية الممتصة أولاً.",
    explain: "الكلوروفيل هو الصبغة الخضراء داخل البلاستيدات التي تمتص الضوء الأحمر والأزرق وتعكس الأخضر — لهذا ترى النبات أخضر. النباتات التي تفقد الكلوروفيل (كالأغصان البيضاء) تموت إن لم تكن تتغذى من مصدر آخر. النباتات الطفيلية والفطرية حلّت المشكلة بطريقة مختلفة: لا تحتاج الكلوروفيل أصلاً لأنها تأخذ غذاءها جاهزاً!",
    plantClass: "state-pale",
    tag: "النبات فقد لونه الأخضر — لا كلوروفيل"
  }
};

let activeExp = null;

function buildLabDecor() {
  if (labWaterDrops.childElementCount === 0) {
    for (let i = 0; i < 5; i++) {
      const d = document.createElement("span");
      d.className = "lab-drop";
      d.style.insetInlineStart = `${12 + i * 18 + Math.random() * 6}%`;
      d.style.animationDelay = `${Math.random() * 2}s`;
      labWaterDrops.appendChild(d);
    }
  }
  if (labCO2.childElementCount === 0) {
    for (let i = 0; i < 4; i++) {
      const m = document.createElement("span");
      m.className = "lab-molecule co2";
      m.textContent = "CO₂";
      m.style.top = `${18 + Math.random() * 35}%`;
      m.style.insetInlineStart = `${6 + i * 22}%`;
      m.style.animationDelay = `${i * 0.7}s`;
      labCO2.appendChild(m);
    }
  }
  if (labO2.childElementCount === 0) {
    for (let i = 0; i < 3; i++) {
      const m = document.createElement("span");
      m.className = "lab-molecule o2";
      m.textContent = "O₂";
      m.style.top = `${12 + Math.random() * 30}%`;
      m.style.insetInlineStart = `${55 + i * 14}%`;
      m.style.animationDelay = `${i * 1.1}s`;
      labO2.appendChild(m);
    }
  }
  if (labChloro.childElementCount === 0) {
    const spots = [
      { top: "42%", insetInlineStart: "46%" }, { top: "48%", insetInlineStart: "50%" },
      { top: "38%", insetInlineStart: "42%" }, { top: "52%", insetInlineStart: "55%" }
    ];
    spots.forEach((s, i) => {
      const b = document.createElement("span");
      b.className = "lab-chloro-burst";
      Object.assign(b.style, { top: s.top });
      b.style.insetInlineStart = s.insetInlineStart;
      b.style.animationDelay = `${i * 0.4}s`;
      labChloro.appendChild(b);
    });
  }
}
buildLabDecor();

function labSetState(exp) {
  activeExp = exp;
  const d = exp ? LAB_EXP[exp] : null;

  labPlant.classList.remove("state-dark", "state-wilting", "state-sick", "state-pale", "is-happy");
  $$(".lab-card").forEach((c) => c.classList.toggle("active", c.dataset.exp === exp));

  if (exp) {
    labPlant.classList.add(d.plantClass);
    labTag.textContent = d.tag;
    labTag.classList.add("bad");
    labStage.dataset.exp = exp;
    // hide missing factor's decor
    labLight.style.opacity = exp === "light" ? 0 : "";
    labWaterDrops.style.opacity = exp === "water" ? 0 : "";
    labCO2.style.opacity = exp === "co2" ? 0 : "";
    labChloro.style.opacity = exp === "chloro" ? 0 : "";
    labO2.style.opacity = exp ? 0 : "";
    showLabResult(exp);
  } else {
    labTag.textContent = "نبات سليم — كل العوامل متوفرة";
    labTag.classList.remove("bad");
    labLight.style.opacity = "";
    labWaterDrops.style.opacity = "";
    labCO2.style.opacity = "";
    labChloro.style.opacity = "";
    labO2.style.opacity = "";
    labResult.hidden = true;
  }
}

function showLabResult(exp) {
  const d = LAB_EXP[exp];
  $("#resFactor").textContent = d.factor;
  $("#resProcess").textContent = d.process;
  $("#resGlucose").textContent = d.glucose;
  $("#resOxygen").textContent = d.oxygen;
  $("#resExplain").textContent = d.explain;
  labResult.hidden = false;
}

$$(".lab-card").forEach((card) => {
  card.addEventListener("click", () => labSetState(card.dataset.exp));
});
$("#labRestore").addEventListener("click", () => {
  labSetState(null);
  labPlant.classList.add("is-happy");
});
$("#labReset").addEventListener("click", () => {
  labSetState(null);
  labPlant.classList.remove("is-happy");
});

/* ===================== Timeline ===================== */
const TL_DATA = {
  day: {
    title: "بعد يوم واحد — البداية الهادئة",
    points: [
      "يتوقف إنتاج الجلوكوز الجديد فوراً، لكن ما تبقى في النبات من سكر ونشا مخزّن يكفيه لليوم الأول.",
      "يتوقف إطلاق الأكسجين الجديد من النباتات، لكن الأكسجين الموجود أصلاً في الغلاف الجوي لا يختفي — فالاحتياطي الهوائي هائل ويُستهلك ببطء عبر التنفس وحرق الوقود.",
      "النباتات تنتقل إلى «الوقود الاحتياطي»: تستهلك مخزونها من السكريات في عملية التنفس الخلوي للبقاء حية.",
      "ضوء الشمس يظل ساقطاً على الأوراق، لكنه بلا فائدة — الآلات داخل البلاستيدات متوقفة عن العمل.",
      "في يوم واحد فقط لا تلاحظ أي فرق يُذكر على النبات أو على الهواء من حولك."
    ],
    caveat: "تذكّر: توقف البناء الضوئي شيء، وتوقف تنفس النبات (حرق الغذاء المخزّن) شيء آخر — النبات في هذا السيناريو لا يزال يتنفس ويستهلك مخزونه.",
    food: 10, o2: 0, eco: 5,
    stageClass: "day"
  },
  month: {
    title: "بعد شهر واحد — علامات الضيق",
    points: [
      "استهلكت النباتات معظم مخزونها من النشا، وبعضها بدأ يُظهر علامات إجهاد: اصفرار الأوراق وذبول تدريجي — وتختلف النتيجة بحسب نوع النبات ومخزونه وظروف بيئته.",
      "توقف النمو وإنتاج البذور والثمار، لأن بناء أنسجة جديدة يحتاج سكراً جديداً من البناء الضوئي.",
      "السلاسل الغذائية تتأثر: الحيوانات العاشبة (مثل الأرانب والجراد) تواجه نقصاً متزايداً في غذائها مع تراجع الكتلة الخضراء.",
      "مستوى الأكسجين في الجو ما زال مرتفعاً تقريباً — عشرون يوماً لا تكفي لاستهلاك احتياطي كوكب كامل، لكن تدفق الأكسجين الجديد أوقف تماماً.",
      "الأنظمة البيئية بدأت تفقد توازنها: تفاعلات مبكرة في الشبكة الغذائية تظهر آثارها المتتابعة."
    ],
    caveat: "هذا سيناريو افتراضي مبسّط؛ في الواقع تختلف سرعة تأثر كل نوع اختلافاً كبيراً، وبعض النباتات (كالصبّارات) تصمد أطول من غيرها بفضل مخزونها الخاص.",
    food: 65, o2: 2, eco: 40,
    stageClass: "month"
  },
  year: {
    title: "بعد سنة كاملة — انهيار المنظومة",
    points: [
      "أعظم أزمة تواجهها النباتات: أغلبها استنفد مخزونه تماماً، وكثير منها يجف ويموت — وإن بقيت أنواع قليلة صمودة بحسب بيئتها.",
      "تنهار الإنتاجية الأولية (المحصلة الكلية لنباتات العالم)، فتنهار معها السلاسل الغذائية من أسفلها: العواشب تفقد غذاءها، فتفقد اللاحمة صيدها.",
      "تحدث مجاعة واسعة في الحيوانات التي تعتمد على النبات مباشرة أو غير مباشرة، مع هجرة وانقراض محتمل لأنواع كثيرة.",
      "الأكسجين الجوي لم يختفِ، لكن تراجع إنتاجه على مدى سنة بدأ يظهر أثره التراكمي، والمشكلة الحقيقية ستتفاقم مع استمرار الاستهلاك دون تعويض.",
      "التوازن البيئي الذي بنته ملايين السنين يفقد ركائزه: تآكل التربة، واضطراب دورة الماء، وتذبذب المناخ المحلي."
    ],
    caveat: "هذا تصوّر تعليمي مبسّط لأثر انقطاع طويل، وليس تنبؤاً عددياً دقيقاً. النتائج الحقيقية تتأثر بعوامل كثيرة (نوع النبات، المناخ، المخزون البشري من الغذاء). والمهم: توقف البناء الضوئي يعني توقف إنتاج الأكسجين والغذاء الجديد، أما الأكسجين الموجود فبقى لفترة طويلة قبل أن يظهر أثر نقصه.",
    food: 95, o2: 8, eco: 85,
    stageClass: "year"
  }
};

const timelineStage = $("#timelineStage");
const timelineOverlay = $("#timelineOverlay");
const timelineIndicators = $("#timelineIndicators");
const timelineStory = $("#timelineStory");
const tlFoodBar = $("#tlFoodBar");
const tlO2Bar = $("#tlO2Bar");
const tlEcoBar = $("#tlEcoBar");
let currentPeriod = "none";

function showPeriod(period) {
  if (currentPeriod === period) return;
  currentPeriod = period;
  const d = TL_DATA[period];

  $$(".timeline-btn").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.period === period)));
  timelineStage.dataset.period = period;
  timelineOverlay.classList.add("hidden");
  timelineIndicators.hidden = false;

  // Animate indicators after a beat so the bar transition is visible
  setTimeout(() => {
    // Bars here represent decline: how much capacity was LOST
    tlFoodBar.style.width = `${d.food}%`;
    tlO2Bar.style.width = `${d.o2}%`;
    tlEcoBar.style.width = `${d.eco}%`;
  }, 250);

  $("#tlTitle").textContent = d.title;
  const ul = $("#tlPoints");
  ul.innerHTML = "";
  d.points.forEach((pt) => {
    const li = document.createElement("li");
    li.textContent = pt;
    ul.appendChild(li);
  });
  $("#tlCaveat").textContent = d.caveat;
  timelineStory.hidden = false;
}

$$(".timeline-btn").forEach((b) => {
  b.addEventListener("click", () => showPeriod(b.dataset.period));
});

/* ===================== Anatomy ===================== */
const PART_FLOWS = {
  leaf: ["flowSun"],
  stomata: ["flowCO2", "flowO2"],
  chloro: ["flowSun", "flowWater"],
  roots: ["flowWater"],
  stem: ["flowWater"]
};
const PART_PANEL_TITLES = { leaf: "الأوراق", stomata: "الثغور", chloro: "البلاستيدات الخضراء", roots: "الجذور", stem: "الساق" };

$$(".hotspot").forEach((btn) => {
  btn.addEventListener("click", () => {
    const part = btn.dataset.part;
    $$(".hotspot").forEach((b) => b.classList.toggle("active", b === btn));
    $$(".anatomy-panel").forEach((p) => p.classList.toggle("active", p.dataset.partPanel === part));
    $("#anatomyDefaultHint").hidden = true;
    const zoom = $("#chloroplastZoom");
    zoom.hidden = part !== "chloro";
    // highlight relevant flows, dim others
    const active = PART_FLOWS[part] || [];
    ["flowWater", "flowCO2", "flowO2", "flowSun"].forEach((id) => {
      const g = document.getElementById(id);
      if (g) g.classList.toggle("flow-hidden", !active.includes(id));
    });
    // Leaf highlight
    $$(".svg-leaf").forEach((leaf) => {
      leaf.style.filter = (part === "leaf" || part === "chloro" || part === "stomata") ? "drop-shadow(0 0 6px rgba(126,217,87,.8))" : "";
    });
    const panel = $(`.anatomy-panel[data-part-panel="${part}"]`);
    if (panel) panel.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion ? "auto" : "smooth" });
  });
});

/* ===================== Quiz ===================== */
const QUIZ = [
  { q: "ما هي العملية التي تصنع بها النباتات غذاءها؟", a: ["البناء الضوئي", "التنفس الخلوي", "التبخر", "الامتصاص"], correct: 0, why: "البناء الضوئي هو عملية تحويل ضوء الشمس والماء وثاني أكسيد الكربون إلى جلوكوز وأكسجين داخل البلاستيدات الخضراء." },
  { q: "أين تحدث عملية البناء الضوئي تحديداً؟", a: ["في الميتوكوندريا", "في البلاستيدات الخضراء", "في نواة الخلية", "في جدار الخلية"], correct: 1, why: "البلاستيدات الخضراء تحتوي على الكلوروفيل، وهي العضية المسؤولة حصرياً عن البناء الضوئي." },
  { q: "ما الصبغة الخضراء التي تمتص ضوء الشمس؟", a: ["الهيموغلوبين", "الكيراتين", "الكلوروفيل", "الميلانين"], correct: 2, why: "الكلوروفيل يمتص الضوء الأحمر والأزرق ويعكس الأخضر، ولهذا يبدو النبات أخضر." },
  { q: "أي غاز يُطلقه النبات إلى الجو أثناء البناء الضوئي؟", a: ["ثاني أكسيد الكربون", "النيتروجين", "الميثان", "الأكسجين"], correct: 3, why: "الأكسجين ناتج جانبي عن تفكيك جزيئات الماء أثناء التفاعلات الضوئية، فيتحرر عبر الثغور." },
  { q: "ما الغاز الذي يمتصه النبات من الهواء ليصنع منه السكر؟", a: ["ثاني أكسيد الكربون", "الأكسجين", "الأوزون", "الهيدروجين"], correct: 0, why: "يدخل ثاني أكسيد الكربون عبر الثغور، ومن ذرات الكربون فيه يُبنى جلوكوز." },
  { q: "من أين يحصل النبات على الماء اللازم للبناء الضوئي؟", a: ["من الهواء الجوي مباشرة", "من التربة عبر الجذور", "من الأوراق", "من حبوب الطلع"], correct: 1, why: "الجذور تمتص الماء من التربة، فيصعد عبر الساق (الأوعية الخشبية) إلى الأوراق." },
  { q: "ما الغذاء الذي ينتجه النبات ويخزّنه على شكل نشا؟", a: ["البروتين", "الدهون", "الجلوكوز", "الفيتامينات"], correct: 2, why: "الجلوكوز هو السكر الناتج؛ يخزنه النبات على شكل نشا لاستخدامه لاحقاً كطاقة." },
  { q: "ما هي الثغور في الورقة؟", a: ["فتحات مجهرية لتبادل الغازات", "خيوط تمتص الماء", "خلايا تحفظ البذور", "أوعية تنقل السكر"], correct: 0, why: "الثغور فتحات صغيرة على سطح الورقة يدخل منها ثاني أكسيد الكربون ويخرج منها الأكسجين وبخار الماء." },
  { q: "ماذا يحدث لمعدل البناء الضوئي إذا انخفض الضوء بشدة؟", a: ["يزداد المعدل", "يبقى ثابتاً دائماً", "ينخفض المعدل لأن الضوء عامل محدد", "ينتج النبات أكسجين أكثر"], correct: 2, why: "الضوء مصدر الطاقة؛ عندما ينخفض يصبح هو العامل المحدِّد الذي يبطئ العملية كلها." },
  { q: "ماذا سيحدث للنبات إذا غاب الكلوروفيل تماماً؟", a: ["يزدهر النبات أكثر", "يتوقف البناء الضوئي لأن الصبغة هي التي تمتص الضوء", "ينتج النبات غذاءه من التربة", "لا يتأثر الإنتاج إطلاقاً"], correct: 1, why: "بدون الكلوروفيل لا يمكن امتصاص طاقة الضوء، فتتوقف أول خطوة في العملية وينهار كل ما يليها." },
  { q: "أي جزء من النبات ينقل السكر المصنوع من الأوراق إلى باقي الأجزاء؟", a: ["الجذور", "الأوعية اللحائية في الساق", "الثغور", "زهرة النبات"], correct: 1, why: "الأوعية اللحائية تنقل الجلوكوز من الأوراق (مصنع الغذاء) إلى الجذور والثمار وكل الأنسجة." },
  { q: "لماذا يعتبر البناء الضوئي أساس الحياة على الأرض؟", a: ["لأنه يلوث الهواء", "لأنه ينتج الغذاء والأكسجين اللذين تعتمد عليهما الكائنات", "لأنه يجعل النباتات خضراء فقط", "لأنه يبرد درجة حرارة الأرض"], correct: 1, why: "كل السلاسل الغذائية تبدأ من الجلوكوز النباتي، والأكسجين المطلق ضروري لتنفس معظم الكائنات." }
];

const QUIZ_COUNT = 10;
let quizOrder = [];
let quizIndex = 0;
let quizScore = 0;

const quizStart = $("#quizStart");
const quizGame = $("#quizGame");
const quizEnd = $("#quizEnd");
const quizQuestion = $("#quizQuestion");
const quizAnswers = $("#quizAnswers");
const quizFeedback = $("#quizFeedback");
const quizFeedbackText = $("#quizFeedbackText");
const quizNextBtn = $("#quizNextBtn");
const quizProgressFill = $("#quizProgressFill");
const quizCounter = $("#quizCounter");
const quizScoreEl = $("#quizScore");

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startQuiz() {
  quizOrder = shuffle(QUIZ).slice(0, QUIZ_COUNT).map((q) => {
    const correctText = q.a[q.correct];
    const options = shuffle(q.a);
    return { ...q, options, correct: options.indexOf(correctText) };
  });
  quizIndex = 0;
  quizScore = 0;
  quizStart.hidden = true;
  quizEnd.hidden = true;
  quizGame.hidden = false;
  quizScoreEl.textContent = `النقاط: ${toArabicNum(0)}`;
  renderQuestion();
}

function renderQuestion() {
  const q = quizOrder[quizIndex];
  quizCounter.textContent = `السؤال ${toArabicNum(quizIndex + 1)} من ${toArabicNum(QUIZ_COUNT)}`;
  quizProgressFill.style.width = `${((quizIndex) / QUIZ_COUNT) * 100}%`;
  quizQuestion.textContent = q.q;
  quizFeedback.hidden = true;
  quizNextBtn.hidden = true;
  quizAnswers.innerHTML = "";
  const KEYS = ["أ", "ب", "ج", "د"];
  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-answer";
    btn.innerHTML = `<span class="answer-key" aria-hidden="true">${KEYS[i]}</span><span>${opt}</span>`;
    btn.addEventListener("click", () => selectAnswer(i, btn));
    quizAnswers.appendChild(btn);
  });
}

function selectAnswer(idx, btn) {
  const q = quizOrder[quizIndex];
  const buttons = $$(".quiz-answer", quizAnswers);
  buttons.forEach((b) => { b.disabled = true; });
  const isCorrect = idx === q.correct;
  if (isCorrect) {
    quizScore++;
    btn.classList.add("correct");
    quizScoreEl.textContent = `النقاط: ${toArabicNum(quizScore)}`;
  } else {
    btn.classList.add("wrong");
    buttons[q.correct].classList.add("correct");
    buttons.forEach((b, i) => { if (i !== q.correct && i !== idx) b.classList.add("dimmed"); });
  }
  quizFeedback.hidden = false;
  quizFeedback.classList.toggle("good", isCorrect);
  quizFeedback.classList.toggle("bad", !isCorrect);
  quizFeedbackText.textContent = `${isCorrect ? "أحسنت! إجابة صحيحة." : "ليست الإجابة الصحيحة."} ${q.why}`;
  quizIndex++;
  quizProgressFill.style.width = `${(quizIndex / QUIZ_COUNT) * 100}%`;
  if (quizIndex >= QUIZ_COUNT) {
    quizNextBtn.textContent = "عرض النتيجة النهائية";
  } else {
    quizNextBtn.textContent = "السؤال التالي";
  }
  quizNextBtn.hidden = false;
  quizNextBtn.focus({ preventScroll: true });
}

function endQuiz() {
  quizGame.hidden = true;
  quizEnd.hidden = false;
  const pct = (quizScore / QUIZ_COUNT) * 100;
  const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : pct >= 30 ? 1 : 0;
  const starSvg = `<svg class="star" viewBox="0 0 24 24" width="52" height="52" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="currentColor"/></svg>`;
  $("#quizStars").innerHTML = starSvg + starSvg + starSvg;
  requestAnimationFrame(() => {
    $$("#quizStars .star").forEach((s, i) => { if (i < stars) s.classList.add("earned"); });
  });
  $("#quizEndTitle").textContent = pct >= 90 ? "مذهل! أنت خبير بناء ضوئي" : pct >= 60 ? "رائع! فهم ممتاز" : pct >= 30 ? "بداية جيدة — راجع وعُد أقوى" : "رحلة المعرفة تبدأ من هنا";
  $("#quizEndScore").textContent = `نتيجتك: ${toArabicNum(quizScore)} من ${toArabicNum(QUIZ_COUNT)}`;
  $("#quizEndMsg").textContent = pct >= 90
    ? "أتقنت تفاصيل البناء الضوئي بمستوى علمي مبهر — شارك هذا الاختبار مع زملائك!"
    : pct >= 60
      ? "فهمك للعملية قوي، راجع النقاط التي أخطأت فيها وعُد للتحدي."
      : "أعد استكشاف المحاكاة والتجارب في الأعلى ثم جرّب الاختبار مرة أخرى — ستتفاجأ بنتيجتك!";
}

$("#quizStartBtn").addEventListener("click", startQuiz);
$("#quizRestartBtn").addEventListener("click", startQuiz);
quizNextBtn.addEventListener("click", () => {
  if (quizIndex >= QUIZ_COUNT) endQuiz();
  else renderQuestion();
});
