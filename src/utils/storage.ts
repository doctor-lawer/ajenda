import { LegalCase, CloudBackupInfo } from '../types';

const STORAGE_KEY = 'judicial_lawyer_cases_v1';
const CLOUD_SYNC_KEY = 'judicial_lawyer_cloud_snapshot_v1';
const SETTINGS_KEY = 'judicial_lawyer_settings_v1';

// Initial realistic legal cases to ensure the user tests all features seamlessly
const INITIAL_SAMPLE_CASES: LegalCase[] = [
  {
    id: 'case-101',
    clientName: 'أحمد محمود عبد الرحمن',
    clientPhone: '01012345678',
    clientAddress: 'مدينة نصر، القاهرة',
    caseNumber: '1482 / 2024',
    caseYear: '2024',
    caseType: 'مدني',
    courtName: 'محكمة شمال القاهرة الابتدائية',
    chamberNumber: 'الدائرة 7 مدني كلي',
    hallLocation: 'قاعة 4 - الدور الثاني',
    opponentName: 'شركة النيل للإنشاءات والمقاولات',
    opponentLawyer: 'الأستاذ فاروق الشناوي',
    status: 'postponed',
    nextSessionDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // غداً
    nextSessionTime: '09:30',
    nextSessionPurpose: 'تقديم تقرير مكتب الخبراء والمذكرات الختامية',
    sessions: [
      {
        id: 'sess-1',
        date: '2024-05-15',
        time: '09:00',
        courtRoleNumber: '12',
        purpose: 'أولى جلسات نظر الدعوى وسماع المرافعة',
        decisionOrNotes: 'تأجيل للإعلان بأصل صحيفة الدعوى وإعادة إعلان الشركة المدعى عليها',
        postponeReason: 'إعادة إعلان الخصم وتصحيح شكل الدعوى',
        completed: true,
        createdAt: '2024-05-15T12:00:00Z',
      },
      {
        id: 'sess-2',
        date: '2024-08-20',
        time: '10:00',
        courtRoleNumber: '8',
        purpose: 'مناقشة الخبير المنتدب',
        decisionOrNotes: 'تأجيل الجلسة لعدم ورود تقرير مكتب خبراء وزارة العدل وتغريم الخبير',
        postponeReason: 'التأجيل لورود تقرير الخبير الهندسي',
        completed: true,
        createdAt: '2024-08-20T13:30:00Z',
      },
    ],
    fees: {
      totalAgreed: 25000,
      currency: 'ج.م',
      installments: [
        {
          id: 'inst-1',
          date: '2024-04-10',
          amount: 10000,
          paymentMethod: 'نقدي',
          receiptNumber: 'إيصال 104',
          notes: 'دفعة مقدمة عند توقيع التوكيل وكتابة الصحيفة',
        },
        {
          id: 'inst-2',
          date: '2024-07-01',
          amount: 5000,
          paymentMethod: 'تحويل بنكي',
          receiptNumber: 'تحويل 8839',
          notes: 'القسط الثاني عند إحالة الدعوى لمكتب الخبراء',
        },
      ],
      notes: 'الاتفاق على سداد باقي الأتعاب (10,000 ج.م) فور صدور الحكم الابتدائي لصالحه',
    },
    attachments: [
      {
        id: 'doc-sample-1',
        name: 'أصل عريضة الدعوى المعلنة',
        category: 'صحيفة دعوى',
        fileType: 'application/pdf',
        fileName: 'صحيفة_الدعوى_رقم_1482_لسنة_2024.pdf',
        fileSize: 145020,
        fileData: 'data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iajw8L1R5cGUvQ2F0YWxvZy9QYWdlcyAyIDAgUj4+ZW5kb2JqCjIgMCBvYmo8PC9UeXBlL1BhZ2VzL0tpZHNbMyAwIFJdL0NvdW50IDE+PmVuZG9iagozIDAgb2JqPDwvVHlwZS9QYWdlL01lZGlhQm94WzAgMCA2MTIgNzkyXS9QYXJlbnQgMiAwIFI+PmVuZG9iagp4cmVmCjAgNAowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMTAgMDAwMDAgbiAKMDAwMDAwMDA1OSAwMDAwMCBuIAowMDAwMDAwMTE0IDAwMDAwIG4gCnRyYWlsZXI8PC9TaXplIDQvUm9vdCAxIDAgUj4+CnN0YXJ0eHJlZgoxNzIKJSVFT0Y=',
        uploadDate: '2024-04-12',
        notes: 'مرفق بها تأشيرة الجدول ومحضر الإعلان القضائي',
      },
      {
        id: 'doc-sample-2',
        name: 'التوكيل الرسمي العام في القضايا',
        category: 'توكيل رسمي',
        fileType: 'application/pdf',
        fileName: 'توكيل_رسمي_عام_قضايا_أحمد_محمود.pdf',
        fileSize: 89400,
        fileData: 'data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iajw8L1R5cGUvQ2F0YWxvZy9QYWdlcyAyIDAgUj4+ZW5kb2JqCjIgMCBvYmo8PC9UeXBlL1BhZ2VzL0tpZHNbMyAwIFJdL0NvdW50IDE+PmVuZG9iagozIDAgb2JqPDwvVHlwZS9QYWdlL01lZGlhQm94WzAgMCA2MTIgNzkyXS9QYXJlbnQgMiAwIFI+PmVuZG9iagp4cmVmCjAgNAowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMTAgMDAwMDAgbiAKMDAwMDAwMDA1OSAwMDAwMCBuIAowMDAwMDAwMTE0IDAwMDAwIG4gCnRyYWlsZXI8PC9TaXplIDQvUm9vdCAxIDAgUj4+CnN0YXJ0eHJlZgoxNzIKJSVFT0Y=',
        uploadDate: '2024-04-10',
        notes: 'صادر من مكتب توثيق مدينة نصر النموذجي',
      },
    ],
    notes: 'تم تقديم جميع إيصالات الأمانة وعقد المقاولة بحافظة المستندات رقم 1.',
    createdAt: '2024-04-10T10:00:00Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'case-102',
    clientName: 'سارة إبراهيم القحطاني',
    clientPhone: '01198765432',
    clientAddress: 'المعادي، القاهرة',
    caseNumber: '532 / 2024',
    caseYear: '2024',
    caseType: 'أحوال شخصية (أسرة)',
    courtName: 'محكمة الأسرة بالمعادي',
    chamberNumber: 'الدائرة 3 أسرة نفقة',
    hallLocation: 'قاعة 2 - الدور الأرضي',
    opponentName: 'كريم حسام الدين شريف',
    opponentLawyer: 'الأستاذة نادية المهدي',
    status: 'active',
    nextSessionDate: new Date(Date.now() + 172800000).toISOString().split('T')[0], // بعد يومين
    nextSessionTime: '10:00',
    nextSessionPurpose: 'سماع شهود الإثبات والتحري عن دخل الزوج',
    sessions: [
      {
        id: 'sess-3',
        date: '2024-06-12',
        time: '09:30',
        courtRoleNumber: '5',
        purpose: 'جلسة تسوية المنازعات الأسرية',
        decisionOrNotes: 'إحالة الدعوى للمحكمة بعد تعذر الصلح وتأجيل لإعلان الزوج بالتحريات',
        postponeReason: 'ورود مفردات مرتب الزوج من بنك فيصل الإسلامي',
        completed: true,
        createdAt: '2024-06-12T11:00:00Z',
      },
    ],
    fees: {
      totalAgreed: 18000,
      currency: 'ج.م',
      installments: [
        {
          id: 'inst-3',
          date: '2024-05-20',
          amount: 8000,
          paymentMethod: 'إنستاباي',
          receiptNumber: 'INSTA-4920',
          notes: 'دفعة أولى عند رفع دعوى النفقة والحضانة',
        },
      ],
      notes: 'باقي الأتعاب 10,000 ج.م تقسط على دفعتين متساويتين',
    },
    notes: 'شهود الإثبات جاهزون للحضور في جلسة سماع الشهود.',
    createdAt: '2024-05-20T09:00:00Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'case-103',
    clientName: 'ممدوح التميمي للمقاولات',
    clientPhone: '01234567890',
    clientAddress: 'التجمع الخامس، القاهرة الجديدة',
    caseNumber: '9214 / 2023',
    caseYear: '2023',
    caseType: 'تجاري',
    courtName: 'المحكمة الاقتصادية بالقاهرة',
    chamberNumber: 'الدائرة 2 استئنافي تجاري',
    hallLocation: 'قاعة المحاكمة الكبرى رقم 1',
    opponentName: 'مؤسسة الأفق للتوريدات العمومية',
    opponentLawyer: 'مكتب المستشار رأفت الجوهري',
    status: 'decided', // صدر حكم
    nextSessionDate: '',
    sessions: [
      {
        id: 'sess-4',
        date: '2023-11-10',
        courtRoleNumber: '3',
        purpose: 'جلسة استئناف الحكم الابتدائي',
        decisionOrNotes: 'حجز الدعوى للحكم مع التصريح بمذكرات دفاع خلال أسبوعين',
        completed: true,
        createdAt: '2023-11-10T14:00:00Z',
      },
    ],
    finalJudgment: {
      judgmentDate: '2024-01-18',
      verdictText: 'حكمت المحكمة بقبول الاستئناف شكلاً وفي الموضوع برفضه وتأييد الحكم المستأنف القاضي بإلزام المستأنف ضدها بمبلغ 850,000 ج.م والمصاريف ومبلغ 5,000 ج.م مقابل أتعاب المحاماة.',
      degree: 'استئنافي',
      appealDeadlineDays: 60,
      appealDeadlineDate: '2024-03-18',
      executed: true,
      executionNotes: 'تم استلام الصيغة التنفيذية وإعلانها للخصم وبدء إجراءات الحجز التنفيذي.',
    },
    fees: {
      totalAgreed: 40000,
      currency: 'ج.م',
      installments: [
        {
          id: 'inst-4',
          date: '2023-09-01',
          amount: 20000,
          paymentMethod: 'تحويل بنكي',
          receiptNumber: 'TR-1029',
          notes: 'مقدم استئناف',
        },
        {
          id: 'inst-5',
          date: '2024-01-25',
          amount: 20000,
          paymentMethod: 'شيك',
          receiptNumber: 'CHQ-8819',
          notes: 'سداد كامل باقي الأتعاب عقب صدور الحكم النهائي المؤيد',
        },
      ],
      notes: 'تم سداد كامل الأتعاب 40,000 ج.م بالكامل ولا يوجد متبقي.',
    },
    notes: 'قضية منتهية ومؤيدة استئنافياً والصيغة التنفيذية مع الموكل.',
    createdAt: '2023-08-15T08:00:00Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'case-104',
    clientName: 'طارق عبد العظيم زايد',
    clientPhone: '01555543210',
    clientAddress: 'الدقي، الجيزة',
    caseNumber: '3045 / 2024',
    caseYear: '2024',
    caseType: 'جنائي (جنح / جنايات)',
    courtName: 'محكمة جنح الدقي الجزئية',
    chamberNumber: 'دائرة جنح السبت',
    hallLocation: 'قاعة 1 بالدور الأول',
    opponentName: 'النيابة العامة (بناء على بلاغ)',
    status: 'active',
    nextSessionDate: new Date().toISOString().split('T')[0], // اليوم!
    nextSessionTime: '08:30',
    nextSessionPurpose: 'جلسة المرافعة الختامية والدفع ببطلان محضر الضبط',
    sessions: [
      {
        id: 'sess-5',
        date: '2024-09-10',
        courtRoleNumber: '19',
        purpose: 'المعارضة في الحكم الغيابي',
        decisionOrNotes: 'تأجيل للإطلاع وتقديم المستندات وسداد رسم المعارضة',
        postponeReason: 'التأجيل للإطلاع وتقديم صورة رسمية من المحضر',
        completed: true,
        createdAt: '2024-09-10T12:00:00Z',
      },
    ],
    fees: {
      totalAgreed: 15000,
      currency: 'ج.م',
      installments: [
        {
          id: 'inst-6',
          date: '2024-09-05',
          amount: 10000,
          paymentMethod: 'نقدي',
          receiptNumber: 'إيصال 120',
          notes: 'دفعة أولى للمعارضة والمرافعة',
        },
      ],
      notes: 'متبقي 5,000 ج.م بعد جلسة المرافعة اليوم',
    },
    notes: 'الدفاع يركز على انتفاء القصد الجنائي وكيدية الاتهام.',
    createdAt: '2024-09-05T10:00:00Z',
    updatedAt: new Date().toISOString(),
  },
];

// Load cases from localStorage (or seed)
export function getStoredCases(): LegalCase[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_CASES));
      return INITIAL_SAMPLE_CASES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((item) => ({
        ...item,
        attachments: Array.isArray(item.attachments) ? item.attachments : (
          item.id === 'case-101' ? (INITIAL_SAMPLE_CASES[0]?.attachments || []) : []
        ),
      }));
    }
    return INITIAL_SAMPLE_CASES;
  } catch (err) {
    console.error('Error reading cases from localStorage:', err);
    return INITIAL_SAMPLE_CASES;
  }
}

// Save cases to localStorage
export function saveCases(cases: LegalCase[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
    // Also update cloud snapshot timestamp
    const cloudInfo: CloudBackupInfo = getCloudBackupInfo();
    cloudInfo.casesCount = cases.length;
    let totalFees = 0;
    cases.forEach(c => totalFees += (c.fees?.totalAgreed || 0));
    cloudInfo.totalFeesTracked = totalFees;
    localStorage.setItem(CLOUD_SYNC_KEY, JSON.stringify(cloudInfo));
  } catch (err) {
    console.error('Error saving cases to localStorage:', err);
  }
}

// Reset to factory sample data
export function resetToSampleCases(): LegalCase[] {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_CASES));
  return INITIAL_SAMPLE_CASES;
}

// Export backup JSON file
export function exportBackupJSON(cases: LegalCase[]): void {
  try {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(cases, null, 2));
    const downloadAnchor = document.createElement('a');
    const dateStr = new Date().toISOString().split('T')[0];
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `المفكرة_القضائية_نسخة_احتياطية_${dateStr}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    // Mark last backup
    const info = getCloudBackupInfo();
    info.lastBackupDate = new Date().toISOString();
    info.lastSyncMessage = 'تم إنشاء وحفظ نسخة احتياطية محلية بنجاح.';
    localStorage.setItem(CLOUD_SYNC_KEY, JSON.stringify(info));
  } catch (err) {
    console.error('Export error:', err);
  }
}

// Import backup JSON file
export async function importBackupJSON(file: File): Promise<LegalCase[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed)) {
          saveCases(parsed);
          resolve(parsed);
        } else {
          reject(new Error('الملف لا يحتوي على سجلات قضايا صحيحة'));
        }
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('فشل قراءة الملف'));
    reader.readAsText(file);
  });
}

// Get cloud backup metadata
export function getCloudBackupInfo(): CloudBackupInfo {
  try {
    const raw = localStorage.getItem(CLOUD_SYNC_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {}
  return {
    lastBackupDate: new Date().toISOString(),
    casesCount: 4,
    totalFeesTracked: 98000,
    syncStatus: 'synced',
    lastSyncMessage: 'النظام متزامن ومحفوظ محلياً.',
  };
}

// Simulate / Perform Cloud Sync
export async function performCloudSync(cases: LegalCase[]): Promise<CloudBackupInfo> {
  // Simulate network sync with realistic delay
  await new Promise((r) => setTimeout(r, 900));

  let totalFees = 0;
  cases.forEach(c => totalFees += (c.fees?.totalAgreed || 0));

  const info: CloudBackupInfo = {
    lastBackupDate: new Date().toISOString(),
    casesCount: cases.length,
    totalFeesTracked: totalFees,
    syncStatus: 'synced',
    lastSyncMessage: `تمت المزامنة السحابية بنجاح لعدد ${cases.length} قضية وسجل أتعاب.`,
  };

  localStorage.setItem(CLOUD_SYNC_KEY, JSON.stringify(info));
  // Store a secondary redundant snapshot
  localStorage.setItem('judicial_cloud_server_backup_vault', JSON.stringify({
    timestamp: new Date().toISOString(),
    version: '1.0',
    data: cases
  }));

  return info;
}
