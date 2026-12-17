// =========================================================
// Saarthy — Google OAuth Authentication (Supabase)
// =========================================================

import { supabase } from './supabase-config.js';

function showGoogleError(message) {
  const alertEl = document.getElementById('google-auth-alert');
  if (!alertEl) return;
  alertEl.style.display = 'block';
  alertEl.textContent = message;
}

supabase.auth.getSession().then(({ data }) => {
  if (data && data.session) {
    window.location.href = 'index.html';
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('btn-google-signin');
  if (btn) {
    btn.addEventListener('click', async () => {
      try {
        btn.disabled = true;
        btn.textContent = 'Connecting to Google...';
        const redirectUrl = new URL('index.html', window.location.href).href;
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: redirectUrl }
        });
        if (error) throw error;
      } catch (err) {
        showGoogleError(`Could not sign in with Google: ${err.message}`);
        btn.disabled = false;
        btn.textContent = typeof SaarthyI18n !== 'undefined' ? SaarthyI18n.t('btn_google_signin') : 'Sign in with Google';
      }
    });
  }
});
