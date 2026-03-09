// ===============================
// Resources page UI + validation
// ===============================

// -------------- DOM references --------------
const actions = document.getElementById("resourceActions");
const resourceNameContainer = document.getElementById("resourceNameContainer");

// Example roles
const role = "admin"; // "reserver" | "admin"

// Buttons
let createButton = null;
let updateButton = null;
let deleteButton = null;

// -------------- Button helpers --------------
const BUTTON_BASE_CLASSES =
  "w-full rounded-2xl px-6 py-3 text-sm font-semibold transition-all duration-200 ease-out";

const BUTTON_ENABLED_CLASSES =
  "bg-brand-primary text-white hover:bg-brand-dark/80 shadow-soft";

function addButton({ label, type = "button", value, classes = "" }) {
  const btn = document.createElement("button");
  btn.type = type;
  btn.textContent = label;
  btn.name = "action";
  if (value) btn.value = value;

  btn.className = `${BUTTON_BASE_CLASSES} ${classes}`.trim();
  actions.appendChild(btn);
  return btn;
}

function setButtonEnabled(btn, enabled) {
  if (!btn) return;

  btn.disabled = !enabled;
  btn.classList.toggle("cursor-not-allowed", !enabled);
  btn.classList.toggle("opacity-50", !enabled);

  if (!enabled) {
    btn.classList.remove("hover:bg-brand-dark/80");
  } else {
    btn.classList.add("hover:bg-brand-dark/80");
  }
}

function renderActionButtons(currentRole) {
  if (currentRole === "reserver") {
    createButton = addButton({
      label: "Create",
      type: "submit",
      value: "create",
      classes: BUTTON_ENABLED_CLASSES,
    });
  }

  if (currentRole === "admin") {
    createButton = addButton({
      label: "Create",
      type: "submit",
      value: "create",
      classes: BUTTON_ENABLED_CLASSES,
    });

    updateButton = addButton({
      label: "Update",
      type: "button",
      value: "update",
      classes: BUTTON_ENABLED_CLASSES,
    });

    deleteButton = addButton({
      label: "Delete",
      type: "button",
      value: "delete",
      classes: BUTTON_ENABLED_CLASSES,
    });
  }

  setButtonEnabled(createButton, false);
  setButtonEnabled(updateButton, false);
  setButtonEnabled(deleteButton, false);
}

// -------------- Input creation --------------
function createResourceNameInput(container) {
  const input = document.createElement("input");

  input.id = "resourceName";
  input.name = "resourceName";
  input.type = "text";
  input.placeholder = "e.g., Meeting Room A";

  input.className = `
    mt-2 w-full rounded-2xl border border-black/10 bg-white
    px-4 py-3 text-sm outline-none
    focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/30
    transition-all duration-200 ease-out
  `;

  container.appendChild(input);
  return input;
}

// -------------- Validation rules --------------
function isResourceNameValid(value) {
  const trimmed = value.trim();
  const allowedPattern = /^[a-zA-Z0-9äöåÄÖÅ ]+$/;

  return (
    trimmed.length >= 5 &&
    trimmed.length <= 30 &&
    allowedPattern.test(trimmed)
  );
}

function isResourceDescriptionValid(value) {
  const trimmed = value.trim();
  const allowedPattern = /^[a-zA-Z0-9äöåÄÖÅ ]+$/;

  return (
    trimmed.length >= 10 &&
    trimmed.length <= 50 &&
    allowedPattern.test(trimmed)
  );
}

function isResourcePriceValid(value) {
  const trimmed = String(value).trim();

  if (trimmed === "") return false;

  const numberValue = Number(trimmed);
  return Number.isFinite(numberValue) && numberValue >= 0;
}

function getSelectedPriceUnit() {
  const checked = document.querySelector('input[name="resourcePriceUnit"]:checked');
  return checked ? checked.value : "";
}

function isResourcePriceUnitValid() {
  return getSelectedPriceUnit() !== "";
}

// -------------- Visual states --------------
function setInputVisualState(input, state) {
  if (!input) return;

  input.classList.remove(
    "border-green-500",
    "bg-green-100",
    "focus:ring-green-500/30",
    "border-red-500",
    "bg-red-100",
    "focus:ring-red-500/30"
  );

  if (state === "valid") {
    input.classList.add(
      "border-green-500",
      "bg-green-100",
      "focus:ring-green-500/30"
    );
    input.setAttribute("aria-invalid", "false");
  } else if (state === "invalid") {
    input.classList.add(
      "border-red-500",
      "bg-red-100",
      "focus:ring-red-500/30"
    );
    input.setAttribute("aria-invalid", "true");
  } else {
    input.setAttribute("aria-invalid", "false");
  }
}

// -------------- Form state helpers --------------
function getResourceFormElements() {
  return {
    resourceName: document.getElementById("resourceName"),
    resourceDescription: document.getElementById("resourceDescription"),
    resourceAvailable: document.getElementById("resourceAvailable"),
    resourcePrice: document.getElementById("resourcePrice"),
  };
}

function getCleanFormValues() {
  const elements = getResourceFormElements();

  return {
    resourceName: elements.resourceName ? elements.resourceName.value.trim() : "",
    resourceDescription: elements.resourceDescription
      ? elements.resourceDescription.value.trim()
      : "",
    resourceAvailable: elements.resourceAvailable
      ? elements.resourceAvailable.checked
      : false,
    resourcePrice: elements.resourcePrice ? elements.resourcePrice.value.trim() : "",
    resourcePriceUnit: getSelectedPriceUnit(),
  };
}

function isResourceFormValid() {
  const values = getCleanFormValues();

  return (
    isResourceNameValid(values.resourceName) &&
    isResourceDescriptionValid(values.resourceDescription) &&
    isResourcePriceValid(values.resourcePrice) &&
    isResourcePriceUnitValid()
  );
}

function updateFormValidity() {
  const elements = getResourceFormElements();
  const values = getCleanFormValues();

  const nameState =
    values.resourceName === ""
      ? "invalid"
      : isResourceNameValid(values.resourceName)
      ? "valid"
      : "invalid";

  const descriptionState =
    values.resourceDescription === ""
      ? "invalid"
      : isResourceDescriptionValid(values.resourceDescription)
      ? "valid"
      : "invalid";

  setInputVisualState(elements.resourceName, nameState);
  setInputVisualState(elements.resourceDescription, descriptionState);

  setButtonEnabled(createButton, isResourceFormValid());
}

// -------------- Event wiring --------------
function attachValidationListeners() {
  const elements = getResourceFormElements();
  const priceUnitRadios = document.querySelectorAll('input[name="resourcePriceUnit"]');

  if (elements.resourceName) {
    elements.resourceName.addEventListener("input", updateFormValidity);
  }

  if (elements.resourceDescription) {
    elements.resourceDescription.addEventListener("input", updateFormValidity);
  }

  if (elements.resourcePrice) {
    elements.resourcePrice.addEventListener("input", updateFormValidity);
  }

  if (elements.resourceAvailable) {
    elements.resourceAvailable.addEventListener("change", updateFormValidity);
  }

  priceUnitRadios.forEach((radio) => {
    radio.addEventListener("change", updateFormValidity);
  });

  updateFormValidity();
}

// -------------- Expose helpers for form.js --------------
window.isResourceNameValid = isResourceNameValid;
window.isResourceDescriptionValid = isResourceDescriptionValid;
window.isResourcePriceValid = isResourcePriceValid;
window.isResourcePriceUnitValid = isResourcePriceUnitValid;
window.getSelectedPriceUnit = getSelectedPriceUnit;
window.getCleanFormValues = getCleanFormValues;
window.isResourceFormValid = isResourceFormValid;
window.updateFormValidity = updateFormValidity;

// -------------- Bootstrapping --------------
renderActionButtons(role);
createResourceNameInput(resourceNameContainer);
attachValidationListeners();