// =========================================================
// Saarthy — Emergency & Family Contacts (Firestore-backed)
// =========================================================

import { requireAuth, SaarthyDB } from './storage.js';

let currentUser = null;
let contactsCache = [];
let emergencyCache = null;
let medicalIdCache = null;

const t = (k, vars) => (typeof SaarthyI18n !== 'undefined' ? SaarthyI18n.t(k, vars) : k);

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return parts.slice(0, 2).map((p) => p[0].toUpperCase()).join('');
}

async function loadEmergencyPage() {
  if (!currentUser) return;
  const uid = currentUser.uid;
  try {
    const [contacts, emNumbers, medId] = await Promise.all([
      SaarthyDB.getContacts(uid),
      SaarthyDB.getEmergencyNumbers(uid),
      SaarthyDB.getMedicalId(uid)
    ]);
    contactsCache = contacts;
    emergencyCache = emNumbers;
    medicalIdCache = medId;
    renderEmergencyButtons();
    renderMedicalId();
    renderContacts();
  } catch (err) {
    CareUI.showToast('Could not load emergency details');
    console.error(err);
  }
}

function renderEmergencyButtons() {
  const box = document.getElementById('emergency-buttons');
  if (!box) return;

  const ambulance = (emergencyCache && emergencyCache.ambulance) ? emergencyCache.ambulance : '108';
  const national = (emergencyCache && emergencyCache.national !== undefined) ? emergencyCache.national : '112';

  const ambTel = `tel:${String(ambulance).replace(/[^+\d]/g, '')}`;
  let html = `
    <a href="${CareUI.escapeHtml(ambTel)}" class="btn btn-sos-call btn-block">
      ${CareUI.escapeHtml(t('btn_call_amb', { num: ambulance }))}
    </a>
  `;

  if (national) {
    const natTel = `tel:${String(national).replace(/[^+\d]/g, '')}`;
    html += `
      <a href="${CareUI.escapeHtml(natTel)}" class="btn btn-outline btn-block" style="background: rgba(255,255,255,0.16); color: #FFFFFF; border-color: rgba(255,255,255,0.5);">
        ${CareUI.escapeHtml(t('btn_call_nat', { num: national }))}
      </a>
    `;
  }

  box.innerHTML = html;
}

function renderMedicalId() {
  const box = document.getElementById('medical-id-details');
  if (!box) return;
  const m = medicalIdCache;
  if (!m || !m.name) {
    box.innerHTML = `<p class="card-meta">${CareUI.escapeHtml(t('med_id_empty'))}</p>`;
    return;
  }
  box.innerHTML = `
    <div><strong>${CareUI.escapeHtml(t('lbl_name'))}:</strong> ${CareUI.escapeHtml(m.name)}${m.age ? ' (' + CareUI.escapeHtml(m.age) + ')' : ''}</div>
    <div><strong>${CareUI.escapeHtml(t('lbl_blood'))}:</strong> <span class="status-pill urgent">${CareUI.escapeHtml(m.bloodGroup || '—')}</span></div>
    <div><strong>${CareUI.escapeHtml(t('lbl_allergies'))}:</strong> ${CareUI.escapeHtml(m.allergies || '—')}</div>
    <div><strong>${CareUI.escapeHtml(t('lbl_conditions'))}:</strong> ${CareUI.escapeHtml(m.conditions || '—')}</div>
    <div><strong>${CareUI.escapeHtml(t('lbl_address'))}:</strong> ${CareUI.escapeHtml(m.address || '—')}</div>
  `;
}

function renderContacts() {
  const container = document.getElementById('family-contact-list');
  if (!container) return;

  const sorted = contactsCache
    .slice()
    .sort((a, b) => (b.primary ? 1 : 0) - (a.primary ? 1 : 0));

  if (sorted.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p><strong>${CareUI.escapeHtml(t('empty_contacts'))}</strong></p>
        <p style="margin-top: 6px;">${CareUI.escapeHtml(t('empty_contacts_hint'))}</p>
      </div>
    `;
    return;
  }

  container.innerHTML = sorted.map((ct) => {
    const cleanPhone = String(ct.phone).replace(/[^+\d]/g, '');
    const telHref = `tel:${cleanPhone}`;
    const smsHref = `sms:${cleanPhone}`;

    return `
      <article class="item-card ${ct.primary ? 'is-highlight' : ''}">
        <div class="card-top">
          <div class="contact-header">
            <div class="avatar-circle" aria-hidden="true">${CareUI.escapeHtml(getInitials(ct.name))}</div>
            <div class="card-title-group">
              <h3 class="card-title">${CareUI.escapeHtml(ct.name)}</h3>
              <span class="card-meta">${CareUI.escapeHtml(ct.relation)}</span>
              <span class="card-meta" style="color: var(--text-primary); font-weight: 800;">${CareUI.escapeHtml(ct.phone)}</span>
            </div>
          </div>
          ${ct.primary ? `<span class="status-pill done">${CareUI.escapeHtml(t('badge_primary'))}</span>` : ''}
        </div>

        <div class="card-actions">
          <a href="${CareUI.escapeHtml(telHref)}" class="btn btn-primary btn-grow">${CareUI.escapeHtml(t('btn_call'))}</a>
          <a href="${CareUI.escapeHtml(smsHref)}" class="btn btn-outline btn-grow">${CareUI.escapeHtml(t('btn_message'))}</a>
          <button class="btn btn-danger-soft btn-sm" data-action="delete-ct" data-id="${CareUI.escapeHtml(ct.id)}" type="button" aria-label="Remove ${CareUI.escapeHtml(ct.name)}">
            ${CareUI.escapeHtml(t('btn_remove'))}
          </button>
        </div>
      </article>
    `;
  }).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  requireAuth((user) => {
    currentUser = user;
    loadEmergencyPage();
  });

  window.addEventListener('saarthy:langchange', () => {
    renderEmergencyButtons();
    renderMedicalId();
    renderContacts();
  });

  const listEl = document.getElementById('family-contact-list');
  if (listEl) {
    listEl.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action="delete-ct"]');
      if (!btn || !currentUser) return;
      const id = btn.dataset.id;
      await SaarthyDB.deleteContact(currentUser.uid, id);
      contactsCache = contactsCache.filter((c) => c.id !== id);
      renderContacts();
      CareUI.showToast('Contact removed');
    });
  }

  // Add Family Contact Modal
  const openCtBtn = document.getElementById('btn-open-contact-modal');
  const closeCtBtn = document.getElementById('btn-close-contact-modal');
  const ctForm = document.getElementById('contact-form');
  if (openCtBtn) openCtBtn.addEventListener('click', () => CareUI.openModal('contact-modal'));
  if (closeCtBtn) closeCtBtn.addEventListener('click', () => CareUI.closeModal('contact-modal'));
  if (ctForm) {
    ctForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!currentUser) return;
      const name = document.getElementById('ct-name').value.trim();
      const relation = document.getElementById('ct-relation').value.trim();
      const phone = document.getElementById('ct-phone').value.trim();
      const primary = document.getElementById('ct-primary').checked;
      if (!name || !relation || !phone) return;

      if (primary) {
        await Promise.all(
          contactsCache
            .filter((c) => c.primary)
            .map((c) => SaarthyDB.saveContact(currentUser.uid, c.id, { ...c, primary: false }))
        );
        contactsCache = contactsCache.map((c) => ({ ...c, primary: false }));
      }

      const id = 'ct-' + Date.now();
      const payload = { name, relation, phone, primary };
      await SaarthyDB.saveContact(currentUser.uid, id, payload);
      contactsCache.push({ id, ...payload });
      ctForm.reset();
      CareUI.closeModal('contact-modal');
      renderContacts();
      CareUI.showToast(`${name} added to contacts`);
    });
  }

  // Edit Emergency Numbers Modal
  const openEmBtn = document.getElementById('btn-edit-emergency');
  const closeEmBtn = document.getElementById('btn-close-em-modal');
  const emForm = document.getElementById('emergency-form');
  if (openEmBtn) {
    openEmBtn.addEventListener('click', () => {
      document.getElementById('em-ambulance').value = (emergencyCache && emergencyCache.ambulance) || '';
      document.getElementById('em-national').value = (emergencyCache && emergencyCache.national) || '';
      CareUI.openModal('emergency-modal');
    });
  }
  if (closeEmBtn) closeEmBtn.addEventListener('click', () => CareUI.closeModal('emergency-modal'));
  if (emForm) {
    emForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!currentUser) return;
      const ambulance = document.getElementById('em-ambulance').value.trim();
      const national = document.getElementById('em-national').value.trim();
      if (!ambulance) return;

      emergencyCache = { ambulance, national };
      await SaarthyDB.saveEmergencyNumbers(currentUser.uid, emergencyCache);
      CareUI.closeModal('emergency-modal');
      renderEmergencyButtons();
      CareUI.showToast('Emergency numbers saved');
    });
  }

  // Edit Medical ID Modal
  const openMidBtn = document.getElementById('btn-edit-medical');
  const closeMidBtn = document.getElementById('btn-close-medid-modal');
  const midForm = document.getElementById('medical-form');
  if (openMidBtn) {
    openMidBtn.addEventListener('click', () => {
      const m = medicalIdCache || {};
      document.getElementById('mid-name').value = m.name || '';
      document.getElementById('mid-age').value = m.age || '';
      document.getElementById('mid-blood').value = m.bloodGroup || '';
      document.getElementById('mid-allergies').value = m.allergies || '';
      document.getElementById('mid-conditions').value = m.conditions || '';
      document.getElementById('mid-address').value = m.address || '';
      CareUI.openModal('medical-modal');
    });
  }
  if (closeMidBtn) closeMidBtn.addEventListener('click', () => CareUI.closeModal('medical-modal'));
  if (midForm) {
    midForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!currentUser) return;
      medicalIdCache = {
        name: document.getElementById('mid-name').value.trim(),
        age: document.getElementById('mid-age').value.trim(),
        bloodGroup: document.getElementById('mid-blood').value.trim(),
        allergies: document.getElementById('mid-allergies').value.trim(),
        conditions: document.getElementById('mid-conditions').value.trim(),
        address: document.getElementById('mid-address').value.trim()
      };
      await SaarthyDB.saveMedicalId(currentUser.uid, medicalIdCache);
      CareUI.closeModal('medical-modal');
      renderMedicalId();
      CareUI.showToast('Medical ID saved');
    });
  }
});
