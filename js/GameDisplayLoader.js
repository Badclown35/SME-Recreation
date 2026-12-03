/* Catalog loader and game launcher. Game entries are defined in data/games.json. */
(function (global) {
  "use strict";

  var games = [];
  var activeCategory = "All";
  var activeView = "grid";

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char];
    });
  }

  function safeLocalOrHttpsUrl(value) {
    try {
      var url = new URL(value, document.baseURI);
      if (url.protocol !== "https:" && url.origin !== location.origin) return null;
      if (url.protocol !== "https:" && url.origin === location.origin) return url.href;
      return url.href;
    } catch (_) { return null; }
  }

  function card(game) {
    var cover = game.thumbnail ? '<img loading="lazy" src="' + escapeHtml(safeLocalOrHttpsUrl(game.thumbnail) || "") + '" alt="">' : escapeHtml((game.title || "?").slice(0, 2).toUpperCase());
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
    var url = game.launchUrl ? safeLocalOrHttpsUrl(game.launchUrl) : null;
    if (!url) {
      window.alert("This game has no valid launch URL yet.");
      return;
    }
    var dialog = document.getElementById("game-dialog");
    var frame = document.getElementById("game-frame");
    var title = document.getElementById("active-game-title");
    var note = document.getElementById("active-game-note");
    if (!dialog || !frame) return;
    title.textContent = game.title;
    note.textContent = game.sourceUrl ? "Source: " + game.sourceUrl + " · Check its license before redistribution." : "Only load games from sources you trust.";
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
        games = Array.isArray(data.games) ? data.games : [];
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
    if (frame) frame.src = "about:blank";
  }

  global.GameDisplayLoader = { init: init, render: render, launchGame: launchGame };
  document.addEventListener("DOMContentLoaded", init);
})(window);
