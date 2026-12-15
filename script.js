const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("main section[id]");
const header = document.querySelector(".site-header");
const backToTop = document.querySelector(".back-to-top");
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");

function applyTheme(theme) {
  root.dataset.theme = theme;
  const isLight = theme === "light";
  themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  themeToggle.title = isLight ? "Switch to dark mode" : "Switch to light mode";
}

const savedTheme = localStorage.getItem("portfolio-theme");
applyTheme(savedTheme === "light" ? "light" : "dark");

themeToggle.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  localStorage.setItem("portfolio-theme", nextTheme);
});

function closeMenu() {
  navToggle.classList.remove("open");
  navMenu.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open navigation menu");
  document.body.classList.remove("nav-open");
}

navToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  navToggle.classList.toggle("open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  document.body.classList.toggle("nav-open", isOpen);
});

document.querySelectorAll(".nav-link, .footer-links a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 20);
}, { passive: true });

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
    });
  });
}, { rootMargin: "-35% 0px -55%", threshold: 0 });

sections.forEach((section) => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    observer.unobserve(entry.target);
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element, index) => {
  element.style.transitionDelay = `${Math.min((index % 4) * 60, 180)}ms`;
  revealObserver.observe(element);
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function setFieldError(field, message) {
  field.classList.toggle("invalid", Boolean(message));
  field.setAttribute("aria-invalid", String(Boolean(message)));
  const error = field.parentElement.querySelector(".field-error");
  if (error) error.textContent = message;
}

function validateField(field) {
  const value = field.value.trim();
  let message = "";

  if (!value) {
    message = `${field.previousElementSibling?.textContent || "This field"} is required.`;
  } else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    message = "Enter a valid email address.";
  } else if (field.name === "name" && value.length < 2) {
    message = "Name must contain at least 2 characters.";
  } else if (field.name === "message" && value.length < 10) {
    message = "Message must contain at least 10 characters.";
  }

  setFieldError(field, message);
  return !message;
}

contactForm.querySelectorAll("input, textarea").forEach((field) => {
  field.addEventListener("blur", () => validateField(field));
  field.addEventListener("input", () => {
    if (field.classList.contains("invalid")) validateField(field);
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitContactForm();
});

async function submitContactForm() {
  const fields = [...contactForm.querySelectorAll("input, textarea")];
  const valid = fields.map(validateField).every(Boolean);

  if (!valid) {
    formStatus.textContent = "Please correct the highlighted fields.";
    fields.find((field) => field.classList.contains("invalid"))?.focus();
    return;
  }

  const submitButton = contactForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = "Sending...";
  formStatus.textContent = "Sending your message...";

  try {
    const response = await fetch(contactForm.action, {
      method: "POST",
      body: new FormData(contactForm),
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      formStatus.textContent = `Message wasn't sent (error ${response.status}). Please try again.`;
      return;
    }

    formStatus.textContent = "Message sent successfully. Thank you for reaching out!";
    contactForm.reset();
    fields.forEach((field) => setFieldError(field, ""));
  } catch (error) {
    console.error("Contact form submission failed:", error);
    formStatus.textContent = "Couldn't connect to the message service. Check your connection and try again.";
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Send Message <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"></path></svg>';
  }
}

document.querySelectorAll("[data-project-modal]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const modal = document.getElementById(link.dataset.projectModal);
    if (modal) modal.showModal();
  });
});

document.querySelectorAll(".project-preview").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const modal = document.querySelector(link.getAttribute("href"));
    if (modal) modal.showModal();
  });
});

document.querySelectorAll(".project-modal").forEach((modal) => {
  modal.querySelector(".modal-close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.close();
  });
});

document.querySelector("#download-cv").addEventListener("click", (event) => {
  event.preventDefault();
  formStatus.textContent = "CV download is ready to connect when your CV file is available.";
  document.querySelector("#contact").scrollIntoView({ behavior: "smooth" });
});
