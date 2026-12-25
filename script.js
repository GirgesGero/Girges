/* ============================================
   GIRGES GABER — LIGHTWEIGHT VANILLA JS
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    const html = document.documentElement;
    const navbar = document.querySelector('.site-navbar');
    const navLinks = Array.from(document.querySelectorAll('.site-navbar .nav-link'));
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const themeToggle = document.getElementById('theme-toggle');
    const backToTop = document.getElementById('back-to-top');
    const scrollProgress = document.getElementById('scrollProgress');
    const navCollapse = document.getElementById('navbarContent');
    const toastEl = document.getElementById('copy-toast');
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* -------------------- Theme Toggle -------------------- */
    function applyTheme(theme) {
        html.setAttribute('data-theme', theme);
        localStorage.setItem('girges-theme', theme);
        const themeMeta = document.querySelector('meta[name="theme-color"]');
        if (themeMeta) {
            themeMeta.setAttribute('content', theme === 'light' ? '#eaf0fa' : '#050914');
        }
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) {
                icon.className = theme === 'light' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
            }
        }
    }

    const savedTheme = localStorage.getItem('girges-theme') === 'light' ? 'light' : 'dark';
    applyTheme(savedTheme);

    if (themeToggle) {
        let activeTransition = null;
        let cleanupTimer = null;

        themeToggle.addEventListener('click', () => {
            if (activeTransition) {
                try { activeTransition.skipTransition(); } catch (_) {}
                activeTransition = null;
            }
            clearTimeout(cleanupTimer);

            const current = html.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
            const next = current === 'light' ? 'dark' : 'light';
            const toDark = next === 'dark';
            const duration = toDark ? 640 : 700;

            themeToggle.classList.remove('is-toggling');
            void themeToggle.offsetWidth;
            themeToggle.classList.add('is-toggling');

            if (prefersReducedMotion || typeof document.startViewTransition !== 'function') {
                applyTheme(next);
                cleanupTimer = setTimeout(() => themeToggle.classList.remove('is-toggling'), 620);
                return;
            }

            const rect = themeToggle.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;
            const endRadius = Math.hypot(
                Math.max(x, window.innerWidth - x),
                Math.max(y, window.innerHeight - y)
            );

            html.classList.toggle('theme-transition-to-dark', toDark);

            const transition = document.startViewTransition(() => {
                applyTheme(next);
            });
            activeTransition = transition;

            const cleanup = () => {
                if (activeTransition !== transition) return;
                activeTransition = null;
                clearTimeout(cleanupTimer);
                html.classList.remove('theme-transition-to-dark');
                themeToggle.classList.remove('is-toggling');
            };

            const clipPath = [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`
            ];

            transition.ready.then(() => {
                document.documentElement.animate(
                    { clipPath: toDark ? [...clipPath].reverse() : clipPath },
                    {
                        duration,
                        easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
                        pseudoElement: toDark ? '::view-transition-old(root)' : '::view-transition-new(root)'
                    }
                );
            }).catch(cleanup);

            transition.finished.finally(cleanup);
            cleanupTimer = setTimeout(() => {
                if (activeTransition === transition) {
                    try { transition.skipTransition(); } catch (_) {}
                }
                cleanup();
            }, duration + 900);
        });
    }

    /* -------------------- Scroll State & Active Nav -------------------- */
    function handleScroll() {
        const scrollY = window.scrollY || window.pageYOffset;

        if (navbar) {
            navbar.classList.toggle('scrolled', scrollY > 24);
        }

        if (backToTop) {
            backToTop.classList.toggle('show', scrollY > 400);
        }

        if (scrollProgress) {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
            scrollProgress.style.transform = `scaleX(${ratio})`;
        }

        let currentId = sections[0] ? sections[0].id : '';
        const marker = scrollY + 130;
        for (const section of sections) {
            if (marker >= section.offsetTop) {
                currentId = section.id;
            }
        }

        for (const link of navLinks) {
            link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
        }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    /* -------------------- Hero Stage: Fit Name, Parallax -------------------- */
    const heroStage = document.querySelector('.hero-stage');
    const heroNameWrap = document.getElementById('heroName');
    const heroNameFill = heroNameWrap ? heroNameWrap.querySelector('.hero-name-fill') : null;

    function fitHeroName() {
        if (!heroNameWrap || !heroNameFill) return;
        heroNameWrap.style.setProperty('--name-size', '100px');
        const natural = heroNameFill.offsetWidth;
        const available = heroNameWrap.clientWidth;
        if (!natural || !available) return;
        const size = Math.min(240, Math.max(40, (100 * available / natural) * 0.96));
        heroNameWrap.style.setProperty('--name-size', `${size.toFixed(2)}px`);
    }

    if (heroNameWrap) {
        fitHeroName();
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(fitHeroName);
        }
        let fitTimer = null;
        window.addEventListener('resize', () => {
            clearTimeout(fitTimer);
            fitTimer = setTimeout(fitHeroName, 120);
        });
    }

    if (heroStage && !prefersReducedMotion) {
        let heroTicking = false;
        const updateHeroScroll = () => {
            const ratio = Math.min(1, Math.max(0, (window.scrollY || 0) / Math.max(1, heroStage.offsetHeight)));
            heroStage.style.setProperty('--hs', ratio.toFixed(3));
            heroTicking = false;
        };
        window.addEventListener('scroll', () => {
            if (!heroTicking) {
                heroTicking = true;
                requestAnimationFrame(updateHeroScroll);
            }
        }, { passive: true });
        updateHeroScroll();

        if (isFinePointer) {
            heroStage.addEventListener('pointermove', (e) => {
                const rect = heroStage.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
                heroStage.style.setProperty('--hx', x.toFixed(3));
                heroStage.style.setProperty('--hy', y.toFixed(3));
            });
            heroStage.addEventListener('pointerleave', () => {
                heroStage.style.setProperty('--hx', '0');
                heroStage.style.setProperty('--hy', '0');
            });
        }
    }

    /* -------------------- Smooth Anchor Scroll & Mobile Auto-Close -------------------- */
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;

            e.preventDefault();
            const navHeight = navbar ? navbar.offsetHeight : 0;
            const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - navHeight + 1);
            window.scrollTo({ top, behavior: 'smooth' });

            if (navCollapse && navCollapse.classList.contains('show') && typeof bootstrap !== 'undefined') {
                const instance = bootstrap.Collapse.getInstance(navCollapse) || new bootstrap.Collapse(navCollapse, { toggle: false });
                instance.hide();
            }
        });
    });

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* -------------------- Project Filters -------------------- */
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    const projectItems = Array.from(document.querySelectorAll('.project-item'));
    const projectsDeck = document.getElementById('projectsDeck');
    const extraProjectsGrid = document.getElementById('extraProjectsGrid');
    const deckSlots = Array.from(document.querySelectorAll('.deck-slot'));

    let updateDeckStack = () => {};

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-filter') || 'all';
            filterButtons.forEach((b) => b.classList.toggle('active', b === btn));

            let visibleDeckCount = 0;
            let visibleExtraCount = 0;

            projectItems.forEach((item) => {
                const categories = (item.getAttribute('data-category') || '').split(/\s+/);
                const visible = filter === 'all' || categories.includes(filter);
                item.hidden = !visible;
                if (visible) {
                    item.classList.add('is-visible');
                    item.classList.remove('filter-enter');
                    void item.offsetWidth;
                    item.classList.add('filter-enter');
                    if (item.classList.contains('deck-slot')) {
                        item.style.setProperty('--i', String(visibleDeckCount));
                        visibleDeckCount++;
                    } else {
                        visibleExtraCount++;
                    }
                }
            });

            if (projectsDeck) projectsDeck.hidden = visibleDeckCount === 0;
            if (extraProjectsGrid) extraProjectsGrid.hidden = visibleExtraCount === 0;
            updateDeckStack();
        });
    });

    /* -------------------- Stacked Playing-Card Deck Physics -------------------- */
    if (deckSlots.length && !prefersReducedMotion) {
        let deckTicking = false;

        updateDeckStack = () => {
            const visibleSlots = deckSlots.filter((slot) => !slot.hidden);
            const rects = visibleSlots.map((slot) => {
                const topVal = parseFloat(getComputedStyle(slot).top) || 84;
                return { slot, card: slot.querySelector('.deck-card'), rect: slot.getBoundingClientRect(), stickTop: topVal };
            });

            rects.forEach((cur, idx) => {
                if (!cur.card) return;
                let depth = 0;
                for (let j = idx + 1; j < rects.length; j++) {
                    const next = rects[j];
                    const dist = next.rect.top - next.stickTop;
                    const range = Math.max(220, window.innerHeight * 0.42);
                    const cover = 1 - Math.min(1, Math.max(0, dist / range));
                    depth += cover;
                }
                const clampedDepth = Math.min(3, depth);
                const scale = 1 - clampedDepth * 0.042;
                const y = -clampedDepth * 10;
                const bright = 1 - clampedDepth * 0.12;
                const tilt = -clampedDepth * 1.1;
                cur.card.style.setProperty('--stack-scale', scale.toFixed(4));
                cur.card.style.setProperty('--stack-y', `${y.toFixed(1)}px`);
                cur.card.style.setProperty('--stack-bright', bright.toFixed(3));
                cur.card.style.setProperty('--stack-tilt', `${tilt.toFixed(2)}deg`);
            });
            deckTicking = false;
        };

        const scheduleDeckUpdate = () => {
            if (!deckTicking) {
                deckTicking = true;
                requestAnimationFrame(updateDeckStack);
            }
        };

        window.addEventListener('scroll', scheduleDeckUpdate, { passive: true });
        window.addEventListener('resize', scheduleDeckUpdate);
        updateDeckStack();
    }

    /* -------------------- Isolated Nested Website Scrolling -------------------- */
    function attachTouchScrollGate(vp, inactiveLabel, activeLabel) {
        if (isFinePointer) return;
        vp.classList.add('is-touch-locked');
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'deck-touch-toggle';

        const renderLabel = (active) => {
            toggleBtn.innerHTML = active
                ? `<i class="fa-solid fa-xmark"></i> ${activeLabel}`
                : `<i class="fa-solid fa-hand-pointer"></i> ${inactiveLabel}`;
        };

        const setTouchScroll = (active) => {
            vp.classList.toggle('is-touch-locked', !active);
            toggleBtn.classList.toggle('is-active', active);
            renderLabel(active);
        };

        renderLabel(false);
        vp.appendChild(toggleBtn);

        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            setTouchScroll(vp.classList.contains('is-touch-locked'));
        });
        vp.addEventListener('click', () => {
            if (vp.classList.contains('is-touch-locked')) setTouchScroll(true);
        });
    }

    document.querySelectorAll('.deck-viewport').forEach((vp) => {
        const card = vp.closest('.deck-card');
        if (card) {
            vp.addEventListener('pointerenter', () => card.classList.add('is-nested-hover'));
            vp.addEventListener('pointerleave', () => card.classList.remove('is-nested-hover'));
        }

        const isScrollableImg = vp.classList.contains('deck-viewport-scroll');
        attachTouchScrollGate(
            vp,
            isScrollableImg ? 'Tap to scroll site' : 'Tap to interact inside',
            isScrollableImg ? 'Done scrolling' : 'Lock page scroll'
        );

        if (!isScrollableImg) return;

        const progressFill = card ? card.querySelector('.deck-progress-fill') : null;
        const topBtn = vp.querySelector('.deck-top-btn');

        const updateVpProgress = () => {
            const maxScroll = Math.max(0, vp.scrollHeight - vp.clientHeight);
            const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, vp.scrollTop / maxScroll)) : 0;
            if (progressFill) progressFill.style.transform = `scaleX(${ratio})`;
            vp.classList.toggle('has-scrolled', vp.scrollTop > 20);
        };

        vp.addEventListener('scroll', updateVpProgress, { passive: true });
        updateVpProgress();

        vp.addEventListener('wheel', (e) => {
            e.stopPropagation();
            const atTop = vp.scrollTop <= 0 && e.deltaY < 0;
            const atBottom = vp.scrollTop + vp.clientHeight >= vp.scrollHeight - 1 && e.deltaY > 0;
            if (atTop || atBottom) {
                e.preventDefault();
            }
        }, { passive: false });

        if (topBtn) {
            topBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                vp.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }
    });

    /* -------------------- Zoom-Through SKILLS Portal -------------------- */
    const skillsPortal = document.getElementById('skillsPortal');
    const portalMaskSvg = document.getElementById('portalMaskSvg');
    const portalMaskText = document.getElementById('portalMaskText');
    const portalStrokeText = document.getElementById('portalStrokeText');
    const portalFocusChar = document.getElementById('portalFocusChar');

    if (skillsPortal && portalMaskSvg && portalMaskText && portalStrokeText && !prefersReducedMotion) {
        let originX = 720;
        let originY = 455;
        let portalTicking = false;

        const measurePortalOrigin = () => {
            try {
                portalMaskText.removeAttribute('transform');
                portalStrokeText.removeAttribute('transform');
                const vw = window.innerWidth || 1440;
                const vh = window.innerHeight || 900;
                const visibleSvgW = (vw / vh >= 1440 / 900) ? 1440 : 900 * (vw / vh);
                portalMaskText.setAttribute('font-size', '340');
                portalMaskText.setAttribute('letter-spacing', '8');
                const wordW = typeof portalMaskText.getComputedTextLength === 'function'
                    ? portalMaskText.getComputedTextLength()
                    : 880;
                const targetW = visibleSvgW * (vw < 768 ? 0.8 : 0.86);
                const fittedSize = wordW > targetW
                    ? Math.max(96, Math.round(340 * (targetW / wordW)))
                    : 340;
                const fittedSpacing = fittedSize < 340
                    ? Math.max(2, Math.round(8 * (fittedSize / 340)))
                    : 8;
                portalMaskText.setAttribute('font-size', String(fittedSize));
                portalMaskText.setAttribute('letter-spacing', String(fittedSpacing));
                portalStrokeText.setAttribute('font-size', String(fittedSize));
                portalStrokeText.setAttribute('letter-spacing', String(fittedSpacing));

                if (typeof portalMaskText.getExtentOfChar === 'function') {
                    const ext = portalMaskText.getExtentOfChar(2);
                    if (ext && ext.width > 0 && ext.height > 0) {
                        originX = ext.x + ext.width / 2;
                        originY = ext.y + ext.height / 2;
                        return;
                    }
                }
                if (portalFocusChar && typeof portalFocusChar.getBBox === 'function') {
                    const box = portalFocusChar.getBBox();
                    if (box.width > 0 && box.height > 0) {
                        originX = box.x + box.width / 2;
                        originY = box.y + box.height / 2;
                    }
                }
            } catch (_) {}
        };

        const updateSkillsPortal = () => {
            const rect = skillsPortal.getBoundingClientRect();
            const span = Math.max(1, skillsPortal.offsetHeight - window.innerHeight);
            const progress = Math.min(1, Math.max(0, -rect.top / span));

            const scale = 1 + Math.pow(progress, 2.15) * 68;
            const centerBlend = Math.min(1, progress * 3.2);
            const cx = originX + (720 - originX) * centerBlend;
            const cy = originY + (450 - originY) * centerBlend;
            const t = `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${scale.toFixed(3)}) translate(${(-originX).toFixed(1)} ${(-originY).toFixed(1)})`;
            portalMaskText.setAttribute('transform', t);
            portalStrokeText.setAttribute('transform', t);
            const strokeOpacity = Math.max(0, 1 - Math.max(0, progress - 0.1) / 0.22);
            portalStrokeText.style.opacity = strokeOpacity.toFixed(3);

            const maskOpacity = progress < 0.72 ? 1 : Math.max(0, 1 - (progress - 0.72) / 0.22);
            const cueOpacity = Math.max(0, 1 - progress / 0.16);
            const destProgress = Math.min(1, Math.max(0, (progress - 0.22) / 0.56));
            const destScale = 0.76 + destProgress * 0.24;
            const destOpacity = 0.18 + destProgress * 0.82;
            const ringScale = 0.82 + progress * 0.95;

            skillsPortal.style.setProperty('--portal-mask-opacity', maskOpacity.toFixed(3));
            skillsPortal.style.setProperty('--portal-cue-opacity', cueOpacity.toFixed(3));
            skillsPortal.style.setProperty('--portal-dest-scale', destScale.toFixed(3));
            skillsPortal.style.setProperty('--portal-dest-opacity', destOpacity.toFixed(3));
            skillsPortal.style.setProperty('--portal-ring-scale', ringScale.toFixed(3));
            portalTicking = false;
        };

        const schedulePortalUpdate = () => {
            if (!portalTicking) {
                portalTicking = true;
                requestAnimationFrame(updateSkillsPortal);
            }
        };

        measurePortalOrigin();
        updateSkillsPortal();
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => {
                measurePortalOrigin();
                updateSkillsPortal();
            });
        }
        window.addEventListener('scroll', schedulePortalUpdate, { passive: true });
        window.addEventListener('resize', () => {
            measurePortalOrigin();
            schedulePortalUpdate();
        });
    }

    /* -------------------- Scroll Reveal Choreography -------------------- */
    const revealTargets = Array.from(document.querySelectorAll('[data-reveal]'));
    if (revealTargets.length && !prefersReducedMotion && 'IntersectionObserver' in window) {
        html.classList.add('has-reveal');

        const markVisibleIfInView = (el) => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
                el.classList.add('is-visible');
                return true;
            }
            return false;
        };

        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.02, rootMargin: '0px 0px -10px 0px' });

        revealTargets.forEach((el) => {
            if (!markVisibleIfInView(el)) {
                observer.observe(el);
            }
        });

        window.addEventListener('scroll', () => {
            revealTargets.forEach((el) => {
                if (!el.classList.contains('is-visible') && markVisibleIfInView(el)) {
                    observer.unobserve(el);
                }
            });
        }, { passive: true });
    } else {
        revealTargets.forEach((el) => el.classList.add('is-visible'));
    }

    /* -------------------- Interactive Glass Spotlight -------------------- */
    if (isFinePointer && !prefersReducedMotion) {
        const glassCards = document.querySelectorAll(
            '.profile-card, .project-card, .skill-panel, .timeline-card, .info-panel, .contact-card'
        );
        glassCards.forEach((card) => {
            card.addEventListener('pointermove', (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${Math.round(e.clientX - rect.left)}px`);
                card.style.setProperty('--my', `${Math.round(e.clientY - rect.top)}px`);
            });
        });
    }

    /* -------------------- Hero Stats Count-Up -------------------- */
    const counters = Array.from(document.querySelectorAll('[data-count]'));
    if (counters.length && !prefersReducedMotion) {
        const duration = 850;
        const start = performance.now();

        function animateCounters(now) {
            const elapsed = now - start;
            const progress = Math.min(1, elapsed / duration);
            const eased = 1 - Math.pow(1 - progress, 3);

            counters.forEach((el) => {
                const target = parseInt(el.getAttribute('data-count'), 10) || 0;
                const suffix = el.getAttribute('data-suffix') || '';
                el.textContent = `${Math.round(target * eased)}${suffix}`;
            });

            if (progress < 1) {
                requestAnimationFrame(animateCounters);
            }
        }

        requestAnimationFrame(animateCounters);
    }

    /* -------------------- Reusable Image Preview Modal -------------------- */
    const previewModalEl = document.getElementById('imagePreviewModal');
    const previewModalTitle = document.getElementById('previewModalTitle');
    const previewModalImg = document.getElementById('previewModalImg');
    const previewModalLink = document.getElementById('previewModalLink');

    if (previewModalEl && typeof bootstrap !== 'undefined') {
        const previewModal = bootstrap.Modal.getOrCreateInstance(previewModalEl);

        document.querySelectorAll('[data-preview-src]').forEach((trigger) => {
            trigger.addEventListener('click', () => {
                const src = trigger.getAttribute('data-preview-src') || '';
                const title = trigger.getAttribute('data-preview-title') || 'Project Preview';
                const url = trigger.getAttribute('data-preview-url') || '#';

                if (previewModalTitle) previewModalTitle.textContent = title;
                if (previewModalImg) {
                    previewModalImg.src = src;
                    previewModalImg.alt = `${title} website screenshot`;
                }
                if (previewModalLink) {
                    previewModalLink.href = url;
                }

                previewModal.show();
            });
        });

        previewModalEl.addEventListener('hidden.bs.modal', () => {
            if (previewModalImg) {
                previewModalImg.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
                previewModalImg.alt = '';
            }
        });
    }

    /* -------------------- Toast & vCard Download -------------------- */
    let toastTimer = null;
    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
    }

    const saveContactBtn = document.getElementById('btn-save-contact');
    if (saveContactBtn) {
        saveContactBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const vcfData = [
                'BEGIN:VCARD',
                'VERSION:3.0',
                'N:Gaber;Girges;;;',
                'FN:Girges Gaber',
                'TITLE:Freelance WordPress & Theme Developer | Graphic Designer | IT Support Specialist',
                'TEL;TYPE=CELL:+201277885621',
                'EMAIL:girgesgaber0@gmail.com',
                'URL:https://www.linkedin.com/in/girges-gaber-183ba23a5/',
                'NOTE:Freelance WordPress & Theme Developer, Graphic Designer (Photoshop, Illustrator, CorelDRAW, Inkscape) & IT Support Specialist',
                'END:VCARD'
            ].join('\n');

            const blob = new Blob([vcfData], { type: 'text/vcard;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'Girges_Gaber.vcf';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            showToast('Contact card (vCard) downloaded');
        });
    }
});
