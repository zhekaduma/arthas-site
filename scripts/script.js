// Интерактивность сайта Arthas (Vanilla JavaScript)
"use strict";
document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".site-nav");
  function closeMenu() {
    if (!menuButton || !navigation) return;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Открыть меню");
    navigation.classList.remove("is-open");
  }
  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!open));
      menuButton.setAttribute("aria-label", open ? "Открыть меню" : "Закрыть меню");
      navigation.classList.toggle("is-open", !open);
    });
    navigation.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
    window.addEventListener("resize", () => { if (window.innerWidth > 680) closeMenu(); });
  }

  // Плавная прокрутка по якорным ссылкам.
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const selector = link.getAttribute("href");
      const target = selector && document.querySelector(selector);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", selector);
    });
  });

  // Галерея: фильтрация, полноэкранный просмотр и переключение изображений.
  const dialog = document.getElementById("gallery-dialog");
  const caption = document.getElementById("lightbox-caption");
  const lightboxImage = document.getElementById("lightbox-image");
  const galleryItems = Array.from(document.querySelectorAll("[data-gallery-item]"));
  let currentGalleryIndex = 0;
  const visibleGalleryItems = () => galleryItems.filter(item => !item.hidden);
  function showGalleryItem(index) {
    const items = visibleGalleryItems();
    if (!items.length || !dialog) return;
    currentGalleryIndex = (index + items.length) % items.length;
    const item = items[currentGalleryIndex];
    const image = item.matches("img") ? item : item.querySelector("img");
    if (lightboxImage && image) {
      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt || "Изображение из галереи Артаса";
    }
    if (caption) caption.textContent = item.dataset.title || item.querySelector("figcaption")?.textContent || "Галерея Артаса";
  }
  galleryItems.forEach(item => {
    item.addEventListener("click", () => {
      if (!dialog || typeof dialog.showModal !== "function") return;
      const items = visibleGalleryItems();
      showGalleryItem(items.indexOf(item));
      if (!dialog.open) dialog.showModal();
    });
  });
  const closeButton = document.querySelector(".lightbox__close");
  if (closeButton && dialog) closeButton.addEventListener("click", () => dialog.close());
  if (dialog) dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  const previousButton = document.querySelector(".lightbox__prev");
  const nextButton = document.querySelector(".lightbox__next");
  if (previousButton) previousButton.addEventListener("click", () => showGalleryItem(currentGalleryIndex - 1));
  if (nextButton) nextButton.addEventListener("click", () => showGalleryItem(currentGalleryIndex + 1));
  document.addEventListener("keydown", event => {
    if (!dialog || !dialog.open) return;
    if (event.key === "ArrowLeft") showGalleryItem(currentGalleryIndex - 1);
    if (event.key === "ArrowRight") showGalleryItem(currentGalleryIndex + 1);
  });
  document.querySelectorAll("[data-filter]").forEach(button => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach(item => item.classList.toggle("is-active", item === button));
      galleryItems.forEach(item => { item.hidden = filter !== "all" && item.dataset.category !== filter; });
    });
  });

  // Проверка формы и отправка через Formspree после настройки ID.
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  if (form && status) {
    form.addEventListener("submit", async event => {
      event.preventDefault();
      status.classList.remove("is-error");
      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim();
      const message = form.elements.message.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (name.length < 2) { status.textContent = "Введи имя (минимум 2 символа)."; status.classList.add("is-error"); form.elements.name.focus(); return; }
      if (!emailPattern.test(email)) { status.textContent = "Проверь адрес электронной почты."; status.classList.add("is-error"); form.elements.email.focus(); return; }
      if (message.length < 10) { status.textContent = "Сообщение должно содержать минимум 10 символов."; status.classList.add("is-error"); form.elements.message.focus(); return; }
      const endpoint = form.getAttribute("action");
      if (endpoint.includes("YOUR_FORMSPREE_ID")) { status.textContent = "Проверка пройдена. Для отправки добавь ID Formspree в index.html."; return; }
      const submit = form.querySelector('button[type="submit"]');
      const oldText = submit.textContent;
      submit.disabled = true; submit.textContent = "Отправка...";
      try {
        const response = await fetch(endpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
        if (response.ok) { status.textContent = "Спасибо! Сообщение успешно отправлено."; form.reset(); }
        else { status.textContent = "Не удалось отправить. Проверь настройки Formspree."; status.classList.add("is-error"); }
      } catch {
        status.textContent = "Ошибка соединения. Попробуй позже."; status.classList.add("is-error");
      } finally { submit.disabled = false; submit.textContent = oldText; }
    });
  }
  const year = document.getElementById("current-year");
  if (year) year.textContent = new Date().getFullYear();
});
