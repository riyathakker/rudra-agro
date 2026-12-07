/* Rudra Agro Engineer — i18n engine (vanilla JS, no dependencies) */
(function (window) {
  "use strict";

  var LANG_KEY = "rae_lang";
  var SUPPORTED = ["en", "hi", "gu"];
  var DEFAULT_LANG = "en";
  var cache = {};

  function getStoredLang() {
    try {
      var saved = window.localStorage.getItem(LANG_KEY);
      if (saved && SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (e) {}
    return DEFAULT_LANG;
  }

  function setStoredLang(lang) {
    try { window.localStorage.setItem(LANG_KEY, lang); } catch (e) {}
  }

  function getByPath(obj, path) {
    return path.split(".").reduce(function (acc, key) {
      return acc && typeof acc === "object" ? acc[key] : undefined;
    }, obj);
  }

  function translationsUrl(lang) {
    return "translations/" + lang + ".json";
  }

  function loadLang(lang) {
    if (cache[lang]) return Promise.resolve(cache[lang]);
    return fetch(translationsUrl(lang), { cache: "force-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("Failed to load " + lang + ".json");
        return res.json();
      })
      .then(function (data) {
        cache[lang] = data;
        return data;
      });
  }

  function applyStaticBindings(root, dict) {
    root.querySelectorAll("[data-i18n]").forEach(function (el) {
      var val = getByPath(dict, el.getAttribute("data-i18n"));
      if (typeof val === "string") el.textContent = val;
    });
    root.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var val = getByPath(dict, el.getAttribute("data-i18n-placeholder"));
      if (typeof val === "string") el.setAttribute("placeholder", val);
    });
    root.querySelectorAll("[data-i18n-aria-label]").forEach(function (el) {
      var val = getByPath(dict, el.getAttribute("data-i18n-aria-label"));
      if (typeof val === "string") el.setAttribute("aria-label", val);
    });
  }

  function syncLangControls(lang) {
    document.querySelectorAll(".lang-select").forEach(function (sel) {
      sel.value = lang;
    });
    document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang-btn") === lang));
    });
  }

  function setLanguage(lang) {
    if (SUPPORTED.indexOf(lang) === -1) lang = DEFAULT_LANG;
    return loadLang(lang).then(function (dict) {
      document.documentElement.setAttribute("lang", lang);
      applyStaticBindings(document, dict);
      syncLangControls(lang);
      setStoredLang(lang);
      window.RAE_I18N = { lang: lang, dict: dict };
      document.dispatchEvent(new CustomEvent("i18n:loaded", { detail: { lang: lang, dict: dict } }));
      return dict;
    });
  }

  function init() {
    var lang = getStoredLang();
    setLanguage(lang).catch(function (err) {
      console.error("i18n init failed:", err);
    });

    document.addEventListener("change", function (e) {
      if (e.target && e.target.classList && e.target.classList.contains("lang-select")) {
        setLanguage(e.target.value);
      }
    });

    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-lang-btn]");
      if (btn) setLanguage(btn.getAttribute("data-lang-btn"));
    });
  }

  window.RAE_i18n = { setLanguage: setLanguage, getByPath: getByPath, SUPPORTED: SUPPORTED };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
