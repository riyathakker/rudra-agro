/* Rudra Agro Engineer — shared site behaviour (vanilla JS, no dependencies) */
(function () {
  "use strict";

  var WHATSAPP_NUMBER = "918200401480";

  var PRODUCTS = [
    { id: "pto-shaft-gears", image: "assets/images/product-pto-shaft-gears.webp" },
    { id: "square-shaft-gears", image: "assets/images/product-square-shaft-gears.webp" },
    { id: "disc-distance-gears", image: "assets/images/product-disc-distance-gears.webp" },
    { id: "disc-plates", image: "assets/images/product-disc-plates.webp" },
    { id: "air-tyres", image: "assets/images/product-air-tyres.webp" },
    { id: "solid-tyres", image: "assets/images/product-solid-tyres.webp" }
  ];

  window.RAE = window.RAE || {};
  window.RAE.PRODUCTS = PRODUCTS;
  window.RAE.WHATSAPP_NUMBER = WHATSAPP_NUMBER;

  function buildWhatsAppLink(message) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
  }
  window.RAE.buildWhatsAppLink = buildWhatsAppLink;

  /* ---------- current-page nav highlighting ---------- */
  function markCurrentNav() {
    var path = (window.location.pathname.split("/").pop() || "index.html");
    if (path === "") path = "index.html";
    document.querySelectorAll(".main-nav a, .mobile-nav a").forEach(function (a) {
      var href = a.getAttribute("href");
      if (href === path || (path === "index.html" && href === "./")) {
        a.setAttribute("aria-current", "page");
      }
    });
  }

  /* ---------- mobile nav ---------- */
  function initMobileNav() {
    var toggle = document.querySelector(".nav-toggle");
    var panel = document.querySelector(".mobile-nav");
    if (!toggle || !panel) return;

    function close() {
      toggle.setAttribute("aria-expanded", "false");
      panel.classList.remove("open");
      document.body.style.overflow = "";
    }
    function open() {
      toggle.setAttribute("aria-expanded", "true");
      panel.classList.add("open");
      document.body.style.overflow = "hidden";
    }

    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      expanded ? close() : open();
    });
    panel.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  }

  /* ---------- reveal-on-scroll ---------- */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- footer year ---------- */
  function initFooterYear() {
    var el = document.getElementById("year");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  /* ---------- product grid + modal (home page) ---------- */
  function renderProducts(dict) {
    var grid = document.getElementById("product-grid");
    if (!grid) return;
    var items = (dict.products && dict.products.items) || {};

    grid.innerHTML = PRODUCTS.map(function (p) {
      var t = items[p.id] || {};
      return (
        '<article class="product-card reveal">' +
          '<div class="product-media">' +
            '<img src="' + p.image + '" alt="' + escapeHtml(t.name || p.id) + '" loading="lazy" width="400" height="300">' +
          "</div>" +
          "<h3>" + escapeHtml(t.name || "") + "</h3>" +
          '<p class="desc">' + escapeHtml(t.short || "") + "</p>" +
          '<div class="card-actions">' +
            '<button type="button" class="btn btn-outline btn-sm" data-view-product="' + p.id + '">' +
              escapeHtml(dict.common && dict.common.viewDetails || "View Details") +
            "</button>" +
            '<button type="button" class="btn btn-primary btn-sm" data-enquire-product="' + p.id + '">' +
              escapeHtml(dict.common && dict.common.enquireNow || "Enquire Now") +
            "</button>" +
          "</div>" +
        "</article>"
      );
    }).join("");

    initReveal();
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function openProductModal(productId, dict) {
    var overlay = document.getElementById("product-modal");
    if (!overlay) return;
    var product = PRODUCTS.find(function (p) { return p.id === productId; });
    var t = (dict.products && dict.products.items && dict.products.items[productId]) || {};
    if (!product || !t) return;

    overlay.querySelector("[data-modal-title]").textContent = t.name || "";
    overlay.querySelector("[data-modal-desc]").textContent = t.description || "";
    var img = overlay.querySelector("[data-modal-image]");
    img.src = product.image;
    img.alt = t.name || "";

    var specsWrap = overlay.querySelector("[data-modal-specs]");
    specsWrap.innerHTML = (t.specs || []).map(function (s) {
      return "<tr><td>" + escapeHtml(s.label) + "</td><td>" + escapeHtml(s.value) + "</td></tr>";
    }).join("");

    var enquireBtn = overlay.querySelector("[data-modal-enquire]");
    var message = "Hi Rudra Agro Engineer, I'm interested in " + (t.name || productId) + ". Please share more details.";
    enquireBtn.href = buildWhatsAppLink(message);

    var formLink = overlay.querySelector("[data-modal-form-link]");
    if (formLink) formLink.href = "inquiry.html?product=" + encodeURIComponent(productId);

    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    overlay.dataset.currentProduct = productId;
  }

  function closeProductModal() {
    var overlay = document.getElementById("product-modal");
    if (!overlay) return;
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function initProductInteractions() {
    document.addEventListener("click", function (e) {
      var viewBtn = e.target.closest("[data-view-product]");
      if (viewBtn && window.RAE_I18N) {
        openProductModal(viewBtn.getAttribute("data-view-product"), window.RAE_I18N.dict);
        return;
      }
      var enquireBtn = e.target.closest("[data-enquire-product]");
      if (enquireBtn && window.RAE_I18N) {
        var dict = window.RAE_I18N.dict;
        var t = (dict.products && dict.products.items && dict.products.items[enquireBtn.getAttribute("data-enquire-product")]) || {};
        var message = "Hi Rudra Agro Engineer, I'm interested in " + (t.name || "") + ". Please share more details.";
        window.open(buildWhatsAppLink(message), "_blank", "noopener");
        return;
      }
      if (e.target.closest("[data-modal-close]") || e.target.id === "product-modal") {
        closeProductModal();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeProductModal();
    });
  }

  document.addEventListener("i18n:loaded", function (e) {
    renderProducts(e.detail.dict);
  });

  document.addEventListener("DOMContentLoaded", function () {
    markCurrentNav();
    initMobileNav();
    initReveal();
    initFooterYear();
    initProductInteractions();

    document.querySelectorAll(".js-year").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  });
})();
