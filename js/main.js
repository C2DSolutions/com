/* ============================================================
   Code Cortex — Shared Interactions
   ============================================================ */
(function () {
    'use strict';

    /* Enable JS-gated animations (progressive enhancement) */
    document.documentElement.classList.add('js');

    /* Mobile menu toggle */
    var menuBtn = document.getElementById('menuBtn');
    var mobileMenu = document.getElementById('mobileMenu');
    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', function () {
            mobileMenu.classList.toggle('hidden');
        });
        // Close on link click
        mobileMenu.querySelectorAll('a').forEach(function (a) {
            a.addEventListener('click', function () {
                mobileMenu.classList.add('hidden');
            });
        });
    }

    /* Scroll reveal for .fade-up elements */
    var revealEls = document.querySelectorAll('.fade-up');
    if ('IntersectionObserver' in window && revealEls.length) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach(function (el) { observer.observe(el); });
    } else {
        revealEls.forEach(function (el) { el.classList.add('in'); });
    }

    /* Header shrink on scroll */
    var header = document.getElementById('siteHeader');
    var bar = null;
    if (header) {
        bar = document.createElement('div');
        bar.className = 'scroll-progress';
        header.appendChild(bar);
    }
    var toTop = document.createElement('button');
    toTop.className = 'to-top';
    toTop.setAttribute('aria-label', 'Back to top');
    toTop.innerHTML = '<span class="material-symbols-outlined">arrow_upward</span>';
    toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.body.appendChild(toTop);

    var ticking = false;
    function onScroll() {
        var y = window.scrollY;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        if (header) { header.classList.toggle('scrolled', y > 24); }
        if (bar) { bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')'; }
        toTop.classList.toggle('show', y > 600);
        ticking = false;
    }
    window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();

    /* Animated stat counters (e.g. "30+", "99%", "24/7") */
    var nums = document.querySelectorAll('.stat-bar .num, .footprint .num, .proof .num');
    if ('IntersectionObserver' in window && nums.length &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        var countObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) { return; }
                countObs.unobserve(entry.target);
                var el = entry.target;
                var m = el.textContent.trim().match(/^(\d+)(.*)$/);
                if (!m || el.textContent.indexOf('/') !== -1) { return; }
                var end = parseInt(m[1], 10), suffix = m[2], t0 = null;
                function step(ts) {
                    if (t0 === null) { t0 = ts; }
                    var p = Math.min((ts - t0) / 1200, 1);
                    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
                    if (p < 1) { requestAnimationFrame(step); }
                }
                requestAnimationFrame(step);
            });
        }, { threshold: 0.5 });
        nums.forEach(function (n) { countObs.observe(n); });
    }

    /* Bento: feature grid gets a wide first card only when the rows stay full (3-col) */
    document.querySelectorAll('.feature-grid').forEach(function (g) {
        if ((g.children.length + 1) % 3 === 0) { g.classList.add('bento-feat'); }
    });

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* Kinetic headline: split hero title into words that rise in */
    var heroTitle = document.querySelector('.hero-v2 h1');
    if (heroTitle && !reduce) {
        var wi = 0;
        var splitNode = function (node) {
            Array.prototype.slice.call(node.childNodes).forEach(function (child) {
                if (child.nodeType === 3) {
                    var frag = document.createDocumentFragment();
                    child.textContent.split(/(\s+)/).forEach(function (part) {
                        if (!part) { return; }
                        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
                        var outer = document.createElement('span');
                        outer.className = 'kw';
                        var inner = document.createElement('span');
                        inner.style.setProperty('--i', wi++);
                        inner.textContent = part;
                        outer.appendChild(inner);
                        frag.appendChild(outer);
                    });
                    node.replaceChild(frag, child);
                } else if (child.nodeType === 1 && child.tagName !== 'BR') {
                    splitNode(child);
                }
            });
        };
        splitNode(heroTitle);
    }

    /* Stagger sibling reveals inside grids */
    document.querySelectorAll('.grid, .bento-4, .bento-3').forEach(function (g) {
        Array.prototype.filter.call(g.children, function (c) { return c.classList.contains('fade-up'); })
            .forEach(function (c, i) { c.style.setProperty('--d', Math.min(i, 6) * 90 + 'ms'); });
    });

    /* Hero art parallax follows pointer */
    var heroArt = document.querySelector('.hero-art');
    if (heroArt && finePointer && !reduce) {
        var heroSec = heroArt.closest('section');
        heroSec.addEventListener('pointermove', function (e) {
            var r = heroSec.getBoundingClientRect();
            heroArt.style.setProperty('--px', (((e.clientX - r.left) / r.width - 0.5) * 24).toFixed(1) + 'px');
            heroArt.style.setProperty('--py', (((e.clientY - r.top) / r.height - 0.5) * 18).toFixed(1) + 'px');
        });
        heroSec.addEventListener('pointerleave', function () {
            heroArt.style.setProperty('--px', '0px'); heroArt.style.setProperty('--py', '0px');
        });
    }

    /* Round custom pointer — same design as CC-IMS / CC-EMS:
       instant centre dot + spring-follow dashed gradient ring */
    if (finePointer) {
        var ccCore = document.createElement('div');
        ccCore.className = 'cc-cursor-core';
        var ccRing = document.createElement('div');
        ccRing.className = 'cc-cursor-ring';
        ccRing.innerHTML =
            '<svg viewBox="0 0 40 40" aria-hidden="true">' +
            '<defs><linearGradient id="ccCursorGradient" x1="0%" y1="0%" x2="100%" y2="100%">' +
            '<stop offset="0%" stop-color="#FF3B5C"/><stop offset="100%" stop-color="#45E6D2"/>' +
            '</linearGradient></defs>' +
            '<circle cx="20" cy="20" r="18" fill="none" stroke="url(#ccCursorGradient)" ' +
            'stroke-width="2" stroke-dasharray="4 5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
            '</svg>';
        document.body.appendChild(ccRing);
        document.body.appendChild(ccCore);
        document.documentElement.classList.add('cc-cursor-on');

        var mx = -100, my = -100, rx = -100, ry = -100, ccStarted = false;
        var ccHoverSel = 'a, button, input, textarea, select, label, summary, [role="button"], [data-cursor], .ctab';
        var ccLast = 0;
        var ccLoop = function (now) {
            /* frame-rate independent follow: ~35% of the gap per 60 Hz frame */
            var dt = ccLast ? Math.min(now - ccLast, 64) : 16.7; ccLast = now;
            var k = 1 - Math.pow(0.65, dt / 16.7);
            rx += (mx - rx) * k; ry += (my - ry) * k;
            ccRing.style.left = rx + 'px'; ccRing.style.top = ry + 'px';
            requestAnimationFrame(ccLoop);
        };
        window.addEventListener('mousemove', function (e) {
            mx = e.clientX; my = e.clientY;
            ccCore.style.left = mx + 'px'; ccCore.style.top = my + 'px';
            if (!ccStarted) { ccStarted = true; rx = mx; ry = my; requestAnimationFrame(ccLoop); }
            document.body.classList.remove('cc-cursor-hidden');
            var t = e.target;
            document.body.classList.toggle('cursor-button', !!(t && t.closest && t.closest(ccHoverSel)));
        }, { passive: true });
        document.addEventListener('mouseleave', function () { document.body.classList.add('cc-cursor-hidden'); });
        window.addEventListener('mousedown', function () { document.body.classList.add('cc-cursor-down'); });
        window.addEventListener('mouseup', function () { document.body.classList.remove('cc-cursor-down'); });
    }

    if (finePointer && !reduce) {
        /* Cursor aura */
        var aura = document.createElement('div');
        aura.className = 'cursor-aura';
        document.body.appendChild(aura);
        var ax = 0, ay = 0, tx = 0, ty = 0, raf = null;
        var loop = function () {
            ax += (tx - ax) * 0.12; ay += (ty - ay) * 0.12;
            aura.style.transform = 'translate(' + ax + 'px,' + ay + 'px)';
            raf = (Math.abs(tx - ax) + Math.abs(ty - ay) > 0.5) ? requestAnimationFrame(loop) : null;
        };
        window.addEventListener('pointermove', function (e) {
            tx = e.clientX; ty = e.clientY; aura.classList.add('on');
            if (!raf) { raf = requestAnimationFrame(loop); }
        }, { passive: true });

        /* 3D tilt on lift cards and featured project cards */
        document.querySelectorAll('.tech-card.lift, #featuredTrack .tech-card').forEach(function (card) {
            card.classList.add('tilt');
            card.addEventListener('pointermove', function (e) {
                var r = card.getBoundingClientRect();
                var px = (e.clientX - r.left) / r.width - 0.5;
                var py = (e.clientY - r.top) / r.height - 0.5;
                card.style.setProperty('--ry', (px * 8).toFixed(2) + 'deg');
                card.style.setProperty('--rx', (-py * 8).toFixed(2) + 'deg');
            });
            card.addEventListener('pointerleave', function () {
                card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
            });
        });

        /* Magnetic primary buttons */
        document.querySelectorAll('.btn-primary').forEach(function (btn) {
            btn.classList.add('magnetic');
            btn.addEventListener('pointermove', function (e) {
                var r = btn.getBoundingClientRect();
                btn.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + 'px)';
            });
            btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
        });
    }

    /* Film grain overlay */
    if (!reduce) {
        var grain = document.createElement('div');
        grain.className = 'grain';
        document.body.appendChild(grain);
    }

    /* Card spotlight follows the cursor */
    document.querySelectorAll('.tech-card').forEach(function (card) {
        card.addEventListener('pointermove', function (e) {
            var r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
    });

    /* Mobile menu button state for assistive tech */
    if (menuBtn && mobileMenu) {
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.addEventListener('click', function () {
            menuBtn.setAttribute('aria-expanded', String(!mobileMenu.classList.contains('hidden')));
        });
    }

    /* Contact form: sends the enquiry to info@codecortexdigital.com through Web3Forms (static-site friendly).
       Without JavaScript the form still posts to Web3Forms directly. */
    var contactForm = document.getElementById('contactForm');
    if (contactForm) {
        var TO = 'info@codecortexdigital.com';
        var msg = document.getElementById('formMsg');
        var btn = document.getElementById('cfBtn');
        var paint = function (color) { msg.classList.remove('hidden'); msg.style.color = color; };
        var fail = function (why) {
            msg.textContent = 'Your message was not sent' + (why ? ' (' + why + ')' : '') + '. Please try again in a minute, or ';
            var link = document.createElement('a');
            link.href = 'mailto:' + TO; link.textContent = 'email us at ' + TO; link.style.textDecoration = 'underline';
            msg.appendChild(link); msg.appendChild(document.createTextNode('.'));
            paint('#ff8aa8');
        };
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            var f = contactForm.elements;
            var email = (f.email.value || '').trim();
            if (!f.name.value.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !f.message.value.trim()) {
                msg.textContent = 'Please enter your name, a valid email and project details.'; paint('#ff8aa8');
                return;
            }
            if (f.botcheck && f.botcheck.checked) { return; }          /* spam bot ticked the hidden box */
            var original = btn.textContent;
            btn.disabled = true; btn.textContent = 'Sending…';
            msg.textContent = 'Sending your message…'; paint('var(--brand)');
            var data = {};
            [].slice.call(f).forEach(function (el) { if (el.name && el.type !== 'submit' && el.type !== 'checkbox') { data[el.name] = el.value; } });
            data.subject = 'New project enquiry from ' + data.name.trim() + ' - codecortexdigital.com';
            fetch(contactForm.action, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(data)
            }).then(function (r) { return r.json().catch(function () { return {}; }); })
              .then(function (d) {
                  if (d && d.success) {
                      msg.textContent = 'Thank you! Your message has been sent. We will reply to ' + email + ' soon.'; paint('#2fe8d0');
                      contactForm.reset();
                  } else { fail(d && d.message ? String(d.message).slice(0, 140) : 'no confirmation from the mail service'); }
              })
              .catch(function () { fail('could not reach the mail service'); })
              .then(function () { btn.disabled = false; btn.textContent = original; });
        });
    }

    /* Generic contact form (no backend) */
    var forms = document.querySelectorAll('form[data-demo]');
    forms.forEach(function (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var btn = form.querySelector('button[type="submit"]');
            if (btn) {
                var original = btn.textContent;
                btn.textContent = 'Message Sent ✓';
                btn.disabled = true;
                setTimeout(function () {
                    btn.textContent = original;
                    btn.disabled = false;
                    form.reset();
                }, 2600);
            }
        });
    });

    /* Project category filtering */
    var filterPills = document.querySelectorAll('.pill[data-filter]');
    var projectCards = document.querySelectorAll('[data-categories]');
    if (filterPills.length && projectCards.length) {
        filterPills.forEach(function (pill) {
            pill.addEventListener('click', function () {
                filterPills.forEach(function (p) { p.classList.remove('active'); });
                pill.classList.add('active');
                var f = pill.getAttribute('data-filter');
                projectCards.forEach(function (card) {
                    var cats = (card.getAttribute('data-categories') || '').split(' ');
                    var show = f === 'all' || cats.indexOf(f) !== -1;
                    card.style.display = show ? '' : 'none';
                    if (show) { card.style.opacity = '1'; }
                });
            });
        });
    }

    /* Featured projects carousel (home page) */
    var featuredTrack = document.getElementById('featuredTrack');
    if (featuredTrack) {
        var fPrev = document.getElementById('featuredPrev');
        var fNext = document.getElementById('featuredNext');
        var fStep = function () {
            var first = featuredTrack.firstElementChild;
            var w = first ? first.getBoundingClientRect().width + 24 : featuredTrack.clientWidth * 0.8;
            return w;
        };
        var fUpdate = function () {
            if (fPrev) { fPrev.style.opacity = featuredTrack.scrollLeft > 8 ? '1' : '.35'; }
            if (fNext) { fNext.style.opacity = (featuredTrack.scrollLeft + featuredTrack.clientWidth < featuredTrack.scrollWidth - 8) ? '1' : '.35'; }
        };
        if (fPrev) { fPrev.addEventListener('click', function () { featuredTrack.scrollBy({ left: -fStep(), behavior: 'smooth' }); }); }
        if (fNext) { fNext.addEventListener('click', function () { featuredTrack.scrollBy({ left: fStep(), behavior: 'smooth' }); }); }
        featuredTrack.addEventListener('scroll', fUpdate);
        fUpdate();
    }
})();

/* Light / dark theme toggle: every new visit opens in light; a dark choice lasts until the browser is closed */
(function () {
    var root = document.documentElement;
    function apply(t) {
        root.setAttribute('data-theme', t);
        try { sessionStorage.setItem('cc-theme', t); } catch (e) {}
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) { meta.setAttribute('content', t === 'light' ? '#f6faf8' : '#07060f'); }
        [].forEach.call(document.querySelectorAll('.theme-toggle'), function (b) {
            b.setAttribute('aria-label', t === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
            b.setAttribute('title', t === 'light' ? 'Dark theme' : 'Light theme');
        });
    }
    [].forEach.call(document.querySelectorAll('.theme-toggle'), function (b) {
        b.addEventListener('click', function () {
            apply(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
        });
    });
    apply(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
})();
