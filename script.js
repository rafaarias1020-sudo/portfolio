// Interactive Projects page and Contact form validation
// Wait until the HTML is ready before attaching event listeners.
document.addEventListener("DOMContentLoaded", () => {
  const filters = document.querySelectorAll(".filter-button");
  const cards = document.querySelectorAll(".project-card");
  const filterStatus = document.getElementById("filter-status");

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.filter;
      let visibleCount = 0;
      cards.forEach((card) => {
        const show = selected === "all" || card.dataset.category === selected;
        card.hidden = !show;
        if (show) visibleCount++;
      });
      filters.forEach((filter) => {
        const active = filter === button;
        filter.classList.toggle("active", active);
        filter.setAttribute("aria-pressed", String(active));
      });
      if (filterStatus) {
        filterStatus.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "project" : "projects"}${selected === "all" ? "" : " in " + button.textContent.trim()}.`;
      }
    });
  });

  const form = document.getElementById("contact-form");
  if (!form) return;
  const status = document.getElementById("form-status");
  const fields = ["fname", "lname", "email", "message"];

  function validateField(input) {
    const value = input.value.trim();
    let error = "";
    if (!value) error = "This field is required.";
    else if ((input.id === "fname" || input.id === "lname") && value.length < 2) error = "Please enter at least 2 characters.";
    else if (input.id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = "Please enter a valid email address.";
    else if (input.id === "message" && value.length < 10) error = "Please enter at least 10 characters.";
    const errorElement = document.getElementById(`${input.id}-error`);
    errorElement.textContent = error;
    input.setAttribute("aria-invalid", String(Boolean(error)));
    return !error;
  }

  fields.forEach((id) => {
    const input = document.getElementById(id);
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") validateField(input);
      status.textContent = "";
      status.className = "form-status";
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    if (button.disabled) return;
    let firstInvalid = null;
    fields.forEach((id) => {
      const input = document.getElementById(id);
      if (!validateField(input) && !firstInvalid) firstInvalid = input;
    });
    if (firstInvalid) {
      status.textContent = "Please correct the highlighted fields before continuing.";
      status.className = "form-status status-error";
      firstInvalid.focus();
      return;
    }
    const data = new FormData(form);
    button.disabled = true;
    button.textContent = "Sending...";
    status.textContent = "Sending your message...";
    status.className = "form-status";
    fields.forEach(id => document.getElementById(id).readOnly = true);
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: data,
        headers: { "Accept": "application/json" }
      });
      if (response.ok) {
        form.reset();
        status.textContent = "Thank you! Your message has been submitted successfully.";
        status.className = "form-status status-success";
      } else {
        status.textContent = "Unable to send your message. Please try again or use the email link above.";
        status.className = "form-status status-error";
      }
    } catch (error) {
      status.textContent = "Connection error. Please try again later.";
      status.className = "form-status status-error";
    } finally {
      fields.forEach(id => document.getElementById(id).readOnly = false);
      button.disabled = false;
      button.textContent = "Send Message";
    }
  });
});
