// =========================================================
// Saarthy — Shared UI Helpers (Clock, Theme, Language, Modals)
// =========================================================

const CareUI = (() => {
  const TEXT_SIZE_KEY = 'saarthy_text_size_v1';
  const THEME_KEY = 'saarthy_theme_v1';
  let prefSyncHandler = null;
  let lastDisplayName = null;

  // Apply saved theme immediately to prevent flash
  const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
  document.documentElement.classList.toggle('theme-dark', savedTheme === 'dark');

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getLocale() {
    return typeof SaarthyI18n !== 'undefined' && SaarthyI18n.getLang() === 'hi' ? 'hi-IN' : 'en-US';
  }

  function t(key, vars) {
    return typeof SaarthyI18n !== 'undefined' ? SaarthyI18n.t(key, vars) : key;
  }

  function formatTime12h(time24) {
    if (!time24 || !time24.includes(':')) return time24 || '';
    const [hStr, mStr] = time24.split(':');
    let h = parseInt(hStr, 10);
    const suffix = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${mStr} ${suffix}`;
  }

  function formatReadableDate(isoDate) {
    if (!isoDate) return '';
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3) return isoDate;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString(getLocale(), {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function getPeriodFromTime(time24) {
    if (!time24) return 'Morning';
    const hour = parseInt(time24.split(':')[0], 10);
    if (hour < 12) return 'Morning';
    if (hour < 17) return 'Afternoon';
    if (hour < 20) return 'Evening';
    return 'Night';
  }

  function getTodayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function showToast(message) {
    let toast = document.getElementById('app-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'app-toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2600);
  }

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('theme-dark', isDark);
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    const btn = document.getElementById('btn-theme-toggle');
    if (btn) {
      btn.textContent = isDark ? '☀️' : '🌙';
      btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
      btn.setAttribute('title', isDark ? 'Light Theme' : 'Dark Theme');
    }
  }

  function applyTextSize(mode) {
    const isXl = mode === 'xl';
    document.documentElement.classList.toggle('text-xl', isXl);
    localStorage.setItem(TEXT_SIZE_KEY, isXl ? 'xl' : 'normal');
    const btn = document.getElementById('btn-text-size');
    if (btn) {
      btn.textContent = isXl ? 'A-' : 'A+';
      btn.setAttribute('aria-label', isXl ? 'Switch to normal text size' : 'Switch to extra large text size');
    }
  }

  function setPreferenceSyncHandler(fn) {
    prefSyncHandler = fn;
  }

  function initThemeToggle() {
    applyTheme(localStorage.getItem(THEME_KEY) || 'light');
    const btn = document.getElementById('btn-theme-toggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const next = (localStorage.getItem(THEME_KEY) || 'light') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        if (prefSyncHandler) prefSyncHandler({ theme: next });
        showToast(t(next === 'dark' ? 'toast_theme_dark' : 'toast_theme_light'));
      });
    }
  }

  function initTextSizeToggle() {
    applyTextSize(localStorage.getItem(TEXT_SIZE_KEY) || 'normal');
    const btn = document.getElementById('btn-text-size');
    if (btn) {
      btn.addEventListener('click', () => {
        const next = (localStorage.getItem(TEXT_SIZE_KEY) || 'normal') === 'xl' ? 'normal' : 'xl';
        applyTextSize(next);
        if (prefSyncHandler) prefSyncHandler({ textSize: next });
        showToast(t(next === 'xl' ? 'toast_text_xl' : 'toast_text_normal'));
      });
    }
  }

  function initLanguageToggle() {
    if (typeof SaarthyI18n === 'undefined') return;
    SaarthyI18n.applyStaticTranslations();

    const btn = document.getElementById('btn-lang-toggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const next = SaarthyI18n.getLang() === 'hi' ? 'en' : 'hi';
        SaarthyI18n.setLang(next);
        if (prefSyncHandler) prefSyncHandler({ lang: next });
        initLiveClock(lastDisplayName);
        showToast(t(next === 'hi' ? 'toast_lang_hi' : 'toast_lang_en'));
      });
    }
  }

  function initLiveClock(displayName) {
    if (displayName !== undefined) lastDisplayName = displayName;
    const clockEl = document.getElementById('live-clock');
    const dateEl = document.getElementById('current-date-text');
    const greetingEl = document.getElementById('greeting-text');
    if (!clockEl && !dateEl && !greetingEl) return;

    const update = () => {
      const now = new Date();
      if (clockEl) {
        clockEl.textContent = now.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit'
        });
      }
      if (dateEl) {
        dateEl.textContent = now.toLocaleDateString(getLocale(), {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric'
        });
      }
      if (greetingEl) {
        const h = now.getHours();
        const greetKey = h < 12 ? 'greet_morning' : h < 17 ? 'greet_afternoon' : 'greet_evening';
        const greet = t(greetKey);
        greetingEl.textContent = lastDisplayName ? `${greet}, ${lastDisplayName}` : greet;
      }
    };

    update();
    if (!window._saarthyClockInterval) {
      window._saarthyClockInterval = setInterval(update, 15000);
    }
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  function initModalBackdrops() {
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          backdrop.classList.remove('open');
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initLanguageToggle();
    initThemeToggle();
    initTextSizeToggle();
    initLiveClock();
    initModalBackdrops();
  });

  return {
    escapeHtml,
    formatTime12h,
    formatReadableDate,
    getPeriodFromTime,
    getTodayISO,
    applyTheme,
    applyTextSize,
    setPreferenceSyncHandler,
    initLiveClock,
    showToast,
    openModal,
    closeModal
  };
})();
