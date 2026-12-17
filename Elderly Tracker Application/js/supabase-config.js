// =========================================================
// Saarthy — Supabase Client Initialization (Auth + Postgres)
// =========================================================

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://smnoqhtsewgmptbhhopi.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNtbm9xaHRzZXdnbXB0Ymhob3BpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0OTY0NzUsImV4cCI6MjExMzA3MjQ3NX0.O-teYF3Da6azS2j8XV7YF1l4l0bwDzmRv0YuvHAwQyY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
