/* Code Cortex — simple site script: menu, header shadow, gentle reveal,
   round cursor circle, contact form. */
(function () {
    'use strict';
    var root = document.documentElement;
    root.classList.add('js');

    /* Mobile menu */
    var btn = document.getElementById('menuBtn'), nav = document.getElementById('nav');
    if (btn && nav) {
        btn.addEventListener('click', function () {
            var open = nav.classList.toggle('open');
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    }

    /* Header shadow once the page scrolls */
    var header = document.querySelector('.header');
    var onScroll = function () { if (header) { header.classList.toggle('scrolled', window.scrollY > 10); } };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    /* Gentle reveal on scroll */
    var items = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
        }, { threshold: .12, rootMargin: '0px 0px -30px 0px' });
        items.forEach(function (el) { io.observe(el); });
    } else { items.forEach(function (el) { el.classList.add('in'); }); }

    /* Round cursor circle: dot follows instantly, dashed ring follows smoothly */
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        var core = document.createElement('div'); core.className = 'cc-cursor-core';
        var ring = document.createElement('div'); ring.className = 'cc-cursor-ring';
        ring.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="ccG" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#5b3fd6"/><stop offset="1" stop-color="#0f9c8b"/></linearGradient></defs>' +
            '<circle cx="20" cy="20" r="18" fill="none" stroke="url(#ccG)" stroke-width="2" stroke-dasharray="4 5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
        document.body.appendChild(ring); document.body.appendChild(core);
        root.classList.add('cc-cursor-on');
        var mx = -100, my = -100, rx = -100, ry = -100, started = false, last = 0;
        var hoverSel = 'a, button, input, textarea, select, label, [role="button"]';
        var loop = function (now) {
            var dt = last ? Math.min(now - last, 64) : 16.7; last = now;
            var k = 1 - Math.pow(0.65, dt / 16.7);
            rx += (mx - rx) * k; ry += (my - ry) * k;
            ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
            requestAnimationFrame(loop);
        };
        window.addEventListener('mousemove', function (e) {
            mx = e.clientX; my = e.clientY;
            core.style.left = mx + 'px'; core.style.top = my + 'px';
            if (!started) { started = true; rx = mx; ry = my; requestAnimationFrame(loop); }
            document.body.classList.remove('cc-cursor-hidden');
            var t = e.target;
            document.body.classList.toggle('cursor-button', !!(t && t.closest && t.closest(hoverSel)));
        }, { passive: true });
        document.addEventListener('mouseleave', function () { document.body.classList.add('cc-cursor-hidden'); });
        window.addEventListener('mousedown', function () { document.body.classList.add('cc-cursor-down'); });
        window.addEventListener('mouseup', function () { document.body.classList.remove('cc-cursor-down'); });
    }

    /* Contact form: sends to info@codecortexdigital.com through Web3Forms.
       Without JavaScript the form still posts to Web3Forms directly. */
    var form = document.getElementById('contactForm');
    if (form) {
        var TO = 'info@codecortexdigital.com';
        var msg = document.getElementById('formMsg'), send = document.getElementById('cfBtn');
        var show = function (text, color) { msg.textContent = text; msg.style.color = color; msg.classList.remove('hidden'); };
        var fail = function (why) {
            show('Your message was not sent' + (why ? ' (' + why + ')' : '') + '. Please try again in a minute, or ', '#c0264b');
            var a = document.createElement('a'); a.href = 'mailto:' + TO; a.textContent = 'email us at ' + TO;
            msg.appendChild(a); msg.appendChild(document.createTextNode('.'));
        };
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var f = form.elements, email = (f.email.value || '').trim();
            if (!f.name.value.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !f.message.value.trim()) {
                show('Please enter your name, a valid email and your project details.', '#c0264b'); return;
            }
            if (f.botcheck && f.botcheck.checked) { return; }
            var label = send.textContent; send.disabled = true; send.textContent = 'Sending…';
            show('Sending your message…', '#5b3fd6');
            var data = {};
            [].slice.call(f).forEach(function (el) { if (el.name && el.type !== 'submit' && el.type !== 'checkbox') { data[el.name] = el.value; } });
            data.subject = 'New project enquiry from ' + data.name.trim() + ' - codecortexdigital.com';
            fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
                .then(function (r) { return r.json().catch(function () { return {}; }); })
                .then(function (d) {
                    if (d && d.success) { show('Thank you! Your message has been sent. We will reply to ' + email + ' soon.', '#0f9c8b'); form.reset(); }
                    else { fail(d && d.message ? String(d.message).slice(0, 140) : 'no confirmation from the mail service'); }
                })
                .catch(function () { fail('could not reach the mail service'); })
                .then(function () { send.disabled = false; send.textContent = label; });
        });
    }
})();
