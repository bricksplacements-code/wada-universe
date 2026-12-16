/* WADA UNIVERSE — welcome screen behaviour */
(function () {
  "use strict";

  var body = document.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var leaving = false;

  function enter() {
    if (leaving) return;
    leaving = true;
    try { window.sessionStorage.setItem("wada.entered", "1"); } catch (err) { /* storage unavailable */ }
    body.classList.add("is-leaving");
    window.setTimeout(function () {
      window.location.href = "store.html";
    }, reduceMotion ? 0 : 720);
  }

  var link = document.querySelector(".intro__enter");
  if (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      enter();
    });
    // Anchors open on Enter natively; give Space the same job for keyboard users.
    link.addEventListener("keydown", function (event) {
      if (event.key !== " " && event.key !== "Spacebar") return;
      event.preventDefault();
      enter();
    });
  }

  // Clicking anywhere on the black screen also enters the store.
  document.addEventListener("click", function (event) {
    if (event.target.closest("a, button")) return;
    enter();
  });

  // Enter or Space enters the store when focus is not already on the link.
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Enter" && event.key !== " ") return;
    var target = event.target;
    if (target && (target.tagName === "A" || target.tagName === "BUTTON")) return;
    event.preventDefault();
    enter();
  });

  // Returning with the browser back button must show the word again, not a faded screen.
  window.addEventListener("pageshow", function (event) {
    if (!event.persisted) return;
    leaving = false;
    body.classList.remove("is-leaving");
  });
})();
