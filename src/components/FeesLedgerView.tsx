import React, { useState, useMemo } from 'react';
import { 
  Coins, 
  Wallet, 
  Receipt, 
  Search, 
  Printer, 
  ArrowUpRight, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  User,
  Plus
} from 'lucide-react';
import { LegalCase } from '../types';
import { calculateCaseFees, formatCurrency } from '../utils/finance';

interface FeesLedgerViewProps {
  cases: LegalCase[];
  onOpenFeesModal: (c: LegalCase) => void;
  onOpenCaseDetail: (c: LegalCase) => void;
}

export const FeesLedgerView: React.FC<FeesLedgerViewProps> = ({
  cases,
  onOpenFeesModal,
  onOpenCaseDetail,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unpaid' | 'paid'>('all');

  // Calculate totals
  const overallFinancials = useMemo(() => {
    let totalAgreed = 0;
    let totalPaid = 0;
    let totalRemaining = 0;

    cases.forEach((c) => {
      const summary = calculateCaseFees(c.fees);
      totalAgreed += summary.totalAgreed;
      totalPaid += summary.totalPaid;
      totalRemaining += summary.remaining;
    });

    const collectionRate = totalAgreed > 0 ? Math.round((totalPaid / totalAgreed) * 100) : 100;

    return {
      totalAgreed,
      totalPaid,
      totalRemaining,
      collectionRate,
    };
  }, [cases]);

  // Filter cases for the ledger
  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      const summary = calculateCaseFees(c.fees);

      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesClient = c.clientName?.toLowerCase().includes(query);
        const matchesCaseNo = c.caseNumber?.toLowerCase().includes(query);
        if (!matchesClient && !matchesCaseNo) return false;
      }

      if (statusFilter === 'unpaid' && summary.remaining <= 0) return false;
      if (statusFilter === 'paid' && summary.remaining > 0) return false;

      return true;
    });
  }, [cases, searchTerm, statusFilter]);

  const handlePrintLedger = () => {
    window.print();
  };

  return (
    <div className="space-y-4 sm:space-y-6 pb-20">
      {/* Top Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block mb-1">إجمالي الأتعاب المتفق عليها</span>
            <div className="text-xl sm:text-2xl font-black text-amber-300">
              {formatCurrency(overallFinancials.totalAgreed)}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">
              عبر {cases.length} ملف قضية
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center">
            <Coins className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex items-center justify-between">
          <div>
            <span className="text-xs text-emerald-400 block mb-1">إجمالي ما تم تحصيله (المسدد)</span>
            <div className="text-xl sm:text-2xl font-black text-emerald-300">
              {formatCurrency(overallFinancials.totalPaid)}
            </div>
            <span className="text-[11px] text-emerald-400/80 mt-1 block">
              نسبة التحصيل العامة: {overallFinancials.collectionRate}%
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex items-center justify-between">
          <div>
            <span className="text-xs text-rose-400 block mb-1">بيان إجمالي الباقي (المستحقات)</span>
            <div className="text-xl sm:text-2xl font-black text-rose-300">
              {formatCurrency(overallFinancials.totalRemaining)}
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">
              مطلوبة من الموكلين
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center">
            <Wallet className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <Receipt className="w-5 h-5 text-amber-400" />
              دفتر حسابات وأقساط أتعاب الموكلين
            </h2>
            <p className="text-xs text-slate-400">
              متابعة الأتعاب المتفق عليها والدفعات المؤرخة وبيان المتبقي لكل موكل
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintLedger}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة كشف الحسابات</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث باسم الموكل أو رقم القضية..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pr-9 pl-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setStatusFilter('all')}
              className={`text-xs px-3 py-2 rounded-xl font-bold transition-all ${
                statusFilter === 'all'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              الكل ({cases.length})
            </button>
            <button
              onClick={() => setStatusFilter('unpaid')}
              className={`text-xs px-3 py-2 rounded-xl font-bold transition-all ${
                statusFilter === 'unpaid'
                  ? 'bg-rose-500 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              متبقي مستحقات
            </button>
            <button
              onClick={() => setStatusFilter('paid')}
              className={`text-xs px-3 py-2 rounded-xl font-bold transition-all ${
                statusFilter === 'paid'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              مسدد بالكامل
            </button>
          </div>
        </div>
      </div>

      {/* Ledger Table / List */}
      <div className="space-y-3">
        {filteredCases.map((c) => {
          const fees = calculateCaseFees(c.fees);
          return (
            <div
              key={c.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-700 transition-colors"
            >
              {/* Left Client and Case Info */}
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-black text-white px-2 py-0.5 rounded-lg bg-slate-800 border border-slate-700">
                    {c.caseNumber}
                  </span>
                  <span className="text-[11px] text-amber-300 bg-amber-950/40 border border-amber-800/40 px-2 py-0.5 rounded-full">
                    {c.courtName}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-amber-400" />
                  {c.clientName}
                </h3>
                {c.clientPhone && (
                  <p className="text-xs text-slate-400">هاتف: {c.clientPhone}</p>
                )}
                {c.fees?.notes && (
                  <p className="text-xs text-slate-400 italic">اتفاق السداد: {c.fees.notes}</p>
                )}
              </div>

              {/* Middle Financial Stats */}
              <div className="grid grid-cols-3 gap-2 sm:gap-4 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 text-center shrink-0 min-w-[280px]">
                <div>
                  <span className="text-[10px] text-slate-400 block mb-0.5">المتفق عليه</span>
                  <span className="text-xs sm:text-sm font-bold text-slate-200">
                    {formatCurrency(fees.totalAgreed, fees.currency)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-emerald-400 block mb-0.5">المسدد ({fees.installmentsCount} دفعة)</span>
                  <span className="text-xs sm:text-sm font-bold text-emerald-300">
                    {formatCurrency(fees.totalPaid, fees.currency)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-rose-400 block mb-0.5">الباقي</span>
                  <span className={`text-xs sm:text-sm font-black ${fees.remaining > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {fees.remaining > 0 ? formatCurrency(fees.remaining, fees.currency) : 'خالص ✓'}
                  </span>
                </div>
              </div>

              {/* Right Action: Dedicated Button to write/view fees and installments */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onOpenFeesModal(c)}
                  className="w-full md:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all active:scale-95"
                >
                  <Coins className="w-4 h-4 stroke-[2.5]" />
                  <span>إدارة الأتعاب والأقساط</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Printable Financial Statement */}
      <div className="print-only hidden p-8 text-black bg-white">
        <div className="text-center border-b-2 border-black pb-4 mb-4">
          <h1 className="text-2xl font-black">كشف حساب أتعاب المحاماة والأقساط</h1>
          <p className="text-sm text-gray-700">تاريخ الطباعة: {new Date().toLocaleDateString('ar-EG')}</p>
        </div>
        <table className="w-full text-right border-collapse border border-black text-sm">
          <thead>
            <tr className="bg-gray-200">
              <th className="border border-black p-2">م</th>
              <th className="border border-black p-2">اسم الموكل</th>
              <th className="border border-black p-2">رقم القضية</th>
              <th className="border border-black p-2">الأتعاب المتفق عليها</th>
              <th className="border border-black p-2">المدفوع</th>
              <th className="border border-black p-2">الباقي (المتبقي)</th>
              <th className="border border-black p-2">عدد الدفعات</th>
            </tr>
          </thead>
          <tbody>
            {filteredCases.map((c, idx) => {
              const f = calculateCaseFees(c.fees);
              return (
                <tr key={c.id}>
                  <td className="border border-black p-2 text-center">{idx + 1}</td>
                  <td className="border border-black p-2 font-bold">{c.clientName}</td>
                  <td className="border border-black p-2">{c.caseNumber}</td>
                  <td className="border border-black p-2 font-bold">{f.totalAgreed}</td>
                  <td className="border border-black p-2 text-emerald-800">{f.totalPaid}</td>
                  <td className="border border-black p-2 font-black text-red-800">{f.remaining}</td>
                  <td className="border border-black p-2 text-center">{f.installmentsCount}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
