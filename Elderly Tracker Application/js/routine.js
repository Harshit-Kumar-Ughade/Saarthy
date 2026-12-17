// =========================================================
// Saarthy — Daily Routine Tracker Logic (Firestore-backed)
// =========================================================

import { requireAuth, SaarthyDB } from './storage.js';

let currentUser = null;
let routinesCache = [];
let activeCategory = 'All';

const t = (k, vars) => (typeof SaarthyI18n !== 'undefined' ? SaarthyI18n.t(k, vars) : k);

const CATEGORY_ICONS = {
  Health: '❤️',
  Meal: '🍽️',
  Exercise: '🚶',
  Social: '📞'
};

async function loadRoutines() {
  if (!currentUser) return;
  try {
    routinesCache = await SaarthyDB.getRoutines(currentUser.uid);
    renderRoutines();
  } catch (err) {
    CareUI.showToast('Could not load routine');
    console.error(err);
  }
}

function renderProgress(routines) {
  const total = routines.length;
  const done = routines.filter((r) => r.completed).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  const textEl = document.getElementById('routine-progress-text');
  const fillEl = document.getElementById('routine-progress-fill');
  const barEl = document.getElementById('routine-progressbar');

  if (textEl) textEl.textContent = t('done_summary', { done, total, pct });
  if (fillEl) fillEl.style.width = `${pct}%`;
  if (barEl) barEl.setAttribute('aria-valuenow', String(pct));
}

function renderRoutines() {
  const container = document.getElementById('routine-list');
  if (!container) return;

  const sorted = routinesCache
    .slice()
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''));

  renderProgress(sorted);

  const filtered = activeCategory === 'All'
    ? sorted
    : sorted.filter((r) => r.category === activeCategory);

  if (filtered.length === 0) {
    const emptyMsg = activeCategory === 'All'
      ? t('empty_routine_all')
      : t('empty_routine_cat', { cat: SaarthyI18n.translateCategory(activeCategory) });
    container.innerHTML = `
      <div class="empty-state">
        <p><strong>${CareUI.escapeHtml(emptyMsg)}</strong></p>
        <p style="margin-top: 6px;">${CareUI.escapeHtml(t('empty_routine_hint'))}</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map((item) => {
    const icon = CATEGORY_ICONS[item.category] || '✅';
    const statusHtml = item.completed
      ? `<span class="status-pill done">${CareUI.escapeHtml(t('status_completed'))}</span>`
      : `<span class="status-pill pending">${CareUI.escapeHtml(t('status_todo'))}</span>`;

    const btnClass = item.completed ? 'btn btn-outline btn-grow' : 'btn btn-success btn-grow';
    const btnLabel = item.completed ? t('btn_mark_incomplete') : t('btn_mark_done');
    const catLabel = SaarthyI18n.translateCategory(item.category);

    return `
      <article class="item-card ${item.completed ? 'is-done' : ''}">
        <div class="card-top">
          <div class="card-title-group">
            <h3 class="card-title">${icon} ${CareUI.escapeHtml(item.title)}</h3>
            <span class="card-meta">⏰ ${CareUI.escapeHtml(CareUI.formatTime12h(item.time))} • ${CareUI.escapeHtml(catLabel)}</span>
          </div>
          ${statusHtml}
        </div>

        <div class="card-actions">
          <button class="${btnClass}" data-action="toggle-rt" data-id="${CareUI.escapeHtml(item.id)}" type="button">
            ${CareUI.escapeHtml(btnLabel)}
          </button>
          <button class="btn btn-danger-soft btn-sm" data-action="delete-rt" data-id="${CareUI.escapeHtml(item.id)}" type="button" aria-label="Remove ${CareUI.escapeHtml(item.title)}">
            ${CareUI.escapeHtml(t('btn_remove'))}
          </button>
        </div>
      </article>
    `;
  }).join('');
}

async function handleRoutineAction(e) {
  const btn = e.target.closest('[data-action]');
  if (!btn || !currentUser) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;

  if (action === 'toggle-rt') {
    const target = routinesCache.find((r) => r.id === id);
    if (!target) return;
    const nextDone = !target.completed;
    await SaarthyDB.updateRoutine(currentUser.uid, id, { completed: nextDone });
    routinesCache = routinesCache.map((r) => (r.id === id ? { ...r, completed: nextDone } : r));
    renderRoutines();
    CareUI.showToast(nextDone ? 'Great job! Task completed.' : 'Task marked as to-do');
  } else if (action === 'delete-rt') {
    await SaarthyDB.deleteRoutine(currentUser.uid, id);
    routinesCache = routinesCache.filter((r) => r.id !== id);
    renderRoutines();
    CareUI.showToast('Routine task removed');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  requireAuth((user) => {
    currentUser = user;
    loadRoutines();
  });

  window.addEventListener('saarthy:langchange', () => {
    renderRoutines();
  });

  document.querySelectorAll('.chip[data-category]').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip[data-category]').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      activeCategory = chip.dataset.category;
      renderRoutines();
    });
  });

  const listEl = document.getElementById('routine-list');
  if (listEl) listEl.addEventListener('click', handleRoutineAction);

  const resetBtn = document.getElementById('btn-reset-day');
  if (resetBtn) {
    resetBtn.addEventListener('click', async () => {
      if (!currentUser || routinesCache.length === 0) return;
      await Promise.all(
        routinesCache.map((r) => SaarthyDB.updateRoutine(currentUser.uid, r.id, { completed: false }))
      );
      routinesCache = routinesCache.map((r) => ({ ...r, completed: false }));
      renderRoutines();
      CareUI.showToast('All tasks reset for a new day');
    });
  }

  const openBtn = document.getElementById('btn-open-routine-modal');
  const closeBtn = document.getElementById('btn-close-routine-modal');
  const form = document.getElementById('routine-form');

  if (openBtn) openBtn.addEventListener('click', () => CareUI.openModal('routine-modal'));
  if (closeBtn) closeBtn.addEventListener('click', () => CareUI.closeModal('routine-modal'));

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!currentUser) return;
      const title = document.getElementById('rt-title').value.trim();
      const time = document.getElementById('rt-time').value;
      const category = document.getElementById('rt-category').value;
      if (!title || !time) return;

      const id = 'rt-' + Date.now();
      const payload = { title, time, category, completed: false };
      await SaarthyDB.saveRoutine(currentUser.uid, id, payload);
      routinesCache.push({ id, ...payload });
      form.reset();
      CareUI.closeModal('routine-modal');
      renderRoutines();
      CareUI.showToast('Daily task added');
    });
  }
});
