/* Progressive enhancements only — site is 100% functional without JavaScript. */
(function () {
  "use strict";

  // 1. Copy-to-clipboard buttons (e.g., support email on Contact page).
  var copyButtons = document.querySelectorAll("[data-copy]");
  copyButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      if (!text) return;

      var originalLabel = btn.getAttribute("data-label") || btn.textContent;
      btn.setAttribute("data-label", originalLabel);

      function showCopied() {
        btn.textContent = "Copied";
        btn.classList.add("btn-copied");
        window.setTimeout(function () {
          btn.textContent = originalLabel;
          btn.classList.remove("btn-copied");
        }, 2000);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(showCopied).catch(function () {
          fallbackCopy(text, showCopied);
        });
      } else {
        fallbackCopy(text, showCopied);
      }
    });
  });

  function fallbackCopy(text, onDone) {
    var input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand("copy");
      onDone();
    } catch (e) {
      // Ignore copy failure; mailto link remains directly usable.
    }
    document.body.removeChild(input);
  }

  // 2. Collapse mobile TOC by default on small viewports, keep open on desktop.
  var tocBox = document.querySelector(".toc-box");
  if (tocBox && window.matchMedia && window.matchMedia("(max-width: 860px)").matches) {
    tocBox.removeAttribute("open");
  }

  // 3. Highlight active section in Table of Contents when scrolling.
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".toc-list a[href^='#']"));
  if (!tocLinks.length || typeof IntersectionObserver === "undefined") return;

  var sections = tocLinks
    .map(function (link) {
      var id = link.getAttribute("href").slice(1);
      return document.getElementById(id);
    })
    .filter(Boolean);

  if (!sections.length) return;

  function setActive(id) {
    tocLinks.forEach(function (link) {
      var match = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", match);
    });
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      });
    },
    { rootMargin: "-80px 0px -70% 0px", threshold: 0 }
  );

  sections.forEach(function (section) {
    observer.observe(section);
  });
})();
