/* ============================================================
   New Horizon Education: поведение страницы
   Без зависимостей. Всё уважает prefers-reduced-motion.
   ============================================================ */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- шапка: тень при скролле ---------- */
  var header = document.querySelector(".header");
  function onHeaderScroll() {
    header.classList.toggle("scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onHeaderScroll, { passive: true });
  onHeaderScroll();

  /* ---------- мобильное меню ---------- */
  var burger = document.querySelector(".burger");
  var mobileMenu = document.getElementById("mobileMenu");
  function closeMenu() {
    document.body.classList.remove("menu-open");
    burger.setAttribute("aria-expanded", "false");
  }
  burger.addEventListener("click", function () {
    var open = document.body.classList.toggle("menu-open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  mobileMenu.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", closeMenu);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  /* ---------- появление секций ---------- */
  var revealed = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealed.forEach(function (el) { io.observe(el); });
  } else {
    revealed.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- герой: стартовая хореография ---------- */
  var hero = document.querySelector(".hero");
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { hero.classList.add("loaded"); });
  });

  /* ---------- счётчики в стикерах ---------- */
  if (!reduceMotion && "IntersectionObserver" in window) {
    var counters = document.querySelectorAll("[data-count]");
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        var el = en.target;
        var target = parseInt(el.getAttribute("data-count"), 10);
        var t0 = performance.now();
        var dur = 1100;
        function tick(now) {
          var p = Math.min(1, (now - t0) / dur);
          var eased = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(target * eased);
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- зрачки следят за курсором ---------- */
  var mainOcto = document.getElementById("octoMain");
  if (mainOcto && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    var pupils = mainOcto.querySelectorAll(".pupil");
    var rafPending = false;
    document.addEventListener("mousemove", function (e) {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(function () {
        rafPending = false;
        var r = mainOcto.getBoundingClientRect();
        if (!r.width) return;
        var dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
        var dy = (e.clientY - (r.top + r.height * 0.45)) / window.innerHeight;
        var mx = Math.max(-1, Math.min(1, dx * 2.4)) * 5;
        var my = Math.max(-1, Math.min(1, dy * 2.4)) * 4;
        pupils.forEach(function (p) {
          p.style.transform = "translate(" + mx.toFixed(1) + "px," + my.toFixed(1) + "px)";
        });
      });
    }, { passive: true });
  }

  /* ---------- клоны осьминожки: пловец на маршруте и ныряльщик ---------- */
  function cloneOcto(targetId, stripDiploma) {
    var target = document.getElementById(targetId);
    if (!target || !mainOcto) return;
    target.innerHTML = mainOcto.innerHTML;
    target.querySelectorAll(".pupil").forEach(function (p) { p.style.transform = ""; });
    if (stripDiploma) {
      var dip = target.querySelector(".arm-r1 g");
      if (dip) dip.remove();
    }
  }
  cloneOcto("routeSwimmer", true);
  cloneOcto("octoDive", true);

  /* ---------- маршрут: прогресс и пловец ---------- */
  var routeWrap = document.getElementById("routeWrap");
  var routePath = document.getElementById("routePath");
  var routeProgress = document.getElementById("routeProgress");
  var swimmer = document.getElementById("routeSwimmer");
  var confettiFired = false;

  if (routeWrap && routePath && swimmer && !reduceMotion) {
    var pathLen = routePath.getTotalLength();
    routeProgress.style.strokeDasharray = pathLen;
    routeProgress.style.strokeDashoffset = pathLen;

    var routeTicking = false;
    function updateRoute() {
      routeTicking = false;
      var rect = routeWrap.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      /* 0 когда верх секции у 85% вьюпорта, 1 когда низ у 30% */
      var start = window.innerHeight * 0.85;
      var end = window.innerHeight * 0.35 - rect.height;
      var p = (rect.top - start) / (end - start);
      p = Math.max(0, Math.min(1, p));

      routeProgress.style.strokeDashoffset = pathLen * (1 - p);

      var pt = routePath.getPointAtLength(pathLen * p);
      var ahead = routePath.getPointAtLength(Math.min(pathLen, pathLen * p + 8));
      var sx = rect.width / 1160;
      var sy = rect.height / 560;
      var x = pt.x * sx;
      var y = pt.y * sy;
      var ang = Math.atan2((ahead.y - pt.y) * sy, (ahead.x - pt.x) * sx) * 180 / Math.PI;
      ang = Math.max(-28, Math.min(28, ang));
      swimmer.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + ang.toFixed(1) + "deg)";
      swimmer.style.left = "0";
      swimmer.style.top = "0";

      if (p > 0.965 && !confettiFired) {
        confettiFired = true;
        burstConfetti(routeWrap, x, y);
      }
    }
    window.addEventListener("scroll", function () {
      if (!routeTicking) {
        routeTicking = true;
        requestAnimationFrame(updateRoute);
      }
    }, { passive: true });
    window.addEventListener("resize", updateRoute);
    updateRoute();
  } else if (swimmer) {
    swimmer.style.display = "none";
  }

  /* ---------- конфетти ---------- */
  var CONFETTI_COLORS = ["#FF8352", "#FFCF5C", "#2E9DB8", "#123A5C", "#FF6F5A"];
  function burstConfetti(host, x, y) {
    if (reduceMotion) return;
    for (var i = 0; i < 26; i++) {
      var c = document.createElement("i");
      c.className = "confetti";
      c.style.left = x + "px";
      c.style.top = y + "px";
      c.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      c.style.setProperty("--cx", (Math.random() * 260 - 130).toFixed(0) + "px");
      c.style.setProperty("--cy", (Math.random() * 160 + 40).toFixed(0) + "px");
      c.style.setProperty("--cr", (Math.random() * 640 - 320).toFixed(0) + "deg");
      c.style.animationDelay = (Math.random() * 120) + "ms";
      host.appendChild(c);
      c.addEventListener("animationend", function () { this.remove(); });
    }
  }

  /* ---------- форма → WhatsApp ---------- */
  var form = document.getElementById("leadForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var t = window.NHE_I18N.t;
      var role = form.querySelector('input[name="role"]:checked').value;
      var topics = Array.prototype.map.call(
        form.querySelectorAll('input[name="topic"]:checked'),
        function (i) { return i.nextElementSibling.textContent.trim(); }
      );
      var whenSel = form.querySelector('select[name="when"]');
      var whenTxt = whenSel.options[whenSel.selectedIndex].textContent.trim();
      var name = form.querySelector('input[name="name"]').value.trim();

      var parts = [];
      parts.push(role === "parent" ? t("msg.roleParent") : t("msg.roleStudent"));
      if (topics.length) parts.push(t("msg.interested") + ": " + topics.join(", "));
      parts.push(t("msg.start") + ": " + whenTxt);
      if (name) parts.push(t("msg.name") + " " + name);

      var msg = t("msg.hello") + " " + parts.join(". ") + ".";
      var url = "https://wa.me/35797682250?text=" + encodeURIComponent(msg);
      window.open(url, "_blank", "noopener");
    });
  }

  /* ---------- пасхалка: осьминожка в футере ---------- */
  var footerOcto = document.getElementById("footerOcto");
  if (footerOcto) {
    function party() {
      footerOcto.classList.remove("party");
      void footerOcto.offsetWidth; /* перезапуск анимации */
      footerOcto.classList.add("party");
      var fRect = footerOcto.getBoundingClientRect();
      var host = footerOcto.closest(".footer-bottom");
      if (host) {
        host.style.position = "relative";
        burstConfetti(host, footerOcto.offsetLeft + fRect.width / 2, footerOcto.offsetTop);
      }
    }
    footerOcto.addEventListener("click", party);
    footerOcto.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); party(); }
    });
  }

  /* привет любопытным */
  console.log("%c🐙 New Horizon Education", "font-size:16px; font-weight:bold; color:#FF8352");
})();
