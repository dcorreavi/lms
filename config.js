/* Settings shared by every page of the student area.
   The Supabase URL and publishable key are meant to be public: they only let a visitor ask Supabase
   to sign them in. What each student can see is controlled by the database rules in supabase/*.sql.
   Never put a "secret" or "service_role" key here. */
window.LMS_CONFIG = {
  supabaseUrl: 'https://nsmbeynoqtmtbfwowzyp.supabase.co',
  supabaseKey: 'sb_publishable_-mhA6q_UKcN6reJ6gzNVZg_BcTGU1j8',
  siteUrl: 'https://learnspanishwithdaniel.xyz',
  bookingUrl: 'https://calendly.com/dcorreavi/free-consultation',   // free 20-min consultation
  speakingBookingUrl: '',      // Calendly link for the 25-min speaking session; until it exists, booking goes through WhatsApp
  whatsapp: '34632274353',     // +34 632 274 353 — international format, digits only (no +)
  vkPixel: '3812030',          // same VK Ads pixel as the main site

  /* Prices in US dollars. Every page shows these. Stripe charges its own copy of them (products with lookup keys
     self_study_1…, speaking_4…, one_to_one_4…), so when a price changes here, Stripe's price must change too. */
  prices: {
    selfStudy: { 1: 99, 2: 179, 3: 249 },                        // 1 level, 2 levels, all 3 self-study levels (A2–B2)
    selfStudyLater: { 1: 149, 2: 269, 3: 349 },                  // the price once a level is complete; shown crossed out during early access
    selfStudyEarlyAccess: true,  // shows "Early access: new lessons every week…" next to the self-study prices; set to false once the levels are complete
    speaking:  [ { n: 4, each: 12 }, { n: 8, each: 10 }, { n: 16, each: 9 } ],   // 25-min speaking sessions
    oneToOne:  [ { n: 4, each: 25 }, { n: 8, each: 20 }, { n: 16, each: 18 } ],  // teacher-led one-to-one, 50 min
    group:     []                                                                // mini-group: not offered for now (add packs here to bring it back)
  }
};
