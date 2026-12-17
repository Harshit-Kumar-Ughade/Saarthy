// =========================================================
// Saarthy — Bilingual Dictionary & Translator (English / Hindi)
// =========================================================

const SaarthyI18n = (() => {
  const LANG_KEY = 'saarthy_lang_v1';

  const DICT = {
    en: {
      // Brand & Header
      app_name: 'Saarthy',
      sign_out: 'Sign Out',
      sub_dashboard: 'Medicine & Health Dashboard',
      sub_routine: 'Daily Routine & Habits',
      sub_doctors: 'Doctor Visits & Clinic Dates',
      sub_emergency: 'Ambulance SOS & Family Contacts',
      sub_login: 'Elderly Care & Health Companion',
      sub_phone: 'Phone Number & OTP Verification',
      sub_google: 'Google / Gmail Authentication',

      // Bottom Nav
      nav_dashboard: 'Dashboard',
      nav_routine: 'Routine',
      nav_doctors: 'Doctors',
      nav_emergency: 'Emergency',

      // Greetings & Status
      greet_morning: 'Good Morning',
      greet_afternoon: 'Good Afternoon',
      greet_evening: 'Good Evening',
      db_syncing: '☁️ Connecting to Cloud...',
      db_cloud: '☁️ Supabase Cloud Connected',
      db_local: '💾 Saved on Device DB',
      db_device: '💾 Device DB Active',

      // Dashboard
      sos_title: 'Need Urgent Help?',
      sos_sub: 'Tap for Ambulance & Family Contacts',
      sum_routine: 'Daily Routine',
      sum_routine_sub: 'Tasks completed',
      sum_doctor: 'Next Doctor Visit',
      sum_doctor_none: 'None',
      sum_doctor_sub_none: 'No upcoming visit',

      med_schedule: 'Medicine Schedule',
      btn_add_med: '+ Add Medicine',
      filter_all: 'All',
      filter_morning: 'Morning',
      filter_afternoon: 'Afternoon',
      filter_evening: 'Evening',
      filter_night: 'Night',
      loading_meds: 'Loading your medicines...',
      empty_meds_all: 'No medicines scheduled yet.',
      empty_meds_period: 'No medicines scheduled for {period}.',
      empty_meds_hint: 'Tap "+ Add Medicine" above to add your medicine date and time.',
      status_taken: '✓ Taken',
      status_taken_at: '✓ Taken at {time}',
      status_upcoming: 'Upcoming',
      btn_undo_taken: 'Undo Taken',
      btn_mark_taken: '✓ Mark as Taken',
      btn_remove: 'Remove',

      vitals_title: 'Health Vitals Log',
      btn_log_vital: '+ Log Vital',
      loading_vitals: 'Loading your vitals...',
      empty_vitals: 'No health vitals logged yet.',
      empty_vitals_hint: 'Tap "+ Log Vital" to record Blood Pressure, Blood Sugar, or Heart Rate.',

      // Modals - Dashboard
      modal_add_med: 'Add Medicine',
      btn_close: 'Close',
      lbl_med_name: 'Medicine Name',
      lbl_med_dosage: 'Dosage',
      lbl_date: 'Date',
      lbl_time: 'Time',
      lbl_instructions: 'Instructions (Optional)',
      btn_save_med: 'Save Medicine',

      modal_log_vital: 'Log Health Vital',
      lbl_vital_type: 'Vital Type',
      lbl_vital_val: 'Reading / Value',
      lbl_notes_opt: 'Notes (Optional)',
      btn_save_vital: 'Save Reading',
      vital_bp: 'Blood Pressure (mmHg)',
      vital_sugar: 'Blood Sugar (mg/dL)',
      vital_hr: 'Heart Rate (bpm)',
      vital_temp: 'Temperature (°F / °C)',
      vital_weight: 'Weight (kg / lbs)',

      // Routine
      todays_progress: "Today's Progress",
      done_summary: '{done} of {total} done ({pct}%)',
      daily_activities: 'Daily Activities',
      btn_reset_day: 'Reset Day',
      btn_add_task: '+ Add Task',
      cat_health: 'Health',
      cat_meals: 'Meals',
      cat_meal_single: 'Meal',
      cat_exercise: 'Exercise',
      cat_social: 'Social',
      loading_routine: 'Loading your daily routine...',
      empty_routine_all: 'No tasks added yet.',
      empty_routine_cat: 'No tasks in {cat}.',
      empty_routine_hint: 'Tap "+ Add Task" above to add your daily routine.',
      status_completed: '✓ Completed',
      status_todo: 'To Do',
      btn_mark_incomplete: 'Mark Incomplete',
      btn_mark_done: '✓ Mark Done',
      modal_add_task: 'Add Daily Task',
      lbl_activity_name: 'Activity Name',
      lbl_category: 'Category',
      btn_save_task: 'Save Task',

      // Appointments
      next_visit_label: 'NEXT UPCOMING VISIT',
      next_apt_label: 'NEXT APPOINTMENT',
      no_upcoming_visits: 'No upcoming doctor visits',
      no_upcoming_hint: 'Tap "+ Add Visit" below whenever you schedule a checkup.',
      all_appointments: 'All Appointments',
      btn_add_visit: '+ Add Visit',
      filter_upcoming: 'Upcoming',
      filter_completed: 'Completed',
      loading_apts: 'Loading your appointments...',
      empty_apts: 'No {filter} appointments.',
      empty_apts_hint: 'Tap "+ Add Visit" above to save a doctor appointment.',
      btn_call_clinic: '📞 Call Clinic',
      btn_mark_upcoming: 'Mark Upcoming',
      btn_mark_visited: '✓ Mark Visited',
      modal_add_visit: 'Add Doctor Visit',
      lbl_doc_name: 'Doctor Name',
      lbl_specialty: 'Specialty',
      lbl_apt_date: 'Appointment Date',
      lbl_clinic: 'Clinic / Hospital Address',
      lbl_clinic_phone: 'Clinic Phone (Optional)',
      btn_save_apt: 'Save Appointment',

      // Emergency
      amb_sos: '🚑 Ambulance SOS',
      btn_edit: 'Edit',
      amb_desc: 'Tap below to immediately call emergency medical services.',
      btn_call_amb: '📞 Call Ambulance ({num})',
      btn_call_nat: '📞 National Emergency: {num}',
      med_id_title: '🪪 Medical ID',
      med_id_sub: 'Show this to ambulance or doctor',
      med_id_empty: 'Not filled yet. Tap Edit above to add your name, blood group, allergies, and address.',
      lbl_name: 'Name',
      lbl_blood: 'Blood Group',
      lbl_allergies: 'Allergies',
      lbl_conditions: 'Conditions',
      lbl_address: 'Home Address',
      family_title: 'Close Family Members',
      btn_add_contact: '+ Add Contact',
      loading_contacts: 'Loading family contacts...',
      empty_contacts: 'No family contacts added yet.',
      empty_contacts_hint: 'Tap "+ Add Contact" to save your close family members.',
      badge_primary: 'Primary',
      btn_call: '📞 Call',
      btn_message: '💬 Message',
      modal_add_contact: 'Add Family Contact',
      lbl_full_name: 'Full Name',
      lbl_relation: 'Relationship',
      lbl_phone: 'Phone Number',
      lbl_primary_check: 'Mark as Primary Emergency Contact',
      btn_save_contact: 'Save Contact',
      modal_em_nums: 'Emergency Numbers',
      lbl_amb_num: 'Ambulance / Medical SOS Number',
      lbl_nat_num: 'General Emergency Number (Optional)',
      btn_save_em: 'Save Emergency Numbers',
      modal_edit_medid: 'Edit Medical ID',
      lbl_age: 'Age',
      btn_save_medid: 'Save Medical ID',

      // Auth Pages
      auth_tagline: 'Your trusted companion for medicines, daily routine, doctor visits & emergency care.',
      login_gmail_title: '✉️ Sign In with Gmail',
      login_gmail_sub: 'Enter your Gmail address and password to continue',
      lbl_gmail: 'Gmail Address',
      lbl_password: 'Password',
      btn_sign_in: 'Sign In',
      btn_create_account: 'Create Account',
      login_or_phone: 'Prefer mobile verification?',
      login_phone_link: 'Sign in with Phone Number & OTP',
      divider_or: 'or',
      google_card_title: 'Google Account',
      google_card_sub: 'Quick one-tap sign in with your Google / Gmail profile',
      btn_continue_google: 'Continue with Google →',
      guest_card_title: '💾 Quick Start on This Device',
      guest_card_sub: 'Use Saarthy right away without signing in (saves on this device)',
      btn_guest: 'Continue Without Sign-In →',

      phone_tagline: 'Sign in securely using your mobile phone number and a 6-digit OTP code.',
      phone_card_title: '📱 Phone Number & OTP',
      phone_card_sub: 'Include your country code (for example +91 98765 43210)',
      lbl_mobile: 'Mobile Number',
      btn_send_otp: 'Send OTP',
      lbl_otp: 'Enter 6-Digit OTP',
      btn_verify_otp: 'Verify OTP & Sign In',
      btn_change_phone: 'Change Phone Number',
      phone_back_prompt: 'Want to use email instead?',
      phone_back_link: '← Back to Gmail & Password Sign In',

      google_title: 'Google Sign-In',
      google_desc: 'Sign in securely using your Gmail / Google account. Your medicines, routine, doctor visits, and contacts will be saved privately in your Saarthy account.',
      btn_google_signin: 'Sign in with Google',
      btn_back_login: '← Back to Gmail / Phone Login',

      // Toasts
      toast_lang_hi: 'भाषा हिन्दी में बदल दी गई है',
      toast_lang_en: 'Language switched to English',
      toast_theme_dark: 'Dark theme enabled',
      toast_theme_light: 'Light theme enabled',
      toast_text_xl: 'Extra-large text enabled',
      toast_text_normal: 'Standard large text enabled'
    },

    hi: {
      // Brand & Header
      app_name: 'सारथी',
      sign_out: 'लॉग आउट',
      sub_dashboard: 'दवाई और स्वास्थ्य डैशबोर्ड',
      sub_routine: 'दैनिक दिनचर्या और आदतें',
      sub_doctors: 'डॉक्टर अपॉइंटमेंट और क्लिनिक',
      sub_emergency: 'एम्बुलेंस SOS और परिवार संपर्क',
      sub_login: 'बुजुर्गों की देखभाल और स्वास्थ्य साथी',
      sub_phone: 'मोबाइल नंबर और OTP सत्यापन',
      sub_google: 'गूगल / जीमेल लॉगिन',

      // Bottom Nav
      nav_dashboard: 'डैशबोर्ड',
      nav_routine: 'दिनचर्या',
      nav_doctors: 'डॉक्टर',
      nav_emergency: 'आपातकाल',

      // Greetings & Status
      greet_morning: 'सुप्रभात',
      greet_afternoon: 'नमस्कार',
      greet_evening: 'शुभ संध्या',
      db_syncing: '☁️ क्लाउड से जुड़ रहा है...',
      db_cloud: '☁️ सुपाबेस क्लाउड से जुड़ा',
      db_local: '💾 डिवाइस DB में सुरक्षित',
      db_device: '💾 डिवाइस DB सक्रिय',

      // Dashboard
      sos_title: 'तुरंत मदद चाहिए?',
      sos_sub: 'एम्बुलेंस और परिवार को कॉल करने के लिए दबाएं',
      sum_routine: 'दैनिक दिनचर्या',
      sum_routine_sub: 'कार्य पूरे हुए',
      sum_doctor: 'अगली डॉक्टर विज़िट',
      sum_doctor_none: 'कोई नहीं',
      sum_doctor_sub_none: 'कोई आगामी विज़िट नहीं',

      med_schedule: 'दवाई का समय',
      btn_add_med: '+ दवाई जोड़ें',
      filter_all: 'सभी',
      filter_morning: 'सुबह',
      filter_afternoon: 'दोपहर',
      filter_evening: 'शाम',
      filter_night: 'रात',
      loading_meds: 'आपकी दवाइयां लोड हो रही हैं...',
      empty_meds_all: 'अभी कोई दवाई नहीं जोड़ी गई है।',
      empty_meds_period: '{period} के लिए कोई दवाई नहीं है।',
      empty_meds_hint: 'दवाई की तारीख और समय जोड़ने के लिए "+ दवाई जोड़ें" दबाएं।',
      status_taken: '✓ ले ली गई',
      status_taken_at: '✓ {time} पर ली गई',
      status_upcoming: 'आगामी',
      btn_undo_taken: 'वापस करें',
      btn_mark_taken: '✓ दवाई ले ली',
      btn_remove: 'हटाएं',

      vitals_title: 'स्वास्थ्य जांच लॉग',
      btn_log_vital: '+ जांच जोड़ें',
      loading_vitals: 'आपकी स्वास्थ्य जांच लोड हो रही है...',
      empty_vitals: 'अभी कोई स्वास्थ्य जांच दर्ज नहीं है।',
      empty_vitals_hint: 'ब्लड प्रेशर, शुगर या हृदय गति दर्ज करने के लिए "+ जांच जोड़ें" दबाएं।',

      // Modals - Dashboard
      modal_add_med: 'दवाई जोड़ें',
      btn_close: 'बंद करें',
      lbl_med_name: 'दवाई का नाम',
      lbl_med_dosage: 'खुराक (मात्रा)',
      lbl_date: 'तारीख',
      lbl_time: 'समय',
      lbl_instructions: 'निर्देश (वैकल्पिक)',
      btn_save_med: 'दवाई सेव करें',

      modal_log_vital: 'स्वास्थ्य जांच दर्ज करें',
      lbl_vital_type: 'जांच का प्रकार',
      lbl_vital_val: 'रीडिंग / मान',
      lbl_notes_opt: 'नोट्स (वैकल्पिक)',
      btn_save_vital: 'रीडिंग सेव करें',
      vital_bp: 'ब्लड प्रेशर (mmHg)',
      vital_sugar: 'ब्लड शुगर (mg/dL)',
      vital_hr: 'हृदय गति (bpm)',
      vital_temp: 'तापमान (°F / °C)',
      vital_weight: 'वजन (kg / lbs)',

      // Routine
      todays_progress: 'आज की प्रगति',
      done_summary: '{total} में से {done} पूरे ({pct}%)',
      daily_activities: 'दैनिक कार्य',
      btn_reset_day: 'नया दिन शुरू करें',
      btn_add_task: '+ कार्य जोड़ें',
      cat_health: 'स्वास्थ्य',
      cat_meals: 'भोजन',
      cat_meal_single: 'भोजन',
      cat_exercise: 'व्यायाम',
      cat_social: 'सामाजिक',
      loading_routine: 'आपकी दिनचर्या लोड हो रही है...',
      empty_routine_all: 'अभी कोई कार्य नहीं जोड़ा गया है।',
      empty_routine_cat: '{cat} में कोई कार्य नहीं है।',
      empty_routine_hint: 'अपनी दिनचर्या जोड़ने के लिए "+ कार्य जोड़ें" दबाएं।',
      status_completed: '✓ पूरा हुआ',
      status_todo: 'बाकी है',
      btn_mark_incomplete: 'अधूरा चिह्नित करें',
      btn_mark_done: '✓ पूरा किया',
      modal_add_task: 'दैनिक कार्य जोड़ें',
      lbl_activity_name: 'कार्य का नाम',
      lbl_category: 'श्रेणी',
      btn_save_task: 'कार्य सेव करें',

      // Appointments
      next_visit_label: 'अगली डॉक्टर विज़िट',
      next_apt_label: 'अगला अपॉइंटमेंट',
      no_upcoming_visits: 'कोई आगामी डॉक्टर विज़िट नहीं',
      no_upcoming_hint: 'जब भी डॉक्टर से मिलने का समय तय हो, "+ विज़िट जोड़ें" दबाएं।',
      all_appointments: 'सभी अपॉइंटमेंट',
      btn_add_visit: '+ विज़िट जोड़ें',
      filter_upcoming: 'आगामी',
      filter_completed: 'पूर्ण',
      loading_apts: 'आपके अपॉइंटमेंट लोड हो रहे हैं...',
      empty_apts: 'कोई {filter} अपॉइंटमेंट नहीं है।',
      empty_apts_hint: 'डॉक्टर अपॉइंटमेंट सेव करने के लिए "+ विज़िट जोड़ें" दबाएं।',
      btn_call_clinic: '📞 क्लिनिक कॉल करें',
      btn_mark_upcoming: 'आगामी चिह्नित करें',
      btn_mark_visited: '✓ विज़िट पूर्ण',
      modal_add_visit: 'डॉक्टर विज़िट जोड़ें',
      lbl_doc_name: 'डॉक्टर का नाम',
      lbl_specialty: 'विशेषज्ञता',
      lbl_apt_date: 'अपॉइंटमेंट की तारीख',
      lbl_clinic: 'क्लिनिक / अस्पताल का पता',
      lbl_clinic_phone: 'क्लिनिक फोन (वैकल्पिक)',
      btn_save_apt: 'अपॉइंटमेंट सेव करें',

      // Emergency
      amb_sos: '🚑 एम्बुलेंस SOS',
      btn_edit: 'संपादित करें',
      amb_desc: 'आपातकालीन चिकित्सा सेवा को तुरंत कॉल करने के लिए नीचे दबाएं।',
      btn_call_amb: '📞 एम्बुलेंस को कॉल करें ({num})',
      btn_call_nat: '📞 राष्ट्रीय आपातकाल: {num}',
      med_id_title: '🪪 मेडिकल आईडी',
      med_id_sub: 'एम्बुलेंस या डॉक्टर को यह दिखाएं',
      med_id_empty: 'अभी जानकारी नहीं भरी गई है। अपना नाम, ब्लड ग्रुप, एलर्जी और पता जोड़ने के लिए "संपादित करें" दबाएं।',
      lbl_name: 'नाम',
      lbl_blood: 'ब्लड ग्रुप',
      lbl_allergies: 'एलर्जी',
      lbl_conditions: 'स्वास्थ्य स्थिति',
      lbl_address: 'घर का पता',
      family_title: 'करीबी परिवार के सदस्य',
      btn_add_contact: '+ संपर्क जोड़ें',
      loading_contacts: 'परिवार के संपर्क लोड हो रहे हैं...',
      empty_contacts: 'अभी कोई पारिवारिक संपर्क नहीं जोड़ा गया है।',
      empty_contacts_hint: 'परिवार के सदस्यों को जोड़ने के लिए "+ संपर्क जोड़ें" दबाएं।',
      badge_primary: 'मुख्य संपर्क',
      btn_call: '📞 कॉल करें',
      btn_message: '💬 संदेश',
      modal_add_contact: 'पारिवारिक संपर्क जोड़ें',
      lbl_full_name: 'पूरा नाम',
      lbl_relation: 'रिश्ता',
      lbl_phone: 'फोन नंबर',
      lbl_primary_check: 'मुख्य आपातकालीन संपर्क के रूप में चुनें',
      btn_save_contact: 'संपर्क सेव करें',
      modal_em_nums: 'आपातकालीन नंबर',
      lbl_amb_num: 'एम्बुलेंस / मेडिकल SOS नंबर',
      lbl_nat_num: 'सामान्य आपातकालीन नंबर (वैकल्पिक)',
      btn_save_em: 'आपातकालीन नंबर सेव करें',
      modal_edit_medid: 'मेडिकल आईडी संपादित करें',
      lbl_age: 'उम्र',
      btn_save_medid: 'मेडिकल आईडी सेव करें',

      // Auth Pages
      auth_tagline: 'दवाइयों, दैनिक दिनचर्या, डॉक्टर विज़िट और आपातकालीन देखभाल के लिए आपका विश्वसनीय साथी।',
      login_gmail_title: '✉️ जीमेल से साइन इन करें',
      login_gmail_sub: 'आगे बढ़ने के लिए अपना जीमेल पता और पासवर्ड दर्ज करें',
      lbl_gmail: 'जीमेल पता',
      lbl_password: 'पासवर्ड',
      btn_sign_in: 'साइन इन करें',
      btn_create_account: 'नया खाता बनाएं',
      login_or_phone: 'मोबाइल OTP से लॉगिन करना चाहते हैं?',
      login_phone_link: 'फोन नंबर और OTP से साइन इन करें',
      divider_or: 'या',
      google_card_title: 'गूगल खाता',
      google_card_sub: 'अपने गूगल / जीमेल खाते से एक टैप में साइन इन करें',
      btn_continue_google: 'गूगल के साथ आगे बढ़ें →',
      guest_card_title: '💾 इस डिवाइस पर तुरंत शुरू करें',
      guest_card_sub: 'बिना साइन इन किए तुरंत सारथी का उपयोग करें (इस डिवाइस पर सेव होगा)',
      btn_guest: 'बिना साइन-इन के आगे बढ़ें →',

      phone_tagline: 'अपने मोबाइल फोन नंबर और 6-अंकीय OTP कोड से सुरक्षित साइन इन करें।',
      phone_card_title: '📱 फोन नंबर और OTP',
      phone_card_sub: 'देश कोड के साथ नंबर दर्ज करें (जैसे +91 98765 43210)',
      lbl_mobile: 'मोबाइल नंबर',
      btn_send_otp: 'OTP भेजें',
      lbl_otp: '6-अंकीय OTP दर्ज करें',
      btn_verify_otp: 'OTP सत्यापित करें और साइन इन करें',
      btn_change_phone: 'फोन नंबर बदलें',
      phone_back_prompt: 'ईमेल से लॉगिन करना चाहते हैं?',
      phone_back_link: '← जीमेल और पासवर्ड लॉगिन पर वापस जाएं',

      google_title: 'गूगल साइन-इन',
      google_desc: 'अपने जीमेल / गूगल खाते से सुरक्षित रूप से साइन इन करें। आपकी दवाइयां, दिनचर्या, डॉक्टर विज़िट और संपर्क सुरक्षित रहेंगे।',
      btn_google_signin: 'गूगल से साइन इन करें',
      btn_back_login: '← जीमेल / फोन लॉगिन पर वापस जाएं',

      // Toasts
      toast_lang_hi: 'भाषा हिन्दी में बदल दी गई है',
      toast_lang_en: 'Language switched to English',
      toast_theme_dark: 'डार्क थीम चालू की गई',
      toast_theme_light: 'लाइट थीम चालू की गई',
      toast_text_xl: 'बड़ा टेक्स्ट चालू किया गया',
      toast_text_normal: 'सामान्य बड़ा टेक्स्ट चालू किया गया'
    }
  };

  function getLang() {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'hi' ? 'hi' : 'en';
  }

  function t(key, vars = {}) {
    const lang = getLang();
    const table = DICT[lang] || DICT.en;
    let str = table[key] !== undefined ? table[key] : (DICT.en[key] !== undefined ? DICT.en[key] : key);
    Object.keys(vars).forEach((k) => {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), vars[k]);
    });
    return str;
  }

  function translatePeriod(period) {
    const map = {
      All: 'filter_all',
      Morning: 'filter_morning',
      Afternoon: 'filter_afternoon',
      Evening: 'filter_evening',
      Night: 'filter_night'
    };
    return map[period] ? t(map[period]) : period;
  }

  function translateCategory(cat) {
    const map = {
      All: 'filter_all',
      Health: 'cat_health',
      Meal: 'cat_meal_single',
      Meals: 'cat_meals',
      Exercise: 'cat_exercise',
      Social: 'cat_social'
    };
    return map[cat] ? t(map[cat]) : cat;
  }

  function translateAptFilter(filter) {
    const map = {
      All: 'filter_all',
      Upcoming: 'filter_upcoming',
      Completed: 'filter_completed'
    };
    return map[filter] ? t(map[filter]) : filter;
  }

  function applyStaticTranslations() {
    const lang = getLang();
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });

    const langBtn = document.getElementById('btn-lang-toggle');
    if (langBtn) {
      langBtn.textContent = lang === 'hi' ? 'EN' : 'हिं';
      langBtn.setAttribute('aria-label', lang === 'hi' ? 'Switch language to English' : 'भाषा हिन्दी में बदलें');
      langBtn.setAttribute('title', lang === 'hi' ? 'English' : 'हिन्दी');
    }
  }

  function setLang(lang) {
    const normalized = lang === 'hi' ? 'hi' : 'en';
    localStorage.setItem(LANG_KEY, normalized);
    applyStaticTranslations();
    window.dispatchEvent(new CustomEvent('saarthy:langchange', { detail: { lang: normalized } }));
  }

  return {
    getLang,
    setLang,
    t,
    translatePeriod,
    translateCategory,
    translateAptFilter,
    applyStaticTranslations
  };
})();
