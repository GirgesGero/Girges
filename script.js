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
        themeToggle.addEventListener('click', () => {
            const current = html.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
            applyTheme(current === 'light' ? 'dark' : 'light');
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

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-filter') || 'all';
            filterButtons.forEach((b) => b.classList.toggle('active', b === btn));

            projectItems.forEach((item) => {
                const categories = (item.getAttribute('data-category') || '').split(/\s+/);
                const visible = filter === 'all' || categories.includes(filter);
                item.hidden = !visible;
                if (visible) {
                    item.classList.add('is-visible');
                    item.classList.remove('filter-enter');
                    void item.offsetWidth;
                    item.classList.add('filter-enter');
                }
            });
        });
    });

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
        }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

        revealTargets.forEach((el) => {
            if (!markVisibleIfInView(el)) {
                observer.observe(el);
            }
        });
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
