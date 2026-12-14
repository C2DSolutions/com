/* ============================================================
   Code Cortex — home hero: neural-network canvas + product console
   ============================================================ */
(function () {
    'use strict';
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Neural canvas ---------- */
    [].slice.call(document.querySelectorAll('canvas.neuro')).forEach(function (canvas) {
    if (canvas.getContext) {
        var ctx = canvas.getContext('2d');
        var hero = canvas.parentElement;
        var COLORS = ['47,232,208', '242,24,74', '139,123,255'];   /* logo teal, logo crimson, brand purple */
        var nodes = [], pulses = [], W = 0, H = 0, dpr = 1, running = false, raf = 0;
        var mouse = { x: -9999, y: -9999, on: false };

        function resize() {
            var r = hero.getBoundingClientRect();
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            W = r.width; H = r.height;
            canvas.width = W * dpr; canvas.height = H * dpr;
            canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var count = Math.max(28, Math.min(80, Math.round(W * H / 17000)));
            nodes = [];
            for (var i = 0; i < count; i++) {
                nodes.push({
                    x: Math.random() * W, y: Math.random() * H,
                    vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28,
                    r: Math.random() * 1.6 + .9, c: COLORS[i % 3 === 0 ? 0 : (i % 3 === 1 ? 2 : (i % 7 === 0 ? 1 : 0))]
                });
            }
        }

        function draw() {
            ctx.clearRect(0, 0, W, H);
            var LT = document.documentElement.getAttribute('data-theme') === 'light';   /* stronger dots and lines on the light background */
            var link = W < 700 ? 95 : 135, i, j, a, b, dx, dy, d, al;
            for (i = 0; i < nodes.length; i++) {
                a = nodes[i];
                if (!reduce) {
                    a.x += a.vx; a.y += a.vy;
                    if (a.x < -20) a.x = W + 20; else if (a.x > W + 20) a.x = -20;
                    if (a.y < -20) a.y = H + 20; else if (a.y > H + 20) a.y = -20;
                    if (mouse.on) {            /* nodes lean toward the pointer */
                        dx = mouse.x - a.x; dy = mouse.y - a.y; d = Math.sqrt(dx * dx + dy * dy);
                        if (d < 240 && d > 1) { a.x += dx / d * .9; a.y += dy / d * .9; }
                    }
                }
                for (j = i + 1; j < nodes.length; j++) {
                    b = nodes[j]; dx = a.x - b.x; dy = a.y - b.y; d = Math.sqrt(dx * dx + dy * dy);
                    if (d < link) {
                        al = (1 - d / link) * (LT ? .6 : .38);
                        ctx.strokeStyle = 'rgba(' + a.c + ',' + al.toFixed(3) + ')';
                        ctx.lineWidth = LT ? 1 : .8;
                        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                        if (!reduce && pulses.length < 7 && Math.random() < .0009) pulses.push({ a: a, b: b, t: 0, c: a.c });
                    }
                }
                if (mouse.on) {
                    dx = mouse.x - a.x; dy = mouse.y - a.y; d = Math.sqrt(dx * dx + dy * dy);
                    if (d < 230) {
                        al = (1 - d / 230) * (LT ? .85 : .7);
                        ctx.strokeStyle = 'rgba(' + (document.documentElement.getAttribute('data-theme') === 'light' ? '98,71,230' : '255,255,255') + ',' + al.toFixed(3) + ')';
                        ctx.lineWidth = LT ? 1.2 : .9;
                        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
                    }
                }
            }
            for (i = 0; i < nodes.length; i++) {
                a = nodes[i];
                ctx.fillStyle = 'rgba(' + a.c + ',.9)';
                ctx.shadowColor = 'rgba(' + a.c + ',.9)'; ctx.shadowBlur = 8;
                ctx.beginPath(); ctx.arc(a.x, a.y, LT ? a.r * 1.4 : a.r, 0, 6.2832); ctx.fill();
            }
            ctx.shadowBlur = 0;
            /* signals travelling along links, like neurons firing */
            for (i = pulses.length - 1; i >= 0; i--) {
                var p = pulses[i]; p.t += .02;
                if (p.t >= 1) { pulses.splice(i, 1); continue; }
                var px = p.a.x + (p.b.x - p.a.x) * p.t, py = p.a.y + (p.b.y - p.a.y) * p.t;
                ctx.fillStyle = 'rgba(' + p.c + ',1)'; ctx.shadowColor = 'rgba(' + p.c + ',1)'; ctx.shadowBlur = 16;
                ctx.beginPath(); ctx.arc(px, py, 2.4, 0, 6.2832); ctx.fill(); ctx.shadowBlur = 0;
            }
        }

        function loop() { draw(); raf = running ? requestAnimationFrame(loop) : 0; }
        function start() { if (!running && !reduce) { running = true; raf = requestAnimationFrame(loop); } }
        function stop() { running = false; if (raf) { cancelAnimationFrame(raf); raf = 0; } }

        resize(); draw();
        var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { resize(); draw(); }, 150); });
        hero.addEventListener('pointermove', function (e) {
            var r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true;
        }, { passive: true });
        hero.addEventListener('pointerleave', function () { mouse.on = false; });
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }, { threshold: 0 }).observe(hero);
        } else { start(); }
        document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    }
    });

    /* ---------- Product console ---------- */
    var cons = document.getElementById('cortexConsole');
    if (cons) {
        var tabs = [].slice.call(cons.querySelectorAll('.ctab'));
        var panels = [].slice.call(cons.querySelectorAll('.cpanel'));
        var bar = cons.querySelector('.console-progress span');
        var cur = 0, timer = null, DUR = 6000, paused = false;

        function show(n, user) {
            cur = (n + tabs.length) % tabs.length;
            tabs.forEach(function (t, i) { t.classList.toggle('on', i === cur); t.setAttribute('aria-selected', i === cur ? 'true' : 'false'); t.tabIndex = i === cur ? 0 : -1; });
            panels.forEach(function (p, i) {
                var on = i === cur; p.hidden = !on; p.classList.remove('on');
                if (on) { void p.offsetWidth; p.classList.add('on'); }
            });
            restartBar();
            if (user) { clearTimeout(timer); schedule(); }
        }
        function restartBar() {
            if (!bar) return;
            bar.style.animation = 'none'; void bar.offsetWidth;
            bar.style.animation = (reduce || paused) ? 'none' : 'cbar ' + DUR + 'ms linear forwards';
            bar.style.width = (reduce || paused) ? '0' : '';
        }
        function schedule() {
            clearTimeout(timer);
            if (reduce || paused) return;
            timer = setTimeout(function () { show(cur + 1); schedule(); }, DUR);
        }
        tabs.forEach(function (t, i) {
            t.addEventListener('click', function () { show(i, true); });
            t.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                    e.preventDefault(); var n = cur + (e.key === 'ArrowRight' ? 1 : -1); show(n, true); tabs[(n + tabs.length) % tabs.length].focus();
                }
            });
        });
        cons.addEventListener('pointerenter', function () { paused = true; clearTimeout(timer); restartBar(); });
        cons.addEventListener('pointerleave', function () { paused = false; restartBar(); schedule(); });
        cons.addEventListener('focusin', function () { paused = true; clearTimeout(timer); restartBar(); });
        cons.addEventListener('focusout', function () { paused = false; restartBar(); schedule(); });
        show(0); schedule();
    }

    /* ---------- Page-wide web (home page): a web forms wherever the pointer rests ----------
       Only drawn near the pointer, so the rest of the page stays clean. Inactive while the
       pointer is over the hero, which has its own network canvas. Mouse/trackpad only. */
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (document.getElementById('cortexConsole') && fine && !reduce) {
        var heroSec = document.querySelector('.hero-v3');
        var pc = document.createElement('canvas');
        pc.className = 'page-web'; pc.setAttribute('aria-hidden', 'true');
        document.body.appendChild(pc);
        var px = pc.getContext('2d');
        var PCOL = ['47,232,208', '139,123,255', '242,24,74'];
        var pn = [], PW = 0, PH = 0, pdpr = 1, pm = { x: -9999, y: -9999, on: false, t: 0 }, praf = 0, fade = 0;
        function psize() {
            pdpr = Math.min(window.devicePixelRatio || 1, 2);
            PW = window.innerWidth; PH = window.innerHeight;
            pc.width = PW * pdpr; pc.height = PH * pdpr;
            px.setTransform(pdpr, 0, 0, pdpr, 0, 0);
            var count = Math.max(90, Math.min(220, Math.round(PW * PH / 6500)));
            pn = [];
            for (var i = 0; i < count; i++) {
                pn.push({ x: Math.random() * PW, y: Math.random() * PH, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3,
                          r: Math.random() * 1.6 + 1, c: PCOL[i % 3], or: 36 + Math.random() * 200, sp: Math.random() < .5 ? 1 : -1 });
            }
        }
        function pdraw() {
            var light = document.documentElement.getAttribute('data-theme') === 'light';
            var lineRGB = light ? '98,71,230' : '255,255,255';
            px.clearRect(0, 0, PW, PH);
            fade += ((pm.on ? 1 : 0) - fade) * .08;
            if (fade < .01) { return; }
            var R = 330, i, j, a, b, dx, dy, d, al, near = [];
            var resting = pm.on && (performance.now() - pm.t) > 160;   /* pointer has stopped: gather faster */
            var pull = resting ? 1.7 : .8;
            for (i = 0; i < pn.length; i++) {
                a = pn[i];
                a.x += a.vx; a.y += a.vy;
                if (a.x < -20) a.x = PW + 20; else if (a.x > PW + 20) a.x = -20;
                if (a.y < -20) a.y = PH + 20; else if (a.y > PH + 20) a.y = -20;
                dx = pm.x - a.x; dy = pm.y - a.y; d = Math.sqrt(dx * dx + dy * dy);
                if (pm.on && d < 290 && d > 1) {
                    /* each dot settles on its own ring around the pointer and slowly circles it */
                    var f = d > a.or ? pull : (d < a.or - 12 ? -.6 : 0), tw = resting ? .35 * a.sp : 0;
                    a.x += dx / d * f + dy / d * tw; a.y += dy / d * f - dx / d * tw;
                }
                if (d < R) { a.v = (1 - d / R) * fade; a.d = d; near.push(a); }
            }
            px.lineWidth = light ? 1.1 : 1;
            for (i = 0; i < near.length; i++) {
                a = near[i];
                for (j = i + 1; j < near.length; j++) {
                    b = near[j]; dx = a.x - b.x; dy = a.y - b.y; d = Math.sqrt(dx * dx + dy * dy);
                    if (d < 150) {
                        al = (1 - d / 150) * Math.min(a.v, b.v) * (light ? .9 : .8);
                        px.strokeStyle = 'rgba(' + a.c + ',' + al.toFixed(3) + ')';
                        px.beginPath(); px.moveTo(a.x, a.y); px.lineTo(b.x, b.y); px.stroke();
                    }
                }
                if (a.d < 260) {
                    al = (1 - a.d / 260) * fade * (light ? .9 : .85);
                    px.strokeStyle = 'rgba(' + lineRGB + ',' + al.toFixed(3) + ')';
                    px.beginPath(); px.moveTo(a.x, a.y); px.lineTo(pm.x, pm.y); px.stroke();
                }
                px.fillStyle = 'rgba(' + a.c + ',' + Math.min(1, a.v * 1.6).toFixed(3) + ')';
                px.shadowColor = 'rgba(' + a.c + ',.9)'; px.shadowBlur = 8;
                px.beginPath(); px.arc(a.x, a.y, a.r * (light ? 1.6 : 1.35), 0, 6.2832); px.fill(); px.shadowBlur = 0;
            }
        }
        function ploop() { pdraw(); praf = (pm.on || fade > .01) ? requestAnimationFrame(ploop) : 0; }
        function pwake() { if (!praf && !document.hidden) { praf = requestAnimationFrame(ploop); } }
        psize();
        var prt; window.addEventListener('resize', function () { clearTimeout(prt); prt = setTimeout(psize, 150); });
        window.addEventListener('pointermove', function (e) {
            if (e.pointerType && e.pointerType !== 'mouse') { return; }
            pm.x = e.clientX; pm.y = e.clientY; pm.t = performance.now();
            var r = heroSec ? heroSec.getBoundingClientRect() : null;
            pm.on = !(r && e.clientY >= r.top && e.clientY <= r.bottom);
            pwake();
        }, { passive: true });
        window.addEventListener('scroll', function () {
            if (!heroSec) { return; }
            var r = heroSec.getBoundingClientRect();
            if (pm.x > -9999) { pm.on = !(pm.y >= r.top && pm.y <= r.bottom); pwake(); }
        }, { passive: true });
        document.documentElement.addEventListener('pointerleave', function () { pm.on = false; });
        document.addEventListener('visibilitychange', function () { if (!document.hidden) { pwake(); } });
    }
})();
