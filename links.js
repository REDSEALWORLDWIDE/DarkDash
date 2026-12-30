// Reads links.txt and puts the links on the page. To change a link, change links.txt, not this file.
(function () {
  "use strict";
  var box = document.querySelector("[data-download]"), premium = document.querySelector("[data-premium]");

  function read(text) {
    var out = {};
    text.replace(/^\uFEFF/, "").split(/\r\n|\r|\n/).forEach(function (line) {
      line = line.trim();
      if (!line || line[0] === "#") return;
      if (/^(https?:\/\/|www\.)/i.test(line)) { if (!out.download) out.download = line; return; }   // only a link, without "download ="
      var at = line.search(/[=:]/);
      if (at > 0) out[line.slice(0, at).trim().toLowerCase()] = line.slice(at + 1).trim();
    });
    return out;
  }
  // a web address, or a file that lies next to this page. Anything else is refused
  function address(link) {
    link = (link || "").replace(/^["'<]+|["'>]+$/g, "").trim();
    if (!link) return null;
    if (!/^https?:\/\//i.test(link)) {
      if (/^[a-z0-9-]+(\.[a-z0-9-]+)+\//i.test(link) || /^www\./i.test(link)) link = "https://" + link;
      else if (/^[a-z][a-z0-9+.-]*:/i.test(link) || !/\.[a-z0-9]{2,5}$/i.test(link)) return null;
    }
    try { var url = new URL(link, location.href); } catch (e) { return null; }
    return /^https?:$/.test(url.protocol) ? url : null;
  }
  function add(to, tag, text, cls) { var e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; to.appendChild(e); return e; }
  function say(text) { if (box) { box.textContent = ""; add(box, "p", text, "dim"); } }

  fetch("links.txt?" + Date.now(), { cache: "no-store" }).then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.text();
  }).then(function (text) {
    var links = read(text), url = address(links.download), code = address(links.premium);
    if (premium && code) add(premium, "a", "Get a code", "button main").href = code.href;
    if (!box) return;
    if (!url) { say("The download isn't up yet. Please look again later."); return; }
    box.textContent = "";
    add(add(box, "p", ""), "a", "Download " + (links.version || "DashDark"), "button main").href = url.href;
    if (url.host !== location.host) add(box, "p", "The file is on " + url.host.replace(/^www\./, "") + ".", "dim");
  }).catch(function () { say("The download link couldn't be loaded. Please reload the page."); });
})();
