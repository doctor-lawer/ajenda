import React, { useState } from 'react';
import { 
  X, 
  FileEdit, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Plus,
  Scale
} from 'lucide-react';
import { LegalCase, SessionRecord } from '../types';

interface QuickPostponeModalProps {
  legalCase: LegalCase | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedCase: LegalCase) => void;
}

const COMMON_POSTPONE_REASONS = [
  'التأجيل لإعادة الإعلان وعرض الصلح',
  'التأجيل لورود تقرير مكتب الخبراء',
  'التأجيل لتقديم المذكرات وحافظة المستندات',
  'التأجيل لسماع شهود الإثبات',
  'التأجيل للإطلاع والمرافعة الختامية',
  'حجز الدعوى للحكم مع التصريح بمذكرات',
  'التأجيل لضم المفردات أو المحاضر',
];

export const QuickPostponeModal: React.FC<QuickPostponeModalProps> = ({
  legalCase,
  isOpen,
  onClose,
  onSave,
}) => {
  if (!isOpen || !legalCase) return null;

  const [sessionDate, setSessionDate] = useState<string>(
    legalCase.nextSessionDate || new Date().toISOString().split('T')[0]
  );
  const [postponeReason, setPostponeReason] = useState<string>('التأجيل لتقديم المذكرات والمستندات');
  const [nextDate, setNextDate] = useState<string>(
    new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0] // default 2 weeks later
  );
  const [nextTime, setNextTime] = useState<string>('09:00');
  const [notes, setNotes] = useState<string>('');
  const [isReservedForJudgment, setIsReservedForJudgment] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const decisionText = isReservedForJudgment
      ? `قررت المحكمة حجز الدعوى للحكم لجلسة ${nextDate} مع التصريح بتقديم مذكرات دفاع.`
      : `تأجيل نظر الدعوى لجلسة ${nextDate} لسبب: ${postponeReason}. ${notes ? `ملاحظات: ${notes}` : ''}`;

    const newSessionRecord: SessionRecord = {
      id: `sess-${Date.now()}`,
      date: sessionDate,
      time: legalCase.nextSessionTime,
      purpose: legalCase.nextSessionPurpose || 'جلسة المرافعة',
      decisionOrNotes: decisionText,
      postponeReason: isReservedForJudgment ? 'حجز الدعوى للحكم' : postponeReason,
      completed: true,
      createdAt: new Date().toISOString(),
    };

    const updatedSessions = [newSessionRecord, ...(legalCase.sessions || [])];

    const updatedCase: LegalCase = {
      ...legalCase,
      sessions: updatedSessions,
      status: isReservedForJudgment ? 'reserved_judgment' : 'postponed',
      nextSessionDate: nextDate,
      nextSessionTime: nextTime,
      nextSessionPurpose: isReservedForJudgment ? 'جلسة النطق بالحكم' : `تأجيل لـ: ${postponeReason}`,
      updatedAt: new Date().toISOString(),
    };

    onSave(updatedCase);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-950/60 via-slate-900 to-slate-900 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <FileEdit className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                تسجيل قرار الجلسة والتأجيل
              </h3>
              <p className="text-xs text-slate-400">
                القضية {legalCase.caseNumber} • الموكل: {legalCase.clientName}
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
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-xs text-slate-300 flex justify-between items-center">
            <span>تاريخ الجلسة المنعقدة: <strong>{sessionDate}</strong></span>
            <span>{legalCase.courtName} - الدائرة {legalCase.chamberNumber}</span>
          </div>

          {/* Reserved for Judgment Toggle */}
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-purple-950/30 border border-purple-800/40">
            <input
              type="checkbox"
              id="reservedCheck"
              checked={isReservedForJudgment}
              onChange={(e) => setIsReservedForJudgment(e.target.checked)}
              className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 border-slate-700 bg-slate-900"
            />
            <label htmlFor="reservedCheck" className="text-xs text-purple-200 font-bold cursor-pointer">
              تم حجز الدعوى للحكم (صدور القرار النهائي في الجلسة القادمة)
            </label>
          </div>

          {!isReservedForJudgment && (
            <div className="space-y-2">
              <label className="text-xs text-slate-300 font-bold block">
                سبب التأجيل (اختر سبباً شائعاً أو اكتب سبباً مخصصاً):
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {COMMON_POSTPONE_REASONS.map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setPostponeReason(reason)}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors ${
                      postponeReason === reason
                        ? 'bg-amber-500 text-slate-950 font-bold border-amber-400'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                value={postponeReason}
                onChange={(e) => setPostponeReason(e.target.value)}
                placeholder="اكتب سبب التأجيل..."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          )}

          {/* Next Deferred Session Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-800/40 p-3 rounded-xl border border-slate-800">
            <div>
              <label className="text-[11px] text-amber-300 block mb-1 font-bold">
                تاريخ الجلسة القادمة المؤجل إليها *
              </label>
              <input
                type="date"
                required
                value={nextDate}
                onChange={(e) => setNextDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-300 block mb-1">
                توقيت الجلسة القادمة
              </label>
              <input
                type="time"
                value={nextTime}
                onChange={(e) => setNextTime(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Detailed lawyer notes */}
          <div>
            <label className="text-[11px] text-slate-300 block mb-1">
              ملاحظات وتفاصيل الجلسة للرجوع إليها مستقبلاً
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: حضر محامي الخصم وطلب أجل للإطلاع، وقدمنا مذكرة بدفاعنا مكونة من 3 صفحات..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20"
            >
              حفظ القرار وتحديث الموعد القادم
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
