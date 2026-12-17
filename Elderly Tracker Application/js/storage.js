// =========================================================
// Saarthy — Supabase PostgreSQL Cloud Storage & Auth Guard
// =========================================================

import { supabase } from './supabase-config.js';
import { SaarthyLocalDB } from './local-db.js';

const MIGRATION_FLAG_PREFIX = 'saarthy_migrated_to_supabase_';

function updateDbStatusBadge(state, detail = '') {
  const badge = document.getElementById('db-status-badge');
  if (!badge) return;
  const tr = (k, fb) => (typeof SaarthyI18n !== 'undefined' ? SaarthyI18n.t(k) : fb);
  if (state === 'cloud') {
    badge.textContent = detail || tr('db_cloud', '☁️ Supabase Cloud Connected');
    badge.className = 'status-pill done';
  } else {
    badge.textContent = detail || '⚠️ Cloud Sync Error';
    badge.className = 'status-pill urgent';
  }
}

function normalizeUser(user) {
  const displayName =
    (user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name)) ||
    (user.email ? user.email.split('@')[0] : null) ||
    user.phone ||
    null;

  return {
    ...user,
    uid: user.id,
    displayName
  };
}

// One-time safe migration of any previously saved localStorage / IndexedDB data
async function migrateLegacyLocalData(uid) {
  const flagKey = `${MIGRATION_FLAG_PREFIX}${uid}`;
  if (localStorage.getItem(flagKey) === '1') return;

  try {
    const legacyUids = new Set(['saarthy_local_user']);
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('saarthy_db_')) {
        const match = k.match(/^saarthy_db_(.+?)_(medicines|routines|appointments|contacts|vitals|profile_)/);
        if (match && match[1]) legacyUids.add(match[1]);
      }
    }

    const readLegacyList = async (storeName) => {
      const map = new Map();
      for (const oldUid of legacyUids) {
        try {
          const raw = localStorage.getItem(`saarthy_db_${oldUid}_${storeName}`);
          if (raw) {
            for (const item of JSON.parse(raw)) {
              if (item && item.id) map.set(item.id, item);
            }
          }
        } catch { /* ignore */ }
        try {
          const idbItems = await SaarthyLocalDB.listByUid(storeName, oldUid);
          for (const item of idbItems) {
            if (item && item.id && !map.has(item.id)) map.set(item.id, item);
          }
        } catch { /* ignore */ }
      }
      return Array.from(map.values());
    };

    const [meds, routines, apts, contacts, vitals] = await Promise.all([
      readLegacyList('medicines'),
      readLegacyList('routines'),
      readLegacyList('appointments'),
      readLegacyList('contacts'),
      readLegacyList('vitals')
    ]);

    if (meds.length > 0) {
      await supabase.from('medicines').upsert(
        meds.map((m) => ({
          id: toDbId(m.id),
          user_id: uid,
          name: m.name,
          dosage: m.dosage,
          date: m.date,
          time: m.time,
          period: m.period || 'Morning',
          notes: m.notes || '',
          taken: Boolean(m.taken),
          taken_at: m.taken ? toDbTimestamp(m.takenAt) : null
        })),
        { onConflict: 'user_id,id', ignoreDuplicates: true }
      );
    }

    if (routines.length > 0) {
      await supabase.from('routines').upsert(
        routines.map((r) => ({
          id: toDbId(r.id),
          user_id: uid,
          title: r.title,
          time: r.time,
          category: r.category || 'Health',
          completed: Boolean(r.completed)
        })),
        { onConflict: 'user_id,id', ignoreDuplicates: true }
      );
    }

    if (apts.length > 0) {
      await supabase.from('appointments').upsert(
        apts.map((a) => ({
          id: toDbId(a.id),
          user_id: uid,
          doctor: a.doctor,
          specialty: a.specialty,
          date: a.date,
          time: a.time,
          clinic: a.clinic,
          phone: a.phone || '',
          notes: a.notes || '',
          status: a.status || 'Upcoming'
        })),
        { onConflict: 'user_id,id', ignoreDuplicates: true }
      );
    }

    if (contacts.length > 0) {
      await supabase.from('contacts').upsert(
        contacts.map((c) => ({
          id: toDbId(c.id),
          user_id: uid,
          name: c.name,
          relation: c.relation,
          phone: c.phone,
          primary: Boolean(c.primary)
        })),
        { onConflict: 'user_id,id', ignoreDuplicates: true }
      );
    }

    if (vitals.length > 0) {
      await supabase.from('vitals').upsert(
        vitals.map((v) => ({
          id: toDbId(v.id),
          user_id: uid,
          type: v.type,
          value: v.value,
          date: v.date,
          time: v.time,
          notes: v.notes || ''
        })),
        { onConflict: 'user_id,id', ignoreDuplicates: true }
      );
    }

    // Migrate legacy Medical ID & Emergency Numbers if present
    for (const oldUid of legacyUids) {
      try {
        const rawMedId = localStorage.getItem(`saarthy_db_${oldUid}_profile_medicalId`);
        const rawEm = localStorage.getItem(`saarthy_db_${oldUid}_profile_emergencyNumbers`);
        if (rawMedId || rawEm) {
          const existingProfile = await SaarthyDB.getProfileRow(uid);
          const patch = {};
          if (rawMedId && (!existingProfile || !existingProfile.medical_id || Object.keys(existingProfile.medical_id).length === 0)) {
            patch.medical_id = JSON.parse(rawMedId);
          }
          if (rawEm && (!existingProfile || !existingProfile.emergency_numbers || Object.keys(existingProfile.emergency_numbers).length === 0)) {
            patch.emergency_numbers = JSON.parse(rawEm);
          }
          if (Object.keys(patch).length > 0) {
            await supabase.from('user_profiles').upsert({ user_id: uid, ...patch }, { onConflict: 'user_id' });
          }
        }
      } catch { /* ignore */ }
    }

    localStorage.setItem(flagKey, '1');
  } catch (err) {
    console.warn('Legacy migration skipped/deferred:', err.message);
  }
}

export function requireAuth(onAuthenticated) {
  let initialized = false;

  const wireSignOut = () => {
    const signOutBtn = document.getElementById('btn-sign-out');
    if (signOutBtn && !signOutBtn.dataset.bound) {
      signOutBtn.dataset.bound = 'true';
      signOutBtn.addEventListener('click', async () => {
        await supabase.auth.signOut();
        window.location.href = 'login.html';
      });
    }
  };

  const handleSession = async (session) => {
    if (!session || !session.user) {
      window.location.href = 'login.html';
      return;
    }

    if (initialized) return;
    initialized = true;
    wireSignOut();

    const user = normalizeUser(session.user);

    try {
      // Ensure user profile row exists in Supabase
      await supabase.from('user_profiles').upsert({
        user_id: user.id
      }, { onConflict: 'user_id' });

      // Migrate any legacy local data safely on first cloud login
      await migrateLegacyLocalData(user.id);

      // Load user preferences from cloud
      const prefs = await SaarthyDB.getPreferences(user.id);
      if (prefs) {
        if (prefs.theme) CareUI.applyTheme(prefs.theme);
        if (prefs.textSize) CareUI.applyTextSize(prefs.textSize);
        if (prefs.lang && typeof SaarthyI18n !== 'undefined') SaarthyI18n.setLang(prefs.lang);
      }

      CareUI.setPreferenceSyncHandler((partial) => {
        SaarthyDB.savePreferences(user.id, partial).catch(() => {});
      });

      updateDbStatusBadge('cloud');
    } catch (err) {
      console.error('Supabase profile initialization error:', err);
      updateDbStatusBadge('error', '⚠️ Check Supabase Schema');
    }

    onAuthenticated(user);
  };

  supabase.auth.getSession().then(({ data }) => {
    handleSession(data.session);
  });

  supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') {
      window.location.href = 'login.html';
    }
  });
}

function toDbId(id) {
  const digits = String(id).replace(/\D/g, '');
  return digits ? Number(digits) : Date.now();
}

function toDbTimestamp(val) {
  if (!val) return null;
  const parsed = Date.parse(val);
  if (!Number.isNaN(parsed)) return new Date(parsed).toISOString();
  return new Date().toISOString();
}

function formatTakenAtDisplay(val) {
  if (!val) return null;
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function throwIfError(error, context) {
  if (error) {
    console.error(`Supabase error (${context}):`, error);
    updateDbStatusBadge('error', '⚠️ Cloud Sync Error');
    throw error;
  }
  updateDbStatusBadge('cloud');
}

export const SaarthyDB = {
  // Medicines
  async getMedicines(uid) {
    const { data, error } = await supabase
      .from('medicines')
      .select('*')
      .eq('user_id', uid)
      .order('date', { ascending: true })
      .order('time', { ascending: true });
    throwIfError(error, 'getMedicines');
    return (data || []).map((row) => ({
      id: String(row.id),
      name: row.name,
      dosage: row.dosage,
      date: row.date,
      time: row.time,
      period: row.period,
      notes: row.notes || '',
      taken: Boolean(row.taken),
      takenAt: formatTakenAtDisplay(row.taken_at)
    }));
  },

  async saveMedicine(uid, id, med) {
    const dbId = toDbId(id);
    const { error } = await supabase.from('medicines').upsert({
      id: dbId,
      user_id: uid,
      name: med.name,
      dosage: med.dosage,
      date: med.date,
      time: med.time,
      period: med.period,
      notes: med.notes || '',
      taken: Boolean(med.taken),
      taken_at: med.taken ? toDbTimestamp(med.takenAt) : null
    }, { onConflict: 'user_id,id' });
    throwIfError(error, 'saveMedicine');
  },

  async updateMedicine(uid, id, partial) {
    const patch = {};
    if (partial.taken !== undefined) patch.taken = partial.taken;
    if (partial.takenAt !== undefined) patch.taken_at = partial.takenAt ? toDbTimestamp(partial.takenAt) : null;
    if (partial.name !== undefined) patch.name = partial.name;
    if (partial.dosage !== undefined) patch.dosage = partial.dosage;
    if (partial.date !== undefined) patch.date = partial.date;
    if (partial.time !== undefined) patch.time = partial.time;
    if (partial.period !== undefined) patch.period = partial.period;
    if (partial.notes !== undefined) patch.notes = partial.notes;

    const { error } = await supabase
      .from('medicines')
      .update(patch)
      .eq('user_id', uid)
      .eq('id', toDbId(id));
    throwIfError(error, 'updateMedicine');
  },

  async deleteMedicine(uid, id) {
    const { error } = await supabase
      .from('medicines')
      .delete()
      .eq('user_id', uid)
      .eq('id', toDbId(id));
    throwIfError(error, 'deleteMedicine');
  },

  // Daily Routines
  async getRoutines(uid) {
    const { data, error } = await supabase
      .from('routines')
      .select('*')
      .eq('user_id', uid)
      .order('time', { ascending: true });
    throwIfError(error, 'getRoutines');
    return (data || []).map((row) => ({
      id: String(row.id),
      title: row.title,
      time: row.time,
      category: row.category,
      completed: Boolean(row.completed)
    }));
  },

  async saveRoutine(uid, id, rt) {
    const { error } = await supabase.from('routines').upsert({
      id: toDbId(id),
      user_id: uid,
      title: rt.title,
      time: rt.time,
      category: rt.category,
      completed: Boolean(rt.completed)
    }, { onConflict: 'user_id,id' });
    throwIfError(error, 'saveRoutine');
  },

  async updateRoutine(uid, id, partial) {
    const patch = {};
    if (partial.completed !== undefined) patch.completed = partial.completed;
    if (partial.title !== undefined) patch.title = partial.title;
    if (partial.time !== undefined) patch.time = partial.time;
    if (partial.category !== undefined) patch.category = partial.category;

    const { error } = await supabase
      .from('routines')
      .update(patch)
      .eq('user_id', uid)
      .eq('id', toDbId(id));
    throwIfError(error, 'updateRoutine');
  },

  async deleteRoutine(uid, id) {
    const { error } = await supabase
      .from('routines')
      .delete()
      .eq('user_id', uid)
      .eq('id', toDbId(id));
    throwIfError(error, 'deleteRoutine');
  },

  // Doctor Appointments
  async getAppointments(uid) {
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('user_id', uid)
      .order('date', { ascending: true })
      .order('time', { ascending: true });
    throwIfError(error, 'getAppointments');
    return (data || []).map((row) => ({
      id: String(row.id),
      doctor: row.doctor,
      specialty: row.specialty,
      date: row.date,
      time: row.time,
      clinic: row.clinic,
      phone: row.phone || '',
      notes: row.notes || '',
      status: row.status || 'Upcoming'
    }));
  },

  async saveAppointment(uid, id, apt) {
    const { error } = await supabase.from('appointments').upsert({
      id: toDbId(id),
      user_id: uid,
      doctor: apt.doctor,
      specialty: apt.specialty,
      date: apt.date,
      time: apt.time,
      clinic: apt.clinic,
      phone: apt.phone || '',
      notes: apt.notes || '',
      status: apt.status || 'Upcoming'
    }, { onConflict: 'user_id,id' });
    throwIfError(error, 'saveAppointment');
  },

  async updateAppointment(uid, id, partial) {
    const { error } = await supabase
      .from('appointments')
      .update(partial)
      .eq('user_id', uid)
      .eq('id', toDbId(id));
    throwIfError(error, 'updateAppointment');
  },

  async deleteAppointment(uid, id) {
    const { error } = await supabase
      .from('appointments')
      .delete()
      .eq('user_id', uid)
      .eq('id', toDbId(id));
    throwIfError(error, 'deleteAppointment');
  },

  // Family Contacts
  async getContacts(uid) {
    const { data, error } = await supabase
      .from('contacts')
      .select('*')
      .eq('user_id', uid);
    throwIfError(error, 'getContacts');
    return (data || []).map((row) => ({
      id: String(row.id),
      name: row.name,
      relation: row.relation,
      phone: row.phone,
      primary: Boolean(row.primary)
    }));
  },

  async saveContact(uid, id, ct) {
    const { error } = await supabase.from('contacts').upsert({
      id: toDbId(id),
      user_id: uid,
      name: ct.name,
      relation: ct.relation,
      phone: ct.phone,
      primary: Boolean(ct.primary)
    }, { onConflict: 'user_id,id' });
    throwIfError(error, 'saveContact');
  },

  async deleteContact(uid, id) {
    const { error } = await supabase
      .from('contacts')
      .delete()
      .eq('user_id', uid)
      .eq('id', toDbId(id));
    throwIfError(error, 'deleteContact');
  },

  // Health Vitals
  async getVitals(uid) {
    const { data, error } = await supabase
      .from('vitals')
      .select('*')
      .eq('user_id', uid)
      .order('date', { ascending: false })
      .order('time', { ascending: false });
    throwIfError(error, 'getVitals');
    return (data || []).map((row) => ({
      id: String(row.id),
      type: row.type,
      value: row.value,
      date: row.date,
      time: row.time,
      notes: row.notes || ''
    }));
  },

  async saveVital(uid, id, v) {
    const { error } = await supabase.from('vitals').upsert({
      id: toDbId(id),
      user_id: uid,
      type: v.type,
      value: v.value,
      date: v.date,
      time: v.time,
      notes: v.notes || ''
    }, { onConflict: 'user_id,id' });
    throwIfError(error, 'saveVital');
  },

  async deleteVital(uid, id) {
    const { error } = await supabase
      .from('vitals')
      .delete()
      .eq('user_id', uid)
      .eq('id', toDbId(id));
    throwIfError(error, 'deleteVital');
  },

  // User Profile Document Helpers
  async getProfileRow(uid) {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', uid)
      .maybeSingle();
    throwIfError(error, 'getProfileRow');
    return data;
  },

  async getEmergencyNumbers(uid) {
    const row = await this.getProfileRow(uid);
    const val = row && row.emergency_numbers;
    return val && Object.keys(val).length > 0 ? val : null;
  },

  async saveEmergencyNumbers(uid, data) {
    const { error } = await supabase.from('user_profiles').upsert({
      user_id: uid,
      emergency_numbers: data
    }, { onConflict: 'user_id' });
    throwIfError(error, 'saveEmergencyNumbers');
  },

  async getMedicalId(uid) {
    const row = await this.getProfileRow(uid);
    const val = row && row.medical_id;
    return val && Object.keys(val).length > 0 ? val : null;
  },

  async saveMedicalId(uid, data) {
    const { error } = await supabase.from('user_profiles').upsert({
      user_id: uid,
      medical_id: data
    }, { onConflict: 'user_id' });
    throwIfError(error, 'saveMedicalId');
  },

  async getPreferences(uid) {
    const row = await this.getProfileRow(uid);
    const val = row && row.preferences;
    return val && Object.keys(val).length > 0 ? val : null;
  },

  async savePreferences(uid, partial) {
    const existing = (await this.getPreferences(uid)) || {};
    const merged = { ...existing, ...partial };
    const { error } = await supabase.from('user_profiles').upsert({
      user_id: uid,
      preferences: merged
    }, { onConflict: 'user_id' });
    throwIfError(error, 'savePreferences');
  }
};
