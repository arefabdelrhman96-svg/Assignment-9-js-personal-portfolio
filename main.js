const root = document.documentElement;
const STORE = "portfolio-settings";

/* ================== الإعدادات الافتراضية ================== */
const defaults = { theme: "dark", font: "Tajawal", color: "#8b5cf6" };
let settings = { ...defaults, ...JSON.parse(localStorage.getItem(STORE) || "{}") };

const save = () => localStorage.setItem(STORE, JSON.stringify(settings));

const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
};

/* ================== تطبيق الإعدادات ================== */
function applyTheme() {
  root.setAttribute("data-bs-theme", settings.theme);
  const icon = document.querySelector("#themeToggle i");
  icon.className = settings.theme === "dark" ? "bi bi-moon-fill" : "bi bi-sun-fill";
}

function applyFont() {
  root.style.setProperty("--font", `'${settings.font}', sans-serif`);
  document.querySelectorAll(".font-opt").forEach((b) => b.classList.toggle("active", b.dataset.font === settings.font));
}

function applyColor() {
  root.style.setProperty("--primary", settings.color);
  root.style.setProperty("--primary-rgb", hexToRgb(settings.color));
  document
    .querySelectorAll(".color-dot")
    .forEach((b) => b.classList.toggle("active", b.dataset.color === settings.color));
}

function applyAll() {
  applyTheme();
  applyFont();
  applyColor();
}
applyAll();

/* ================== الأحداث ================== */
document.getElementById("themeToggle").addEventListener("click", () => {
  settings.theme = settings.theme === "dark" ? "light" : "dark";
  applyTheme();
  save();
});

document.querySelectorAll(".font-opt").forEach((btn) =>
  btn.addEventListener("click", () => {
    settings.font = btn.dataset.font;
    applyFont();
    save();
  }),
);

document.querySelectorAll(".color-dot").forEach((btn) =>
  btn.addEventListener("click", () => {
    settings.color = btn.dataset.color;
    applyColor();
    save();
  }),
);

document.getElementById("resetBtn").addEventListener("click", () => {
  settings = { ...defaults };
  applyAll();
  save();
});

/* ================== Reveal بالترتيب + العدادات + البارات ================== */
function animateCounter(el) {
  const target = +el.dataset.count;
  let current = 0;
  const step = Math.max(1, Math.ceil(target / 40));
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = "+" + current;
  }, 30);
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add("show");

      el.querySelectorAll("[data-count]").forEach(animateCounter);
      el.querySelectorAll(".progress-bar").forEach((bar) => {
        bar.style.width = bar.dataset.width + "%";
      });

      observer.unobserve(el);
    });
  },
  { threshold: 0.15 },
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

/* ================== زرار الصاروخ ================== */
const toTop = document.getElementById("toTop");
window.addEventListener("scroll", () => {
  toTop.classList.toggle("show", window.scrollY > 400);
});
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* ================== قفل المنيو في الموبايل بعد الضغط ================== */
document.querySelectorAll(".navbar .nav-link").forEach((link) =>
  link.addEventListener("click", () => {
    const menu = document.getElementById("navMenu");
    if (menu.classList.contains("show")) bootstrap.Collapse.getOrCreateInstance(menu).hide();
  }),
);
/* ================== مؤشر النافبار المتحرك ================== */
const navList = document.getElementById("navList");
const indicator = document.querySelector(".nav-indicator");
const navLinks = [...document.querySelectorAll("#navList .nav-link")];

function moveIndicator(link) {
  if (!link || !indicator || window.innerWidth < 992) return;

  const listBox = navList.getBoundingClientRect();
  const linkBox = link.getBoundingClientRect();

  indicator.style.width = linkBox.width + "px";
  indicator.style.right = listBox.right - linkBox.right + "px";
  indicator.style.opacity = 1;
}

function currentActive() {
  return navLinks.find((l) => l.classList.contains("active"));
}

function setActive(id) {
  navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + id));
  moveIndicator(currentActive());
}

const sections = navLinks.map((l) => document.querySelector(l.getAttribute("href"))).filter(Boolean);

const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  },
  { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
);

sections.forEach((sec) => spy.observe(sec));

window.addEventListener("load", () => setActive("home"));
window.addEventListener("resize", () => moveIndicator(currentActive()));
if (document.fonts) document.fonts.ready.then(() => moveIndicator(currentActive()));
document
  .querySelectorAll(".font-opt")
  .forEach((b) => b.addEventListener("click", () => setTimeout(() => moveIndicator(currentActive()), 150)));
// /////////////////////////////////////////////////////////////////////////////////////
/* ================== فلترة المشاريع ================== */
const filterBtns = document.querySelectorAll(".filter-btn");
const projectItems = document.querySelectorAll(".project-item");

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const filter = btn.dataset.filter;

    projectItems.forEach((item) => {
      const match = filter === "all" || item.dataset.cat === filter;

      if (match) {
        item.classList.remove("d-none-c");
        // نستنى فريم عشان الأنيميشن يشتغل
        requestAnimationFrame(() => item.classList.remove("hiding"));
      } else {
        item.classList.add("hiding");
        setTimeout(() => {
          if (item.classList.contains("hiding")) item.classList.add("d-none-c");
        }, 350);
      }
    });
  });
});
// /////////////////////////////////////////////////////////////////////////////
/* ================== سلايدر التوصيات ================== */
(function () {
  const track = document.getElementById("tTrack");
  const slides = [...track.children];
  const dotsBox = document.getElementById("tDots");
  const nextBtn = document.getElementById("tNext");
  const prevBtn = document.getElementById("tPrev");
  const viewport = track.parentElement;

  let index = 0;
  let perView = getPerView();
  let timer = null;

  function getPerView() {
    if (window.innerWidth < 768) return 1;
    if (window.innerWidth < 992) return 2;
    return 3;
  }

  const maxIndex = () => slides.length - perView;

  /* النقط: كل نقطة بتمثل خطوة */
  function buildDots() {
    dotsBox.innerHTML = "";
    for (let i = 0; i <= maxIndex(); i++) {
      const b = document.createElement("button");
      b.setAttribute("aria-label", "الانتقال للمجموعة " + (i + 1));
      b.addEventListener("click", () => {
        goTo(i);
        restart();
      });
      dotsBox.appendChild(b);
    }
  }

  function render() {
    // RTL: الحركة بالموجب عشان الكارت التالي ييجي من الشمال
    track.style.transform = `translateX(${index * (100 / perView)}%)`;
    [...dotsBox.children].forEach((d, i) => d.classList.toggle("active", i === index));
  }

  function goTo(i) {
    // لف دايري: بعد آخر خطوة يرجع للأولى والعكس
    if (i > maxIndex()) i = 0;
    if (i < 0) i = maxIndex();
    index = i;
    render();
  }

  nextBtn.addEventListener("click", () => {
    goTo(index + 1);
    restart();
  });
  prevBtn.addEventListener("click", () => {
    goTo(index - 1);
    restart();
  });

  /* تشغيل تلقائي */
  function start() {
    timer = setInterval(() => goTo(index + 1), 5000);
  }
  function stop() {
    clearInterval(timer);
  }
  function restart() {
    stop();
    start();
  }

  viewport.addEventListener("mouseenter", stop);
  viewport.addEventListener("mouseleave", start);

  /* السحب باللمس والماوس */
  let startX = 0,
    dragging = false;
  viewport.addEventListener("pointerdown", (e) => {
    startX = e.clientX;
    dragging = true;
  });
  window.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    const diff = e.clientX - startX;
    if (Math.abs(diff) > 50) {
      // RTL: السحب يمين = التالي
      goTo(diff > 0 ? index + 1 : index - 1);
      restart();
    }
  });

  /* الأسهم من الكيبورد */
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      goTo(index + 1);
      restart();
    }
    if (e.key === "ArrowLeft") {
      goTo(index - 1);
      restart();
    }
  });

  /* تغيير حجم الشاشة */
  window.addEventListener("resize", () => {
    const pv = getPerView();
    if (pv !== perView) {
      perView = pv;
      index = Math.min(index, maxIndex());
      buildDots();
    }
    render();
  });

  buildDots();
  render();
  start();
})();
// /////////////////////////////////////////////////////////////////////////////////////////////
/* ================== فورم التواصل ================== */
(function () {
  const form = document.getElementById("contactForm");
  const alertBox = document.getElementById("formAlert");
  const btn = document.getElementById("sendBtn");
  const btnText = btn.querySelector(".btn-text");
  const spinner = btn.querySelector(".spinner-border");

  function showAlert(type, msg) {
    alertBox.className = "form-alert " + type;
    alertBox.textContent = msg;
    setTimeout(() => alertBox.classList.add("d-none"), 5000);
  }

  // تحقق لحظي بعد أول لمس للحقل
  form.querySelectorAll(".form-control, .form-select").forEach((field) => {
    field.addEventListener("blur", () => field.classList.add("touched"));
    field.addEventListener("input", () => {
      if (field.classList.contains("touched")) {
        field.classList.toggle("is-invalid", !field.checkValidity());
        field.classList.toggle("is-valid", field.checkValidity() && field.value !== "");
      }
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    let valid = true;
    form.querySelectorAll(".form-control, .form-select").forEach((f) => {
      const ok = f.checkValidity();
      f.classList.toggle("is-invalid", !ok);
      f.classList.toggle("is-valid", ok && f.value !== "");
      if (!ok) valid = false;
    });

    if (!valid) {
      showAlert("err", "راجع الحقول المطلوبة وحاول تاني");
      form.querySelector(".is-invalid")?.focus();
      return;
    }

    // حالة التحميل
    btn.disabled = true;
    btnText.classList.add("d-none");
    spinner.classList.remove("d-none");

    const data = {
      name: form.cName.value.trim(),
      email: form.cEmail.value.trim(),
      phone: form.cPhone.value.trim(),
      type: form.cType.value,
      budget: form.cBudget.value,
      message: form.cMsg.value.trim(),
    };

    try {
      /* بدّل الجزء ده بالإرسال الحقيقي، مثال Formspree:
         await fetch('https://formspree.io/f/XXXXXXXX', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify(data)
         });
      */
      await new Promise((r) => setTimeout(r, 1200)); // محاكاة
      console.log("Form data:", data);

      form.reset();
      form
        .querySelectorAll(".is-valid, .is-invalid, .touched")
        .forEach((f) => f.classList.remove("is-valid", "is-invalid", "touched"));
      showAlert("ok", "تم إرسال رسالتك بنجاح، هرد عليك قريب");
    } catch (err) {
      showAlert("err", "حصلت مشكلة في الإرسال، حاول تاني");
    } finally {
      btn.disabled = false;
      btnText.classList.remove("d-none");
      spinner.classList.add("d-none");
    }
  });
})();

/* ================== سنة الفوتر ================== */
document.getElementById("year").textContent = new Date().getFullYear();
