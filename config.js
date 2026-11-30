/* Settings shared by every page of the student area.
   The Supabase URL and publishable key are meant to be public: they only let a visitor ask Supabase
   to sign them in. What each student can see is controlled by the database rules in supabase/setup.sql.
   Never put a "secret" or "service_role" key here. */
window.LMS_CONFIG = {
  supabaseUrl: 'https://nsmbeynoqtmtbfwowzyp.supabase.co',
  supabaseKey: 'sb_publishable_-mhA6q_UKcN6reJ6gzNVZg_BcTGU1j8',
  siteUrl: 'https://learnspanishwithdaniel.xyz',
  bookingUrl: 'https://calendly.com/dcorreavi/free-consultation'
};
