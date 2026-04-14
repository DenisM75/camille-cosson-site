/* ============================================
   CAMILLE C — JAVASCRIPT GLOBAL
   ============================================ */

// === NAVIGATION : effet scroll ===
const nav = document.getElementById('nav');
if (nav) {
    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 60);
    });
    // Appliquer immédiatement si déjà scrollé
    if (window.scrollY > 60) nav.classList.add('scrolled');
}

// === MENU MOBILE ===
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');

if (burger && navLinks) {
    burger.addEventListener('click', () => {
        burger.classList.toggle('active');
        navLinks.classList.toggle('open');
    });
}

function closeMenu() {
    if (burger) burger.classList.remove('active');
    if (navLinks) navLinks.classList.remove('open');
}

// === SCROLL REVEAL ===
function initReveal() {
    const revealElements = document.querySelectorAll('.reveal, .timeline__item');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });
    revealElements.forEach(el => observer.observe(el));
}

// === SMOOTH SCROLL ===
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            closeMenu();
            const offset = 72;
            const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    });
});

// === LIEN ACTIF NAV ===
function setActiveNav() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav__links a').forEach(link => {
        link.classList.remove('nav__link--active');
        const href = link.getAttribute('href').split('#')[0];
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('nav__link--active');
        }
    });
}

// === FORMULAIRES FORMSPREE (soumission AJAX) ===
// Les formulaires utilisent Formspree. La soumission est interceptée en JS
// pour afficher un retour visuel immédiat sans recharger la page.
// Sur Netlify, si Formspree n'est pas configuré, le fallback natif (action= POST) prend le relais.

async function submitFormspree(form) {
    const btn = form.querySelector('button[type="submit"]');
    const successEl = form.querySelector('.form__success');
    if (!btn) return;

    const originalText = btn.textContent;
    btn.textContent = 'Envoi en cours…';
    btn.disabled = true;

    try {
        const data = new FormData(form);
        const response = await fetch(form.action, {
            method: 'POST',
            body: data,
            headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
            // Succès : afficher le message de confirmation
            btn.textContent = '✓ Envoyé';
            btn.style.backgroundColor = '#7A9E7E';
            form.reset();
            if (successEl) {
                successEl.style.display = 'block';
            }
            // Remettre le bouton à la normale après 5s
            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.backgroundColor = '';
                btn.disabled = false;
                if (successEl) successEl.style.display = 'none';
            }, 5000);
        } else {
            // Erreur côté serveur
            const json = await response.json();
            throw new Error(json.errors?.map(e => e.message).join(', ') || 'Erreur serveur');
        }
    } catch (err) {
        btn.textContent = 'Erreur — réessayez';
        btn.style.backgroundColor = '#C0392B';
        btn.disabled = false;
        console.error('Formspree error:', err);
        // Fallback : soumission classique
        setTimeout(() => { form.submit(); }, 1500);
    }
}

function initForms() {
    // Intercepter tous les formulaires Formspree (action contient formspree.io)
    document.querySelectorAll('form[action*="formspree.io"]').forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            submitFormspree(form);
        });
    });
}

// === ONGLETS BOUTIQUE ===
function initShopTabs() {
    const tabs = document.querySelectorAll('.shop__tab');
    const panels = document.querySelectorAll('.shop__panel');
    if (!tabs.length) return;

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tab;
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            panels.forEach(p => {
                p.style.display = p.id === target ? 'grid' : 'none';
            });
        });
    });
}

// === COMPTEUR PLACES RESTANTES (cours) ===
function initPlacesCounter() {
    document.querySelectorAll('.cours__places-bar').forEach(bar => {
        const fill = bar.querySelector('.cours__places-fill');
        const pct = bar.dataset.fill;
        if (fill && pct) {
            setTimeout(() => { fill.style.width = pct + '%'; }, 300);
        }
    });
}

// === INIT ===
document.addEventListener('DOMContentLoaded', () => {
    initReveal();
    setActiveNav();
    initShopTabs();
    initPlacesCounter();
    initForms();
});
