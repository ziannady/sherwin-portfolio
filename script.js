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

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

if (finePointer.matches) {
  const customCursor = document.createElement("div");
  customCursor.className = "custom-cursor";
  customCursor.setAttribute("aria-hidden", "true");
  customCursor.innerHTML = '<span class="custom-cursor-dot"></span><span class="custom-cursor-ring"></span>';
  document.body.append(customCursor);
  root.dataset.customCursor = "true";

  document.addEventListener("pointermove", (event) => {
    customCursor.style.setProperty("--cursor-x", `${event.clientX}px`);
    customCursor.style.setProperty("--cursor-y", `${event.clientY}px`);
    customCursor.classList.add("visible");

    const target = event.target;
    const isInteractive = target instanceof Element &&
      target.closest("a, button, input, textarea, select, [role='button']");
    customCursor.classList.toggle("interactive", Boolean(isInteractive));
  });

  document.addEventListener("pointerdown", () => customCursor.classList.add("pressed"));
  document.addEventListener("pointerup", () => customCursor.classList.remove("pressed"));
  window.addEventListener("blur", () => customCursor.classList.remove("visible", "pressed"));
  window.addEventListener("mouseout", (event) => {
    if (!event.relatedTarget) customCursor.classList.remove("visible", "pressed");
  });
}

const particleCanvas = document.querySelector(".nano-particles");

if (particleCanvas) {
  const particleContext = particleCanvas.getContext("2d");

  if (particleContext) {
    let particles = [];
    let canvasWidth = 0;
    let canvasHeight = 0;
    let animationFrame = 0;

    const drawParticles = () => {
      particleContext.clearRect(0, 0, canvasWidth, canvasHeight);
      const shouldMove = !document.hidden;

      particles.forEach((particle) => {
        if (shouldMove) {
          particle.x += particle.speedX;
          particle.y += particle.speedY;

          if (particle.x < -particle.radius) particle.x = canvasWidth + particle.radius;
          if (particle.x > canvasWidth + particle.radius) particle.x = -particle.radius;
          if (particle.y < -particle.radius) particle.y = canvasHeight + particle.radius;
          if (particle.y > canvasHeight + particle.radius) particle.y = -particle.radius;
        }
      });

      const bondDistance = Math.max(92, Math.min(140, canvasWidth * 0.12));
      const bonds = new Map();

      particles.forEach((particle, index) => {
        const neighbors = particles
          .map((other, otherIndex) => ({
            otherIndex,
            distance: Math.hypot(other.x - particle.x, other.y - particle.y)
          }))
          .filter((neighbor) => neighbor.otherIndex !== index && neighbor.distance < bondDistance)
          .sort((first, second) => first.distance - second.distance)
          .slice(0, 3);

        neighbors.forEach(({ otherIndex }) => {
          const firstIndex = Math.min(index, otherIndex);
          const secondIndex = Math.max(index, otherIndex);
          bonds.set(`${firstIndex}-${secondIndex}`, [particles[firstIndex], particles[secondIndex]]);
        });
      });

      particleContext.lineCap = "round";
      bonds.forEach(([first, second]) => {
        const bondGradient = particleContext.createLinearGradient(first.x, first.y, second.x, second.y);
        bondGradient.addColorStop(0, "rgba(80, 84, 92, 0.82)");
        bondGradient.addColorStop(0.5, "rgba(196, 201, 210, 0.72)");
        bondGradient.addColorStop(1, "rgba(62, 66, 74, 0.82)");
        particleContext.beginPath();
        particleContext.moveTo(first.x, first.y);
        particleContext.lineTo(second.x, second.y);
        particleContext.strokeStyle = bondGradient;
        particleContext.lineWidth = Math.max(2, Math.min(first.radius, second.radius) * 0.48);
        particleContext.stroke();
      });

      particles.forEach((particle) => {
        const sphereGradient = particleContext.createRadialGradient(
          particle.x - particle.radius * 0.38,
          particle.y - particle.radius * 0.42,
          particle.radius * 0.03,
          particle.x,
          particle.y,
          particle.radius
        );
        sphereGradient.addColorStop(0, "rgba(255, 255, 255, 0.98)");
        sphereGradient.addColorStop(0.12, "rgba(207, 211, 218, 0.96)");
        sphereGradient.addColorStop(0.34, "rgba(91, 96, 106, 0.98)");
        sphereGradient.addColorStop(0.72, "rgba(22, 25, 31, 1)");
        sphereGradient.addColorStop(1, "rgba(2, 3, 6, 1)");
        particleContext.beginPath();
        particleContext.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        particleContext.fillStyle = sphereGradient;
        particleContext.shadowColor = "rgba(0, 0, 0, 0.55)";
        particleContext.shadowBlur = particle.radius * 0.65;
        particleContext.fill();

        particleContext.beginPath();
        particleContext.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        particleContext.strokeStyle = "rgba(226, 231, 239, 0.28)";
        particleContext.lineWidth = 0.6;
        particleContext.stroke();

        particleContext.beginPath();
        particleContext.ellipse(
          particle.x - particle.radius * 0.32,
          particle.y - particle.radius * 0.38,
          particle.radius * 0.16,
          particle.radius * 0.23,
          -0.55,
          0,
          Math.PI * 2
        );
        particleContext.fillStyle = "rgba(255, 255, 255, 0.48)";
        particleContext.fill();
      });

      particleContext.shadowBlur = 0;

      if (shouldMove) animationFrame = window.requestAnimationFrame(drawParticles);
    };

    const resizeParticleCanvas = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvasWidth = window.innerWidth;
      canvasHeight = window.innerHeight;
      particleCanvas.width = Math.round(canvasWidth * pixelRatio);
      particleCanvas.height = Math.round(canvasHeight * pixelRatio);
      particleContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const particleCount = Math.max(22, Math.min(58, Math.round(canvasWidth / 22)));
      particles = Array.from({ length: particleCount }, () => ({
        x: Math.random() * canvasWidth,
        y: Math.random() * canvasHeight,
        radius: Math.random() * 7 + 9,
        speedX: (Math.random() - 0.5) * 0.35,
        speedY: (Math.random() - 0.5) * 0.35
      }));

      window.cancelAnimationFrame(animationFrame);
      drawParticles();
    };

    window.addEventListener("resize", resizeParticleCanvas, { passive: true });
    document.addEventListener("visibilitychange", resizeParticleCanvas);
    resizeParticleCanvas();
  }
}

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

const typewriterText = document.querySelector("#typewriter-text");

if (typewriterText) {
  const name = "Sherwin Cunanan";
  let characterIndex = 0;
  let isDeleting = false;

  const updateName = () => {
    typewriterText.textContent = name.slice(0, characterIndex);

    if (!isDeleting && characterIndex < name.length) {
      characterIndex += 1;
      window.setTimeout(updateName, 130);
    } else if (!isDeleting) {
      isDeleting = true;
      window.setTimeout(updateName, 1100);
    } else if (characterIndex > 0) {
      characterIndex -= 1;
      window.setTimeout(updateName, 65);
    } else {
      isDeleting = false;
      window.setTimeout(updateName, 350);
    }
  };

  window.setTimeout(updateName, 350);
}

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

const portfolioDemo = document.querySelector(".portfolio-demo");

if (portfolioDemo) {
  const portfolioPanels = portfolioDemo.querySelectorAll("[data-portfolio-panel]");
  const portfolioSectionButtons = portfolioDemo.querySelectorAll("[data-portfolio-section]");

  portfolioSectionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedSection = button.dataset.portfolioSection;
      portfolioSectionButtons.forEach((sectionButton) => {
        sectionButton.setAttribute("aria-pressed", String(sectionButton === button));
      });
      portfolioPanels.forEach((panel) => {
        panel.hidden = panel.dataset.portfolioPanel !== selectedSection;
      });
    });
  });

  const portfolioThemeButton = portfolioDemo.querySelector(".portfolio-theme-button");
  portfolioThemeButton.addEventListener("click", () => {
    const isLight = portfolioDemo.classList.toggle("is-light");
    portfolioThemeButton.textContent = isLight ? "Dark mode" : "Light mode";
    portfolioThemeButton.setAttribute("aria-pressed", String(isLight));
  });
}

const miniCalculator = document.querySelector("#mini-calculator");
const calculatorResult = document.querySelector("#calculator-result");

miniCalculator.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(miniCalculator);
  const firstNumber = Number(formData.get("firstNumber"));
  const secondNumber = Number(formData.get("secondNumber"));
  const operation = formData.get("operation");

  if (!Number.isFinite(firstNumber) || !Number.isFinite(secondNumber)) {
    calculatorResult.textContent = "Please enter valid numbers.";
    return;
  }

  if (operation === "divide" && secondNumber === 0) {
    calculatorResult.textContent = "Cannot divide by zero. Try another number.";
    return;
  }

  const operations = {
    add: firstNumber + secondNumber,
    subtract: firstNumber - secondNumber,
    multiply: firstNumber * secondNumber,
    divide: firstNumber / secondNumber
  };
  const result = operations[operation];
  calculatorResult.textContent = `Result: ${Number(result.toPrecision(10))}`;
});

const christmasGiftButton = document.querySelector("#christmas-gift-button");
const christmasMessage = document.querySelector("#christmas-message");

if (christmasGiftButton && christmasMessage) {
  christmasGiftButton.addEventListener("click", () => {
    christmasGiftButton.classList.remove("opened");
    void christmasGiftButton.offsetWidth;
    christmasGiftButton.classList.add("opened");
    christmasMessage.textContent =
      "My greatest gift this Christmas is having you in my life. Thank you for your love, patience, and the happiness you bring. I love you more than words can say, asawa.";
    christmasGiftButton.innerHTML = "<span aria-hidden=\"true\">❤️</span> Merry Christmas, asawa";
  });
}

const focusForm = document.querySelector("#focus-form");
const focusInput = document.querySelector("#focus-input");
const focusList = document.querySelector("#focus-list");
const focusProgress = document.querySelector("#focus-progress");

if (focusForm && focusInput && focusList && focusProgress) {
  const updateFocusProgress = () => {
    const tasks = focusList.querySelectorAll(".focus-task");
    const completedTasks = focusList.querySelectorAll(".focus-task input:checked");
    focusProgress.textContent = `${completedTasks.length} of ${tasks.length} tasks complete`;
  };

  focusForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const taskName = focusInput.value.trim();
    if (!taskName) return;

    const task = document.createElement("li");
    task.className = "focus-task";
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    const name = document.createElement("span");
    name.textContent = taskName;
    label.append(checkbox, name);

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.setAttribute("aria-label", `Remove ${taskName}`);
    removeButton.textContent = "×";
    task.append(label, removeButton);
    focusList.append(task);
    focusInput.value = "";
    focusInput.focus();
    updateFocusProgress();
  });

  focusList.addEventListener("change", (event) => {
    if (event.target instanceof HTMLInputElement && event.target.type === "checkbox") {
      updateFocusProgress();
    }
  });

  focusList.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const removeButton = event.target.closest("button");
    if (removeButton) {
      removeButton.closest(".focus-task")?.remove();
      updateFocusProgress();
    }
  });

  updateFocusProgress();
}

const moodPrompt = document.querySelector("#mood-prompt");
const moodPrompts = {
  great: "That's lovely. Take a moment to enjoy what is going well.",
  okay: "You don't have to have it all figured out. One step at a time.",
  low: "Be gentle with yourself. It's okay to ask someone you trust for support.",
  tired: "Rest is productive too. If you can, give yourself a quiet moment."
};

if (moodPrompt) {
  document.querySelectorAll("[data-mood]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-mood]").forEach((moodButton) => {
        moodButton.setAttribute("aria-pressed", String(moodButton === button));
      });
      moodPrompt.textContent = moodPrompts[button.dataset.mood];
    });
  });
}

const bankingBalance = document.querySelector("#banking-balance");
const bankingMessage = document.querySelector("#banking-message");
let demoBalance = 10000;

document.querySelectorAll("[data-banking-action]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.bankingAction === "deposit") {
      demoBalance += 500;
      bankingMessage.textContent = "Success! ₱500.00 was deposited.";
    } else if (demoBalance >= 500) {
      demoBalance -= 500;
      bankingMessage.textContent = "Success! ₱500.00 was withdrawn.";
    } else {
      bankingMessage.textContent = "Insufficient balance for this withdrawal.";
    }

    bankingBalance.textContent = `₱${demoBalance.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  });
});
