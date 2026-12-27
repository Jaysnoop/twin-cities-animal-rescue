// Data arrays/objects (meets Advanced rubric requirement)
const programs = [
  { id: "adopt-dog", title: "Dog Adoption", category: "Adopt", summary: "Match with rescued dogs ready for a permanent home." },
  { id: "adopt-cat", title: "Cat Adoption", category: "Adopt", summary: "Meet vaccinated, socialized cats looking for families." },
  { id: "foster-pup", title: "Puppy Foster", category: "Foster", summary: "Provide short-term care for puppies before adoption." },
  { id: "foster-senior", title: "Senior Pet Foster", category: "Foster", summary: "Give older pets a calm, comfortable home environment." },
  { id: "vol-shelter", title: "Shelter Care Volunteer", category: "Volunteer", summary: "Help with feeding, walking, and enrichment shifts." },
  { id: "vol-events", title: "Adoption Event Helper", category: "Volunteer", summary: "Assist with weekend adoption events in the Twin Cities." }
];

let selectedFilter = "All";
let savedInterests = [];

// Storage helpers
function loadFromStorage() {
  const storedFilter = localStorage.getItem("selectedFilter");
  const storedSaved = localStorage.getItem("savedInterests");

  if (storedFilter) {
    selectedFilter = storedFilter;
  }

  try {
    savedInterests = storedSaved ? JSON.parse(storedSaved) : [];
  } catch (err) {
    savedInterests = [];
  }
}

function saveToStorage() {
  localStorage.setItem("selectedFilter", selectedFilter);
  localStorage.setItem("savedInterests", JSON.stringify(savedInterests));
}

// Render interactive cards on services.html
function renderPrograms() {
  const container = document.getElementById("program-list");
  const countEl = document.getElementById("saved-count");
  if (!container) return;

  const filtered = selectedFilter === "All"
    ? programs
    : programs.filter((item) => item.category === selectedFilter);

  container.innerHTML = filtered.map((item) => {
    const isSaved = savedInterests.includes(item.id);
    return `
      <div class="program-card">
        <h3>${item.title}</h3>
        <p><strong>Category:</strong> ${item.category}</p>
        <p>${item.summary}</p>
        <button type="button" class="save-btn" data-id="${item.id}">
          ${isSaved ? "Saved ✓" : "Save Interest"}
        </button>
      </div>
    `;
  }).join("");

  if (countEl) {
    countEl.textContent = `Saved Interests: ${savedInterests.length}`;
  }

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.category === selectedFilter);
  });

  document.querySelectorAll(".save-btn").forEach((btn) => {
    btn.addEventListener("click", () => toggleSaveInterest(btn.dataset.id));
  });
}

function toggleSaveInterest(id) {
  if (savedInterests.includes(id)) {
    savedInterests = savedInterests.filter((itemId) => itemId !== id);
  } else {
    savedInterests.push(id);
  }
  saveToStorage();
  renderPrograms();
}

function setupFilters() {
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedFilter = btn.dataset.category;
      saveToStorage();
      renderPrograms();
    });
  });
}

// Pre-fill saved interests on contact.html
function prefillContactInterests() {
  const messageField = document.getElementById("message");
  if (!messageField || savedInterests.length === 0 || messageField.value.trim() !== "") return;

  const names = programs
    .filter((p) => savedInterests.includes(p.id))
    .map((p) => p.title);

  if (names.length > 0) {
    messageField.placeholder = `Interested in: ${names.join(", ")}`;
  }
}

// Form validation on contact.html
function showFieldError(errorId, message) {
  const el = document.getElementById(errorId);
  if (el) el.textContent = message;
}

function clearFormErrors() {
  showFieldError("name-error", "");
  showFieldError("email-error", "");
  showFieldError("message-error", "");
}

function validateContactForm(event) {
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const messageInput = document.getElementById("message");
  const statusEl = document.getElementById("form-status");

  if (!nameInput || !emailInput || !messageInput) return;

  clearFormErrors();
  if (statusEl) statusEl.textContent = "";

  let isValid = true;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (nameInput.value.trim() === "") {
    showFieldError("name-error", "Please enter your name.");
    isValid = false;
  }

  if (!emailPattern.test(emailInput.value.trim())) {
    showFieldError("email-error", "Please enter a valid email address (e.g., name@example.com).");
    isValid = false;
  }

  if (messageInput.value.trim().length < 10) {
    showFieldError("message-error", "Please enter a message of at least 10 characters.");
    isValid = false;
  }

  if (!isValid) {
    event.preventDefault();
  } else if (statusEl) {
    event.preventDefault();
    statusEl.textContent = "Thank you! Your inquiry has been validated and is ready to send.";
  }
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  loadFromStorage();
  setupFilters();
  renderPrograms();
  prefillContactInterests();

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", validateContactForm);
  }
});
