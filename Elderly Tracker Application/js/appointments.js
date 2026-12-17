// =========================================================
// Saarthy — Doctor Appointments Logic (Firestore-backed)
// =========================================================

import { requireAuth, SaarthyDB } from './storage.js';

let currentUser = null;
let appointmentsCache = [];
let activeFilter = 'Upcoming';

const t = (k, vars) => (typeof SaarthyI18n !== 'undefined' ? SaarthyI18n.t(k, vars) : k);

async function loadAppointments() {
  if (!currentUser) return;
  try {
    appointmentsCache = await SaarthyDB.getAppointments(currentUser.uid);
    renderAppointments();
  } catch (err) {
    CareUI.showToast('Could not load appointments');
    console.error(err);
  }
}

function renderNextAppointment(all) {
  const box = document.getElementById('next-appointment-box');
  if (!box) return;

  const upcoming = all
    .filter((a) => a.status !== 'Completed')
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));

  if (upcoming.length === 0) {
    box.innerHTML = `
      <div class="item-card is-highlight">
        <span class="card-meta">${CareUI.escapeHtml(t('next_apt_label'))}</span>
        <h2 class="card-title">${CareUI.escapeHtml(t('no_upcoming_visits'))}</h2>
        <p class="card-meta">${CareUI.escapeHtml(t('no_upcoming_hint'))}</p>
      </div>
    `;
    return;
  }

  const next = upcoming[0];
  box.innerHTML = `
    <div class="item-card is-highlight">
      <div class="card-top">
        <div class="card-title-group">
          <span class="card-meta" style="color: var(--primary); font-weight: 800;">${CareUI.escapeHtml(t('next_visit_label'))}</span>
          <h2 class="card-title">${CareUI.escapeHtml(next.doctor)}</h2>
          <span class="card-meta">${CareUI.escapeHtml(next.specialty)}</span>
        </div>
        <span class="status-pill pending">${CareUI.escapeHtml(t('status_upcoming'))}</span>
      </div>
      <div class="datetime-box" style="background: #FFFFFF;">
        <span>📅 ${CareUI.escapeHtml(CareUI.formatReadableDate(next.date))}</span>
        <span>⏰ ${CareUI.escapeHtml(CareUI.formatTime12h(next.time))}</span>
      </div>
      <p class="card-meta">📍 ${CareUI.escapeHtml(next.clinic)}</p>
      ${next.notes ? `<p class="card-meta">📝 ${CareUI.escapeHtml(next.notes)}</p>` : ''}
    </div>
  `;
}

function renderAppointments() {
  const container = document.getElementById('appointment-list');
  if (!container) return;

  const all = appointmentsCache
    .slice()
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));

  renderNextAppointment(all);

  const filtered = activeFilter === 'All'
    ? all
    : all.filter((a) => a.status === activeFilter);

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p><strong>${CareUI.escapeHtml(t('empty_apts', { filter: SaarthyI18n.translateAptFilter(activeFilter) }))}</strong></p>
        <p style="margin-top: 6px;">${CareUI.escapeHtml(t('empty_apts_hint'))}</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map((apt) => {
    const isDone = apt.status === 'Completed';
    const statusPill = isDone
      ? `<span class="status-pill done">${CareUI.escapeHtml(t('status_completed'))}</span>`
      : `<span class="status-pill pending">${CareUI.escapeHtml(t('status_upcoming'))}</span>`;

    const telHref = apt.phone ? `tel:${apt.phone.replace(/[^+\d]/g, '')}` : '';

    return `
      <article class="item-card ${isDone ? 'is-done' : ''}">
        <div class="card-top">
          <div class="card-title-group">
            <h3 class="card-title">${CareUI.escapeHtml(apt.doctor)}</h3>
            <span class="card-meta">${CareUI.escapeHtml(apt.specialty)}</span>
          </div>
          ${statusPill}
        </div>

        <div class="datetime-box">
          <span>📅 ${CareUI.escapeHtml(CareUI.formatReadableDate(apt.date))}</span>
          <span>⏰ ${CareUI.escapeHtml(CareUI.formatTime12h(apt.time))}</span>
        </div>

        <div class="card-meta">📍 ${CareUI.escapeHtml(apt.clinic)}</div>
        ${apt.notes ? `<div class="card-meta">📝 ${CareUI.escapeHtml(apt.notes)}</div>` : ''}

        <div class="card-actions">
          ${telHref ? `<a href="${CareUI.escapeHtml(telHref)}" class="btn btn-primary btn-sm">${CareUI.escapeHtml(t('btn_call_clinic'))}</a>` : ''}
          <button class="btn ${isDone ? 'btn-outline' : 'btn-success'} btn-grow" data-action="toggle-apt" data-id="${CareUI.escapeHtml(apt.id)}" type="button">
            ${CareUI.escapeHtml(isDone ? t('btn_mark_upcoming') : t('btn_mark_visited'))}
          </button>
          <button class="btn btn-danger-soft btn-sm" data-action="delete-apt" data-id="${CareUI.escapeHtml(apt.id)}" type="button">
            ${CareUI.escapeHtml(t('btn_remove'))}
          </button>
        </div>
      </article>
    `;
  }).join('');
}

async function handleAppointmentAction(e) {
  const btn = e.target.closest('[data-action]');
  if (!btn || !currentUser) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;

  if (action === 'toggle-apt') {
    const target = appointmentsCache.find((a) => a.id === id);
    if (!target) return;
    const nextStatus = target.status === 'Completed' ? 'Upcoming' : 'Completed';
    await SaarthyDB.updateAppointment(currentUser.uid, id, { status: nextStatus });
    appointmentsCache = appointmentsCache.map((a) => (a.id === id ? { ...a, status: nextStatus } : a));
    renderAppointments();
    CareUI.showToast('Appointment status updated');
  } else if (action === 'delete-apt') {
    await SaarthyDB.deleteAppointment(currentUser.uid, id);
    appointmentsCache = appointmentsCache.filter((a) => a.id !== id);
    renderAppointments();
    CareUI.showToast('Appointment removed');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  requireAuth((user) => {
    currentUser = user;
    loadAppointments();
  });

  window.addEventListener('saarthy:langchange', () => {
    renderAppointments();
  });

  document.querySelectorAll('.chip[data-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip[data-filter]').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      activeFilter = chip.dataset.filter;
      renderAppointments();
    });
  });

  const listEl = document.getElementById('appointment-list');
  if (listEl) listEl.addEventListener('click', handleAppointmentAction);

  const openBtn = document.getElementById('btn-open-apt-modal');
  const closeBtn = document.getElementById('btn-close-apt-modal');
  const form = document.getElementById('apt-form');
  const dateInput = document.getElementById('apt-date');

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      if (dateInput && !dateInput.value) dateInput.value = CareUI.getTodayISO();
      CareUI.openModal('apt-modal');
    });
  }
  if (closeBtn) closeBtn.addEventListener('click', () => CareUI.closeModal('apt-modal'));

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!currentUser) return;

      const doctor = document.getElementById('apt-doctor').value.trim();
      const specialty = document.getElementById('apt-specialty').value.trim();
      const date = document.getElementById('apt-date').value;
      const time = document.getElementById('apt-time').value;
      const clinic = document.getElementById('apt-clinic').value.trim();
      const phone = document.getElementById('apt-phone').value.trim();
      const notes = document.getElementById('apt-notes').value.trim();
      if (!doctor || !specialty || !date || !time || !clinic) return;

      const id = 'apt-' + Date.now();
      const payload = { doctor, specialty, date, time, clinic, phone, notes, status: 'Upcoming' };
      await SaarthyDB.saveAppointment(currentUser.uid, id, payload);
      appointmentsCache.push({ id, ...payload });
      form.reset();
      CareUI.closeModal('apt-modal');
      renderAppointments();
      CareUI.showToast(`Appointment with ${doctor} saved`);
    });
  }
});
