import React, { useState, useEffect } from 'react';
import { 
  X, 
  Scale, 
  User, 
  MapPin, 
  Calendar, 
  Coins, 
  FileText,
  Clock,
  Sparkles,
  Users
} from 'lucide-react';
import { LegalCase, CaseType, CaseStatus } from '../types';

interface CaseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveCase: (c: LegalCase) => void;
  caseToEdit?: LegalCase | null;
  existingCases?: LegalCase[];
  presetClient?: {
    clientName: string;
    clientPhone?: string;
    clientAddress?: string;
  } | null;
}

const CASE_TYPES: CaseType[] = [
  'مدني',
  'جنائي (جنح / جنايات)',
  'تجاري',
  'أحوال شخصية (أسرة)',
  'إداري (مجلس الدولة)',
  'عمالي',
  'إيجارات',
  'تعويضات',
  'اقتصادي',
  'تنفيذ',
  'أخرى',
];

export const CaseFormModal: React.FC<CaseFormModalProps> = ({
  isOpen,
  onClose,
  onSaveCase,
  caseToEdit,
  existingCases = [],
  presetClient,
}) => {
  if (!isOpen) return null;

  const isEditing = Boolean(caseToEdit);

  // Form states
  const [clientName, setClientName] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [clientAddress, setClientAddress] = useState<string>('');
  const [caseNumber, setCaseNumber] = useState<string>('');
  const [caseYear, setCaseYear] = useState<string>(new Date().getFullYear().toString());
  const [caseType, setCaseType] = useState<CaseType>('مدني');
  const [courtName, setCourtName] = useState<string>('');
  const [chamberNumber, setChamberNumber] = useState<string>('');
  const [hallLocation, setHallLocation] = useState<string>('');
  const [opponentName, setOpponentName] = useState<string>('');
  const [opponentLawyer, setOpponentLawyer] = useState<string>('');
  const [status, setStatus] = useState<CaseStatus>('active');

  // Next session
  const [nextSessionDate, setNextSessionDate] = useState<string>('');
  const [nextSessionTime, setNextSessionTime] = useState<string>('09:00');
  const [nextSessionPurpose, setNextSessionPurpose] = useState<string>('');

  // Fees
  const [totalAgreed, setTotalAgreed] = useState<string>('');
  const [currency, setCurrency] = useState<string>('ج.م');
  const [initialDeposit, setInitialDeposit] = useState<string>('');
  const [feeNotes, setFeeNotes] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  // Extract unique clients list for quick selection
  const uniqueClients = React.useMemo(() => {
    const map = new Map<string, { name: string; phone?: string; address?: string }>();
    existingCases.forEach((c) => {
      const trimmed = c.clientName?.trim();
      if (trimmed && !map.has(trimmed)) {
        map.set(trimmed, {
          name: trimmed,
          phone: c.clientPhone,
          address: c.clientAddress,
        });
      }
    });
    return Array.from(map.values());
  }, [existingCases]);

  useEffect(() => {
    if (caseToEdit) {
      setClientName(caseToEdit.clientName || '');
      setClientPhone(caseToEdit.clientPhone || '');
      setClientAddress(caseToEdit.clientAddress || '');
      setCaseNumber(caseToEdit.caseNumber || '');
      setCaseYear(caseToEdit.caseYear || new Date().getFullYear().toString());
      setCaseType(caseToEdit.caseType || 'مدني');
      setCourtName(caseToEdit.courtName || '');
      setChamberNumber(caseToEdit.chamberNumber || '');
      setHallLocation(caseToEdit.hallLocation || '');
      setOpponentName(caseToEdit.opponentName || '');
      setOpponentLawyer(caseToEdit.opponentLawyer || '');
      setStatus(caseToEdit.status || 'active');
      setNextSessionDate(caseToEdit.nextSessionDate || '');
      setNextSessionTime(caseToEdit.nextSessionTime || '09:00');
      setNextSessionPurpose(caseToEdit.nextSessionPurpose || '');
      setTotalAgreed(caseToEdit.fees?.totalAgreed ? caseToEdit.fees.totalAgreed.toString() : '');
      setCurrency(caseToEdit.fees?.currency || 'ج.م');
      setFeeNotes(caseToEdit.fees?.notes || '');
      setNotes(caseToEdit.notes || '');
    } else if (presetClient) {
      // Pre-filled with an existing client to add another case
      setClientName(presetClient.clientName || '');
      setClientPhone(presetClient.clientPhone || '');
      setClientAddress(presetClient.clientAddress || '');
      setCaseNumber('');
      setCaseYear(new Date().getFullYear().toString());
      setCaseType('مدني');
      setCourtName('');
      setChamberNumber('');
      setHallLocation('');
      setOpponentName('');
      setOpponentLawyer('');
      setStatus('active');
      const nextWeek = new Date(Date.now() + 7 * 86400000);
      setNextSessionDate(nextWeek.toISOString().split('T')[0]);
      setNextSessionTime('09:00');
      setNextSessionPurpose('أولى جلسات نظر الدعوى');
      setTotalAgreed('');
      setCurrency('ج.م');
      setInitialDeposit('');
      setFeeNotes('');
      setNotes('');
    } else {
      // Defaults for brand new case
      setClientName('');
      setClientPhone('');
      setClientAddress('');
      setCaseNumber('');
      setCaseYear(new Date().getFullYear().toString());
      setCaseType('مدني');
      setCourtName('');
      setChamberNumber('');
      setHallLocation('');
      setOpponentName('');
      setOpponentLawyer('');
      setStatus('active');
      const nextWeek = new Date(Date.now() + 7 * 86400000);
      setNextSessionDate(nextWeek.toISOString().split('T')[0]);
      setNextSessionTime('09:00');
      setNextSessionPurpose('أولى جلسات نظر الدعوى');
      setTotalAgreed('');
      setCurrency('ج.م');
      setInitialDeposit('');
      setFeeNotes('');
      setNotes('');
    }
  }, [caseToEdit, presetClient, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !caseNumber.trim() || !courtName.trim() || !chamberNumber.trim()) {
      alert('يرجى ملء الحقول الإلزامية: اسم الموكل، رقم القضية، اسم المحكمة، ورقم الدائرة.');
      return;
    }

    const agreedNum = parseFloat(totalAgreed) || 0;
    const initialDepositNum = parseFloat(initialDeposit) || 0;

    const baseFees = caseToEdit?.fees || {
      totalAgreed: agreedNum,
      currency,
      installments: [],
      notes: feeNotes,
    };

    // If new case with initial deposit
    if (!isEditing && initialDepositNum > 0) {
      baseFees.installments = [
        {
          id: `inst-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          amount: initialDepositNum,
          paymentMethod: 'نقدي',
          notes: 'دفعة مقدمة عند قيد القضية',
        },
      ];
    } else if (isEditing) {
      baseFees.totalAgreed = agreedNum;
      baseFees.currency = currency;
      baseFees.notes = feeNotes;
    }

    const newOrUpdatedCase: LegalCase = {
      id: caseToEdit?.id || `case-${Date.now()}`,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim() || undefined,
      clientAddress: clientAddress.trim() || undefined,
      caseNumber: caseNumber.trim(),
      caseYear: caseYear.trim() || undefined,
      caseType,
      courtName: courtName.trim(),
      chamberNumber: chamberNumber.trim(),
      hallLocation: hallLocation.trim() || 'قاعة المحكمة المحددة',
      opponentName: opponentName.trim() || undefined,
      opponentLawyer: opponentLawyer.trim() || undefined,
      status,
      nextSessionDate,
      nextSessionTime,
      nextSessionPurpose: nextSessionPurpose.trim() || undefined,
      sessions: caseToEdit?.sessions || (nextSessionDate ? [
        {
          id: `sess-${Date.now()}`,
          date: nextSessionDate,
          time: nextSessionTime,
          purpose: nextSessionPurpose.trim() || 'الجلسة الافتتاحية',
          decisionOrNotes: 'مجدولة بالمفكرة القضائية للتنظيم والمتابعة',
          completed: false,
          createdAt: new Date().toISOString(),
        }
      ] : []),
      fees: baseFees,
      finalJudgment: caseToEdit?.finalJudgment,
      attachments: caseToEdit?.attachments || [],
      notes: notes.trim() || undefined,
      createdAt: caseToEdit?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSaveCase(newOrUpdatedCase);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-950/70 via-slate-900 to-slate-900 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white">
                {isEditing ? 'تعديل بيانات ملف القضية' : presetClient ? `تسجيل دعوى جديدة للموكل: ${presetClient.clientName}` : 'إضافة ملف قضية ومهمة قضائية جديدة'}
              </h3>
              <p className="text-xs text-slate-400">
                تسجيل بيانات الموكل، المحكمة، الدائرة، مكان الانعقاد، ومواعيد الجلسات
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* SECTION 1: CLIENT DETAILS & MULTI-CASE CLIENT PICKER */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-1.5">
              <h4 className="text-xs sm:text-sm font-bold text-amber-300 flex items-center gap-1.5">
                <User className="w-4 h-4" />
                بيانات الموكل (العميل)
              </h4>
              {presetClient && (
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  دعوى إضافية لهذا الموكل
                </span>
              )}
            </div>

            {/* Quick Picker for existing clients to register more than one case for the same client */}
            {!isEditing && uniqueClients.length > 0 && !presetClient && (
              <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/80 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 text-xs text-amber-300 font-bold">
                  <Users className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>تسجيل دعوى جديدة لموكل مسجل مسبقاً؟</span>
                </div>
                <select
                  onChange={(e) => {
                    const found = uniqueClients.find((cl) => cl.name === e.target.value);
                    if (found) {
                      setClientName(found.name);
                      setClientPhone(found.phone || '');
                      setClientAddress(found.address || '');
                    }
                  }}
                  className="bg-slate-950 border border-slate-700 text-xs text-white px-3 py-1.5 rounded-lg focus:outline-none focus:border-amber-500 max-w-xs"
                  defaultValue=""
                >
                  <option value="" disabled>
                    اختر موكلاً حالياً لربط الدعوى الجديدة به...
                  </option>
                  {uniqueClients.map((cl) => (
                    <option key={cl.name} value={cl.name}>
                      {cl.name} {cl.phone ? `(${cl.phone})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="text-[11px] text-slate-300 block mb-1">اسم الموكل رباعياً أو مسمى الشركة *</label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="مثال: حسام الدين عبد الرحمن الأحمدي"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">رقم الهاتف / الواتساب</label>
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="مثال: 01012345678"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="text-[11px] text-slate-300 block mb-1">العنوان أو الصفة القانونية</label>
                <input
                  type="text"
                  value={clientAddress}
                  onChange={(e) => setClientAddress(e.target.value)}
                  placeholder="مثال: المدعي بالحق المدني - شارع الجمهورية"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: CASE & COURT DETAILS */}
          <div className="space-y-3">
            <h4 className="text-xs sm:text-sm font-bold text-amber-300 flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
              <Scale className="w-4 h-4" />
              بيانات القضية والمحكمة والدائرة ومكان الانعقاد
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">رقم القضية *</label>
                <input
                  type="text"
                  required
                  value={caseNumber}
                  onChange={(e) => setCaseNumber(e.target.value)}
                  placeholder="مثال: 1420 / 2024"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">السنة القضائية</label>
                <input
                  type="text"
                  value={caseYear}
                  onChange={(e) => setCaseYear(e.target.value)}
                  placeholder="مثال: 2024"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">نوع القضية *</label>
                <select
                  value={caseType}
                  onChange={(e) => setCaseType(e.target.value as CaseType)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  {CASE_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">اسم المحكمة *</label>
                <input
                  type="text"
                  required
                  value={courtName}
                  onChange={(e) => setCourtName(e.target.value)}
                  placeholder="مثال: محكمة استئناف القاهرة"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">رقم الدائرة / الدارة *</label>
                <input
                  type="text"
                  required
                  value={chamberNumber}
                  onChange={(e) => setChamberNumber(e.target.value)}
                  placeholder="مثال: الدائرة 7 تجاري كلي"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">مكان انعقادها / القاعة *</label>
                <input
                  type="text"
                  required
                  value={hallLocation}
                  onChange={(e) => setHallLocation(e.target.value)}
                  placeholder="مثال: قاعة 3 الدور الثاني"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">اسم الخصم (المدعى عليه / المتهم)</label>
                <input
                  type="text"
                  value={opponentName}
                  onChange={(e) => setOpponentName(e.target.value)}
                  placeholder="مثال: شركة النور للصلب"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">محامي الخصم</label>
                <input
                  type="text"
                  value={opponentLawyer}
                  onChange={(e) => setOpponentLawyer(e.target.value)}
                  placeholder="مثال: الأستاذ كامل الشرقاوي"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: NEXT SESSION & TIMELINE */}
          <div className="space-y-3 bg-slate-800/40 p-3.5 rounded-xl border border-slate-800">
            <h4 className="text-xs sm:text-sm font-bold text-amber-300 flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              الجلسة القادمة والتنبيهات الصوتية الذكية
            </h4>
            <p className="text-[11px] text-slate-400">
              سيقوم النظام بجدولة تنبيه صوتي ذكي آلياً قبل هذا الموعد بيومين، ثم قبل الموعد بيوم، ثم يوم الجلسة في الساعة 6:00 صباحاً.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">تاريخ الجلسة القادمة *</label>
                <input
                  type="date"
                  value={nextSessionDate}
                  onChange={(e) => setNextSessionDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">توقيت الجلسة (بدء الرول)</label>
                <input
                  type="time"
                  value={nextSessionTime}
                  onChange={(e) => setNextSessionTime(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">سبب / غرض الجلسة</label>
                <input
                  type="text"
                  value={nextSessionPurpose}
                  onChange={(e) => setNextSessionPurpose(e.target.value)}
                  placeholder="مثال: تقديم المذكرات وحافظة المستندات"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* SECTION 4: CLIENT FEES */}
          <div className="space-y-3 bg-slate-800/40 p-3.5 rounded-xl border border-slate-800">
            <h4 className="text-xs sm:text-sm font-bold text-amber-300 flex items-center gap-1.5">
              <Coins className="w-4 h-4" />
              الأتعاب المتفق عليها والدفعات
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">إجمالي الأتعاب المتفق عليها</label>
                <input
                  type="number"
                  min="0"
                  value={totalAgreed}
                  onChange={(e) => setTotalAgreed(e.target.value)}
                  placeholder="مثال: 30000"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">العملة</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="ج.م">ج.م (جنيه مصري)</option>
                  <option value="ر.س">ر.س (ريال سعودي)</option>
                  <option value="د.إ">د.إ (درهم إماراتي)</option>
                  <option value="د.ك">د.ك (دينار كويتي)</option>
                  <option value="$">$ (دولار)</option>
                </select>
              </div>
              {!isEditing && (
                <div>
                  <label className="text-[11px] text-slate-300 block mb-1">دفعة أولى مقدمة (اختياري)</label>
                  <input
                    type="number"
                    min="0"
                    value={initialDeposit}
                    onChange={(e) => setInitialDeposit(e.target.value)}
                    placeholder="مثال: 10000"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              )}
            </div>
            <div>
              <label className="text-[11px] text-slate-300 block mb-1">ملاحظات الاتفاق على الأتعاب</label>
              <input
                type="text"
                value={feeNotes}
                onChange={(e) => setFeeNotes(e.target.value)}
                placeholder="مثال: الباقي يقسط على دفعتين متساويتين"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* SECTION 5: GENERAL NOTES */}
          <div>
            <label className="text-[11px] text-slate-300 block mb-1">ملاحظات ودفوع قانونية عامة</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="أي ملاحظات إضافية حول الشهود، الدفوع، أو أوراق القضية..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Submit buttons */}
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-6 py-2 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors shadow-lg shadow-amber-500/20"
            >
              {isEditing ? 'حفظ التعديلات' : 'إضافة القضية إلى المفكرة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
