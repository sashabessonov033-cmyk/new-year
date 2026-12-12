(function () {
  var nameEl = document.getElementById("name"),
    wishEl = document.getElementById("wish"),
    err = document.getElementById("err");
  var body = document.getElementById("formBody"),
    done = document.getElementById("done"),
    send = document.getElementById("send");

  /* ===== НАСТРОЙКА ПОЧТЫ =====
     1. Зайди на https://web3forms.com, введи свою почту, нажми Create Access Key.
     2. Ключ придёт на почту. Вставь его вместо текста ниже.
     После этого каждое желание будет приходить письмом на эту почту. */
  var ACCESS_KEY = "daf217b9-80f8-49e4-9b49-6a5f639f6046";
  var SUBJECT = "Новогоднее желание";

  function showDone(saved, name, wish) {
    body.style.display = "none";
    done.style.display = "block";
    var L = document.getElementById("letter"),
      cp = document.getElementById("copy");
    if (saved) {
      document.getElementById("doneText").textContent =
        "Спасибо! Твоё желание отправлено и уже летит к адресату.";
      L.style.display = "none";
      cp.style.display = "none";
    } else {
      document.getElementById("doneText").textContent =
        "Не получилось отправить желание с сайта. Скопируй текст и отправь его сообщением.";
      L.style.display = "block";
      L.textContent = "От: " + name + "\n\n" + wish;
      cp.style.display = "inline-block";
    }
    done.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function sendEmail(name, wish) {
    return fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: ACCESS_KEY,
        subject: SUBJECT + " от " + name,
        from_name: name,
        name: name,
        message: wish,
      }),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        return !!j.success;
      });
  }

  document.getElementById("form").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = nameEl.value.trim(),
      wish = wishEl.value.trim();
    err.textContent = "";
    if (!name) {
      err.textContent = "Напиши, как тебя зовут.";
      nameEl.focus();
      return;
    }
    if (!wish) {
      err.textContent = "Напиши хотя бы пару слов о своём желании.";
      wishEl.focus();
      return;
    }
    send.disabled = true;
    send.textContent = "Отправляю…";
    var finished = false;
    function fin(ok) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      send.disabled = false;
      send.textContent = "Отправить желание";
      showDone(ok, name, wish);
    }
    var timer = setTimeout(function () {
      fin(false);
    }, 12000);
    if (ACCESS_KEY.indexOf("ВСТАВЬ") === 0) {
      fin(false);
      return;
    }
    sendEmail(name, wish).then(fin, function () {
      fin(false);
    });
  });

  document.getElementById("again").addEventListener("click", function () {
    wishEl.value = "";
    document.getElementById("ok").textContent = "";
    done.style.display = "none";
    body.style.display = "block";
    wishEl.focus();
  });

  document.getElementById("copy").addEventListener("click", function () {
    var ok = document.getElementById("ok"),
      txt = document.getElementById("letter").textContent;
    function fb() {
      var r = document.createRange();
      r.selectNodeContents(document.getElementById("letter"));
      var s = getSelection();
      s.removeAllRanges();
      s.addRange(r);
      ok.textContent = "Текст выделен, скопируй его вручную.";
    }
    try {
      navigator.clipboard.writeText(txt).then(function () {
        ok.textContent = "Скопировано!";
      }, fb);
    } catch {
      fb();
    }
  });

  /* обратный отсчёт до Нового года */
  function tick() {
    var now = new Date(),
      t = new Date(now.getFullYear() + 1, 0, 1) - now;
    if (t < 0) t = 0;
    document.getElementById("cd").textContent = Math.floor(t / 864e5);
    document.getElementById("ch").textContent = Math.floor(t / 36e5) % 24;
    document.getElementById("cm").textContent = Math.floor(t / 6e4) % 60;
  }
  tick();
  setInterval(tick, 30000);

  /* огоньки гирлянды */
  var cols = ["#ff5d73", "#ffd66b", "#6fe3c1", "#7db4ff"],
    g = document.getElementById("bulbs"),
    ns = "http://www.w3.org/2000/svg";
  for (var k = 0; k < 14; k++) {
    var x = 35 + k * 70,
      y = k % 2 ? 30 : 36,
      c = document.createElementNS(ns, "circle");
    c.setAttribute("cx", x);
    c.setAttribute("cy", y);
    c.setAttribute("r", 9);
    c.setAttribute("fill", cols[k % 4]);
    c.setAttribute("class", "bulb");
    c.style.animationDelay = k * 0.23 + "s";
    c.style.filter = "drop-shadow(0 0 7px " + cols[k % 4] + ")";
    g.appendChild(c);
  }

  /* снег */
  var cv = document.getElementById("snow"),
    cx = cv.getContext("2d"),
    W,
    H,
    flakes = [];
  function size() {
    W = cv.width = innerWidth;
    H = cv.height = innerHeight;
  }
  size();
  addEventListener("resize", size);
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches,
    N = Math.min(120, Math.floor(innerWidth / 9));
  for (var j = 0; j < N; j++)
    flakes.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 2.6 + 0.8,
      v: Math.random() * 0.9 + 0.35,
      s: Math.random() * 6.28,
    });
  function draw() {
    cx.clearRect(0, 0, W, H);
    cx.fillStyle = "rgba(255,255,255,.85)";
    flakes.forEach(function (f) {
      cx.beginPath();
      cx.arc(f.x, f.y, f.r, 0, 6.283);
      cx.fill();
      if (!reduce) {
        f.y += f.v;
        f.s += 0.012;
        f.x += Math.sin(f.s) * 0.5;
        if (f.y > H + 5) {
          f.y = -5;
          f.x = Math.random() * W;
        }
      }
    });
    if (!reduce) requestAnimationFrame(draw);
  }
  draw();
})();
