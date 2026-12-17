// =========================================================
// Saarthy — Phone Number & OTP Authentication (Supabase)
// =========================================================

import { supabase } from './supabase-config.js';

let pendingPhone = null;

function showAlert(msg, isSuccess = false) {
  const box = document.getElementById('phone-auth-alert');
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
  const phoneForm = document.getElementById('phone-form');
  const otpForm = document.getElementById('otp-form');
  const resetPhoneBtn = document.getElementById('btn-reset-phone');
  const sendOtpBtn = document.getElementById('btn-send-otp');

  if (phoneForm) {
    phoneForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const rawPhone = document.getElementById('phone-number').value.trim().replace(/\s+/g, '');
      if (!rawPhone.startsWith('+')) {
        showAlert('Please include your country code, for example +919876543210 or +15551234567.');
        return;
      }

      try {
        sendOtpBtn.disabled = true;
        sendOtpBtn.textContent = 'Sending OTP...';
        const { error } = await supabase.auth.signInWithOtp({ phone: rawPhone });
        if (error) throw error;

        pendingPhone = rawPhone;
        phoneForm.style.display = 'none';
        otpForm.style.display = 'flex';
        showAlert(`OTP sent to ${rawPhone}. Please enter the 6-digit code.`, true);
      } catch (err) {
        showAlert(`Could not send OTP: ${err.message}`);
      } finally {
        sendOtpBtn.disabled = false;
        sendOtpBtn.textContent = typeof SaarthyI18n !== 'undefined' ? SaarthyI18n.t('btn_send_otp') : 'Send OTP';
      }
    });
  }

  if (otpForm) {
    otpForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = document.getElementById('otp-code').value.trim();
      if (!pendingPhone || code.length < 6) {
        showAlert('Please enter the 6-digit OTP code.');
        return;
      }

      const verifyBtn = document.getElementById('btn-verify-otp');
      try {
        verifyBtn.disabled = true;
        verifyBtn.textContent = 'Verifying...';
        const { error } = await supabase.auth.verifyOtp({
          phone: pendingPhone,
          token: code,
          type: 'sms'
        });
        if (error) throw error;
        window.location.href = 'index.html';
      } catch (err) {
        showAlert(`Invalid OTP: ${err.message}`);
      } finally {
        verifyBtn.disabled = false;
        verifyBtn.textContent = typeof SaarthyI18n !== 'undefined' ? SaarthyI18n.t('btn_verify_otp') : 'Verify OTP & Sign In';
      }
    });
  }

  if (resetPhoneBtn) {
    resetPhoneBtn.addEventListener('click', () => {
      pendingPhone = null;
      otpForm.style.display = 'none';
      phoneForm.style.display = 'flex';
    });
  }
});
