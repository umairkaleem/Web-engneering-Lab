const form = document.querySelector("#register-form");
const nameInput = document.querySelector("#name");
const emailInput = document.querySelector("#email");
const eventSelect = document.querySelector("#event");
const status = document.querySelector("#status");

function setError(input, message) {
  const error = document.querySelector(`#${input.id}-error`);
  error.textContent = message;
  if (message) {
    input.setAttribute("aria-invalid", "true");
  } else {
    input.removeAttribute("aria-invalid");
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const chosenEvent = eventSelect.value;
  let valid = true;

  setError(nameInput, "");
  setError(emailInput, "");
  setError(eventSelect, "");
  status.textContent = "";

  if (name === "") {
    setError(nameInput, "Please enter your name.");
    valid = false;
  }

  if (email === "") {
    setError(emailInput, "Please enter your email.");
    valid = false;
  } else if (!email.includes("@")) {
    setError(emailInput, "Email must contain @.");
    valid = false;
  }

  if (chosenEvent === "") {
    setError(eventSelect, "Please choose an event.");
    valid = false;
  }

  if (!valid) return;

  status.textContent = `Registered ${name} for ${chosenEvent}.`;
  form.reset();
});