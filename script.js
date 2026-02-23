// ===== CAFÉ SHIVAM — MAIN SCRIPT =====

(function () {
  'use strict';

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const header = $('#header');
  const themeToggle = $('#themeToggle');
  const menuToggle = $('#menuToggle');
  const navLinks = $('#navLinks');
  const bookBtn = $('#bookBtn');
  const newsletterForm = $('#newsletterForm');

  // ===== THEME =====
  const THEME_KEY = 'cafe-shivam-theme';

  function getPreferredTheme() {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }

  setTheme(getPreferredTheme());

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'light' : 'dark');
  });

  // ===== MOBILE MENU =====
  menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('active');
    navLinks.classList.toggle('active');
    document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
  });

  $$('.nav__link').forEach((link) => {
    link.addEventListener('click', () => {
      menuToggle.classList.remove('active');
      navLinks.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // ===== HEADER SCROLL =====
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  // ===== ACTIVE NAV =====
  const sections = $$('section[id]');

  function updateActiveNav() {
    const scrollY = window.scrollY + 120;
    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = $(`.nav__link[href="#${id}"]`);
      if (link) {
        if (scrollY >= top && scrollY < top + height) {
          $$('.nav__link').forEach((l) => l.classList.remove('active'));
          link.classList.add('active');
        }
      }
    });
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });

  // ===== MENU TABS =====
  const menuTabs = $$('.menu-tab');
  const menuPanels = $$('.menu-panel');

  menuTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      // Update active tab
      menuTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');

      // Update active panel with fade effect
      menuPanels.forEach((panel) => {
        panel.classList.remove('active');
        panel.style.opacity = '0';
      });

      const activePanel = $(`#panel-${target}`);
      if (activePanel) {
        activePanel.classList.add('active');
        // Fade in
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            activePanel.style.opacity = '1';
            activePanel.style.transition = 'opacity 0.35s ease';
          });
        });
      }
    });
  });

  // ===== SCROLL REVEAL =====
  function initReveal() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    $$('.reveal').forEach((el) => observer.observe(el));

    $$('.feature-card').forEach((card, i) => {
      card.style.transitionDelay = `${i * 0.15}s`;
      observer.observe(card);
    });
  }

  // ===== SMOOTH SCROLL =====
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = header.offsetHeight + 10;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ===== BOOKING =====
  bookBtn.addEventListener('click', () => {
    const people = $('#bookPeople').value;
    const time = $('#bookTime').value;

    if (!people || !time) {
      showToast('Please select the number of people and a time slot.', 'warning');
      return;
    }

    showToast(`Table booked for ${people} ${people === '1' ? 'person' : 'people'} at ${formatTime(time)}. See you soon! ☕`, 'success');
    $('#bookPeople').selectedIndex = 0;
    $('#bookTime').selectedIndex = 0;
  });

  function formatTime(val) {
    const hour = parseInt(val.split(':')[0], 10);
    const suffix = hour >= 12 ? 'PM' : 'AM';
    const h = hour > 12 ? hour - 12 : hour;
    return `${h}:00 ${suffix}`;
  }

  // ===== NEWSLETTER =====
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = $('#newsletterEmail').value.trim();
    if (email) {
      showToast('Thank you for subscribing! 🎉', 'success');
      $('#newsletterEmail').value = '';
    }
  });

  // ===== TOAST =====
  function showToast(message, type = 'info') {
    const existing = $('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `
      <span class="toast__icon">${type === 'success' ? '✓' : type === 'warning' ? '!' : 'i'}</span>
      <span class="toast__msg">${message}</span>
    `;

    const bgColor = type === 'success' ? '#3a6b3e' : type === 'warning' ? '#8B6914' : '#4A6FA5';

    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '2rem',
      left: '50%',
      transform: 'translateX(-50%) translateY(20px)',
      zIndex: '9999',
      display: 'flex',
      alignItems: 'center',
      gap: '0.6rem',
      padding: '0.85rem 1.4rem',
      borderRadius: '12px',
      fontSize: '0.85rem',
      fontFamily: 'Inter, sans-serif',
      fontWeight: '500',
      color: '#fff',
      background: bgColor,
      boxShadow: '0 12px 40px rgba(0,0,0,0.18)',
      opacity: '0',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      maxWidth: '90vw',
      backdropFilter: 'blur(10px)',
    });

    const icon = toast.querySelector('.toast__icon');
    Object.assign(icon.style, {
      width: '22px',
      height: '22px',
      borderRadius: '50%',
      background: 'rgba(255,255,255,0.2)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '0.75rem',
      fontWeight: '700',
      flexShrink: '0',
    });

    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(20px)';
      setTimeout(() => toast.remove(), 400);
    }, 3500);
  }

  // ===== PARALLAX =====
  const heroBg = $('.hero__bg img');
  if (heroBg) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      if (scrollY < window.innerHeight) {
        heroBg.style.transform = `scale(1.05) translateY(${scrollY * 0.12}px)`;
      }
    }, { passive: true });
  }

  // ===== INIT =====
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReveal);
  } else {
    initReveal();
  }
})();
