import type { Language } from "../types";

type StringKey =
  | "landing_subtitle"
  | "what_to_look_for"
  | "healthy"
  | "diseased"
  | "step_photo"
  | "step_check"
  | "step_result"
  | "get_started"
  | "works_for"
  | "banana_coming_soon"
  | "take_photo"
  | "upload_gallery"
  | "capture_intro"
  | "checking_leaf"
  | "diagnosis_result"
  | "getting_explanation"
  | "offline_reference"
  | "ask_followup"
  | "ask_anything"
  | "type_question"
  | "welcome_screen"
  | "language"
  | "about"
  | "about_title"
  | "about_body"
  | "close"
  | "listen"
  | "stop"
  | "share"
  | "share_copied"
  | "healthy_plant_message"
  | "confidence_message"
  | "no_internet_no_cache"
  | "suggested_treat"
  | "suggested_spread"
  | "suggested_harvest"
  | "chat_needs_internet"
  | "chat_history"
  | "no_chat_history"
  | "no_chat_history_hint"
  | "resume_chat"
  | "delete_chat"
  | "delete_chat_confirm"
  | "something_went_wrong"
  | "try_again"
  | "take_photo_title"
  | "camera_permission_denied"
  | "no_camera_found"
  | "capture"
  | "switch_camera"
  | "back"
  | "real_time_detection"
  | "live_point_at_leaf"
  | "live_no_leaf"
  | "live_unsupported_crop"
  | "live_condition_unclear"
  | "live_analyzing"
  | "live_model_unavailable"
  | "live_connection_issue"
  | "use_this_reading"
  | "stop_live_detection";

const translations: Record<StringKey, Record<Language, string>> = {
  landing_subtitle: {
    en: "Check your maize and bean plants for disease — right from your phone.",
    sw: "Angalia mahindi na maharagwe yako kwa magonjwa — moja kwa moja kutoka simu yako.",
  },
  what_to_look_for: { en: "What to look for", sw: "Vitu vya kuangalia" },
  healthy: { en: "Healthy", sw: "Afya njema" },
  diseased: { en: "Diseased", sw: "Wenye ugonjwa" },
  step_photo: {
    en: "Take a photo of a leaf, or choose one from your phone",
    sw: "Piga picha ya jani, au chagua moja kutoka kwenye simu yako",
  },
  step_check: {
    en: "We check it for you right away",
    sw: "Tunakikagua mara moja kwa ajili yako",
  },
  step_result: {
    en: "See what's wrong and how to treat it",
    sw: "Ona tatizo lililopo na jinsi ya kulitibu",
  },
  get_started: { en: "Get Started", sw: "Anza" },
  works_for: { en: "Works for maize and bean", sw: "Inafanya kazi kwa mahindi na maharagwe" },
  banana_coming_soon: { en: "Banana support is coming soon", sw: "Msaada wa ndizi unakuja hivi karibuni" },
  take_photo: { en: "Take Photo", sw: "Piga Picha" },
  upload_gallery: { en: "Upload from Gallery", sw: "Pakia kutoka kwenye Picha" },
  capture_intro: {
    en: "Take or upload a photo of a maize or bean leaf",
    sw: "Piga au pakia picha ya jani la mahindi au maharagwe",
  },
  checking_leaf: { en: "Checking your leaf...", sw: "Tunakagua jani lako..." },
  diagnosis_result: { en: "Diagnosis Result", sw: "Matokeo ya Uchunguzi" },
  getting_explanation: { en: "Getting explanation...", sw: "Tunapata maelezo..." },
  offline_reference: {
    en: "Offline reference info (no internet right now)",
    sw: "Taarifa za nje ya mtandao (hakuna intaneti kwa sasa)",
  },
  ask_followup: { en: "Ask a follow-up question", sw: "Uliza swali zaidi" },
  ask_anything: { en: "Ask anything about this diagnosis", sw: "Uliza chochote kuhusu uchunguzi huu" },
  type_question: { en: "Type your question...", sw: "Andika swali lako..." },
  welcome_screen: { en: "Welcome Screen", sw: "Skrini ya Kwanza" },
  language: { en: "LANGUAGE", sw: "LUGHA" },
  about: { en: "About", sw: "Kuhusu" },
  about_title: { en: "About CropGuard AI", sw: "Kuhusu CropGuard AI" },
  about_body: {
    en: "CropGuard AI helps farmers check maize and bean plants for common leaf diseases using a photo, and explains what to do about it. Banana support is coming soon.",
    sw: "CropGuard AI husaidia wakulima kuangalia mahindi na maharagwe kwa magonjwa ya kawaida ya majani kwa kutumia picha, na kueleza hatua za kuchukua. Msaada wa ndizi unakuja hivi karibuni.",
  },
  close: { en: "Close", sw: "Funga" },
  listen: { en: "Listen", sw: "Sikiliza" },
  stop: { en: "Stop", sw: "Simamisha" },
  share: { en: "Share", sw: "Shiriki" },
  share_copied: { en: "Copied to clipboard", sw: "Imenakiliwa" },
  healthy_plant_message: { en: "Your plant looks healthy", sw: "Mmea wako unaonekana kuwa na afya njema" },
  confidence_message: { en: "We are {pct}% sure about this", sw: "Tuna uhakika wa {pct}% kuhusu hili" },
  no_internet_no_cache: {
    en: "No internet connection right now, and no offline information has been downloaded yet for this disease. Please connect to the internet once so the app can save this information for offline use.",
    sw: "Hakuna mtandao wa intaneti kwa sasa, na hakuna taarifa zilizopakuliwa bado kwa ugonjwa huu. Tafadhali unganisha kwenye intaneti mara moja ili programu iweze kuhifadhi taarifa hii kwa matumizi ya nje ya mtandao.",
  },
  suggested_treat: { en: "How do I treat it?", sw: "Ninatibuje?" },
  suggested_spread: { en: "How does it spread?", sw: "Linaenezaje?" },
  suggested_harvest: { en: "Can I still eat the harvest?", sw: "Naweza kula mavuno bado?" },
  chat_needs_internet: {
    en: "Sorry, this needs an internet connection to answer. Please try again once connected.",
    sw: "Samahani, hii inahitaji mtandao wa intaneti kujibu. Tafadhali jaribu tena ukiwa umeunganishwa.",
  },
  chat_history: { en: "Chat history", sw: "Historia ya mazungumzo" },
  no_chat_history: { en: "No conversations yet", sw: "Hakuna mazungumzo bado" },
  no_chat_history_hint: {
    en: "Questions you ask about a diagnosis will show up here so you can find them again later.",
    sw: "Maswali unayouliza kuhusu uchunguzi yataonekana hapa ili uweze kuyapata tena baadaye.",
  },
  resume_chat: { en: "Continue conversation", sw: "Endelea na mazungumzo" },
  delete_chat: { en: "Delete conversation", sw: "Futa mazungumzo" },
  delete_chat_confirm: { en: "Delete this conversation?", sw: "Futa mazungumzo haya?" },
  something_went_wrong: { en: "Something went wrong", sw: "Hitilafu imetokea" },
  try_again: { en: "Try again", sw: "Jaribu tena" },
  take_photo_title: { en: "Take a Photo", sw: "Piga Picha" },
  camera_permission_denied: {
    en: "Camera access is needed to take a photo. Please allow it for this site in your browser settings.",
    sw: "Ufikiaji wa kamera unahitajika kupiga picha. Tafadhali ruhusu kwa tovuti hii kwenye mipangilio ya kivinjari chako.",
  },
  no_camera_found: { en: "No camera was found on this device.", sw: "Hakuna kamera iliyopatikana kwenye kifaa hiki." },
  capture: { en: "Capture", sw: "Piga" },
  switch_camera: { en: "Switch camera", sw: "Badilisha kamera" },
  back: { en: "Back", sw: "Rudi" },
  real_time_detection: { en: "Real-time Detection", sw: "Ugunduzi wa Papo Hapo" },
  live_point_at_leaf: {
    en: "Point your camera at a maize or bean leaf",
    sw: "Elekeza kamera yako kwenye jani la mahindi au maharagwe",
  },
  live_no_leaf: { en: "No leaf detected yet", sw: "Hakuna jani lililogunduliwa bado" },
  live_unsupported_crop: {
    en: "This looks like {crop} — not supported yet",
    sw: "Hii inaonekana kama {crop} — bado haitumiki",
  },
  live_condition_unclear: { en: "Leaf detected — hold steady...", sw: "Jani limegunduliwa — shikilia imara..." },
  live_analyzing: { en: "Analyzing...", sw: "Inachanganua..." },
  live_model_unavailable: {
    en: "The detector isn't available right now",
    sw: "Kigunduzi hakipatikani kwa sasa",
  },
  live_connection_issue: { en: "Having trouble reaching the server...", sw: "Kuna tatizo la kufikia seva..." },
  use_this_reading: { en: "Use this reading", sw: "Tumia matokeo haya" },
  stop_live_detection: { en: "Stop", sw: "Simamisha" },
};

export function t(key: StringKey, language: Language): string {
  const entry = translations[key];
  if (!entry) return key;
  return entry[language] ?? entry.en ?? key;
}
