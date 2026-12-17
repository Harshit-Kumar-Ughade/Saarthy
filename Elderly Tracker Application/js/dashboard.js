// =========================================================
// Saarthy — Medicine & Health Dashboard Logic
// =========================================================

import { requireAuth, SaarthyDB } from './storage.js';

let currentUser = null;
let medicinesCache = [];
let vitalsCache = [];
let routinesCache = [];
let appointmentsCache = [];
let activePeriod = 'All';

const t = (k, vars) => (typeof SaarthyI18n !== 'undefined' ? SaarthyI18n.t(k, vars) : k);

async function loadDashboard() {
  if (!currentUser) return;
  const uid = currentUser.uid;

  try {
    const [meds, routines, appointments, medId, vitals] = await Promise.all([
      SaarthyDB.getMedicines(uid),
      SaarthyDB.getRoutines(uid),
      SaarthyDB.getAppointments(uid),
      SaarthyDB.getMedicalId(uid),
      SaarthyDB.getVitals(uid)
    ]);

    const displayName = (medId && medId.name ? medId.name.split(' ')[0] : null)
      || (currentUser.displayName ? currentUser.displayName.split(' ')[0] : null);
    CareUI.initLiveClock(displayName);

    medicinesCache = meds;
    vitalsCache = vitals;
    routinesCache = routines;
    appointmentsCache = appointments;
    renderSummary(routinesCache, appointmentsCache);
    renderMedicines();
    renderVitals();
  } catch (err) {
    CareUI.showToast('Could not load dashboard data');
    console.error(err);
  }
}

function renderSummary(routines, appointments) {
  const doneCount = routines.filter((r) => r.completed).length;
  const routineEl = document.getElementById('summary-routine-val');
  if (routineEl) {
    routineEl.textContent = `${doneCount} / ${routines.length}`;
  }

  const upcoming = appointments
    .filter((a) => a.status !== 'Completed')
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));

  const aptValEl = document.getElementById('summary-apt-val');
  const aptSubEl = document.getElementById('summary-apt-sub');
  if (aptValEl && aptSubEl) {
    if (upcoming.length > 0) {
      const next = upcoming[0];
      aptValEl.textContent = CareUI.formatReadableDate(next.date).replace(/, \d{4}$/, '');
      aptSubEl.textContent = `${next.doctor} • ${CareUI.formatTime12h(next.time)}`;
    } else {
      aptValEl.textContent = t('sum_doctor_none');
      aptSubEl.textContent = t('sum_doctor_sub_none');
    }
  }
}

function renderMedicines() {
  const container = document.getElementById('medicine-list');
  if (!container) return;

  const sorted = medicinesCache
    .slice()
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));

  const filtered = activePeriod === 'All'
    ? sorted
    : sorted.filter((m) => m.period === activePeriod);

  if (filtered.length === 0) {
    const emptyMsg = activePeriod === 'All'
      ? t('empty_meds_all')
      : t('empty_meds_period', { period: SaarthyI18n.translatePeriod(activePeriod) });
    container.innerHTML = `
      <div class="empty-state">
        <p><strong>${CareUI.escapeHtml(emptyMsg)}</strong></p>
        <p style="margin-top: 6px;">${CareUI.escapeHtml(t('empty_meds_hint'))}</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map((med) => {
    const statusHtml = med.taken
      ? `<span class="status-pill done">${CareUI.escapeHtml(med.takenAt ? t('status_taken_at', { time: med.takenAt }) : t('status_taken'))}</span>`
      : `<span class="status-pill pending">${CareUI.escapeHtml(t('status_upcoming'))}</span>`;

    const toggleBtnClass = med.taken ? 'btn btn-outline btn-grow' : 'btn btn-success btn-grow';
    const toggleBtnLabel = med.taken ? t('btn_undo_taken') : t('btn_mark_taken');
    const periodLabel = SaarthyI18n.translatePeriod(med.period);

    return `
      <article class="item-card ${med.taken ? 'is-done' : ''}">
        <div class="card-top">
          <div class="card-title-group">
            <h3 class="card-title">${CareUI.escapeHtml(med.name)}</h3>
            <span class="card-meta">${CareUI.escapeHtml(med.dosage)}${med.notes ? ' • ' + CareUI.escapeHtml(med.notes) : ''}</span>
          </div>
          ${statusHtml}
        </div>

        <div class="datetime-box">
          <span>📅 ${CareUI.escapeHtml(CareUI.formatReadableDate(med.date))}</span>
          <span>⏰ ${CareUI.escapeHtml(CareUI.formatTime12h(med.time))} (${CareUI.escapeHtml(periodLabel)})</span>
        </div>

        <div class="card-actions">
          <button class="${toggleBtnClass}" data-action="toggle-med" data-id="${CareUI.escapeHtml(med.id)}" type="button">
            ${CareUI.escapeHtml(toggleBtnLabel)}
          </button>
          <button class="btn btn-danger-soft btn-sm" data-action="delete-med" data-id="${CareUI.escapeHtml(med.id)}" type="button" aria-label="Delete ${CareUI.escapeHtml(med.name)}">
            ${CareUI.escapeHtml(t('btn_remove'))}
          </button>
        </div>
      </article>
    `;
  }).join('');
}

function renderVitals() {
  const container = document.getElementById('vitals-list');
  if (!container) return;

  const sorted = vitalsCache
    .slice()
    .sort((a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`));

  if (sorted.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p><strong>${CareUI.escapeHtml(t('empty_vitals'))}</strong></p>
        <p style="margin-top: 6px;">${CareUI.escapeHtml(t('empty_vitals_hint'))}</p>
      </div>
    `;
    return;
  }

  container.innerHTML = sorted.map((v) => `
    <article class="item-card">
      <div class="card-top">
        <div class="card-title-group">
          <h3 class="card-title">❤️ ${CareUI.escapeHtml(v.type)}: ${CareUI.escapeHtml(v.value)}</h3>
          ${v.notes ? `<span class="card-meta">📝 ${CareUI.escapeHtml(v.notes)}</span>` : ''}
        </div>
        <button class="btn btn-danger-soft btn-sm" data-action="delete-vital" data-id="${CareUI.escapeHtml(v.id)}" type="button" aria-label="Remove vital">
          ${CareUI.escapeHtml(t('btn_remove'))}
        </button>
      </div>
      <div class="datetime-box">
        <span>📅 ${CareUI.escapeHtml(CareUI.formatReadableDate(v.date))}</span>
        <span>⏰ ${CareUI.escapeHtml(CareUI.formatTime12h(v.time))}</span>
      </div>
    </article>
  `).join('');
}

async function handleMedicineAction(e) {
  const btn = e.target.closest('[data-action]');
  if (!btn || !currentUser) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;

  if (action === 'toggle-med') {
    const target = medicinesCache.find((m) => m.id === id);
    if (!target) return;
    const nowTaken = !target.taken;
    const timeStr = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    const takenAt = nowTaken ? timeStr : null;

    await SaarthyDB.updateMedicine(currentUser.uid, id, { taken: nowTaken, takenAt });
    medicinesCache = medicinesCache.map((m) => (m.id === id ? { ...m, taken: nowTaken, takenAt } : m));
    renderMedicines();
    CareUI.showToast(nowTaken ? `${target.name} marked as taken` : `${target.name} marked as upcoming`);
  } else if (action === 'delete-med') {
    await SaarthyDB.deleteMedicine(currentUser.uid, id);
    medicinesCache = medicinesCache.filter((m) => m.id !== id);
    renderMedicines();
    CareUI.showToast('Medicine removed');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  requireAuth((user) => {
    currentUser = user;
    loadDashboard();
  });

  window.addEventListener('saarthy:langchange', () => {
    renderSummary(routinesCache, appointmentsCache);
    renderMedicines();
    renderVitals();
  });

  document.querySelectorAll('.chip[data-period]').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip[data-period]').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      activePeriod = chip.dataset.period;
      renderMedicines();
    });
  });

  const listEl = document.getElementById('medicine-list');
  if (listEl) listEl.addEventListener('click', handleMedicineAction);

  const vitalsEl = document.getElementById('vitals-list');
  if (vitalsEl) {
    vitalsEl.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action="delete-vital"]');
      if (!btn || !currentUser) return;
      const id = btn.dataset.id;
      await SaarthyDB.deleteVital(currentUser.uid, id);
      vitalsCache = vitalsCache.filter((v) => v.id !== id);
      renderVitals();
      CareUI.showToast('Vital reading removed');
    });
  }

  // Medicine Modal
  const openBtn = document.getElementById('btn-open-med-modal');
  const closeBtn = document.getElementById('btn-close-med-modal');
  const form = document.getElementById('med-form');
  const dateInput = document.getElementById('med-date');

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      if (dateInput && !dateInput.value) dateInput.value = CareUI.getTodayISO();
      CareUI.openModal('med-modal');
    });
  }
  if (closeBtn) closeBtn.addEventListener('click', () => CareUI.closeModal('med-modal'));

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!currentUser) return;

      const name = document.getElementById('med-name').value.trim();
      const dosage = document.getElementById('med-dosage').value.trim();
      const date = document.getElementById('med-date').value;
      const time = document.getElementById('med-time').value;
      const notes = document.getElementById('med-notes').value.trim();
      if (!name || !dosage || !date || !time) return;

      const id = 'med-' + Date.now();
      const payload = {
        name,
        dosage,
        date,
        time,
        period: CareUI.getPeriodFromTime(time),
        notes,
        taken: false,
        takenAt: null
      };

      await SaarthyDB.saveMedicine(currentUser.uid, id, payload);
      medicinesCache.push({ id, ...payload });
      form.reset();
      CareUI.closeModal('med-modal');
      renderMedicines();
      CareUI.showToast(`${name} saved to database`);
    });
  }

  // Health Vital Modal
  const openVitalBtn = document.getElementById('btn-open-vital-modal');
  const closeVitalBtn = document.getElementById('btn-close-vital-modal');
  const vitalForm = document.getElementById('vital-form');
  const vitalDateInput = document.getElementById('vital-date');
  const vitalTimeInput = document.getElementById('vital-time');

  if (openVitalBtn) {
    openVitalBtn.addEventListener('click', () => {
      if (vitalDateInput && !vitalDateInput.value) vitalDateInput.value = CareUI.getTodayISO();
      if (vitalTimeInput && !vitalTimeInput.value) {
        const now = new Date();
        vitalTimeInput.value = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      }
      CareUI.openModal('vital-modal');
    });
  }
  if (closeVitalBtn) closeVitalBtn.addEventListener('click', () => CareUI.closeModal('vital-modal'));

  if (vitalForm) {
    vitalForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!currentUser) return;

      const type = document.getElementById('vital-type').value;
      const value = document.getElementById('vital-value').value.trim();
      const date = document.getElementById('vital-date').value;
      const time = document.getElementById('vital-time').value;
      const notes = document.getElementById('vital-notes').value.trim();
      if (!type || !value || !date || !time) return;

      const id = 'vital-' + Date.now();
      const payload = { type, value, date, time, notes };
      await SaarthyDB.saveVital(currentUser.uid, id, payload);
      vitalsCache.push({ id, ...payload });
      vitalForm.reset();
      CareUI.closeModal('vital-modal');
      renderVitals();
      CareUI.showToast(`${type} reading saved`);
    });
  }
});
