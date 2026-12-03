/* Same-origin path helpers. No third-party CDN is assumed by default. */
(function (global) {
  "use strict";

  function normalizePath(path) {
    return String(path || "").replace(/^\/+/, "");
  }

  function cdndata(path) {
    return new URL(normalizePath(path), document.baseURI).toString();
  }

  function cdnicons(path) {
    return cdndata("assets/icons/" + normalizePath(path));
  }

  function addstamp(url) {
    var parsed = new URL(url, document.baseURI);
    parsed.searchParams.set("t", String(Date.now()));
    return parsed.toString();
  }

  global.getcdnlink = function () { return new URL("./", document.baseURI).toString(); };
  global.cdndata = cdndata;
  global.cdnicons = cdnicons;
  global.addstamp = addstamp;
})(window);
