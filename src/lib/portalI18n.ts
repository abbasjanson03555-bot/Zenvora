import type { Language } from './types';

export const LANGUAGE_OPTIONS: { code: Language; label: string; short: string; rtl?: boolean }[] = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ur', label: 'اردو (Urdu)', short: 'اردو', rtl: true },
  { code: 'ar', label: 'العربية (Arabic)', short: 'العربية', rtl: true },
  { code: 'es', label: 'Español (Spanish)', short: 'ES' },
  { code: 'fr', label: 'Français (French)', short: 'FR' },
  { code: 'hi', label: 'हिन्दी (Hindi)', short: 'हिन्दी' },
];

export const PORTAL_COPY: Record<
  Language,
  {
    common: {
      site: string;
      signOut: string;
      save: string;
      saving: string;
      cancel: string;
      delete: string;
      printPdf: string;
      close: string;
      exportCsv: string;
      refresh: string;
      openVetPanel: string;
      openAdminPanel: string;
      openMemberPortal: string;
    };
    member: {
      kicker: string;
      welcome: string;
      tabs: {
        overview: string;
        ai: string;
        animals: string;
        health: string;
        consults: string;
        advice: string;
        emergency: string;
        subscription: string;
        account: string;
      };
      stats: {
        animals: string;
        reminders: string;
        consults: string;
        completed: string;
      };
      animalsTitle: string;
      animalsAddTitle: string;
      healthCardBtn: string;
      limitReached: string;
      healthTitle: string;
      consultsTitle: string;
      uploadPhotoLabel: string;
      photoAttached: string;
      removePhoto: string;
      viewPhoto: string;
      prescriptionTitle: string;
      rateConsultTitle: string;
      submitRating: string;
      subTitle: string;
      accountTitle: string;
      deleteAccountTitle: string;
    };
    vet: {
      kicker: string;
      brand: string;
      tabs: { queue: string; replied: string; closed: string };
      stats: { urgent: string; open: string; replied: string; avgRating: string };
      replyBtn: string;
      closeCaseBtn: string;
      rxSectionTitle: string;
      viewPhoto: string;
    };
    admin: {
      brand: string;
      kicker: string;
      tabs: {
        overview: string;
        members: string;
        vets: string;
        deleted: string;
        subscriptions: string;
        payments: string;
        consultations: string;
        inquiries: string;
      };
    };
  }
> = {
  en: {
    common: {
      site: 'Site',
      signOut: 'Sign out',
      save: 'Save',
      saving: 'Saving...',
      cancel: 'Cancel',
      delete: 'Delete',
      printPdf: 'Print / Save PDF',
      close: 'Close',
      exportCsv: 'Export CSV',
      refresh: 'Refresh',
      openVetPanel: 'Open Vet Panel',
      openAdminPanel: 'Open Admin Console',
      openMemberPortal: 'Member Portal',
    },
    member: {
      kicker: 'Member portal',
      welcome: 'Welcome back',
      tabs: {
        overview: 'Overview',
        ai: 'AI assistant',
        animals: 'My animals',
        health: 'Health & meds',
        consults: 'Human vet care',
        advice: 'Care advice',
        emergency: 'Emergency & clinics',
        subscription: 'Subscription',
        account: 'Account & privacy',
      },
      stats: {
        animals: 'Animals saved',
        reminders: 'Active reminders',
        consults: 'Vet requests',
        completed: 'Care tasks done',
      },
      animalsTitle: 'My animals',
      animalsAddTitle: 'Add animal profile',
      healthCardBtn: 'Health card (PDF / QR)',
      limitReached: 'You have reached the animal limit for your current plan. Upgrade to add more.',
      healthTitle: 'Health, vaccines, meds & breeding',
      consultsTitle: 'Licensed human vet care',
      uploadPhotoLabel: 'Attach animal photo (optional — auto compressed)',
      photoAttached: 'Photo attached',
      removePhoto: 'Remove',
      viewPhoto: 'View attached photo',
      prescriptionTitle: 'Digital Prescription',
      rateConsultTitle: 'Rate this consultation',
      submitRating: 'Save rating',
      subTitle: 'Subscription',
      accountTitle: 'Account & privacy',
      deleteAccountTitle: 'Delete account',
    },
    vet: {
      kicker: 'Licensed vet panel',
      brand: 'Zenvora Vet',
      tabs: { queue: 'Priority queue', replied: 'Replied', closed: 'Closed' },
      stats: { urgent: 'Emergency / Urgent', open: 'Open cases', replied: 'Replied', avgRating: 'Avg rating' },
      replyBtn: 'Send reply & prescription',
      closeCaseBtn: 'Mark closed',
      rxSectionTitle: 'Digital Prescription (optional)',
      viewPhoto: 'View symptom photo',
    },
    admin: {
      brand: 'Zenvora Admin',
      kicker: 'Admin console',
      tabs: {
        overview: 'Overview',
        members: 'Members',
        vets: 'Vet doctors',
        deleted: 'Deleted accounts',
        subscriptions: 'Subscriptions',
        payments: 'Whop payments',
        consultations: 'Consultations',
        inquiries: 'Inquiries',
      },
    },
  },
  ur: {
    common: {
      site: 'ویب سائٹ',
      signOut: 'سائن آؤٹ',
      save: 'محفوظ کریں',
      saving: 'محفوظ ہو رہا ہے...',
      cancel: 'منسوخ کریں',
      delete: 'حذف کریں',
      printPdf: 'پرنٹ / PDF محفوظ کریں',
      close: 'بند کریں',
      exportCsv: 'CSV ڈاؤن لوڈ',
      refresh: 'تازہ کریں',
      openVetPanel: 'ڈاکٹر پینل کھولیں',
      openAdminPanel: 'ایڈمن پینل کھولیں',
      openMemberPortal: 'ممبر پورٹل',
    },
    member: {
      kicker: 'ممبر پورٹل',
      welcome: 'خوش آمدید',
      tabs: {
        overview: 'جائزہ',
        ai: 'AI اسسٹنٹ',
        animals: 'میرے جانور',
        health: 'صحت اور دوائیں',
        consults: 'ڈاکٹر مشاورت',
        advice: 'کیئر گائیڈز',
        emergency: 'ایمرجنسی و کلینک',
        subscription: 'سبسکرپشن',
        account: 'اکاؤنٹ اور پرائیویسی',
      },
      stats: {
        animals: 'محفوظ جانور',
        reminders: 'باقی یاد دہانیاں',
        consults: 'ڈاکٹر مشورے',
        completed: 'مکمل ریکارڈ',
      },
      animalsTitle: 'میرے جانور',
      animalsAddTitle: 'نیا جانور شامل کریں',
      healthCardBtn: 'ہیلتھ کارڈ (PDF / QR)',
      limitReached: 'آپ کے موجودہ پلان کی جانوروں کی حد پوری ہو گئی ہے۔ مزید جانور شامل کرنے کے لیے پلان اپ گریڈ کریں۔',
      healthTitle: 'صحت، ویکسین، دوائیں اور بریڈنگ',
      consultsTitle: 'لائسنس یافتہ ڈاکٹر سے مشورہ',
      uploadPhotoLabel: 'جانور کی تصویر لگائیں (اختیاری — خودکار کمپریس ہو گی)',
      photoAttached: 'تصویر منسلک ہے',
      removePhoto: 'ہٹائیں',
      viewPhoto: 'تصویر دیکھیں',
      prescriptionTitle: 'ڈیجیٹل نسخہ (Prescription)',
      rateConsultTitle: 'اس مشورے کو ریٹ کریں',
      submitRating: 'ریٹنگ محفوظ کریں',
      subTitle: 'سبسکرپشن',
      accountTitle: 'اکاؤنٹ اور پرائیویسی',
      deleteAccountTitle: 'اکاؤنٹ حذف کریں',
    },
    vet: {
      kicker: 'لائسنس یافتہ ویٹ پینل',
      brand: 'زینوورا ویٹ',
      tabs: { queue: 'ترجیحی قطار', replied: 'جواب شدہ', closed: 'مکمل / بند' },
      stats: { urgent: 'ایمرجنسی / فوری', open: 'کھلے کیس', replied: 'جواب شدہ', avgRating: 'اوسط ریٹنگ' },
      replyBtn: 'جواب اور نسخہ بھیجیں',
      closeCaseBtn: 'کیس بند کریں',
      rxSectionTitle: 'ڈیجیٹل نسخہ (اختیاری)',
      viewPhoto: 'علامات کی تصویر دیکھیں',
    },
    admin: {
      brand: 'زینوورا ایڈمن',
      kicker: 'ایڈمن کنسول',
      tabs: {
        overview: 'جائزہ',
        members: 'ممبرز',
        vets: 'ویٹ ڈاکٹرز',
        deleted: 'حذف شدہ اکاؤنٹس',
        subscriptions: 'سبسکرپشنز',
        payments: 'Whop ادائیگیاں',
        consultations: 'مشورے',
        inquiries: 'انکوائریز',
      },
    },
  },
  ar: {
    common: {
      site: 'الموقع',
      signOut: 'تسجيل الخروج',
      save: 'حفظ',
      saving: 'جارٍ الحفظ...',
      cancel: 'إلغاء',
      delete: 'حذف',
      printPdf: 'طباعة / حفظ PDF',
      close: 'إغلاق',
      exportCsv: 'تصدير CSV',
      refresh: 'تحديث',
      openVetPanel: 'لوحة الطبيب',
      openAdminPanel: 'لوحة الإدارة',
      openMemberPortal: 'بوابة الأعضاء',
    },
    member: {
      kicker: 'بوابة الأعضاء',
      welcome: 'مرحباً بعودتك',
      tabs: {
        overview: 'نظرة عامة',
        ai: 'مساعد AI',
        animals: 'حيواناتي',
        health: 'الصحة والأدوية',
        consults: 'طبيب بيطري',
        advice: 'إرشادات الرعاية',
        emergency: 'الطوارئ والعيادات',
        subscription: 'الاشتراك',
        account: 'الحساب والخصوصية',
      },
      stats: {
        animals: 'الحيوانات المسجلة',
        reminders: 'التذكيرات المعلقة',
        consults: 'الاستشارات',
        completed: 'المهام المكتملة',
      },
      animalsTitle: 'حيواناتي',
      animalsAddTitle: 'إضافة ملف حيوان',
      healthCardBtn: 'البطاقة الصحية (PDF / QR)',
      limitReached: 'لقد وصلت إلى الحد الأقصى لخطتك الحالية. قم بالترقية لإضافة المزيد.',
      healthTitle: 'الصحة واللقاحات والأدوية',
      consultsTitle: 'الاستشارات البيطرية المباشرة',
      uploadPhotoLabel: 'إرفاق صورة للحيوان (اختياري)',
      photoAttached: 'تم إرفاق الصورة',
      removePhoto: 'إزالة',
      viewPhoto: 'عرض الصورة',
      prescriptionTitle: 'وصفة طبية رقمية',
      rateConsultTitle: 'تقييم هذه الاستشارة',
      submitRating: 'حفظ التقييم',
      subTitle: 'الاشتراك',
      accountTitle: 'الحساب والخصوصية',
      deleteAccountTitle: 'حذف الحساب',
    },
    vet: {
      kicker: 'لوحة الطبيب البيطري',
      brand: 'زينفورا بيطري',
      tabs: { queue: 'قائمة الأولوية', replied: 'تم الرد', closed: 'مغلقة' },
      stats: { urgent: 'طارئ / عاجل', open: 'حالات مفتوحة', replied: 'تم الرد', avgRating: 'متوسط التقييم' },
      replyBtn: 'إرسال الرد والوصفة',
      closeCaseBtn: 'إغلاق الحالة',
      rxSectionTitle: 'وصفة رقمية (اختياري)',
      viewPhoto: 'عرض صورة الأعراض',
    },
    admin: {
      brand: 'إدارة زينفورا',
      kicker: 'لوحة الإدارة',
      tabs: {
        overview: 'نظرة عامة',
        members: 'الأعضاء',
        vets: 'الأطباء البيطريون',
        deleted: 'الحسابات المحذوفة',
        subscriptions: 'الاشتراكات',
        payments: 'مدفوعات Whop',
        consultations: 'الاستشارات',
        inquiries: 'الاستفسارات',
      },
    },
  },
  es: {
    common: {
      site: 'Sitio',
      signOut: 'Cerrar sesión',
      save: 'Guardar',
      saving: 'Guardando...',
      cancel: 'Cancelar',
      delete: 'Eliminar',
      printPdf: 'Imprimir / Guardar PDF',
      close: 'Cerrar',
      exportCsv: 'Exportar CSV',
      refresh: 'Actualizar',
      openVetPanel: 'Panel Veterinario',
      openAdminPanel: 'Consola Admin',
      openMemberPortal: 'Portal de Miembros',
    },
    member: {
      kicker: 'Portal de miembros',
      welcome: 'Bienvenido de nuevo',
      tabs: {
        overview: 'Resumen',
        ai: 'Asistente IA',
        animals: 'Mis animales',
        health: 'Salud y meds',
        consults: 'Veterinario humano',
        advice: 'Guías de cuidado',
        emergency: 'Emergencia',
        subscription: 'Suscripción',
        account: 'Cuenta y privacidad',
      },
      stats: {
        animals: 'Animales guardados',
        reminders: 'Recordatorios',
        consults: 'Consultas',
        completed: 'Tareas listas',
      },
      animalsTitle: 'Mis animales',
      animalsAddTitle: 'Añadir animal',
      healthCardBtn: 'Tarjeta de salud (PDF / QR)',
      limitReached: 'Alcanzaste el límite de tu plan. Mejora tu plan para añadir más.',
      healthTitle: 'Salud, vacunas y medicinas',
      consultsTitle: 'Consulta con veterinario humano',
      uploadPhotoLabel: 'Adjuntar foto del animal (opcional)',
      photoAttached: 'Foto adjunta',
      removePhoto: 'Quitar',
      viewPhoto: 'Ver foto',
      prescriptionTitle: 'Receta digital',
      rateConsultTitle: 'Califica esta consulta',
      submitRating: 'Guardar calificación',
      subTitle: 'Suscripción',
      accountTitle: 'Cuenta y privacidad',
      deleteAccountTitle: 'Eliminar cuenta',
    },
    vet: {
      kicker: 'Panel veterinario',
      brand: 'Zenvora Vet',
      tabs: { queue: 'Cola prioritaria', replied: 'Respondidas', closed: 'Cerradas' },
      stats: { urgent: 'Emergencia / Urgente', open: 'Casos abiertos', replied: 'Respondidas', avgRating: 'Calificación' },
      replyBtn: 'Enviar respuesta y receta',
      closeCaseBtn: 'Cerrar caso',
      rxSectionTitle: 'Receta digital (opcional)',
      viewPhoto: 'Ver foto de síntomas',
    },
    admin: {
      brand: 'Zenvora Admin',
      kicker: 'Consola de administración',
      tabs: {
        overview: 'Resumen',
        members: 'Miembros',
        vets: 'Veterinarios',
        deleted: 'Cuentas eliminadas',
        subscriptions: 'Suscripciones',
        payments: 'Pagos Whop',
        consultations: 'Consultas',
        inquiries: 'Mensajes',
      },
    },
  },
  fr: {
    common: {
      site: 'Site',
      signOut: 'Déconnexion',
      save: 'Enregistrer',
      saving: 'Enregistrement...',
      cancel: 'Annuler',
      delete: 'Supprimer',
      printPdf: 'Imprimer / PDF',
      close: 'Fermer',
      exportCsv: 'Exporter CSV',
      refresh: 'Actualiser',
      openVetPanel: 'Espace Vétérinaire',
      openAdminPanel: 'Console Admin',
      openMemberPortal: 'Espace Membre',
    },
    member: {
      kicker: 'Espace membre',
      welcome: 'Bon retour',
      tabs: {
        overview: 'Aperçu',
        ai: 'Assistant IA',
        animals: 'Mes animaux',
        health: 'Santé & soins',
        consults: 'Vétérinaire',
        advice: 'Guides santé',
        emergency: 'Urgences',
        subscription: 'Abonnement',
        account: 'Compte & vie privée',
      },
      stats: {
        animals: 'Animaux',
        reminders: 'Rappels actifs',
        consults: 'Consultations',
        completed: 'Soins faits',
      },
      animalsTitle: 'Mes animaux',
      animalsAddTitle: 'Ajouter un animal',
      healthCardBtn: 'Carnet de santé (PDF / QR)',
      limitReached: 'Limite atteinte pour votre offre. Passez à une offre supérieure.',
      healthTitle: 'Santé, vaccins et traitements',
      consultsTitle: 'Consultation vétérinaire',
      uploadPhotoLabel: 'Joindre une photo (optionnel)',
      photoAttached: 'Photo jointe',
      removePhoto: 'Retirer',
      viewPhoto: 'Voir la photo',
      prescriptionTitle: 'Ordonnance numérique',
      rateConsultTitle: 'Noter cette consultation',
      submitRating: 'Enregistrer',
      subTitle: 'Abonnement',
      accountTitle: 'Compte & vie privée',
      deleteAccountTitle: 'Supprimer le compte',
    },
    vet: {
      kicker: 'Espace vétérinaire',
      brand: 'Zenvora Vet',
      tabs: { queue: 'File prioritaire', replied: 'Répondu', closed: 'Clôturé' },
      stats: { urgent: 'Urgences', open: 'Dossiers ouverts', replied: 'Répondus', avgRating: 'Note moy.' },
      replyBtn: 'Envoyer réponse & ordonnance',
      closeCaseBtn: 'Clôturer',
      rxSectionTitle: 'Ordonnance numérique (optionnel)',
      viewPhoto: 'Voir la photo',
    },
    admin: {
      brand: 'Zenvora Admin',
      kicker: 'Console administrateur',
      tabs: {
        overview: 'Aperçu',
        members: 'Membres',
        vets: 'Vétérinaires',
        deleted: 'Comptes supprimés',
        subscriptions: 'Abonnements',
        payments: 'Paiements Whop',
        consultations: 'Consultations',
        inquiries: 'Messages',
      },
    },
  },
  hi: {
    common: {
      site: 'वेबसाइट',
      signOut: 'साइन आउट',
      save: 'सहेजें',
      saving: 'सहेजा जा रहा है...',
      cancel: 'रद्द करें',
      delete: 'हटाएँ',
      printPdf: 'प्रिंट / PDF सहेजें',
      close: 'बंद करें',
      exportCsv: 'CSV डाउनलोड',
      refresh: 'रीफ़्रेश',
      openVetPanel: 'डॉक्टर पैनल',
      openAdminPanel: 'एडमिन पैनल',
      openMemberPortal: 'सदस्य पोर्टल',
    },
    member: {
      kicker: 'सदस्य पोर्टल',
      welcome: 'वापसी पर स्वागत है',
      tabs: {
        overview: 'सारांश',
        ai: 'AI सहायक',
        animals: 'मेरे जानवर',
        health: 'स्वास्थ्य व दवा',
        consults: 'डॉक्टर सलाह',
        advice: 'देखभाल गाइड',
        emergency: 'इमरजेंसी',
        subscription: 'सब्सक्रिप्शन',
        account: 'खाता और गोपनीयता',
      },
      stats: {
        animals: 'पंजीकृत जानवर',
        reminders: 'सक्रिय रिमाइंडर',
        consults: 'परामर्श',
        completed: 'पूरे हुए रिकॉर्ड',
      },
      animalsTitle: 'मेरे जानवर',
      animalsAddTitle: 'नया जानवर जोड़ें',
      healthCardBtn: 'हेल्थ कार्ड (PDF / QR)',
      limitReached: 'आपके प्लान की सीमा पूरी हो गई है। अधिक जोड़ने के लिए अपग्रेड करें।',
      healthTitle: 'स्वास्थ्य, वैक्सीन व दवाइयाँ',
      consultsTitle: 'लाइसेंस प्राप्त डॉक्टर सलाह',
      uploadPhotoLabel: 'जानवर की फोटो जोड़ें (वैकल्पिक)',
      photoAttached: 'फोटो संलग्न है',
      removePhoto: 'हटाएँ',
      viewPhoto: 'फोटो देखें',
      prescriptionTitle: 'डिजिटल प्रिस्क्रिप्शन',
      rateConsultTitle: 'इस सलाह को रेट करें',
      submitRating: 'रेटिंग सहेजें',
      subTitle: 'सब्सक्रिप्शन',
      accountTitle: 'खाता और गोपनीयता',
      deleteAccountTitle: 'खाता हटाएँ',
    },
    vet: {
      kicker: 'लाइसेंस प्राप्त डॉक्टर पैनल',
      brand: 'ज़ेनवोरा वेट',
      tabs: { queue: 'प्राथमिकता सूची', replied: 'जवाब दिए', closed: 'बंद मामले' },
      stats: { urgent: 'इमरजेंसी / ज़रूरी', open: 'खुले केस', replied: 'जवाब दिए', avgRating: 'औसत रेटिंग' },
      replyBtn: 'जवाब व प्रिस्क्रिप्शन भेजें',
      closeCaseBtn: 'केस बंद करें',
      rxSectionTitle: 'डिजिटल प्रिस्क्रिप्शन (वैकल्पिक)',
      viewPhoto: 'लक्षण की फोटो देखें',
    },
    admin: {
      brand: 'ज़ेनवोरा एडमिन',
      kicker: 'एडमिन कंसोल',
      tabs: {
        overview: 'सारांश',
        members: 'सदस्य',
        vets: 'पशु चिकित्सक',
        deleted: 'हटाए गए खाते',
        subscriptions: 'सब्सक्रिप्शन',
        payments: 'Whop भुगतान',
        consultations: 'परामर्श',
        inquiries: 'पूछताछ',
      },
    },
  },
};
