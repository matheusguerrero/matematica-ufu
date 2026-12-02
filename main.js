/* Matemática · UFU — interações da landing page */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- nav com borda ao rolar ---------- */
  var nav = document.querySelector(".nav");
  function onScroll() {
    if (nav) nav.classList.toggle("scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- barras decorativas do CTA ---------- */
  var bars = document.querySelector(".cta-bars");
  if (bars) {
    var nb = 42, html = "";
    for (var i = 0; i < nb; i++) {
      var h = 50 + Math.sin(i * 0.45) * 32 + Math.sin(i * 1.3) * 8;
      html += '<i style="height:' + Math.max(8, Math.min(100, h)).toFixed(0) + '%"></i>';
    }
    bars.innerHTML = html;
  }

  /* =========================================================
     Quiz: qual caminho é a sua cara?
     ========================================================= */
  var quiz = document.querySelector(".quiz");
  if (quiz) {
    var PATHS = {
      L: { name: "Licenciatura em Matemática", emoji: "🍎", c: "var(--pink)",
           text: "Você tem jeito de quem ensina: curte ver a ficha cair na cabeça dos outros. A licenciatura forma professores de matemática, gente que muda vidas (e que o Brasil precisa muito)." },
      B: { name: "Bacharelado em Matemática", emoji: "🧠", c: "var(--violet)",
           text: "Você quer saber o porquê de tudo e não foge de problema difícil. O bacharelado é o caminho da matemática pura e da pesquisa, com porta aberta pra mestrado e doutorado." },
      A: { name: "Matemática Aplicada à Tecnologia e Inovação", emoji: "🚀", c: "var(--lime)",
           text: "Você quer ver a matemática em ação, virando solução, código e inovação. A formação aplicada junta matemática, computação e problemas do mundo real." }
    };
    var QUESTIONS = [
      { q: "Num trabalho em grupo, você costuma ser quem…", o: [
        ["L", "explica a matéria até todo mundo entender"],
        ["B", "quer entender por que a fórmula funciona"],
        ["A", "procura um jeito de resolver com o computador"]] },
      { q: "Qual frase é mais a sua cara?", o: [
        ["L", "“Amo quando alguém entende algo por minha causa.”"],
        ["B", "“Prefiro um problema difícil a dez fáceis.”"],
        ["A", "“Quero ver a matemática virar aplicativo, produto ou solução.”"]] },
      { q: "Um sábado de estudos perfeito seria…", o: [
        ["L", "montar um resumo tão bom que viraria aula"],
        ["B", "passar horas numa questão de olimpíada"],
        ["A", "programar uma simulação ou analisar dados de algo real"]] },
      { q: "Daqui a 10 anos, você se imagina…", o: [
        ["L", "numa sala de aula, fazendo diferença na vida de estudantes"],
        ["B", "numa universidade ou centro de pesquisa, criando matemática nova"],
        ["A", "numa empresa de tecnologia ou na indústria, inovando"]] }
    ];

    var body = quiz.querySelector(".quiz-body");
    var answers = [];
    var qi = 0;

    var shuffle = function (arr, s) {
      // embaralha as opções de forma fixa por pergunta (sem favorecer a ordem L/B/A)
      var a = arr.slice(), seed = s + 3;
      for (var i = a.length - 1; i > 0; i--) {
        seed = (seed * 9301 + 49297) % 233280;
        var j = Math.floor((seed / 233280) * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    };

    var renderQuestion = function () {
      var Q = QUESTIONS[qi];
      var prog = "";
      for (var k = 0; k < QUESTIONS.length; k++) prog += '<i class="' + (k < qi ? "done" : "") + '"></i>';
      var opts = shuffle(Q.o, qi).map(function (o) {
        return '<button type="button" data-v="' + o[0] + '">' + o[1] + "</button>";
      }).join("");
      body.innerHTML =
        '<div class="q-progress" aria-hidden="true">' + prog + "</div>" +
        '<p class="q-title">' + (qi + 1) + "/" + QUESTIONS.length + " · " + Q.q + "</p>" +
        '<div class="q-opts">' + opts + "</div>" +
        '<div class="q-nav"><button type="button" class="q-back"' + (qi === 0 ? " disabled" : "") + '>‹ voltar</button><span>escolha uma</span></div>';
      body.querySelectorAll(".q-opts button").forEach(function (b) {
        b.addEventListener("click", function () {
          answers[qi] = b.getAttribute("data-v");
          qi++;
          if (qi < QUESTIONS.length) renderQuestion(); else renderResult();
        });
      });
      body.querySelector(".q-back").addEventListener("click", function () {
        if (qi > 0) { qi--; answers.length = qi; renderQuestion(); }
      });
    };

    var renderResult = function () {
      var score = { L: 0, B: 0, A: 0 };
      answers.forEach(function (v) { score[v]++; });
      var max = Math.max(score.L, score.B, score.A);
      var winners = ["L", "B", "A"].filter(function (k) { return score[k] === max; });
      var title, text;
      if (winners.length === 1) {
        var P = PATHS[winners[0]];
        title = P.emoji + " " + P.name;
        text = P.text;
      } else {
        title = "Empate: " + winners.map(function (k) { return PATHS[k].emoji + " " + PATHS[k].name; }).join(" × ");
        text = "Você tem um pé em mais de um caminho, e tudo bem! Dá uma olhada com calma nas formações empatadas logo acima.";
      }
      var barsHtml = ["L", "B", "A"].map(function (k) {
        var pct = Math.round((score[k] / QUESTIONS.length) * 100);
        var short = k === "L" ? "Licenciatura" : k === "B" ? "Bacharelado" : "Aplicada";
        return '<div class="q-bar"><span>' + short + '</span><span class="track"><span class="fill" style="--c:' + PATHS[k].c + '" data-w="' + pct + '"></span></span><span class="pct">' + pct + "%</span></div>";
      }).join("");
      body.innerHTML =
        '<div class="q-result" aria-live="polite">' +
        "<h4>seu resultado</h4>" +
        '<p class="winner">' + title + "</p>" +
        "<p>" + text + "</p>" +
        '<div class="q-bars">' + barsHtml + "</div>" +
        '<div class="q-note"><strong>Papo reto:</strong> nas três formações a matemática é o coração do curso. Esse teste é só um ponto de partida: olhe as grades no site oficial e converse com a coordenação. E relaxa, a escolha da formação só acontece no fim do 1º ano.</div>' +
        '<button type="button" class="q-again">↺ Refazer o teste</button>' +
        "</div>";
      requestAnimationFrame(function () {
        body.querySelectorAll(".fill").forEach(function (f) { f.style.width = f.getAttribute("data-w") + "%"; });
      });
      body.querySelector(".q-again").addEventListener("click", function () {
        answers = []; qi = 0; renderQuestion();
      });
    };

    renderQuestion();
  }

  /* =========================================================
     Hero: epiciclos de Fourier desenhando π e ❤️
     ========================================================= */
  var canvas = document.getElementById("fourier");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var slider = document.getElementById("circles");
  var countEl = document.getElementById("circles-n");
  var shapeBtns = document.querySelectorAll(".shape-toggle button");

  var NS = 512;      // amostras da forma
  var K = 140;       // frequências calculadas (−K..K)

  function samplePolygon(pts, n) {
    var segs = [], total = 0, i;
    for (i = 0; i < pts.length; i++) {
      var p = pts[i], q = pts[(i + 1) % pts.length];
      var len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      segs.push({ p: p, q: q, len: len, start: total });
      total += len;
    }
    var out = [], si = 0;
    for (i = 0; i < n; i++) {
      var d = (i / n) * total;
      while (si < segs.length - 1 && segs[si].start + segs[si].len < d) si++;
      var s = segs[si], t = s.len ? (d - s.start) / s.len : 0;
      out.push([s.p[0] + (s.q[0] - s.p[0]) * t, s.p[1] + (s.q[1] - s.p[1]) * t]);
    }
    return out;
  }

  // π estilizado (contorno fechado, y para baixo)
  var PI_SHAPE = [
    [12, 30], [18, 22], [28, 19], [93, 19], [93, 32], [73, 32], [73, 70], [75, 77], [80, 79],
    [85, 77], [88, 72], [92, 74], [89, 83], [82, 88], [74, 88], [67, 84], [63, 77], [62, 68],
    [62, 32], [42, 32], [41, 52], [38, 68], [33, 80], [27, 88], [20, 89], [17, 84], [22, 76],
    [26, 64], [29, 48], [30, 32], [24, 32], [19, 34], [15, 37], [12, 40], [9, 38]
  ];

  function heartSamples(n) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var t = (i / n) * Math.PI * 2;
      var x = 16 * Math.pow(Math.sin(t), 3);
      var y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      out.push([x, -y]);
    }
    return out;
  }

  function normalize(pts) {
    var mx = 0, my = 0, i;
    for (i = 0; i < pts.length; i++) { mx += pts[i][0]; my += pts[i][1]; }
    mx /= pts.length; my /= pts.length;
    var r = 0;
    for (i = 0; i < pts.length; i++) {
      pts[i][0] -= mx; pts[i][1] -= my;
      r = Math.max(r, Math.abs(pts[i][0]), Math.abs(pts[i][1]));
    }
    for (i = 0; i < pts.length; i++) { pts[i][0] /= r; pts[i][1] /= r; }
    return pts;
  }

  function dft(pts) {
    var n = pts.length, coefs = [];
    for (var k = -K; k <= K; k++) {
      if (k === 0) continue;
      var re = 0, im = 0;
      for (var j = 0; j < n; j++) {
        var ang = (-2 * Math.PI * k * j) / n;
        var c = Math.cos(ang), s = Math.sin(ang);
        re += pts[j][0] * c - pts[j][1] * s;
        im += pts[j][0] * s + pts[j][1] * c;
      }
      re /= n; im /= n;
      coefs.push({ k: k, re: re, im: im, amp: Math.hypot(re, im), ph: Math.atan2(im, re) });
    }
    coefs.sort(function (a, b) { return b.amp - a.amp; });
    return coefs;
  }

  var SHAPES = {
    pi: { pts: normalize(samplePolygon(PI_SHAPE, NS)), max: 120, def: 60 },
    heart: { pts: normalize(heartSamples(NS)), max: 12, def: 8 }
  };
  SHAPES.pi.coefs = dft(SHAPES.pi.pts);
  SHAPES.heart.coefs = dft(SHAPES.heart.pts);

  var shape = SHAPES.pi, M = shape.def;
  var path = [], PATH_N = 600;
  var theta = 0, drawnUntil = 0, fullDone = false;
  var W = 0, H = 0, dpr = 1, scale = 1, cx = 0, cy = 0;
  var visible = true;

  function buildPath() {
    path = [];
    for (var j = 0; j <= PATH_N; j++) {
      var t = (j / PATH_N) * Math.PI * 2, x = 0, y = 0;
      for (var m = 0; m < M; m++) {
        var c = shape.coefs[m];
        x += c.amp * Math.cos(c.k * t + c.ph);
        y += c.amp * Math.sin(c.k * t + c.ph);
      }
      path.push([x, y]);
    }
    theta = 0; drawnUntil = 0; fullDone = reduceMotion;
  }

  function setShape(name) {
    shape = SHAPES[name];
    slider.max = String(shape.max);
    M = shape.def;
    slider.value = String(M);
    countEl.textContent = String(M);
    shapeBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-shape") === name ? "true" : "false"); });
    buildPath();
  }

  shapeBtns.forEach(function (b) {
    b.addEventListener("click", function () { setShape(b.getAttribute("data-shape")); });
  });
  slider.addEventListener("input", function () {
    M = parseInt(slider.value, 10) || 1;
    countEl.textContent = String(M);
    buildPath();
  });

  function resize() {
    var rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.min(W, H) * 0.38;
    cx = W / 2; cy = H / 2 + 4;
    draw();
  }

  function X(v) { return cx + v * scale; }
  function Y(v) { return cy + v * scale; }

  function draw() {
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);

    // grade suave
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var gx = cx % 28; gx < W; gx += 28) { ctx.moveTo(gx + 0.5, 0); ctx.lineTo(gx + 0.5, H); }
    for (var gy = cy % 28; gy < H; gy += 28) { ctx.moveTo(0, gy + 0.5); ctx.lineTo(W, gy + 0.5); }
    ctx.stroke();

    // forma original, bem apagada
    ctx.strokeStyle = "rgba(255,255,255,0.13)";
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    var P = shape.pts;
    for (var i = 0; i < P.length; i++) {
      if (i === 0) ctx.moveTo(X(P[i][0]), Y(P[i][1])); else ctx.lineTo(X(P[i][0]), Y(P[i][1]));
    }
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    // traço desenhado até agora
    var upto = fullDone ? PATH_N : Math.floor(drawnUntil);
    if (upto > 1) {
      var grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, "#c8ff3d");
      grad.addColorStop(1, "#2de2e6");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(200,255,61,0.55)";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      for (i = 0; i <= upto; i++) {
        if (i === 0) ctx.moveTo(X(path[i][0]), Y(path[i][1])); else ctx.lineTo(X(path[i][0]), Y(path[i][1]));
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // círculos girando
    var x = 0, y = 0;
    for (var m = 0; m < M; m++) {
      var c = shape.coefs[m];
      var nx = x + c.amp * Math.cos(c.k * theta + c.ph);
      var ny = y + c.amp * Math.sin(c.k * theta + c.ph);
      var r = c.amp * scale;
      if (r > 0.6) {
        ctx.strokeStyle = m < 3 ? "rgba(139,92,246,0.55)" : "rgba(139,92,246,0.28)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(X(x), Y(y), r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,0.55)";
        ctx.beginPath();
        ctx.moveTo(X(x), Y(y));
        ctx.lineTo(X(nx), Y(ny));
        ctx.stroke();
      }
      x = nx; y = ny;
    }

    // caneta
    ctx.beginPath();
    ctx.arc(X(x), Y(y), 5, 0, Math.PI * 2);
    ctx.fillStyle = "#ff4fd8";
    ctx.shadowColor = "#ff4fd8";
    ctx.shadowBlur = 14;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  var last = performance.now();
  var PERIOD = 9000; // ms por volta completa
  function loop(now) {
    var dt = Math.min(now - last, 60);
    last = now;
    if (visible) {
      theta += (dt / PERIOD) * Math.PI * 2;
      if (theta >= Math.PI * 2) { theta -= Math.PI * 2; fullDone = true; }
      drawnUntil = (theta / (Math.PI * 2)) * PATH_N;
      draw();
    }
    requestAnimationFrame(loop);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }).observe(canvas);
  }
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener("resize", resize);

  setShape("pi");
  resize();
  if (!reduceMotion) requestAnimationFrame(loop);
  else {
    slider.addEventListener("input", draw);
    shapeBtns.forEach(function (b) { b.addEventListener("click", draw); });
    draw();
  }
})();
