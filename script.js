const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector("#site-nav");
const navLinks = document.querySelectorAll(".site-nav a[href^='#']");
const sections = document.querySelectorAll("main section[id]");
const leadForm = document.querySelector("#lead-form");
const formStatus = document.querySelector("#form-status");
const heroSlides = document.querySelectorAll(".hero-slide");
const heroDots = document.querySelectorAll(".hero-slider-dot");
const heroSlideDuration = 4600;
let heroSlideIndex = 0;

function setMenuState(isOpen) {
  if (!header || !menuButton) {
    return;
  }

  header.classList.toggle("menu-open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  document.body.classList.toggle("menu-is-open", isOpen);
}

menuButton?.addEventListener("click", () => {
  setMenuState(!header?.classList.contains("menu-open"));
});

document.addEventListener("click", (event) => {
  if (header && !event.target.closest(".site-header")) {
    setMenuState(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenuState(false);
  }
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    setMenuState(false);
  });
});

function setHeroSlide(index) {
  if (heroSlides.length === 0) {
    return;
  }

  const nextIndex = (index + heroSlides.length) % heroSlides.length;

  heroSlides.forEach((slide, slideIndex) => {
    const isActive = slideIndex === nextIndex;
    slide.classList.toggle("is-active", isActive);

    if (isActive) {
      slide.removeAttribute("aria-hidden");
    } else {
      slide.setAttribute("aria-hidden", "true");
    }
  });

  heroDots.forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === nextIndex);
  });

  heroSlideIndex = nextIndex;
}

if (heroSlides.length > 1) {
  const reducedMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  setHeroSlide(0);

  if (!reducedMotionQuery?.matches) {
    window.setInterval(() => {
      if (!document.hidden) {
        setHeroSlide(heroSlideIndex + 1);
      }
    }, heroSlideDuration);
  }
}

if ("IntersectionObserver" in window && sections.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      const visibleEntry = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visibleEntry) {
        return;
      }

      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${visibleEntry.target.id}`);
      });
    },
    {
      rootMargin: "-18% 0px -58% 0px",
      threshold: [0.18, 0.4, 0.7],
    }
  );

  sections.forEach((section) => observer.observe(section));
}

leadForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const requiredFields = leadForm.querySelectorAll("[required]");
  const invalidFields = [];

  requiredFields.forEach((field) => {
    const isInvalid = !field.value.trim();
    field.classList.toggle("is-invalid", isInvalid);
    field.setAttribute("aria-invalid", String(isInvalid));

    if (isInvalid) {
      invalidFields.push(field);
    }
  });

  if (invalidFields.length > 0) {
    formStatus.textContent = "Заполните имя, телефон и тип заявки.";
    invalidFields[0].focus();
    return;
  }

  // TODO: подключить отправку лида в email, Telegram, CRM или другой выбранный канал.
  leadForm.reset();
  requiredFields.forEach((field) => {
    field.classList.remove("is-invalid");
    field.setAttribute("aria-invalid", "false");
  });
  formStatus.textContent = "Заявка подготовлена. Подключите канал отправки, чтобы получать обращения.";
});

leadForm?.querySelectorAll("input, select, textarea").forEach((field) => {
  field.addEventListener("input", () => {
    field.classList.remove("is-invalid");
    field.setAttribute("aria-invalid", "false");

    if (formStatus) {
      formStatus.textContent = "";
    }
  });
});

if (nav) {
  nav.setAttribute("aria-hidden", "false");
}
