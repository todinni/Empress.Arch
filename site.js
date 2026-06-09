const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const navMenu = document.querySelector("[data-nav-menu]");
const revealItems = document.querySelectorAll(".reveal");
const counters = document.querySelectorAll("[data-counter]");
const modal = document.querySelector("[data-service-modal]");
const modalTitle = modal?.querySelector("[data-modal-title]");
const modalText = modal?.querySelector("[data-modal-text]");
const modalCta = modal?.querySelector("[data-modal-cta]");
const closeModal = modal?.querySelector("[data-modal-close]");
const serviceCards = document.querySelectorAll(".service-card");
const contactForm = document.querySelector("[data-contact-form]");
const formFeedback = document.querySelector("[data-form-feedback]");
const testimonialCards = [...document.querySelectorAll(".testimonial-card")];
const testimonialPrev = document.querySelector("[data-testimonial-prev]");
const testimonialNext = document.querySelector("[data-testimonial-next]");

const setHeaderState = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 24);
};

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  navMenu.classList.toggle("is-open", !isOpen);
  header.classList.toggle("is-open", !isOpen);
});

navMenu?.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link) return;
  menuToggle?.setAttribute("aria-expanded", "false");
  navMenu.classList.remove("is-open");
  header.classList.remove("is-open");
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item) => revealObserver.observe(item));

const animateCounter = (counter) => {
  const target = Number(counter.dataset.target || 0);
  const suffix = counter.dataset.suffix || "";
  const duration = 1200;
  const startTime = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    counter.textContent = `${Math.round(target * eased)}${suffix}`;
    if (progress < 1) requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
};

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.65 }
);

counters.forEach((counter) => counterObserver.observe(counter));

serviceCards.forEach((card) => {
  card.addEventListener("click", () => {
    modalTitle.textContent = card.dataset.modalTitle;
    modalText.textContent = card.dataset.modalText;
    modalCta.href = "#contato";
    modal.showModal();
    document.body.classList.add("modal-open");
  });
});

closeModal?.addEventListener("click", () => modal.close());

modal?.addEventListener("close", () => {
  document.body.classList.remove("modal-open");
});

modalCta?.addEventListener("click", () => {
  modal.close();
});

let activeTestimonial = 0;
let testimonialTimer;

const showTestimonial = (index) => {
  testimonialCards[activeTestimonial].classList.remove("is-active");
  activeTestimonial = (index + testimonialCards.length) % testimonialCards.length;
  testimonialCards[activeTestimonial].classList.add("is-active");
};

const restartTestimonials = () => {
  clearInterval(testimonialTimer);
  testimonialTimer = setInterval(() => showTestimonial(activeTestimonial + 1), 5200);
};

testimonialPrev?.addEventListener("click", () => {
  showTestimonial(activeTestimonial - 1);
  restartTestimonials();
});

testimonialNext?.addEventListener("click", () => {
  showTestimonial(activeTestimonial + 1);
  restartTestimonials();
});

if (testimonialCards.length > 1) restartTestimonials();

const errorMessages = {
  nome: "Informe seu nome completo.",
  telefone: "Informe um telefone válido.",
  email: "Informe um e-mail válido.",
  servico: "Selecione o serviço de interesse.",
  mensagem: "Escreva uma mensagem com pelo menos 10 caracteres."
};

const setFieldValidity = (field, isValid) => {
  const wrapper = field.closest(".field");
  const error = document.querySelector(`[data-error-for="${field.id}"]`);
  wrapper?.classList.toggle("is-invalid", !isValid);
  if (error) error.textContent = isValid ? "" : errorMessages[field.id];
};

contactForm?.addEventListener("input", (event) => {
  const field = event.target.closest("input, select, textarea");
  if (!field) return;
  setFieldValidity(field, field.checkValidity());
});

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = [...contactForm.querySelectorAll("input, select, textarea")];
  const isValid = fields.every((field) => {
    const valid = field.checkValidity();
    setFieldValidity(field, valid);
    return valid;
  });

  if (!isValid) {
    formFeedback.textContent = "Revise os campos destacados antes de enviar.";
    formFeedback.style.color = "#b42318";
    return;
  }

  const formData = new FormData(contactForm);
  const nome = formData.get("nome");
  const servico = formData.get("servico");
  formFeedback.style.color = "";
  formFeedback.textContent = `${nome}, recebemos sua solicitação para ${servico}. Nossa equipe retornará em breve.`;
  contactForm.reset();
});
