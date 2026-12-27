/* ==================================================
   FAYNEX - ARABIC TEXTS
   en.js has the same names. js/i18n.js uses them.

   {{name}}: a value from the code
   _one, _two, _few, _many, _other: the forms for a count
================================================== */

const TEXTS_AR = {

    /* ==================== Shared ==================== */

    "common.storeName": "فاينكس",
    "common.currency": "د.أ",
    "common.email": "البريد الإلكتروني",
    "common.phone": "الهاتف",
    "common.phoneNumber": "رقم الهاتف",
    "common.firstName": "الاسم الأول",
    "common.lastName": "اسم العائلة",
    "common.password": "كلمة المرور",
    "common.confirmPassword": "تأكيد كلمة المرور",
    "common.login": "تسجيل الدخول",
    "common.cancel": "إلغاء",
    "common.close": "إغلاق",
    "common.showPassword": "إظهار كلمة المرور",
    "common.hidePassword": "إخفاء كلمة المرور",
    "common.enterYourEmail": "أدخل بريدك الإلكتروني",
    "common.enterYourPassword": "أدخل كلمة المرور",
    "common.enterAValidJordanianPhone": "أدخل رقم هاتف أردني صحيح، مثل 0791234567",
    "common.mainLanguage": "اللغة الأساسية",


    /* ==================== Navbar and Footer ==================== */

    "nav.logo": "شعار فاينكس",
    "nav.home": "الرئيسية",
    "nav.shop": "المتجر",
    "nav.categories": "الأقسام",
    "nav.about": "من نحن",
    "nav.contact": "تواصل معنا",
    "nav.openSearch": "فتح البحث",
    "nav.searchHint": "ابحث عن منتج...",
    "nav.searchProducts": "البحث عن المنتجات",
    "nav.submitSearch": "بحث",
    "nav.cart": "سلة التسوق",
    "nav.account": "حسابي",
    "nav.toggleMenu": "فتح القائمة أو إغلاقها",

    "footer.about": "متجرك الموثوق لأحدث الإلكترونيات والأجهزة الذكية.",
    "footer.quickLinks": "روابط سريعة",
    "footer.contactUs": "تواصل معنا",
    "footer.address": "عمّان، الأردن",
    "footer.rights": "© 2026 فاينكس. جميع الحقوق محفوظة.",


    /* ==================== Messages ==================== */

    "notice.success": "تم بنجاح",
    "notice.close": "إغلاق الإشعار",
    "notice.somethingWentWrong": "حدث خطأ",
    "notice.storeNotAvailable": "المتجر غير متاح الآن. يرجى المحاولة لاحقًا.",
    "notice.noConnection": "تعذر الاتصال بالمتجر. تحقق من اتصالك بالإنترنت وحاول مرة أخرى.",
    "notice.notSaved": "لم يتم الحفظ",
    "notice.loginRequired": "يلزم تسجيل الدخول",
    "notice.loginForWishlist": "يرجى تسجيل الدخول لحفظ المنتجات في المفضلة.",
    "notice.removedFromFavorites": "تمت إزالة {{name}} من المفضلة.",
    "notice.removedFromFavoritesTitle": "أزيل من المفضلة",

    "coupon.notValid": "رمز الكوبون غير صالح.",
    "coupon.used_one": "لقد استخدمت هذا الكوبون من قبل.",
    "coupon.used_two": "لقد استخدمت هذا الكوبون مرتين من قبل.",
    "coupon.used_few": "لقد استخدمت هذا الكوبون {{count}} مرات من قبل.",
    "coupon.used_other": "لقد استخدمت هذا الكوبون {{count}} مرة من قبل.",


    /* ==================== Products ==================== */

    "product.color": "اللون",
    "product.options": "الخيارات",
    "product.addToCart": "أضف إلى السلة",
    "product.outOfStock": "نفد من المخزون",
    "product.itemsLeft": "بقي {{count}} فقط",
    // A mark before the number keeps the minus on its left
    "product.discountBadge": "\u200E-{{percent}}%",
    "product.addToFavorites": "أضف إلى المفضلة",
    "product.removeFromFavorites": "أزل من المفضلة",
    "product.noReviews": "لا توجد تقييمات بعد",
    "product.reviewsCount_one": "تقييم واحد",
    "product.reviewsCount_two": "تقييمان",
    "product.reviewsCount_few": "{{count}} تقييمات",
    "product.reviewsCount_many": "{{count}} تقييمًا",
    "product.reviewsCount_other": "{{count}} تقييم",
    "product.aProduct": "منتج",


    /* ==================== Home Page ==================== */

    "home.pageTitle": "فاينكس | متجر الإلكترونيات",
    "home.latestTechnologyForYourSmart": "أحدث التقنيات لحياتك الذكية",
    "home.discoverPremiumElectronicsAndSmart": "اكتشف إلكترونيات مميزة وأجهزة ذكية صُممت لتجعل حياتك أسهل.",
    "home.shopNow": "تسوق الآن",
    "home.electronics": "أجهزة إلكترونية",
    "home.shopByCategory": "تسوق حسب القسم",
    "home.featuredProducts": "منتجات مميزة",
    "home.specialOffers": "عروض خاصة",
    "home.biggestOffer": "خصم يصل إلى {{percent}}% على أحدث الإلكترونيات",
    "home.discoverAmazingDealsOnSmartphones": "اكتشف عروضًا رائعة على الهواتف واللابتوبات وأجهزة الألعاب والملحقات الذكية.",
    "home.shopOffers": "تسوق العروض",
    "home.whyChooseFaynex": "لماذا تختار فاينكس؟",
    "home.fastDelivery": "توصيل سريع",
    "home.quickAndReliableDeliveryTo": "توصيل سريع وموثوق حتى باب بيتك.",
    "home.securePayment": "دفع آمن",
    "home.safeAndProtectedPaymentMethods": "طرق دفع آمنة ومحمية.",
    "home.qualityProducts": "منتجات عالية الجودة",
    "home.premiumElectronicsFromTrustedBrands": "إلكترونيات مميزة من علامات موثوقة.",
    "home.247Support": "دعم على مدار الساعة",
    "home.ourTeamIsAlwaysReady": "فريقنا جاهز دائمًا لمساعدتك.",
    "home.subscribeToOurNewsletter": "اشترك في نشرتنا البريدية",
    "home.getTheLatestUpdatesNew": "تصلك آخر الأخبار والمنتجات الجديدة والعروض الخاصة.",
    "home.subscribe": "اشترك",
    "home.emailAddress": "البريد الإلكتروني",

    "newsletter.enterEmail": "يرجى إدخال بريدك الإلكتروني.",
    "newsletter.emailRequired": "البريد الإلكتروني مطلوب",
    "newsletter.enterValidEmail": "يرجى إدخال بريد إلكتروني صحيح.",
    "newsletter.invalidEmail": "بريد إلكتروني غير صحيح",
    "newsletter.thankYou": "شكرًا لاشتراكك في نشرة فاينكس!",
    "newsletter.subscribed": "تم الاشتراك",
    "newsletter.notSubscribed": "لم يتم الاشتراك",
    "newsletter.usedEmail": "هذا البريد مشترك في نشرتنا من قبل.",
    "newsletter.alreadySubscribed": "مشترك من قبل",


    /* ==================== Categories Page ==================== */

    "categoriesPage.explore": "تصفح القسم",


    /* ==================== Register Page ==================== */

    "register.pageTitle": "فاينكس | إنشاء حساب",
    "register.createAccount": "إنشاء حساب",
    "register.joinFaynexAndStartShopping": "انضم إلى فاينكس وابدأ التسوق اليوم.",
    "register.alreadyHaveAnAccount": "لديك حساب؟",
    "register.enterYourFirstName": "أدخل اسمك الأول",
    "register.enterYourLastName": "أدخل اسم العائلة",
    "register.enterYourPhoneNumberE": "أدخل رقم هاتفك (مثل 0791234567)",
    "register.confirmYourPassword": "أعد إدخال كلمة المرور",
    "register.passwordsDoNotMatch": "كلمتا المرور غير متطابقتين.",
    "register.enterNames": "يرجى إدخال الاسم الأول واسم العائلة.",
    "register.nameRequired": "الاسم مطلوب",
    "register.notCreated": "لم يتم إنشاء الحساب",
    "register.usedEmail": "يوجد حساب بهذا البريد الإلكتروني. يرجى تسجيل الدخول.",
    "register.usedEmailTitle": "البريد مسجل من قبل",


    /* ==================== Account ==================== */

    "account.languageHint": "يفتح المتجر بها على كل أجهزتك. الزر في أعلى الصفحة يغيّر هذه الزيارة فقط.",
    "account.saveLanguage": "حفظ اللغة",
    "account.languageNotSaved": "لم يتم حفظ اللغة"
};
