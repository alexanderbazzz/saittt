document.addEventListener("DOMContentLoaded", () => {
  // Mobile menu toggle
  const burgerBtn = document.getElementById("burgerBtn");
  const mobileNav = document.getElementById("mobileNav");

  if (burgerBtn && mobileNav) {
    burgerBtn.addEventListener("click", () => {
      const isHidden = mobileNav.hidden;
      mobileNav.hidden = !isHidden;
      burgerBtn.setAttribute("aria-expanded", String(isHidden));
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.hidden = true;
        burgerBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Toast helper
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
      showToast(successMsg);
    }
  }

  // Copy phone button
  const copyPhoneBtn = document.getElementById("copyPhoneBtn");
  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener("click", () => {
      copyText("+7 (953) 748-00-62", "Номер +7 (953) 748-00-62 скопирован");
    });
  }

  // Quick quote summary builder
  const vehicleType = document.getElementById("vehicleType");
  const serviceType = document.getElementById("serviceType");
  const routeInput = document.getElementById("routeInput");
  const quoteSummary = document.getElementById("quoteSummary");
  const copyQuoteBtn = document.getElementById("copyQuoteBtn");

  function buildQuoteText() {
    const vehicle = vehicleType ? vehicleType.value : "";
    const service = serviceType ? serviceType.value : "";
    const route = routeInput && routeInput.value.trim() ? routeInput.value.trim() : "уточню по телефону";
    return `Здравствуйте! Нужен эвакуатор. Техника: ${vehicle}. Задача: ${service}. Маршрут: ${route}.`;
  }

  function updateQuoteSummary() {
    if (!quoteSummary) return;
    quoteSummary.textContent = buildQuoteText();
  }

  if (vehicleType && serviceType && routeInput) {
    [vehicleType, serviceType].forEach((el) => el.addEventListener("change", updateQuoteSummary));
    routeInput.addEventListener("input", updateQuoteSummary);
    updateQuoteSummary();
  }

  if (copyQuoteBtn) {
    copyQuoteBtn.addEventListener("click", () => {
      copyText(buildQuoteText(), "Текст заявки скопирован — можно отправить ВКонтакте");
    });
  }

  // Gallery filter + show-more pagination + lightbox with prev/next navigation
  const filterButtons = document.querySelectorAll(".filter-btn");
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const galleryToggleBtn = document.getElementById("galleryToggleBtn");
  const galleryMoreWrap = galleryToggleBtn ? galleryToggleBtn.parentElement : null;

  const INITIAL_ALL_LIMIT = 9;
  let activeFilter = "all";
  let isExpanded = false;

  function renderGallery() {
    let visibleCount = 0;
    let totalMatching = 0;

    galleryItems.forEach((item) => {
      const cats = (item.dataset.cat || "").split(" ");
      const match = activeFilter === "all" || cats.includes(activeFilter);

      if (!match) {
        item.classList.add("is-hidden");
        item.classList.remove("is-collapsed");
        return;
      }

      totalMatching += 1;
      item.classList.remove("is-hidden");

      if (activeFilter === "all" && !isExpanded && visibleCount >= INITIAL_ALL_LIMIT) {
        item.classList.add("is-collapsed");
      } else {
        item.classList.remove("is-collapsed");
        visibleCount += 1;
      }
    });

    if (galleryMoreWrap && galleryToggleBtn) {
      if (activeFilter === "all" && totalMatching > INITIAL_ALL_LIMIT) {
        galleryMoreWrap.hidden = false;
        galleryToggleBtn.textContent = isExpanded
          ? "Свернуть галерею"
          : `Показать все фото (${totalMatching})`;
      } else {
        galleryMoreWrap.hidden = true;
      }
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter || "all";
      filterButtons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      renderGallery();
    });
  });

  if (galleryToggleBtn) {
    galleryToggleBtn.addEventListener("click", () => {
      isExpanded = !isExpanded;
      renderGallery();
    });
  }

  renderGallery();

  // Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");

  let lightboxList = [];
  let lightboxIndex = 0;

  function getOpenableItems() {
    return galleryItems.filter((item) => !item.classList.contains("is-hidden"));
  }

  function showLightboxItem(index) {
    if (!lightboxList.length || !lightboxImg || !lightboxCaption) return;
    lightboxIndex = (index + lightboxList.length) % lightboxList.length;
    const item = lightboxList[lightboxIndex];
    const img = item.querySelector("img");
    const cap = item.querySelector("figcaption");
    if (!img) return;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = `${cap ? cap.textContent : img.alt} (${lightboxIndex + 1} / ${lightboxList.length})`;
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => {
      if (!lightbox) return;
      lightboxList = getOpenableItems();
      const idx = lightboxList.indexOf(item);
      showLightboxItem(idx >= 0 ? idx : 0);
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
    });
  });

  if (lightboxPrev) {
    lightboxPrev.addEventListener("click", (e) => {
      e.stopPropagation();
      showLightboxItem(lightboxIndex - 1);
    });
  }

  if (lightboxNext) {
    lightboxNext.addEventListener("click", (e) => {
      e.stopPropagation();
      showLightboxItem(lightboxIndex + 1);
    });
  }

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showLightboxItem(lightboxIndex - 1);
    if (e.key === "ArrowRight") showLightboxItem(lightboxIndex + 1);
  });
});
