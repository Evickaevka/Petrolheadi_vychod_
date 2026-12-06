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
const registrationPhotoInput = document.querySelector("[data-registration-photos]");
const registrationPhotoStatus = document.querySelector("[data-registration-photo-status]");

if (registrationForm instanceof HTMLFormElement && registrationPhotoInput instanceof HTMLInputElement && registrationPhotoStatus) {
  const updatePhotoStatus = () => {
    const photoCount = registrationPhotoInput.files?.length ?? 0;
    registrationPhotoInput.setCustomValidity(photoCount < 3 ? "Vyber aspoň 3 fotografie auta." : "");
    registrationPhotoStatus.textContent = photoCount
      ? `Vybraté fotografie: ${photoCount}`
      : "Zatiaľ nie sú vybraté žiadne fotografie.";
  };

  registrationPhotoInput.addEventListener("change", updatePhotoStatus);
  updatePhotoStatus();

  registrationForm.addEventListener("submit", (event) => {
    event.preventDefault();
    updatePhotoStatus();

    if (!registrationForm.reportValidity()) return;

    const formData = new FormData(registrationForm);
    const photoNames = Array.from(registrationPhotoInput.files ?? [], (file) => file.name);
    const message = [
      `Meno a priezvisko: ${formData.get("name")}`,
      `E-mail: ${formData.get("email")}`,
      `Telefón: ${formData.get("phone")}`,
      `Zraz: ${formData.get("event")}`,
      `Informácie o vozidle: ${formData.get("vehicle")}`,
      `Vybraté fotografie (prilož ich k e-mailu): ${photoNames.join(", ")}`,
    ].join("\n");
    const subject = encodeURIComponent(`Registrácia na zraz: ${formData.get("event")}`);
    const body = encodeURIComponent(message);

    window.location.href = `mailto:petrolheadivychod@gmail.com?subject=${subject}&body=${body}`;
  });
}
