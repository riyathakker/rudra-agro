/* Rudra Agro Engineer — inquiry form (vanilla JS, no backend) */
(function () {
  "use strict";

  function qs(sel, root) { return (root || document).querySelector(sel); }

  function populateProductOptions(dict) {
    var select = qs("#product");
    if (!select) return;
    var items = (dict.products && dict.products.items) || {};
    var placeholder = (dict.inquiry && dict.inquiry.labels && dict.inquiry.labels.productPlaceholder) || "Select a product";

    var current = select.value;
    select.innerHTML = '<option value="" disabled selected>' + placeholder + "</option>" +
      window.RAE.PRODUCTS.map(function (p) {
        var name = (items[p.id] && items[p.id].name) || p.id;
        return '<option value="' + p.id + '">' + name + "</option>";
      }).join("");

    var params = new URLSearchParams(window.location.search);
    var fromQuery = params.get("product");
    if (fromQuery && items[fromQuery]) {
      select.value = fromQuery;
    } else if (current) {
      select.value = current;
    }
  }

  function setError(field, message) {
    var wrap = field.closest(".field");
    if (!wrap) return;
    wrap.classList.add("has-error");
    var msg = wrap.querySelector(".error-msg");
    if (msg) msg.textContent = message;
  }

  function clearError(field) {
    var wrap = field.closest(".field");
    if (!wrap) return;
    wrap.classList.remove("has-error");
  }

  function isValidMobile(value) {
    var digits = value.replace(/[\s-]/g, "");
    return /^(\+?91)?[6-9]\d{9}$/.test(digits);
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function initForm() {
    var form = qs("#inquiry-form");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var dict = (window.RAE_I18N && window.RAE_I18N.dict) || {};
      var v = (dict.inquiry && dict.inquiry.validation) || {};

      var name = qs("#full-name", form);
      var mobile = qs("#mobile", form);
      var email = qs("#email", form);
      var product = qs("#product", form);
      var tractorModel = qs("#tractor-model", form);
      var message = qs("#message", form);

      var valid = true;

      [name, mobile, product, message].forEach(clearError);
      clearError(email);

      if (!name.value.trim()) { setError(name, v.nameRequired || "Required"); valid = false; }
      if (!mobile.value.trim()) {
        setError(mobile, v.mobileRequired || "Required"); valid = false;
      } else if (!isValidMobile(mobile.value)) {
        setError(mobile, v.mobileInvalid || "Invalid mobile number"); valid = false;
      }
      if (email.value.trim() && !isValidEmail(email.value.trim())) {
        setError(email, v.emailInvalid || "Invalid email"); valid = false;
      }
      if (!product.value) { setError(product, v.productRequired || "Required"); valid = false; }
      if (!message.value.trim()) { setError(message, v.messageRequired || "Required"); valid = false; }

      if (!valid) {
        var firstError = form.querySelector(".has-error input, .has-error select, .has-error textarea");
        if (firstError) firstError.focus();
        return;
      }

      var items = (dict.products && dict.products.items) || {};
      var productName = (items[product.value] && items[product.value].name) || product.value;

      var lines = [
        "Hi Rudra Agro Engineer, I'd like to enquire:",
        "Name: " + name.value.trim(),
        "Mobile: " + mobile.value.trim(),
        email.value.trim() ? "Email: " + email.value.trim() : null,
        "Product: " + productName,
        tractorModel.value.trim() ? "Tractor Model: " + tractorModel.value.trim() : null,
        "Message: " + message.value.trim()
      ].filter(Boolean);

      var link = window.RAE.buildWhatsAppLink(lines.join("\n"));

      var successPanel = qs("#form-success");
      var successLink = qs("#form-success-link");
      if (successLink) successLink.href = link;
      if (successPanel) {
        successPanel.classList.add("show");
        successPanel.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      window.open(link, "_blank", "noopener");
    });

    [qs("#full-name", form), qs("#mobile", form), qs("#email", form), qs("#product", form), qs("#message", form)]
      .filter(Boolean)
      .forEach(function (field) {
        field.addEventListener("input", function () { clearError(field); });
        field.addEventListener("change", function () { clearError(field); });
      });
  }

  document.addEventListener("i18n:loaded", function (e) {
    populateProductOptions(e.detail.dict);
  });

  document.addEventListener("DOMContentLoaded", initForm);
})();
