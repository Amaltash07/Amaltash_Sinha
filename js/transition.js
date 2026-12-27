/* Cinematic curtain between pages. Loaded in <head> so an arriving page starts covered. */
(function () {
  var root = document.documentElement, KEY = "curtain", busy = false, fallback;
  var store = function (on) { try { on ? sessionStorage.setItem(KEY, "1") : sessionStorage.removeItem(KEY); } catch (e) {} };
  var arriving = false;
  try { arriving = sessionStorage.getItem(KEY) === "1"; } catch (e) {}
  store(false);                                   // a refresh or typed URL never shows the curtain
  if (arriving) root.classList.add("curtain-closed");

  function open() { busy = false; clearTimeout(fallback); root.classList.remove("curtain-closed"); }

  if (arriving) {
    var cap = setTimeout(open, 1500);             // never stay covered, even if something is slow
    addEventListener("DOMContentLoaded", function () {
      var target = location.hash && document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView({ behavior: "instant" });
      var waits = Array.prototype.filter.call(document.images, function (i) {
        var r = i.getBoundingClientRect(); return !i.complete && r.top < innerHeight && r.bottom > 0;
      }).map(function (i) { return new Promise(function (done) { i.addEventListener("load", done); i.addEventListener("error", done); }); });
      if (document.fonts) waits.push(document.fonts.ready);
      var ready = new Promise(function (done) { setTimeout(done, 700); });
      Promise.race([Promise.all(waits), ready]).then(function () {
        requestAnimationFrame(function () { requestAnimationFrame(function () { clearTimeout(cap); open(); }); });
      });
    });
  }

  var page = function (u) { return u.pathname.replace(/index\.html$/, "") + u.search; };

  addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    var u = new URL(a.href, location.href);
    if (u.protocol !== location.protocol || u.host !== location.host) return;   // external, mailto
    if (!/(\/|\.html)$/.test(u.pathname) || page(u) === page(location)) return;  // files, same-page sections
    e.preventDefault();
    if (busy) return;
    busy = true;
    root.classList.add("curtain-closed");
    var ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 200 : 540;
    setTimeout(function () {
      store(true);
      location.href = u.href;
      fallback = setTimeout(function () { store(false); open(); }, 8000);        // navigation never happened
    }, ms);
  });

  addEventListener("pageshow", function (e) { if (e.persisted) { store(false); open(); } });  // back / forward
})();
