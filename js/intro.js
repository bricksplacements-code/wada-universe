/* WADA UNIVERSE — welcome screen behaviour */
(function () {
  "use strict";

  var body = document.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var leaving = false;
  var canvas = document.getElementById("introCosmos");
  var ctx = canvas && canvas.getContext("2d");
  var stars = [];
  var particles = [];
  var shootingStars = [];
  var width = 0;
  var height = 0;
  var pixelRatio = 1;

  function resizeCosmos() {
    if (!canvas || !ctx) return;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    stars = [];
    var count = Math.min(180, Math.max(70, Math.round(width * height / 10500)));
    for (var i = 0; i < count; i += 1) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.25 + .2,
        a: Math.random() * .52 + .12,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * .0008 + .0002
      });
    }
  }

  function splash(x, y) {
    if (!canvas || !ctx || reduceMotion) return;
    for (var i = 0; i < 54; i += 1) {
      var angle = Math.random() * Math.PI * 2;
      var speed = Math.random() * 5 + 2;
      particles.push({
        x: x, y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        size: Math.random() * 2.2 + .5,
        hue: Math.random() > .78 ? "208, 183, 117" : "246, 243, 236"
      });
    }
  }

  function drawCosmos(time) {
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, width, height);
    stars.forEach(function (star) {
      var alpha = star.a + Math.sin(time * star.speed + star.phase) * .1;
      ctx.fillStyle = "rgba(246, 243, 236, " + Math.max(.04, alpha) + ")";
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    });
    if (!reduceMotion && Math.random() < .006 && shootingStars.length < 2) {
      shootingStars.push({
        x: Math.random() * width * .8,
        y: Math.random() * height * .38,
        vx: Math.random() * 7 + 7,
        vy: Math.random() * 3 + 2,
        life: 1
      });
    }
    shootingStars = shootingStars.filter(function (star) {
      star.x += star.vx;
      star.y += star.vy;
      star.life -= .018;
      var length = 70 * star.life;
      var gradient = ctx.createLinearGradient(star.x, star.y, star.x - length, star.y - length * .35);
      gradient.addColorStop(0, "rgba(246, 243, 236, " + Math.max(0, star.life) + ")");
      gradient.addColorStop(1, "rgba(246, 243, 236, 0)");
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(star.x, star.y);
      ctx.lineTo(star.x - length, star.y - length * .35);
      ctx.stroke();
      return star.life > 0 && star.x < width + 100 && star.y < height + 100;
    });
    particles = particles.filter(function (particle) {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vx *= .965;
      particle.vy *= .965;
      particle.life -= .022;
      ctx.fillStyle = "rgba(" + particle.hue + ", " + Math.max(0, particle.life) + ")";
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size * particle.life, 0, Math.PI * 2);
      ctx.fill();
      return particle.life > 0;
    });
    if (!reduceMotion || particles.length) window.requestAnimationFrame(drawCosmos);
  }

  resizeCosmos();
  if (canvas && ctx) {
    window.addEventListener("resize", resizeCosmos);
    window.requestAnimationFrame(drawCosmos);
  }

  function enter() {
    if (leaving) return;
    leaving = true;
    splash(window.innerWidth / 2, window.innerHeight / 2);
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
    splash(event.clientX, event.clientY);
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
