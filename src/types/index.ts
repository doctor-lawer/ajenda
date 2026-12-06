export type CaseStatus = 
  | 'active'              // قيد التداول
  | 'postponed'           // مؤجلة
  | 'reserved_judgment'   // محجوزة للحكم
  | 'decided'             // محكوم فيها (صدر حكم)
  | 'archived';           // مؤرشفة

export type CaseType = 
  | 'مدني'
  | 'جنائي (جنح / جنايات)'
  | 'تجاري'
  | 'أحوال شخصية (أسرة)'
  | 'إداري (مجلس الدولة)'
  | 'عمالي'
  | 'إيجارات'
  | 'تعويضات'
  | 'اقتصادي'
  | 'تنفيذ'
  | 'أخرى';

export interface SessionRecord {
  id: string;
  date: string;               // YYYY-MM-DD
  time?: string;              // HH:mm (e.g. 09:00)
  courtRoleNumber?: string;   // رقم الدعوى برول الجلسة
  purpose: string;            // الغرض من الجلسة (مرافعة، مستندات، تقرير الخبير، شهود، إلخ)
  decisionOrNotes: string;    // قرار الجلسة / الملاحظات (مثلاً: تأجيل للإعلان، تأجيل لإيداع الخبير تقريره)
  postponeReason?: string;    // سبب التأجيل المحدد إن وجد
  completed: boolean;         // تم نظرها
  createdAt: string;
}

export interface FinalJudgment {
  judgmentDate: string;       // تاريخ صدور الحكم (YYYY-MM-DD)
  verdictText: string;        // منطوق القرار النهائي / الحكم
  degree: 'ابتدائي' | 'استئنافي' | 'نقض' | 'بات نهائي';
  appealDeadlineDays?: number;// مهلة الطعن أو الاستئناف بالأيام
  appealDeadlineDate?: string;// تاريخ آخر ميعاد للاستئناف
  executed?: boolean;         // هل تم التنفيذ
  executionNotes?: string;    // ملاحظات التنفيذ أو الصيغة التنفيذية
}

export interface FeeInstallment {
  id: string;
  date: string;               // تاريخ الدفع (YYYY-MM-DD)
  amount: number;             // المبلغ المدفوع
  paymentMethod: 'نقدي' | 'تحويل بنكي' | 'شيك' | 'إنستاباي' | 'أخرى';
  receiptNumber?: string;     // رقم الإيصال أو سند القبض
  notes?: string;             // ملاحظات الدفعة (مثلاً: مقدم أتعاب، قسط الجلسة الأولى)
}

export interface ClientFees {
  totalAgreed: number;        // إجمالي الأتعاب المتفق عليها
  currency: string;           // العملة (مثال: ج.م، ر.س، درهم، $)
  installments: FeeInstallment[];
  notes?: string;             // شروط السداد أو الاتفاق
}

export interface SmartAlert {
  id: string;
  caseId: string;
  clientName: string;
  caseNumber: string;
  courtName: string;
  chamberNumber: string;
  sessionDate: string;
  alertType: '2_days_before' | '1_day_before' | 'day_of_6am';
  alertDate: string;          // ISO string or formatted trigger time
  title: string;
  message: string;
  spokenText: string;         // النطق الصوتي الذكي
  isTriggered: boolean;
  isRead: boolean;
}

export interface CaseAttachment {
  id: string;
  name: string;               // اسم المستند (مثل: عريضة الدعوى، التوكيل الرسمي، تقرير الخبير)
  category: 'صحيفة دعوى' | 'توكيل رسمي' | 'حافظة مستندات' | 'مذكرة دفاع' | 'تقرير خبير' | 'صورة حكم' | 'أخرى';
  fileType: string;           // application/pdf, image/jpeg, etc.
  fileName: string;           // e.g. lawsuit_petition.pdf
  fileSize: number;           // bytes
  fileData?: string;          // Base64 data URI (for legacy/small attachments)
  attachmentId?: string;      // IndexedDB key for large files (> 4MB)
  uploadDate: string;         // YYYY-MM-DD
  notes?: string;             // ملاحظات على المستند
}

export interface LegalCase {
  id: string;
  clientName: string;         // اسم الموكل
  clientPhone?: string;       // رقم هاتف الموكل
  clientAddress?: string;     // عنوان الموكل أو صفته
  caseNumber: string;         // رقم القضية (مثلاً 1420 لسنة 2024)
  caseYear?: string;          // سنة القضية
  caseType: CaseType;         // نوع القضية
  courtName: string;          // اسم المحكمة (مثلاً محكمة شمال القاهرة الابتدائية)
  chamberNumber: string;      // رقم الدائرة / الدارة
  hallLocation: string;       // مكان انعقادها / القاعة
  opponentName?: string;      // اسم الخصم
  opponentLawyer?: string;    // محامي الخصم
  status: CaseStatus;         // حالة القضية

  // الموعد القادم للجلسة
  nextSessionDate: string;    // YYYY-MM-DD
  nextSessionTime?: string;   // HH:mm
  nextSessionPurpose?: string;// سبب أو مسمى الجلسة القادمة

  // سجل الجلسات والملاحظات التاريخية
  sessions: SessionRecord[];

  // الأتعاب والأقساط
  fees: ClientFees;

  // القرار النهائي وتاريخ الحكم
  finalJudgment?: FinalJudgment;

  // حافظة المستندات والملفات (PDF، صور، إلخ)
  attachments?: CaseAttachment[];

  // ملاحظات عامة
  notes?: string;
  
  // طابع زمني
  createdAt: string;
  updatedAt: string;
}

export interface CloudBackupInfo {
  lastBackupDate: string | null;
  casesCount: number;
  totalFeesTracked: number;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  lastSyncMessage?: string;
}

export type LegalLibraryCategory =
  | 'law_article'
  | 'contract_template'
  | 'lawsuit_petition';

export interface LegalLibraryItem {
  id: string;
  category: LegalLibraryCategory;
  title: string;
  codeOrDomain: string;
  articleNumber?: string;
  content: string;
  notes?: string;
  tags?: string[];
  isFavorite?: boolean;
  isCustom?: boolean;
  attachmentId?: string;
  attachmentName?: string;
  attachmentSize?: number;
  attachmentType?: string;
  attachmentData?: string;
  createdAt: string;
  updatedAt: string;
}

export type LegalAIMode =
  | 'ask'
  | 'draft_petition'
  | 'draft_contract'
  | 'analyze_case'
  | 'summarize_text';

export interface AIChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  mode: LegalAIMode;
  timestamp: string;
}
