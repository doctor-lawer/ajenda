import React, { useState } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  MapPin, 
  Scale, 
  User, 
  Phone, 
  Coins, 
  Gavel, 
  Plus, 
  FileText, 
  History, 
  CheckCircle, 
  AlertTriangle,
  ChevronDown,
  Edit,
  Volume2,
  FolderOpen
} from 'lucide-react';
import { LegalCase, SessionRecord, FinalJudgment } from '../types';
import { calculateCaseFees, formatCurrency } from '../utils/finance';
import { formatArabicDate } from '../utils/notificationEngine';
import { playJudicialChime, speakArabicAlert } from '../utils/audioAlerts';
import { DocumentManager } from './DocumentManager';

interface CaseDetailModalProps {
  legalCase: LegalCase;
  isOpen: boolean;
  onClose: () => void;
  onUpdateCase: (updatedCase: LegalCase) => void;
  onOpenFees: (c: LegalCase) => void;
  onEditCase: (c: LegalCase) => void;
  onSelectCase?: (c: LegalCase) => void;
  onAddCaseForClient?: (client: { clientName: string; clientPhone?: string; clientAddress?: string }) => void;
  allCases?: LegalCase[];
  initialTab?: 'sessions' | 'judgment' | 'documents' | 'details';
}

export const CaseDetailModal: React.FC<CaseDetailModalProps> = ({
  legalCase,
  isOpen,
  onClose,
  onUpdateCase,
  onOpenFees,
  onEditCase,
  onSelectCase,
  onAddCaseForClient,
  allCases = [],
  initialTab = 'sessions',
}) => {
  if (!isOpen) return null;

  const [activeSubTab, setActiveSubTab] = useState<'sessions' | 'judgment' | 'documents' | 'details'>(initialTab);

  // Other cases for the same client
  const otherCasesForClient = allCases.filter(
    (c) => c.clientName?.trim() === legalCase.clientName?.trim() && c.id !== legalCase.id
  );

  // Form state for adding a new session / postponement
  const [showAddSession, setShowAddSession] = useState<boolean>(false);
  const [sessDate, setSessDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [sessTime, setSessTime] = useState<string>('09:00');
  const [sessRoleNum, setSessRoleNum] = useState<string>('');
  const [sessPurpose, setSessPurpose] = useState<string>('جلسة مرافعة ومستندات');
  const [sessDecision, setSessDecision] = useState<string>('');
  const [sessPostponeReason, setSessPostponeReason] = useState<string>('');
  const [updateNextDate, setUpdateNextDate] = useState<boolean>(true);

  // Form state for editing final judgment
  const [showJudgmentForm, setShowJudgmentForm] = useState<boolean>(false);
  const [judgDate, setJudgDate] = useState<string>(legalCase.finalJudgment?.judgmentDate || new Date().toISOString().split('T')[0]);
  const [judgVerdict, setJudgVerdict] = useState<string>(legalCase.finalJudgment?.verdictText || '');
  const [judgDegree, setJudgDegree] = useState<'ابتدائي' | 'استئنافي' | 'نقض' | 'بات نهائي'>(legalCase.finalJudgment?.degree || 'ابتدائي');
  const [judgAppealDays, setJudgAppealDays] = useState<number>(legalCase.finalJudgment?.appealDeadlineDays || 40);
  const [judgExecutionNotes, setJudgExecutionNotes] = useState<string>(legalCase.finalJudgment?.executionNotes || '');

  const feeSummary = calculateCaseFees(legalCase.fees);

  const handleAddSessionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessDate) return;

    const newSession: SessionRecord = {
      id: `sess-${Date.now()}`,
      date: sessDate,
      time: sessTime || undefined,
      courtRoleNumber: sessRoleNum.trim() || undefined,
      purpose: sessPurpose.trim() || 'متابعة الجلسة',
      decisionOrNotes: sessDecision.trim() || 'تم الحضور والمرافعة',
      postponeReason: sessPostponeReason.trim() || undefined,
      completed: true,
      createdAt: new Date().toISOString(),
    };

    const updatedSessions = [newSession, ...(legalCase.sessions || [])];

    // Optionally set as next session date if future date
    let updatedNextDate = legalCase.nextSessionDate;
    let updatedNextPurpose = legalCase.nextSessionPurpose;

    if (updateNextDate && sessPostponeReason) {
      // If user is adding a postponement, prompt for the next deferred date
      const nextDateCandidate = prompt('أدخل تاريخ الجلسة القادمة المؤجل إليها (YYYY-MM-DD):', '');
      if (nextDateCandidate && nextDateCandidate.trim()) {
        updatedNextDate = nextDateCandidate.trim();
        updatedNextPurpose = `تأجيل لـ: ${sessPostponeReason}`;
      }
    }

    const updatedCase: LegalCase = {
      ...legalCase,
      sessions: updatedSessions,
      status: sessPostponeReason ? 'postponed' : legalCase.status,
      nextSessionDate: updatedNextDate,
      nextSessionPurpose: updatedNextPurpose,
      updatedAt: new Date().toISOString(),
    };

    onUpdateCase(updatedCase);
    setShowAddSession(false);
    setSessDecision('');
    setSessPostponeReason('');
  };

  const handleSaveJudgment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!judgVerdict.trim()) return;

    // Calculate appeal deadline date
    const appealEndDate = new Date(judgDate);
    appealEndDate.setDate(appealEndDate.getDate() + (Number(judgAppealDays) || 0));

    const finalJudgment: FinalJudgment = {
      judgmentDate: judgDate,
      verdictText: judgVerdict.trim(),
      degree: judgDegree,
      appealDeadlineDays: Number(judgAppealDays) || 0,
      appealDeadlineDate: appealEndDate.toISOString().split('T')[0],
      executionNotes: judgExecutionNotes.trim() || undefined,
    };

    const updatedCase: LegalCase = {
      ...legalCase,
      status: 'decided',
      finalJudgment,
      updatedAt: new Date().toISOString(),
    };

    onUpdateCase(updatedCase);
    setShowJudgmentForm(false);
  };

  const handleSpeakNextSession = () => {
    playJudicialChime(0.6);
    speakArabicAlert(
      `جلسة القضية رقم ${legalCase.caseNumber} للموكل ${legalCase.clientName}، أمام ${legalCase.courtName} الدائرة ${legalCase.chamberNumber}، القاعة ${legalCase.hallLocation || 'المحددة'}. الموعد القادم: ${legalCase.nextSessionDate || 'غير محدد'}.`
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-5 py-4 border-b border-slate-700/80 flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30 shrink-0">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {legalCase.caseType}
                </span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                  legalCase.status === 'decided' 
                    ? 'bg-purple-950/40 text-purple-300 border-purple-700/50'
                    : legalCase.status === 'postponed'
                    ? 'bg-amber-950/40 text-amber-300 border-amber-700/50'
                    : 'bg-emerald-950/40 text-emerald-300 border-emerald-700/50'
                }`}>
                  {legalCase.status === 'decided' ? 'صدر حكم نهائي' : legalCase.status === 'postponed' ? 'مؤجلة' : 'قيد التداول'}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-white mt-1">
                القضية رقم {legalCase.caseNumber}
              </h3>
              <p className="text-xs text-slate-300 font-medium">
                الموكل: <span className="text-amber-300 font-bold">{legalCase.clientName}</span> • الخصم: {legalCase.opponentName || 'غير مسجل'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            <button
              onClick={() => onEditCase(legalCase)}
              title="تعديل بيانات القضية"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick Summary Bar */}
        <div className="bg-slate-950/60 px-5 py-3 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>{legalCase.courtName}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">الدائرة:</span>
              <span className="font-bold text-white">{legalCase.chamberNumber}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">مكان الانعقاد:</span>
              <span className="font-bold text-white">{legalCase.hallLocation || 'قاعة المحكمة'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenFees(legalCase)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold transition-colors"
            >
              <Coins className="w-3.5 h-3.5" />
              <span>الأتعاب: باقي {formatCurrency(feeSummary.remaining, feeSummary.currency)}</span>
            </button>
            {legalCase.nextSessionDate && (
              <button
                onClick={handleSpeakNextSession}
                title="نطق موعد الجلسة بصوت ذكي"
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex border-b border-slate-800 px-5 bg-slate-900">
          <button
            onClick={() => setActiveSubTab('sessions')}
            className={`py-3 px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 transition-colors ${
              activeSubTab === 'sessions'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="w-4 h-4" />
            <span>سجل الجلسات والملاحظات ({legalCase.sessions?.length || 0})</span>
          </button>
          <button
            onClick={() => setActiveSubTab('documents')}
            className={`py-3 px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 transition-colors ${
              activeSubTab === 'documents'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FolderOpen className="w-4 h-4" />
            <span>حافظة المستندات و PDF ({legalCase.attachments?.length || 0})</span>
          </button>
          <button
            onClick={() => setActiveSubTab('judgment')}
            className={`py-3 px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 transition-colors ${
              activeSubTab === 'judgment'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Gavel className="w-4 h-4" />
            <span>القرار النهائي وتاريخ الحكم {legalCase.finalJudgment && '✓'}</span>
          </button>
          <button
            onClick={() => setActiveSubTab('details')}
            className={`py-3 px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 transition-colors ${
              activeSubTab === 'details'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>بيانات الموكل والأطراف</span>
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {/* TAB 1: SESSIONS & POSTPONEMENTS HISTORY */}
          {activeSubTab === 'sessions' && (
            <div className="space-y-4">
              {/* Upcoming Session Banner */}
              {legalCase.nextSessionDate ? (
                <div className="bg-gradient-to-l from-amber-950/40 to-slate-800/80 border border-amber-500/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                      الجلسة القادمة المجدولة
                    </span>
                    <div className="text-base font-bold text-white mt-0.5 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-amber-400" />
                      {formatArabicDate(legalCase.nextSessionDate)}
                      {legalCase.nextSessionTime && (
                        <span className="text-xs text-slate-300 font-normal">({legalCase.nextSessionTime})</span>
                      )}
                    </div>
                    {legalCase.nextSessionPurpose && (
                      <p className="text-xs text-slate-300 mt-1">
                        السبب / الغرض: {legalCase.nextSessionPurpose}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowAddSession(true)}
                      className="text-xs font-bold px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors shadow"
                    >
                      + تسجيل قرار / تأجيل
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-3 flex justify-between items-center text-xs text-slate-300">
                  <span>لا يوجد موعد جلسة قادمة مسجل حالياً.</span>
                  <button
                    onClick={() => setShowAddSession(true)}
                    className="text-amber-400 font-bold hover:underline"
                  >
                    + تحديد جلسة جديدة
                  </button>
                </div>
              )}

              {/* Form to add a new session or postponement */}
              {showAddSession && (
                <form onSubmit={handleAddSessionSubmit} className="bg-slate-800/90 border border-amber-500/40 rounded-xl p-4 space-y-3 animate-fadeIn">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs sm:text-sm font-bold text-amber-300 flex items-center gap-1.5">
                      <Plus className="w-4 h-4" />
                      إضافة جلسة جديدة أو قرار تأجيل مع الملاحظات
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowAddSession(false)}
                      className="text-slate-400 hover:text-white text-xs"
                    >
                      إلغاء
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1">تاريخ انعقاد الجلسة *</label>
                      <input
                        type="date"
                        required
                        value={sessDate}
                        onChange={(e) => setSessDate(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1">وقت الجلسة</label>
                      <input
                        type="time"
                        value={sessTime}
                        onChange={(e) => setSessTime(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1">رقم الدعوى في رول الجلسة</label>
                      <input
                        type="text"
                        value={sessRoleNum}
                        onChange={(e) => setSessRoleNum(e.target.value)}
                        placeholder="مثال: رول رقم 14"
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1">الغرض من الجلسة</label>
                      <input
                        type="text"
                        value={sessPurpose}
                        onChange={(e) => setSessPurpose(e.target.value)}
                        placeholder="مثال: مرافعة، تقرير خبير، مستندات"
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1">سبب التأجيل (إن تم تأجيلها)</label>
                      <input
                        type="text"
                        value={sessPostponeReason}
                        onChange={(e) => setSessPostponeReason(e.target.value)}
                        placeholder="مثال: التأجيل لإعادة الإعلان، لورود التقرير"
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-300 block mb-1">قرار الجلسة وملاحظات المحامي التفصيلية *</label>
                    <textarea
                      rows={2}
                      required
                      value={sessDecision}
                      onChange={(e) => setSessDecision(e.target.value)}
                      placeholder="سجل ما تم في الجلسة بالتفصيل: مثلاً قررت المحكمة التأجيل لجلسة كذا لتقديم المستندات وحضر عن الخصم الأستاذ فلان..."
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 shadow"
                    >
                      حفظ الجلسة والملاحظة بالسجل
                    </button>
                  </div>
                </form>
              )}

              {/* Sessions Chronological History Timeline */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-200 flex items-center gap-2">
                    <History className="w-4 h-4 text-amber-400" />
                    السجل التاريخي الكامل لجميع الجلسات والملاحظات
                  </h4>
                  <span className="text-xs text-slate-400">
                    محفوظة دائماً للرجوع إليها
                  </span>
                </div>

                {!legalCase.sessions || legalCase.sessions.length === 0 ? (
                  <div className="text-center py-8 bg-slate-800/40 rounded-xl border border-slate-800">
                    <History className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-xs text-slate-400">لا توجد جلسات سابقة مسجلة في هذا الملف بعد.</p>
                  </div>
                ) : (
                  <div className="relative border-r-2 border-slate-700 mr-2 space-y-4 py-2">
                    {legalCase.sessions.map((sess, idx) => (
                      <div key={sess.id} className="relative pr-5 group">
                        {/* Dot */}
                        <div className="absolute -right-2 top-1.5 w-3.5 h-3.5 rounded-full bg-slate-900 border-2 border-amber-400 group-hover:scale-110 transition-transform"></div>

                        <div className="bg-slate-800/70 border border-slate-700/70 rounded-xl p-3.5 hover:border-slate-600 transition-colors">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-amber-300">
                                {formatArabicDate(sess.date)}
                              </span>
                              {sess.time && (
                                <span className="text-[10px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded">
                                  {sess.time}
                                </span>
                              )}
                              {sess.courtRoleNumber && (
                                <span className="text-[10px] bg-amber-950/40 text-amber-300 border border-amber-800/40 px-1.5 py-0.5 rounded">
                                  رقم بالرول: {sess.courtRoleNumber}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400">
                              جلسة #{legalCase.sessions.length - idx}
                            </span>
                          </div>

                          <div className="text-xs font-semibold text-slate-200 mb-1">
                            {sess.purpose}
                          </div>

                          <div className="text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80 leading-relaxed">
                            {sess.decisionOrNotes}
                          </div>

                          {sess.postponeReason && (
                            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-400/90 font-medium">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                              <span>سبب التأجيل: {sess.postponeReason}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: FINAL JUDGMENT & RULING (حفظ القرار النهائي على اخر تاريخ وهو تاريخ الحكم) */}
          {activeSubTab === 'judgment' && (
            <div className="space-y-4">
              {legalCase.finalJudgment && !showJudgmentForm ? (
                <div className="bg-gradient-to-br from-purple-950/40 via-slate-800 to-slate-900 border border-purple-500/40 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Gavel className="w-6 h-6 text-purple-400" />
                      <div>
                        <h4 className="text-base font-black text-white">القرار النهائي الصادر في الدعوى</h4>
                        <span className="text-xs text-purple-300">
                          درجة الحكم: {legalCase.finalJudgment.degree}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowJudgmentForm(true)}
                      className="text-xs text-amber-400 font-bold hover:underline"
                    >
                      تعديل بيانات الحكم
                    </button>
                  </div>

                  <div className="bg-slate-950/80 p-4 rounded-xl border border-purple-900/40 space-y-2">
                    <div className="flex justify-between items-center text-xs text-slate-400">
                      <span>تاريخ صدور الحكم: <strong className="text-white">{legalCase.finalJudgment.judgmentDate}</strong> ({formatArabicDate(legalCase.finalJudgment.judgmentDate)})</span>
                    </div>
                    <div className="text-sm text-amber-100 font-bold font-serif leading-relaxed border-r-4 border-purple-500 pr-3 py-1">
                      "{legalCase.finalJudgment.verdictText}"
                    </div>
                  </div>

                  {/* Appeal Deadlines */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                      <span className="text-slate-400 block mb-0.5">ميعاد الطعن / الاستئناف القانوني:</span>
                      <span className="font-bold text-white">
                        {legalCase.finalJudgment.appealDeadlineDays || 40} يوماً (ينتهي في: {legalCase.finalJudgment.appealDeadlineDate || 'غير محدد'})
                      </span>
                    </div>
                    <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                      <span className="text-slate-400 block mb-0.5">موقف الصيغة التنفيذية والتنفيذ:</span>
                      <span className="font-bold text-white">
                        {legalCase.finalJudgment.executionNotes || 'لم تسجل إجراءات تنفيذ'}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSaveJudgment} className="bg-slate-800/80 border border-purple-500/30 rounded-xl p-4 sm:p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Gavel className="w-5 h-5 text-purple-400" />
                    <h4 className="text-sm font-bold text-white">
                      تسجيل القرار النهائي وتاريخ صدور الحكم
                    </h4>
                  </div>
                  <p className="text-xs text-slate-400">
                    سجل منطوق الحكم النهائي الصادر في الدعوى لحفظه بأرشيف القضية واحتساب مواعيد الطعن القانونية.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1">تاريخ صدور الحكم (آخر تاريخ) *</label>
                      <input
                        type="date"
                        required
                        value={judgDate}
                        onChange={(e) => setJudgDate(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1">درجة الحكم</label>
                      <select
                        value={judgDegree}
                        onChange={(e) => setJudgDegree(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
                      >
                        <option value="ابتدائي">ابتدائي (محكمة أول درجة)</option>
                        <option value="استئنافي">استئنافي</option>
                        <option value="نقض">محكمة النقض</option>
                        <option value="بات نهائي">بات ونهائي</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1">ميعاد الطعن بالاستئناف (بالأيام)</label>
                      <input
                        type="number"
                        min="0"
                        value={judgAppealDays}
                        onChange={(e) => setJudgAppealDays(Number(e.target.value) || 0)}
                        placeholder="مثال: 40 يوماً للمدني أو 15 يوماً للجنح"
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-300 block mb-1">منطوق الحكم / القرار النهائي بالكامل *</label>
                    <textarea
                      rows={3}
                      required
                      value={judgVerdict}
                      onChange={(e) => setJudgVerdict(e.target.value)}
                      placeholder="مثال: حكمت المحكمة بإلزام المدعى عليه بأن يؤدي للمدعي مبلغ ... والمصاريف ومقابل أتعاب المحاماة."
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-serif"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-300 block mb-1">ملاحظات التنفيذ والصيغة التنفيذية</label>
                    <input
                      type="text"
                      value={judgExecutionNotes}
                      onChange={(e) => setJudgExecutionNotes(e.target.value)}
                      placeholder="مثال: تم سحب الصورة التنفيذية وإعلانها بمحضرين التنفيذ"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    {legalCase.finalJudgment && (
                      <button
                        type="button"
                        onClick={() => setShowJudgmentForm(false)}
                        className="px-3 py-1.5 text-xs rounded-lg bg-slate-700 text-slate-300"
                      >
                        إلغاء
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-5 py-2 text-xs font-bold rounded-lg bg-purple-600 hover:bg-purple-500 text-white shadow"
                    >
                      حفظ القرار النهائي وتحديث حالة القضية
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 3: CASE DETAILS & CLIENT INFO */}
          {activeSubTab === 'details' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60 space-y-3">
                <h4 className="font-bold text-amber-300 flex items-center gap-1.5">
                  <User className="w-4 h-4" />
                  بيانات الموكل والاتصال
                </h4>
                <div className="space-y-1.5 text-slate-300">
                  <p><span className="text-slate-400">الاسم:</span> <strong className="text-white">{legalCase.clientName}</strong></p>
                  <p className="flex items-center gap-2">
                    <span className="text-slate-400">الهاتف:</span>
                    <strong className="text-white">{legalCase.clientPhone || 'غير مدون'}</strong>
                    {legalCase.clientPhone && (
                      <a
                        href={`tel:${legalCase.clientPhone}`}
                        className="px-2 py-0.5 rounded bg-emerald-600/30 text-emerald-300 hover:bg-emerald-600/50 flex items-center gap-1 text-[11px]"
                      >
                        <Phone className="w-3 h-3" />
                        اتصال
                      </a>
                    )}
                  </p>
                  <p><span className="text-slate-400">العنوان:</span> {legalCase.clientAddress || 'غير محدد'}</p>
                </div>
              </div>

              <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60 space-y-3">
                <h4 className="font-bold text-amber-300 flex items-center gap-1.5">
                  <Scale className="w-4 h-4" />
                  بيانات الخصومة والمحكمة
                </h4>
                <div className="space-y-1.5 text-slate-300">
                  <p><span className="text-slate-400">الخصم:</span> {legalCase.opponentName || 'غير مدون'}</p>
                  <p><span className="text-slate-400">محامي الخصم:</span> {legalCase.opponentLawyer || 'غير مدون'}</p>
                  <p><span className="text-slate-400">المحكمة:</span> {legalCase.courtName}</p>
                  <p><span className="text-slate-400">الدائرة والقاعة:</span> الدائرة {legalCase.chamberNumber} ({legalCase.hallLocation || 'القاعة الرئيسية'})</p>
                </div>
              </div>

              {legalCase.notes && (
                <div className="md:col-span-2 bg-slate-800/40 p-4 rounded-xl border border-slate-800 text-slate-300 space-y-1">
                  <span className="text-amber-400 font-bold block mb-1">ملاحظات عامة حول ملف الدعوى:</span>
                  <p className="leading-relaxed">{legalCase.notes}</p>
                </div>
              )}

              {/* OTHER LAWSUITS FOR THIS CLIENT (إمكانية تسجيل أكثر من دعوى لموكل واحد) */}
              <div className="md:col-span-2 bg-slate-800/80 p-4 rounded-xl border border-amber-500/30 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Scale className="w-4 h-4 text-amber-400" />
                    <h4 className="font-bold text-white text-xs sm:text-sm">
                      سجل دعاوى الموكل بالمكتب ({otherCasesForClient.length + 1} دعوى)
                    </h4>
                  </div>
                  {onAddCaseForClient && (
                    <button
                      onClick={() => {
                        onAddCaseForClient({
                          clientName: legalCase.clientName,
                          clientPhone: legalCase.clientPhone,
                          clientAddress: legalCase.clientAddress,
                        });
                        onClose();
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>قيد دعوى جديدة لهذا الموكل</span>
                    </button>
                  )}
                </div>

                {otherCasesForClient.length === 0 ? (
                  <p className="text-slate-400 text-[11px]">
                    لا توجد دعاوى أخرى مسجلة لهذا الموكل حالياً. يمكنك النقر على الزر أعلاه لقيد دعوى إضافية له بنفس بيانات الاتصال.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {otherCasesForClient.map((other) => (
                      <div
                        key={other.id}
                        onClick={() => {
                          if (onSelectCase) onSelectCase(other);
                        }}
                        className="p-2.5 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-amber-500/50 cursor-pointer flex items-center justify-between transition-colors"
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-amber-300 font-bold text-xs">{other.caseNumber}</span>
                            <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">{other.caseType}</span>
                          </div>
                          <span className="text-[11px] text-slate-400 block truncate">{other.courtName} - الدائرة {other.chamberNumber}</span>
                        </div>
                        <span className="text-[10px] text-amber-400 hover:underline">عرض الدعوى ←</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: CASE DOCUMENTS & PDF PORTFOLIO (حافظة المستندات وملفات الـ PDF لكل دعوى) */}
          {activeSubTab === 'documents' && (
            <DocumentManager
              legalCase={legalCase}
              onUpdateCase={onUpdateCase}
            />
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-900 px-5 py-3 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={() => onOpenFees(legalCase)}
            className="flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 transition-colors"
          >
            <Coins className="w-4 h-4" />
            <span>فتح دفتر أتعاب الموكل</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
