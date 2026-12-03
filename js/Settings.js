/* Lightweight settings controller for the recreation launcher. */
(function () {
  "use strict";
  var keys = {
    dark: "sme-recreation:dark",
    reducedMotion: "sme-recreation:reduced-motion",
    dyslexia: "sme-recreation:dyslexia"
  };

  function read(key, fallback) {
    try {
      var value = localStorage.getItem(key);
      return value === null ? fallback : value === "true";
    } catch (_) { return fallback; }
  }

  function apply() {
    document.body.classList.toggle("light-theme", !read(keys.dark, true));
    document.body.classList.toggle("reduced-motion", read(keys.reducedMotion, false));
    document.body.classList.toggle("dyslexia-font", read(keys.dyslexia, false));
  }

  function bind(id, key, fallback) {
    var input = document.getElementById(id);
    if (!input) return;
    input.checked = read(key, fallback);
    input.addEventListener("change", function () {
      try { localStorage.setItem(key, String(input.checked)); } catch (_) {}
      apply();
    });
  }

  function init() {
    bind("setting-dark", keys.dark, true);
    bind("setting-reduced-motion", keys.reducedMotion, false);
    bind("setting-dyslexia", keys.dyslexia, false);
    apply();

    var dialog = document.getElementById("settings-dialog");
    var open = document.getElementById("settings-open");
    var close = document.getElementById("settings-close");
    if (open && dialog) open.addEventListener("click", function () { dialog.showModal(); });
    if (close && dialog) close.addEventListener("click", function () { dialog.close(); });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
