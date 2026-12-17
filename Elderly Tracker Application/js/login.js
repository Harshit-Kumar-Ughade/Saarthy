// =========================================================
// Saarthy — Login Page Logic (Supabase Email/Gmail & Password)
// =========================================================

import { supabase } from './supabase-config.js';

function showAlert(msg, isSuccess = false) {
  const box = document.getElementById('auth-alert');
  if (!box) return;
  box.style.display = 'block';
  if (isSuccess) {
    box.style.background = 'var(--success-soft)';
    box.style.borderColor = 'var(--success-border)';
    box.style.color = 'var(--success)';
  } else {
    box.style.background = 'var(--danger-soft)';
    box.style.borderColor = 'var(--danger-border)';
    box.style.color = 'var(--danger-dark)';
  }
  box.textContent = msg;
}

supabase.auth.getSession().then(({ data }) => {
  if (data && data.session) {
    window.location.href = 'index.html';
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const emailForm = document.getElementById('email-form');
  const signupBtn = document.getElementById('btn-email-signup');

  if (emailForm) {
    emailForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('email-input').value.trim();
      const password = document.getElementById('password-input').value;
      const signInBtn = document.getElementById('btn-email-signin');

      try {
        signInBtn.disabled = true;
        signInBtn.textContent = 'Signing In...';
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.href = 'index.html';
      } catch (err) {
        showAlert(`Sign in failed: ${err.message}`);
        signInBtn.disabled = false;
        signInBtn.textContent = typeof SaarthyI18n !== 'undefined' ? SaarthyI18n.t('btn_sign_in') : 'Sign In';
      }
    });
  }

  if (signupBtn) {
    signupBtn.addEventListener('click', async () => {
      const email = document.getElementById('email-input').value.trim();
      const password = document.getElementById('password-input').value;
      if (!email || password.length < 6) {
        showAlert('Enter a valid Gmail address and a password of at least 6 characters.');
        return;
      }

      try {
        signupBtn.disabled = true;
        signupBtn.textContent = 'Creating...';
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;

        if (data.session) {
          window.location.href = 'index.html';
        } else {
          showAlert('Account created! Please check your email inbox to confirm your address, then sign in.', true);
          signupBtn.disabled = false;
          signupBtn.textContent = typeof SaarthyI18n !== 'undefined' ? SaarthyI18n.t('btn_create_account') : 'Create Account';
        }
      } catch (err) {
        showAlert(`Account creation failed: ${err.message}`);
        signupBtn.disabled = false;
        signupBtn.textContent = typeof SaarthyI18n !== 'undefined' ? SaarthyI18n.t('btn_create_account') : 'Create Account';
      }
    });
  }
});
