/* Catalog loader and game launcher. Supports the project's normalized catalog
   and SME-style metadata records; it does not proxy or bypass source restrictions. */
(function (global) {
  "use strict";

  var games = [];
  var activeCategory = "All";
  var activeView = "grid";
  var SME_CDN_BASE = "https://cdn.startmyeducation.net/";
  var SME_ICON_BASE = "https://cdn.startmyeducation.net/data/app-icons/";

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char];
    });
  }

  function resolveCatalogAsset(value, kind, isSmeRecord) {
    if (typeof value !== "string" || !value.trim()) return "";
    var raw = value.trim();
    try {
      var base = document.baseURI;
      var isAbsolute = /^(https?:)?\/\//i.test(raw);

      if (isSmeRecord && !isAbsolute) {
        if (raw.charAt(0) === "/") raw = raw.slice(1);

        if (kind === "image") {
          if (raw.indexOf("data/") !== 0) base = SME_ICON_BASE;
        } else {
          // Match SME's AppPath(): catalog paths are relative to the CDN root,
          // not an /apps/ subdirectory.
          raw = raw.replace(/^apps?\//i, "");
          base = /^slime\//i.test(raw)
            ? new URL("/", location.origin).href
            : SME_CDN_BASE;
        }
      }

      var url = new URL(raw, base);
      if (url.username || url.password) return "";
      if (url.protocol === "https:") return url.href;
      if (url.origin === location.origin && (url.protocol === "http:" || url.protocol === "https:")) return url.href;
      return "";
    } catch (_) {
      return "";
    }
  }

  function normalizeGame(entry, index) {
    if (!entry || typeof entry !== "object") return null;
    var isSmeRecord = Object.prototype.hasOwnProperty.call(entry, "src") ||
      Object.prototype.hasOwnProperty.call(entry, "name") ||
      Object.prototype.hasOwnProperty.call(entry, "image");
    var title = entry.title || entry.name || "Untitled game";
    var rawLaunch = entry.launchUrl || entry.src || "";
    var rawImage = entry.thumbnail || entry.image || "";
    var launchUrl = /^proxy(?:#|$)/i.test(rawLaunch) ? "" : resolveCatalogAsset(rawLaunch, "launch", isSmeRecord);
    var thumbnail = resolveCatalogAsset(rawImage, "image", isSmeRecord);
    var id = entry.catalogKey || (entry.id == null ? "catalog-entry-" + index : String(entry.id));
    var category = entry.category || entry.type || "Uncategorized";

    return {
      id: id,
      title: String(title),
      description: String(entry.description || ""),
      category: String(category),
      thumbnail: thumbnail,
      launchUrl: launchUrl,
      sourceUrl: typeof entry.sourceUrl === "string" ? entry.sourceUrl :
        (isSmeRecord && /^https:\/\//i.test(rawLaunch) ? rawLaunch : ""),
      license: entry.license || "UNVERIFIED",
      hosting: entry.hosting || (isSmeRecord ? "external-source-pending-review" : "pending")
    };
  }

  function card(game) {
    var cover = game.thumbnail ? '<img loading="lazy" src="' + escapeHtml(game.thumbnail) + '" alt="">' : escapeHtml((game.title || "?").slice(0, 2).toUpperCase());
    var license = game.license && game.license !== "UNVERIFIED" ? game.license : "License review needed";
    return '<article class="game-card">' +
      '<div class="game-cover">' + cover + '</div>' +
      '<div class="game-card-body"><h3>' + escapeHtml(game.title) + '</h3>' +
      '<p>' + escapeHtml(game.description || "No description available yet.") + '</p>' +
      '<div class="game-card-footer"><span class="game-category">' + escapeHtml(game.category || "Uncategorized") + '</span>' +
      '<button class="play-button" type="button" data-launch="' + escapeHtml(game.id) + '"' + (game.launchUrl ? "" : " disabled") + '>' + (game.launchUrl ? "Play" : "Pending") + '</button></div>' +
      '<small class="license-note">' + escapeHtml(license) + '</small></div></article>';
  }

  function visibleGames(query) {
    var q = String(query || "").trim().toLowerCase();
    return games.filter(function (game) {
      var categoryMatch = activeCategory === "All" || game.category === activeCategory;
      var text = [game.title, game.description, game.category].join(" ").toLowerCase();
      return categoryMatch && (!q || text.indexOf(q) !== -1);
    });
  }

  function render() {
    var search = document.getElementById("game-search");
    var grid = document.getElementById("game-grid");
    var count = document.getElementById("game-count");
    if (!grid) return;
    var filtered = visibleGames(search ? search.value : "");
    grid.classList.toggle("list-view", activeView === "list");
    grid.innerHTML = filtered.length ? filtered.map(card).join("") : '<div class="empty-state">No games match that search.</div>';
    if (count) count.textContent = filtered.length + " game" + (filtered.length === 1 ? "" : "s");
    grid.querySelectorAll("[data-launch]").forEach(function (button) {
      button.addEventListener("click", function () { launchGame(button.getAttribute("data-launch")); });
    });
  }

  function renderCategories() {
    var target = document.getElementById("category-filters");
    if (!target) return;
    var categories = ["All"].concat(Array.from(new Set(games.map(function (g) { return g.category; }).filter(Boolean))).sort());
    target.innerHTML = categories.map(function (name) {
      return '<button type="button" class="filter-button' + (name === activeCategory ? ' is-active' : '') + '" data-category="' + escapeHtml(name) + '">' + escapeHtml(name) + '</button>';
    }).join("");
    target.querySelectorAll("[data-category]").forEach(function (button) {
      button.addEventListener("click", function () {
        activeCategory = button.getAttribute("data-category");
        renderCategories();
        render();
      });
    });
  }

  function launchGame(id) {
    var game = games.find(function (entry) { return entry.id === id; });
    if (!game) return;
    var url = game.launchUrl ? resolveCatalogAsset(game.launchUrl, "launch", false) : null;
    if (!url) {
      window.alert("This game has no valid launch URL yet. Check its source and catalog entry.");
      return;
    }
    var dialog = document.getElementById("game-dialog");
    var frame = document.getElementById("game-frame");
    var title = document.getElementById("active-game-title");
    var note = document.getElementById("active-game-note");
    if (!dialog || !frame) return;
    title.textContent = game.title;
    note.textContent = game.sourceUrl ? "Original source: " + game.sourceUrl + " · Verify permission before copying or hosting files." : "Only load games from sources you trust.";

    // SME-hosted games need their own origin storage (for example localStorage).
    // Keep the stricter sandbox for every other host.
    var sandboxTokens = ["allow-scripts", "allow-forms", "allow-pointer-lock", "allow-presentation"];
    try {
      if (new URL(url).origin === "https://cdn.startmyeducation.net") {
        sandboxTokens.push("allow-same-origin");
      }
    } catch (_) {}
    frame.setAttribute("sandbox", sandboxTokens.join(" "));
    frame.src = url;
    dialog.showModal();
  }

  function init() {
    var search = document.getElementById("game-search");
    if (search) search.addEventListener("input", render);
    document.querySelectorAll("[data-view]").forEach(function (button) {
      button.addEventListener("click", function () {
        activeView = button.getAttribute("data-view");
        document.querySelectorAll("[data-view]").forEach(function (item) {
          var selected = item === button;
          item.classList.toggle("is-active", selected);
          item.setAttribute("aria-pressed", String(selected));
        });
        render();
      });
    });
    var close = document.getElementById("game-close");
    if (close) close.addEventListener("click", closeGame);
    var dialog = document.getElementById("game-dialog");
    if (dialog) dialog.addEventListener("close", closeGame);

    fetch("data/games.json")
      .then(function (response) { if (!response.ok) throw new Error("HTTP " + response.status); return response.json(); })
      .then(function (data) {
        var records = Array.isArray(data) ? data : (Array.isArray(data.games) ? data.games : []);
        games = records.map(normalizeGame).filter(Boolean);
        renderCategories();
        render();
      })
      .catch(function () {
        var grid = document.getElementById("game-grid");
        if (grid) grid.innerHTML = '<div class="empty-state">Could not load data/games.json. Run this project through a local web server.</div>';
        var count = document.getElementById("game-count");
        if (count) count.textContent = "Library unavailable";
      });
  }

  function closeGame() {
    var frame = document.getElementById("game-frame");
    if (frame) {
      frame.src = "about:blank";
      frame.setAttribute("sandbox", "allow-scripts allow-forms allow-pointer-lock allow-presentation");
    }
  }

  global.GameDisplayLoader = { init: init, render: render, launchGame: launchGame, normalizeGame: normalizeGame };
  document.addEventListener("DOMContentLoaded", init);
})(window);
