export type Lang = "ar" | "en";

/**
 * One flat dictionary for the whole app. Keep keys short and grouped by
 * screen with a prefix comment. Arabic is the default language (primary
 * market is Saudi delivery businesses); English is the fallback.
 */
export const dict = {
  // ---------- shared ----------
  langToggle: { ar: "English", en: "العربية" }, // label shows the *other* language, like most language switches
  signIn: { ar: "تسجيل الدخول", en: "Sign in" },
  signOut: { ar: "تسجيل الخروج", en: "Sign out" },
  cancel: { ar: "إلغاء", en: "Cancel" },
  back: { ar: "رجوع", en: "Back" },
  loading: { ar: "جارٍ التحميل…", en: "Loading…" },

  // ---------- marketing homepage ----------
  homeEyebrow: { ar: "لشركات التوصيل الصغيرة في السعودية", en: "For small delivery teams in Saudi Arabia" },
  homeTitle1: { ar: "صوّر بوليصة الشحن.", en: "Photograph the waybill." },
  homeTitle2: { ar: "احصل على خط السير.", en: "Get the route." },
  homeBody: {
    ar: "ارفع أي فاتورة أو بوليصة — صورة أو PDF. نقرأ اسم المستلم ورقمه وعنوانه، ونبني خط سير محسّن لسائقيك، ونوثّق كل عملية تسليم بصورة.",
    en: "Upload any invoice or waybill — photo or PDF. We read the recipient, phone, and address, build an optimized route for your drivers, and capture photo proof of every delivery.",
  },
  homeStartFree: { ar: "ابدأ مجانًا", en: "Start free" },
  homeStep1Title: { ar: "١ — ارفع", en: "1 — Upload" },
  homeStep1Body: { ar: "صوّر البوليصة أو أرفق ملف PDF. راجع وصحّح البيانات المستخرجة في نموذج واحد قابل للتعديل.", en: "Snap the waybill or drop the PDF. Review and fix the extracted details in one editable form." },
  homeStep2Title: { ar: "٢ — خط السير", en: "2 — Route" },
  homeStep2Body: { ar: "يتم تجميع الطلبات المؤكدة لكل سائق وترتيبها في أقصر مسار ممكن.", en: "Confirmed orders are grouped per driver and ordered into the shortest run." },
  homeStep3Title: { ar: "٣ — التسليم", en: "3 — Deliver" },
  homeStep3Body: { ar: "يتابع السائقون المحطات داخل التطبيق، ويتنقلون عبر Google Maps أو Waze، ويوثّقون كل تسليم بصورة مع الوقت والموقع.", en: "Drivers follow stops in the app, navigate with Google Maps or Waze, and capture photo proof with time and location." },

  // ---------- login ----------
  loginTitle: { ar: "تسجيل الدخول", en: "Sign in" },
  email: { ar: "البريد الإلكتروني", en: "Email" },
  password: { ar: "كلمة المرور", en: "Password" },
  signingIn: { ar: "جارٍ الدخول…", en: "Signing in…" },
  newBusiness: { ar: "شركة جديدة؟", en: "New business?" },
  createAccount: { ar: "أنشئ حسابًا", en: "Create an account" },

  // ---------- signup ----------
  signupTitle: { ar: "أنشئ حسابك", en: "Create your account" },
  businessName: { ar: "اسم الشركة", en: "Business name" },
  yourName: { ar: "اسمك", en: "Your name" },
  creating: { ar: "جارٍ الإنشاء…", en: "Creating…" },

  // ---------- dashboard nav ----------
  navToday: { ar: "اليوم", en: "Today" },
  navOrders: { ar: "الطلبات", en: "Orders" },
  navUpload: { ar: "+ رفع طلب", en: "+ Upload order" },
  navDrivers: { ar: "السائقون", en: "Drivers" },

  // ---------- dashboard: today ----------
  todaysRoutes: { ar: "خطوط سير اليوم", en: "Today's routes" },
  noRoutesTitle: { ar: "لا توجد خطوط سير بعد اليوم", en: "No routes yet today" },
  noRoutesBody: { ar: "ارفع طلبًا، أكّد البيانات المستخرجة، ثم ابنِ خط سير من صفحة الطلبات.", en: "Upload an order, confirm the extracted details, then build a route from the Orders page." },
  stopsDoneOf: { ar: "محطة منجزة من", en: "of" }, // used as "{done} {stopsDoneOf} {total}" — see components for assembly
  stopsDoneSuffix: { ar: "منجزة", en: "stops done" },
  proofPhoto: { ar: "صورة الإثبات", en: "proof photo" },
  location: { ar: "الموقع", en: "location" },
  statusPending: { ar: "قيد الانتظار", en: "pending" },
  statusDelivered: { ar: "تم التسليم", en: "delivered" },
  statusFailed: { ar: "فشل", en: "failed" },

  // ---------- dashboard: orders ----------
  needsReview: { ar: "بانتظار المراجعة", en: "Needs review" },
  needsReviewBody: { ar: "تحقق مما تم قراءته من كل مستند وصحّح أي خطأ قبل أن يمكن توجيهه.", en: "Check what was read from each document and fix anything before it can be routed." },
  nothingPending: { ar: "لا يوجد شيء بانتظار المراجعة.", en: "Nothing waiting for review." },
  confirmedReady: { ar: "مؤكدة — جاهزة لخط السير", en: "Confirmed — ready to route" },
  noConfirmed: { ar: "لا توجد طلبات مؤكدة بعد.", en: "No confirmed orders yet." },
  noLocation: { ar: "بلا موقع", en: "no location" },
  assignToDriver: { ar: "إسناد إلى سائق", en: "Assign to driver" },
  buildRoute: { ar: "بناء خط السير", en: "Build route" },
  buildingRoute: { ar: "جارٍ بناء خط السير…", en: "Building route…" },
  stopsWord: { ar: "محطات", en: "stops" },
  discard: { ar: "تجاهل", en: "Discard" },

  // ---------- order review form ----------
  recipientName: { ar: "اسم المستلم", en: "Recipient name" },
  phone: { ar: "رقم الجوال", en: "Phone" },
  address: { ar: "العنوان", en: "Address" },
  shortCodeDetected: { ar: "تم رصد الرمز المختصر", en: "short code" },
  shortCodeDetectedSuffix: { ar: "", en: "detected" },
  addressNotLocated: { ar: "تعذّر تحديد هذا العنوان — يرجى تصحيحه.", en: "This address couldn't be located — please correct it." },
  confirmOrder: { ar: "تأكيد الطلب", en: "Confirm order" },
  confirming: { ar: "جارٍ التأكيد…", en: "Confirming…" },
  geocodeError: { ar: "تعذّر تحديد هذا العنوان على الخريطة — تحقق منه وحاول مجددًا.", en: "Couldn't locate that address on the map — check it and try again." },

  // ---------- upload page ----------
  uploadTitle: { ar: "رفع طلب", en: "Upload an order" },
  uploadBody: {
    ar: "صورة بوليصة الشحن أو ملف PDF. سنقرأ اسم المستلم ورقمه وعنوانه — وستراجع وتصحّح النتيجة قبل توجيهها.",
    en: "A photo of the waybill or a PDF invoice. We'll read the recipient, phone, and address — you'll review and fix the result before it's routed.",
  },
  uploadTap: { ar: "اضغط لاختيار صورة أو PDF", en: "Tap to choose a photo or PDF" },
  uploadReading: { ar: "جارٍ قراءة المستند…", en: "Reading the document…" },
  uploadHint: { ar: "JPG أو PNG أو PDF — حتى ١٥ ميجابايت", en: "JPG, PNG or PDF · up to 15 MB" },

  // ---------- drivers page ----------
  driversTitle: { ar: "السائقون", en: "Drivers" },
  noDriversYet: { ar: "لا يوجد سائقون بعد — أضف أول سائق.", en: "No drivers yet — add your first one." },
  addDriverTitle: { ar: "إضافة سائق", en: "Add a driver" },
  addDriverBody: { ar: "أعطِ السائق بيانات الدخول هذه ورابط التطبيق:", en: "Give the driver these sign-in details and the app link:" },
  fullName: { ar: "الاسم الكامل", en: "Full name" },
  signInEmail: { ar: "البريد الإلكتروني لتسجيل الدخول", en: "Sign-in email" },
  tempPassword: { ar: "كلمة مرور مؤقتة", en: "Temporary password" },
  adding: { ar: "جارٍ الإضافة…", en: "Adding…" },
  addDriver: { ar: "إضافة سائق", en: "Add driver" },

  // ---------- driver PWA ----------
  todaysRoute: { ar: "خط سير اليوم", en: "Today's route" },
  noStopsAssigned: { ar: "لا توجد محطات مسندة بعد. اسحب للأسفل للتحديث بعد أن يبني المسؤول خط السير.", en: "No stops assigned yet. Pull down to refresh once your dispatcher builds the route." },
  stopWord: { ar: "محطة", en: "Stop" },
  backToRoute: { ar: "الرجوع إلى خط السير", en: "Back to route" },
  deliveredPhoto: { ar: "تم التسليم — التقط صورة إثبات", en: "Delivered — take proof photo" },
  couldntDeliver: { ar: "تعذّر التسليم", en: "Couldn't deliver" },
  saving: { ar: "جارٍ الحفظ…", en: "Saving…" },
  whyFailed: { ar: "لماذا فشلت هذه المحطة؟", en: "Why did this stop fail?" },
  alreadyMarked: { ar: "هذه المحطة مسجّلة مسبقًا بحالة", en: "This stop is already marked" },
  installIos: { ar: "أضف التطبيق إلى شاشتك الرئيسية: اضغط مشاركة، ثم \u201cإضافة إلى الشاشة الرئيسية\u201d.", en: "Add this to your home screen: tap Share, then \u201cAdd to Home Screen.\u201d" },
  installAndroid: { ar: "ثبّت التطبيق للوصول السريع إلى خط سيرك.", en: "Install the app for one-tap access to your route." },
  install: { ar: "تثبيت", en: "Install" },

  // ---------- failure reasons ----------
  reason_customer_not_available: { ar: "العميل غير متواجد", en: "Customer not available" },
  reason_wrong_number: { ar: "رقم خاطئ", en: "Wrong number" },
  reason_refused_delivery: { ar: "رفض الاستلام", en: "Refused delivery" },
  reason_incorrect_address: { ar: "عنوان غير صحيح", en: "Incorrect address" },
  reason_no_response: { ar: "لا يوجد رد", en: "No response" },
} as const;

export type DictKey = keyof typeof dict;

export function t(lang: Lang, key: DictKey): string {
  return dict[key][lang] ?? dict[key].en;
}

export const LANG_COOKIE = "lang";
export const DEFAULT_LANG: Lang = "ar";
