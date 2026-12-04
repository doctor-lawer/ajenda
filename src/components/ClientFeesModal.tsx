import React, { useState } from 'react';
import { 
  X, 
  Coins, 
  Plus, 
  Trash2, 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  Printer, 
  Wallet,
  Receipt
} from 'lucide-react';
import { LegalCase, FeeInstallment } from '../types';
import { calculateCaseFees, formatCurrency } from '../utils/finance';

interface ClientFeesModalProps {
  legalCase: LegalCase;
  isOpen: boolean;
  onClose: () => void;
  onUpdateCase: (updatedCase: LegalCase) => void;
}

export const ClientFeesModal: React.FC<ClientFeesModalProps> = ({
  legalCase,
  isOpen,
  onClose,
  onUpdateCase,
}) => {
  if (!isOpen) return null;

  const currentFees = legalCase.fees || {
    totalAgreed: 0,
    currency: 'ج.م',
    installments: [],
    notes: '',
  };

  const [totalAgreed, setTotalAgreed] = useState<number>(currentFees.totalAgreed || 0);
  const [currency, setCurrency] = useState<string>(currentFees.currency || 'ج.م');
  const [feeNotes, setFeeNotes] = useState<string>(currentFees.notes || '');
  const [installments, setInstallments] = useState<FeeInstallment[]>(currentFees.installments || []);

  // New installment form state
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [instDate, setInstDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [instAmount, setInstAmount] = useState<string>('');
  const [instMethod, setInstMethod] = useState<'نقدي' | 'تحويل بنكي' | 'شيك' | 'إنستاباي' | 'أخرى'>('نقدي');
  const [instReceipt, setInstReceipt] = useState<string>('');
  const [instNote, setInstNote] = useState<string>('');

  const summary = calculateCaseFees({
    totalAgreed,
    currency,
    installments,
    notes: feeNotes,
  });

  const handleAddInstallment = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(instAmount);
    if (!amountNum || amountNum <= 0) return;

    const newInst: FeeInstallment = {
      id: `inst-${Date.now()}`,
      date: instDate,
      amount: amountNum,
      paymentMethod: instMethod,
      receiptNumber: instReceipt.trim() || undefined,
      notes: instNote.trim() || undefined,
    };

    const updatedInstallments = [newInst, ...installments];
    setInstallments(updatedInstallments);

    // Reset form
    setInstAmount('');
    setInstReceipt('');
    setInstNote('');
    setShowAddForm(false);

    // Save immediately
    const updatedCase: LegalCase = {
      ...legalCase,
      fees: {
        totalAgreed,
        currency,
        installments: updatedInstallments,
        notes: feeNotes,
      },
      updatedAt: new Date().toISOString(),
    };
    onUpdateCase(updatedCase);
  };

  const handleDeleteInstallment = (id: string) => {
    if (!window.confirm('هل تريد بالتأكيد حذف هذه الدفعة من سجل الأتعاب؟')) return;
    const updatedInstallments = installments.filter(item => item.id !== id);
    setInstallments(updatedInstallments);

    const updatedCase: LegalCase = {
      ...legalCase,
      fees: {
        totalAgreed,
        currency,
        installments: updatedInstallments,
        notes: feeNotes,
      },
      updatedAt: new Date().toISOString(),
    };
    onUpdateCase(updatedCase);
  };

  const handleSaveMainFees = () => {
    const updatedCase: LegalCase = {
      ...legalCase,
      fees: {
        totalAgreed: Number(totalAgreed) || 0,
        currency,
        installments,
        notes: feeNotes,
      },
      updatedAt: new Date().toISOString(),
    };
    onUpdateCase(updatedCase);
    onClose();
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-950/60 via-slate-900 to-slate-900 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                سجل أتعاب الموكل: {legalCase.clientName}
              </h3>
              <p className="text-xs text-slate-400">
                القضية: {legalCase.caseNumber} • {legalCase.courtName}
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

        {/* Modal Body */}
        <div className="p-4 sm:p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Main Financial Balance Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3.5">
              <span className="text-xs text-slate-400 block mb-1">الأتعاب المتفق عليها</span>
              <div className="text-xl font-black text-amber-300">
                {formatCurrency(summary.totalAgreed, summary.currency)}
              </div>
            </div>

            <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3.5">
              <span className="text-xs text-emerald-400 block mb-1">إجمالي المدفوع (المسدد)</span>
              <div className="text-xl font-black text-emerald-300">
                {formatCurrency(summary.totalPaid, summary.currency)}
              </div>
            </div>

            <div className={`border rounded-xl p-3.5 ${
              summary.remaining > 0 
                ? 'bg-rose-950/20 border-rose-800/40 text-rose-300' 
                : 'bg-emerald-950/20 border-emerald-800/40 text-emerald-300'
            }`}>
              <span className="text-xs text-slate-400 block mb-1">بيان الباقي (المتبقي)</span>
              <div className="text-xl font-black">
                {formatCurrency(summary.remaining, summary.currency)}
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="text-slate-300 font-medium">نسبة التحصيل:</span>
              <span className={`font-bold ${summary.isFullyPaid ? 'text-emerald-400' : 'text-amber-400'}`}>
                {summary.paymentPercent}% {summary.isFullyPaid ? '(مسدد بالكامل)' : `(متبقي ${formatCurrency(summary.remaining, summary.currency)})`}
              </span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2.5 overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 rounded-full ${
                  summary.isFullyPaid ? 'bg-emerald-500' : 'bg-gradient-to-r from-amber-500 to-emerald-500'
                }`}
                style={{ width: `${summary.paymentPercent}%` }}
              ></div>
            </div>
          </div>

          {/* Agreed Fees Settings */}
          <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs sm:text-sm font-bold text-slate-200 flex items-center gap-2">
                <Wallet className="w-4 h-4 text-amber-400" />
                تعديل الأتعاب المتفق عليها والاتفاق
              </h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-2">
                <label className="text-[11px] text-slate-400 block mb-1">المبلغ الإجمالي المتفق عليه</label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    value={totalAgreed}
                    onChange={(e) => setTotalAgreed(Number(e.target.value) || 0)}
                    placeholder="مثال: 25000"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                  <span className="absolute left-3 top-2 text-xs text-slate-400 font-bold">
                    {currency}
                  </span>
                </div>
              </div>
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">العملة</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="ج.م">ج.م (جنيه مصري)</option>
                  <option value="ر.س">ر.س (ريال سعودي)</option>
                  <option value="د.إ">د.إ (درهم إماراتي)</option>
                  <option value="د.ك">د.ك (دينار كويتي)</option>
                  <option value="$">$ (دولار)</option>
                  <option value="د.أ">د.أ (دينار أردني)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">ملاحظات وشروط الاتفاق</label>
              <input
                type="text"
                value={feeNotes}
                onChange={(e) => setFeeNotes(e.target.value)}
                placeholder="مثال: قسط أول عند رفع الدعوى، والباقي عند صدور الحكم الابتدائي"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Installments Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-400" />
                سجل أقساط المدفوعات المؤرخة ({installments.length})
              </h4>
              <button
                type="button"
                onClick={() => setShowAddForm(!showAddForm)}
                className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة قسط / دفعة</span>
              </button>
            </div>

            {/* Add Installment Form */}
            {showAddForm && (
              <form onSubmit={handleAddInstallment} className="bg-slate-800/90 border border-emerald-500/40 rounded-xl p-3.5 space-y-3 animate-fadeIn">
                <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" />
                  تسجيل دفعة / قسط جديد
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] text-slate-300 block mb-1">تاريخ الدفع *</label>
                    <input
                      type="date"
                      required
                      value={instDate}
                      onChange={(e) => setInstDate(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-300 block mb-1">مبلغ الدفعة *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={instAmount}
                      onChange={(e) => setInstAmount(e.target.value)}
                      placeholder="مثال: 5000"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-300 block mb-1">طريقة الدفع</label>
                    <select
                      value={instMethod}
                      onChange={(e) => setInstMethod(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="نقدي">نقدي</option>
                      <option value="تحويل بنكي">تحويل بنكي</option>
                      <option value="شيك">شيك بنكي</option>
                      <option value="إنستاباي">إنستاباي (InstaPay)</option>
                      <option value="أخرى">أخرى</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-300 block mb-1">رقم الإيصال / السند (اختياري)</label>
                    <input
                      type="text"
                      value={instReceipt}
                      onChange={(e) => setInstReceipt(e.target.value)}
                      placeholder="مثال: إيصال رقم 204"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] text-slate-300 block mb-1">ملاحظات الدفعة</label>
                  <input
                    type="text"
                    value={instNote}
                    onChange={(e) => setInstNote(e.target.value)}
                    placeholder="مثال: قسط جلسة المرافعة، دفعة تحت الحساب"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-3 py-1.5 text-xs rounded-lg bg-slate-700 text-slate-300 hover:bg-slate-600"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white"
                  >
                    حفظ الدفعة
                  </button>
                </div>
              </form>
            )}

            {/* Installments List */}
            {installments.length === 0 ? (
              <div className="text-center py-6 border border-dashed border-slate-800 rounded-xl bg-slate-900/40">
                <Coins className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-400">لم يتم تسجيل أي أقساط أو دفعات لهذا الموكل حتى الآن.</p>
                <button
                  type="button"
                  onClick={() => setShowAddForm(true)}
                  className="mt-2 text-xs font-bold text-amber-400 hover:underline"
                >
                  + تسجيل أول قسط الآن
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {installments.map((inst, index) => (
                  <div
                    key={inst.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-800/70 border border-slate-700/60 hover:border-slate-600 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold text-xs">
                        #{installments.length - index}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">
                            {formatCurrency(inst.amount, currency)}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
                            {inst.paymentMethod}
                          </span>
                          {inst.receiptNumber && (
                            <span className="text-[10px] text-amber-300/80 bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-800/40">
                              {inst.receiptNumber}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            تاريخ الدفع: {inst.date}
                          </span>
                          {inst.notes && <span>• {inst.notes}</span>}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteInstallment(inst.id)}
                      title="حذف هذا القسط"
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-700 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-900 px-5 py-3 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={handlePrintReceipt}
            className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-slate-300" />
            <span>طباعة كشف أتعاب الموكل</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              إغلاق
            </button>
            <button
              onClick={handleSaveMainFees}
              className="px-5 py-2 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors shadow-md shadow-amber-500/20"
            >
              حفظ وتأكيد البيانات
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
