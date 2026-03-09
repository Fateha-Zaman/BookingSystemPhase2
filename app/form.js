// ===============================
// Form handling for resources page
// ===============================

// -------------- Helpers --------------
function $(id) {
  return document.getElementById(id);
}

function logSection(title, data) {
  console.group(title);
  console.log(data);
  console.groupEnd();
}

function getPayload(actionValue) {
  const cleanValues =
    typeof window.getCleanFormValues === "function"
      ? window.getCleanFormValues()
      : {
          resourceName: $("resourceName")?.value.trim() ?? "",
          resourceDescription: $("resourceDescription")?.value.trim() ?? "",
          resourceAvailable: $("resourceAvailable")?.checked ?? false,
          resourcePrice: $("resourcePrice")?.value.trim() ?? "",
          resourcePriceUnit:
            document.querySelector('input[name="resourcePriceUnit"]:checked')?.value ?? "",
        };

  return {
    action: actionValue,
    resourceName: cleanValues.resourceName,
    resourceDescription: cleanValues.resourceDescription,
    resourceAvailable: cleanValues.resourceAvailable,
    resourcePrice: cleanValues.resourcePrice,
    resourcePriceUnit: cleanValues.resourcePriceUnit,
  };
}

function isPayloadValid(payload) {
  if (typeof window.isResourceFormValid === "function") {
    return window.isResourceFormValid();
  }

  return (
    payload.resourceName !== "" &&
    payload.resourceDescription !== "" &&
    payload.resourcePrice !== "" &&
    payload.resourcePriceUnit !== ""
  );
}

// -------------- Form wiring --------------
document.addEventListener("DOMContentLoaded", () => {
  const form = $("resourceForm");
  if (!form) {
    console.warn('resourceForm not found. Ensure the form has id="resourceForm".');
    return;
  }

  form.addEventListener("submit", onSubmit);
});

async function onSubmit(event) {
  event.preventDefault();

  const submitter = event.submitter;
  const actionValue = submitter && submitter.value ? submitter.value : "create";

  const payload = getPayload(actionValue);

  if (!isPayloadValid(payload)) {
    console.error("Form is invalid. Request was not sent.");
    if (typeof window.updateFormValidity === "function") {
      window.updateFormValidity();
    }
    return;
  }

  logSection("Sending payload to httpbin.org/post", payload);

  try {
    const response = await fetch("https://httpbin.org/post", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      throw new Error(`HTTP ${response.status} ${response.statusText}\n${text}`);
    }

    const data = await response.json();

    console.group("Response from httpbin.org");
    console.log("Status:", response.status);
    console.log("URL:", data.url);
    console.log("You sent (echo):", data.json);
    console.log("Headers (echoed):", data.headers);
    console.groupEnd();

  } catch (err) {
    console.error("POST error:", err);
  }
}