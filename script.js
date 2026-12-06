const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

if (menuToggle && primaryNav) {
  const setMenuOpen = (isOpen) => {
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    primaryNav.classList.toggle("is-open", isOpen);
  };

  menuToggle.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });

  primaryNav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
}

const galleryFilters = document.querySelectorAll("[data-gallery-filter]");
const galleryItems = document.querySelectorAll("[data-gallery-category]");

if (galleryFilters.length && galleryItems.length) {
  galleryFilters.forEach((filter) => {
    filter.addEventListener("click", () => {
      const selectedCategory = filter.dataset.galleryFilter;

      galleryFilters.forEach((button) => {
        const isSelected = button === filter;
        button.classList.toggle("is-active", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
      });

      galleryItems.forEach((item) => {
        item.hidden = selectedCategory !== "vsetko" && item.dataset.galleryCategory !== selectedCategory;
      });
    });
  });
}

const galleryLightbox = document.querySelector(".gallery-lightbox");
const lightboxImage = document.querySelector(".lightbox-image");
const lightboxCounter = document.querySelector(".lightbox-counter");

if (galleryLightbox instanceof HTMLDialogElement && lightboxImage instanceof HTMLImageElement && lightboxCounter) {
  let currentPhotoIndex = 0;

  const getVisiblePhotos = () => Array.from(galleryItems).filter((item) => !item.hidden);

  const showPhoto = (index) => {
    const visiblePhotos = getVisiblePhotos();
    if (!visiblePhotos.length) return;

    currentPhotoIndex = (index + visiblePhotos.length) % visiblePhotos.length;
    const photo = visiblePhotos[currentPhotoIndex].querySelector("img");
    if (!photo) return;

    lightboxImage.src = photo.src;
    lightboxImage.alt = photo.alt;
    lightboxCounter.textContent = `${currentPhotoIndex + 1} / ${visiblePhotos.length}`;
  };

  document.querySelector(".gallery-grid")?.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest(".gallery-photo-button");
    if (!button) return;

    const visiblePhotos = getVisiblePhotos();
    const selectedItem = button.closest("[data-gallery-category]");
    const index = visiblePhotos.indexOf(selectedItem);
    if (index < 0) return;

    showPhoto(index);
    galleryLightbox.showModal();
  });

  document.querySelector(".lightbox-previous")?.addEventListener("click", () => {
    showPhoto(currentPhotoIndex - 1);
  });

  document.querySelector(".lightbox-next")?.addEventListener("click", () => {
    showPhoto(currentPhotoIndex + 1);
  });

  document.querySelector(".lightbox-close")?.addEventListener("click", () => {
    galleryLightbox.close();
  });

  galleryLightbox.addEventListener("click", (event) => {
    if (event.target === galleryLightbox) galleryLightbox.close();
  });

  galleryLightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showPhoto(currentPhotoIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showPhoto(currentPhotoIndex + 1);
    }
  });
}

const registrationForm = document.querySelector("#car-registration-form");
const registrationPhotoInputs = document.querySelectorAll("[data-registration-photo]");
const registrationPhotoStatus = document.querySelector("[data-registration-photo-status]");
const registrationConfirmation = document.querySelector("[data-registration-confirmation]");
const phoneNumberInput = document.querySelector("[data-phone-number]");
const registrationFields = registrationForm?.querySelectorAll("[data-validate]") ?? [];
const registrationEventSelect = registrationForm?.querySelector('select[name="event"]');

if (registrationEventSelect instanceof HTMLSelectElement) {
  const eventId = new URLSearchParams(window.location.search).get("event");
  const matchingOption = Array.from(registrationEventSelect.options)
    .find((option) => option.dataset.eventId === eventId);
  if (matchingOption) registrationEventSelect.value = matchingOption.value;
}

if (phoneNumberInput instanceof HTMLInputElement) {
  phoneNumberInput.addEventListener("input", () => {
    phoneNumberInput.value = phoneNumberInput.value.replace(/\D/g, "").slice(0, 9);
  });
}

if (registrationForm instanceof HTMLFormElement && registrationPhotoInputs.length && registrationPhotoStatus) {
  let submitAttempted = false;

  const getValidationMessage = (field) => {
    if (field.validity.valueMissing) {
      if (field.name === "name") return "Zadaj meno a priezvisko.";
      if (field.name === "email") return "Zadaj e-mailovú adresu.";
      if (field.name === "phone") return "Zadaj telefónne číslo.";
      if (field.name === "event") return "Vyber akciu.";
      if (field.name === "vehicle") return "Doplň informácie o svojom aute.";
      if (field.type === "file") return "Vyber aspoň jednu fotografiu auta.";
    }

    if (field.name === "email" && (field.validity.typeMismatch || field.validity.patternMismatch)) {
      return "E-mail nemá správny tvar. Skontroluj zavináč a doménu.";
    }

    if (field.name === "phone" && (field.validity.patternMismatch || field.validity.tooShort)) {
      return "Telefónne číslo musí obsahovať presne 9 číslic.";
    }

    return field.validity.valid ? "" : "Skontroluj zadaný údaj.";
  };

  const updateValidationMessage = (field) => {
    const error = field.closest(".registration-field")?.querySelector("[data-validation-error]");
    if (!error) return field.validity.valid;

    const message = getValidationMessage(field);
    error.textContent = message;
    if (message) {
      field.setAttribute("aria-invalid", "true");
    } else {
      field.removeAttribute("aria-invalid");
    }
    return !message;
  };

  registrationFields.forEach((field) => {
    field.addEventListener("blur", () => {
      field.dataset.touched = "true";
      updateValidationMessage(field);
    });

    const validateIfNeeded = () => {
      if (submitAttempted || field.dataset.touched === "true") updateValidationMessage(field);
    };

    field.addEventListener("input", validateIfNeeded);
    field.addEventListener("change", validateIfNeeded);
  });

  const updatePhotoStatus = () => {
    const photoCount = Array.from(registrationPhotoInputs)
      .filter((input) => input instanceof HTMLInputElement && input.files?.length)
      .length;
    registrationPhotoStatus.textContent = photoCount
      ? `Vybraté fotografie: ${photoCount} z 3`
      : "Zatiaľ nie sú vybraté žiadne fotografie.";
  };

  registrationPhotoInputs.forEach((input) => input.addEventListener("change", updatePhotoStatus));
  updatePhotoStatus();

  registrationForm.addEventListener("submit", (event) => {
    event.preventDefault();
    updatePhotoStatus();
    submitAttempted = true;

    const invalidFields = Array.from(registrationFields).filter((field) => !updateValidationMessage(field));
    if (invalidFields.length) {
      invalidFields[0].focus();
      return;
    }

    const formData = new FormData(registrationForm);
    const photoNames = Array.from(registrationPhotoInputs)
      .filter((input) => input instanceof HTMLInputElement)
      .flatMap((input) => Array.from(input.files ?? [], (file) => file.name));
    const message = [
      `Meno a priezvisko: ${formData.get("name")}`,
      `E-mail: ${formData.get("email")}`,
      `Telefón: +421 ${formData.get("phone")}`,
      `Akcia: ${formData.get("event")}`,
      `Informácie o vozidle: ${formData.get("vehicle")}`,
      `Fotografie auta (prilož ich k správe): ${photoNames.join(", ")}`,
    ].join("\n");
    const subject = encodeURIComponent(`Registrácia na akciu: ${formData.get("event")}`);
    const body = encodeURIComponent(message);

    if (registrationConfirmation instanceof HTMLDialogElement) registrationConfirmation.showModal();
    window.location.href = `mailto:petrolheadivychod@gmail.com?subject=${subject}&body=${body}`;
  });
}

if (registrationConfirmation instanceof HTMLDialogElement) {
  document.querySelector("[data-registration-dialog-close]")?.addEventListener("click", () => {
    registrationConfirmation.close();
  });

  registrationConfirmation.addEventListener("click", (event) => {
    if (event.target === registrationConfirmation) registrationConfirmation.close();
  });
}
