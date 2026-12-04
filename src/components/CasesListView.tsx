import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Scale, 
  MapPin, 
  Calendar, 
  Coins, 
  Gavel, 
  Plus, 
  User, 
  Phone, 
  Clock, 
  Trash2, 
  Edit, 
  ArrowUpDown, 
  CheckCircle2, 
  AlertTriangle,
  FileText,
  Paperclip
} from 'lucide-react';
import { LegalCase, CaseType, CaseStatus } from '../types';
import { calculateCaseFees, formatCurrency } from '../utils/finance';
import { formatArabicDate } from '../utils/notificationEngine';

interface CasesListViewProps {
  cases: LegalCase[];
  onOpenCaseDetail: (c: LegalCase, initialTab?: 'sessions' | 'judgment' | 'documents' | 'details') => void;
  onOpenFeesModal: (c: LegalCase) => void;
  onEditCase: (c: LegalCase) => void;
  onDeleteCase: (caseId: string) => void;
  onAddNewCase: () => void;
  onAddCaseForClient?: (client: { clientName: string; clientPhone?: string; clientAddress?: string }) => void;
}

export const CasesListView: React.FC<CasesListViewProps> = ({
  cases,
  onOpenCaseDetail,
  onOpenFeesModal,
  onEditCase,
  onDeleteCase,
  onAddNewCase,
  onAddCaseForClient,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedFeeFilter, setSelectedFeeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'nextSession' | 'newest' | 'remainingFees'>('nextSession');

  // Filtered & sorted cases
  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesClient = c.clientName?.toLowerCase().includes(query);
        const matchesCaseNo = c.caseNumber?.toLowerCase().includes(query);
        const matchesCourt = c.courtName?.toLowerCase().includes(query);
        const matchesChamber = c.chamberNumber?.toLowerCase().includes(query);
        const matchesOpponent = c.opponentName?.toLowerCase().includes(query);
        const matchesNotes = c.notes?.toLowerCase().includes(query);
        const matchesVerdict = c.finalJudgment?.verdictText?.toLowerCase().includes(query);

        if (!matchesClient && !matchesCaseNo && !matchesCourt && !matchesChamber && !matchesOpponent && !matchesNotes && !matchesVerdict) {
          return false;
        }
      }

      // Case type filter
      if (selectedType !== 'all' && c.caseType !== selectedType) {
        return false;
      }

      // Case status filter
      if (selectedStatus !== 'all' && c.status !== selectedStatus) {
        return false;
      }

      // Fees status filter
      if (selectedFeeFilter !== 'all') {
        const fees = calculateCaseFees(c.fees);
        if (selectedFeeFilter === 'has_remaining' && fees.remaining <= 0) {
          return false;
        }
        if (selectedFeeFilter === 'fully_paid' && fees.remaining > 0) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'nextSession') {
        if (!a.nextSessionDate) return 1;
        if (!b.nextSessionDate) return -1;
        return a.nextSessionDate.localeCompare(b.nextSessionDate);
      }
      if (sortBy === 'remainingFees') {
        const remA = calculateCaseFees(a.fees).remaining;
        const remB = calculateCaseFees(b.fees).remaining;
        return remB - remA;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [cases, searchTerm, selectedType, selectedStatus, selectedFeeFilter, sortBy]);

  const caseTypesList: CaseType[] = [
    'مدني',
    'جنائي (جنح / جنايات)',
    'تجاري',
    'أحوال شخصية (أسرة)',
    'إداري (مجلس الدولة)',
    'عمالي',
    'إيجارات',
    'تعويضات',
    'اقتصادي',
  ];

  return (
    <div className="space-y-4 sm:space-y-5 pb-20">
      {/* Top Search & Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <Scale className="w-5 h-5 text-amber-400" />
              أرشيف القضايا والملفات السابقة
            </h2>
            <p className="text-xs text-slate-400">
              البحث المتقدم بالاسم، رقم القضية، المحكمة، الدائرة، أو نص الحكم
            </p>
          </div>
          <button
            onClick={onAddNewCase}
            className="flex items-center gap-2 text-xs font-bold px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20"
          >
            <Plus className="w-4 h-4 text-slate-950 stroke-[2.5]" />
            <span>قيد قضية جديدة</span>
          </button>
        </div>

        {/* Search input with fast instant response */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ابحث باسم الموكل، رقم الدعوى، المحكمة، الدائرة، الخصم..."
            className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pr-10 pl-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute left-3 top-2.5 text-xs text-slate-400 hover:text-white"
            >
              مسح
            </button>
          )}
        </div>

        {/* Filter dropdowns and sort options */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">نوع الدعوى</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs focus:outline-none focus:border-amber-500"
            >
              <option value="all">جميع الأنواع</option>
              {caseTypesList.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">حالة الدعوى</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs focus:outline-none focus:border-amber-500"
            >
              <option value="all">جميع الحالات</option>
              <option value="active">قيد التداول</option>
              <option value="postponed">مؤجلة</option>
              <option value="reserved_judgment">محجوزة للحكم</option>
              <option value="decided">صدر حكم نهائي</option>
              <option value="archived">مؤرشفة</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">موقف الأتعاب</label>
            <select
              value={selectedFeeFilter}
              onChange={(e) => setSelectedFeeFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs focus:outline-none focus:border-amber-500"
            >
              <option value="all">جميع الحسابات</option>
              <option value="has_remaining">متبقي أتعاب مستحقة</option>
              <option value="fully_paid">مسدد بالكامل</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">الترتيب</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs focus:outline-none focus:border-amber-500"
            >
              <option value="nextSession">أقرب موعد جلسة</option>
              <option value="remainingFees">الأعلى في باقي الأتعاب</option>
              <option value="newest">الأحدث قيداً</option>
            </select>
          </div>
        </div>

        {/* Counter & Active filter reset */}
        <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
          <span>نتائج البحث: {filteredCases.length} من إجمالي {cases.length} ملف</span>
          {(searchTerm || selectedType !== 'all' || selectedStatus !== 'all' || selectedFeeFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedType('all');
                setSelectedStatus('all');
                setSelectedFeeFilter('all');
              }}
              className="text-amber-400 font-bold hover:underline"
            >
              إعادة ضبط الفلاتر
            </button>
          )}
        </div>
      </div>

      {/* Cases Grid / Cards */}
      {filteredCases.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 sm:p-12 text-center space-y-3">
          <Scale className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">لا توجد قضايا مطابقة للبحث أو الفلتر</h3>
          <p className="text-xs text-slate-400">جرب تغيير كلمات البحث أو إعادة ضبط خيارات التصفية.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {filteredCases.map((c) => {
            const feeSummary = calculateCaseFees(c.fees);
            return (
              <div
                key={c.id}
                onClick={() => onOpenCaseDetail(c)}
                className="group bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-amber-500/40 rounded-2xl p-4 sm:p-5 transition-all shadow-md cursor-pointer flex flex-col justify-between"
              >
                <div>
                  {/* Top Header */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-black text-amber-300 bg-amber-950/40 border border-amber-800/40 px-2 py-0.5 rounded-lg">
                        {c.caseNumber}
                      </span>
                      <span className="text-[11px] text-slate-300 bg-slate-800 px-2 py-0.5 rounded-lg">
                        {c.caseType}
                      </span>
                    </div>

                    {/* Status Badge */}
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                      c.status === 'decided'
                        ? 'bg-purple-950/40 text-purple-300 border-purple-700/50'
                        : c.status === 'postponed'
                        ? 'bg-amber-950/40 text-amber-300 border-amber-700/50'
                        : 'bg-emerald-950/40 text-emerald-300 border-emerald-700/50'
                    }`}>
                      {c.status === 'decided' ? 'صدر حكم' : c.status === 'postponed' ? 'مؤجلة' : 'قيد النظر'}
                    </span>
                  </div>

                  {/* Client & Opponent */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mt-1">
                    <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors">
                      {c.clientName}
                    </h3>
                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      {cases.filter(item => item.clientName?.trim() === c.clientName?.trim()).length > 1 && (
                        <button
                          onClick={() => setSearchTerm(c.clientName)}
                          title="عرض جميع دعاوى هذا الموكل"
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-950/60 text-cyan-300 border border-cyan-700/50 hover:bg-cyan-900/60 transition-colors"
                        >
                          له {cases.filter(item => item.clientName?.trim() === c.clientName?.trim()).length} دعاوى
                        </button>
                      )}
                      {onAddCaseForClient && (
                        <button
                          onClick={() => onAddCaseForClient({ clientName: c.clientName, clientPhone: c.clientPhone, clientAddress: c.clientAddress })}
                          title="تسجيل دعوى جديدة لهذا الموكل"
                          className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 border border-slate-700 transition-all flex items-center gap-1"
                        >
                          <Plus className="w-2.5 h-2.5" />
                          <span>دعوى ثانية</span>
                        </button>
                      )}
                    </div>
                  </div>
                  {c.opponentName && (
                    <p className="text-xs text-slate-400 mt-0.5">
                      ضد: <span className="text-slate-300">{c.opponentName}</span>
                    </p>
                  )}

                  {/* Court, Chamber & Location */}
                  <div className="mt-3 space-y-1 text-xs text-slate-300 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/70">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="font-semibold">{c.courtName}</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-400 text-[11px]">
                      <span>الدائرة: <strong className="text-slate-200">{c.chamberNumber}</strong></span>
                      <span>•</span>
                      <span>مكان الانعقاد: <strong className="text-slate-200">{c.hallLocation || 'قاعة المحكمة'}</strong></span>
                    </div>
                  </div>

                  {/* Next session or Judgment */}
                  {c.status === 'decided' && c.finalJudgment ? (
                    <div className="mt-2.5 bg-purple-950/20 border border-purple-800/40 rounded-xl p-2.5 text-xs">
                      <div className="flex items-center gap-1.5 text-purple-300 font-bold mb-1">
                        <Gavel className="w-3.5 h-3.5 text-purple-400" />
                        <span>الحكم الصادر بتاريخ: {c.finalJudgment.judgmentDate}</span>
                      </div>
                      <p className="text-slate-300 line-clamp-2 text-[11px] font-serif leading-relaxed">
                        "{c.finalJudgment.verdictText}"
                      </p>
                    </div>
                  ) : c.nextSessionDate ? (
                    <div className="mt-2.5 bg-slate-800/60 border border-slate-700/60 rounded-xl p-2.5 text-xs flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-amber-400" />
                        <span className="text-slate-300">الجلسة القادمة:</span>
                        <strong className="text-amber-300 font-bold">{c.nextSessionDate}</strong>
                      </div>
                      {c.sessions && c.sessions.length > 0 && (
                        <span className="text-[10px] text-slate-400">
                          ({c.sessions.length} جلسة سابقة)
                        </span>
                      )}
                    </div>
                  ) : null}
                </div>

                {/* Bottom Actions Bar */}
                <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2" onClick={(e) => e.stopPropagation()}>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {/* Dedicated Client Fees Button (كما طلب المستخدم خصيصاً) */}
                    <button
                      onClick={() => onOpenFeesModal(c)}
                      title="كتابة الأتعاب المتفق عليها وأقساط المدفوعات وبيان الباقي"
                      className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 transition-colors"
                    >
                      <Coins className="w-3.5 h-3.5" />
                      <span>
                        الأتعاب: باقي {formatCurrency(feeSummary.remaining, feeSummary.currency)}
                      </span>
                    </button>

                    {/* Dedicated PDF & Documents Button for this lawsuit (لكل دعوى) */}
                    <button
                      onClick={() => onOpenCaseDetail(c, 'documents')}
                      title="فتح وإضافة مستندات وملفات الـ PDF لهذه الدعوى"
                      className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-300 border border-rose-500/30 transition-colors"
                    >
                      <Paperclip className="w-3.5 h-3.5 text-rose-400" />
                      <span>
                        مستندات و PDF ({c.attachments?.length || 0})
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEditCase(c)}
                      title="تعديل بيانات القضية"
                      className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`هل أنت متأكد من حذف ملف القضية رقم ${c.caseNumber} للموكل ${c.clientName}؟`)) {
                          onDeleteCase(c.id);
                        }
                      }}
                      title="حذف القضية"
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onOpenCaseDetail(c)}
                      className="text-xs font-bold text-amber-400 hover:underline px-2 py-1"
                    >
                      التفاصيل ←
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
