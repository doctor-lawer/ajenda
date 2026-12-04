import React, { useState } from 'react';
import { 
  Calendar, 
  MapPin, 
  Clock, 
  Printer, 
  Volume2, 
  Coins, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  Scale, 
  CheckCircle2, 
  FileEdit,
  Phone,
  AlertCircle,
  Paperclip
} from 'lucide-react';
import { LegalCase } from '../types';
import { formatArabicDate } from '../utils/notificationEngine';
import { playJudicialChime, speakArabicAlert } from '../utils/audioAlerts';
import { calculateCaseFees, formatCurrency } from '../utils/finance';

interface TodayDocketViewProps {
  cases: LegalCase[];
  onOpenCaseDetail: (c: LegalCase, initialTab?: 'sessions' | 'judgment' | 'documents' | 'details') => void;
  onOpenFeesModal: (c: LegalCase) => void;
  onAddNewCase: () => void;
  onQuickPostpone: (c: LegalCase) => void;
}

export const TodayDocketView: React.FC<TodayDocketViewProps> = ({
  cases,
  onOpenCaseDetail,
  onOpenFeesModal,
  onAddNewCase,
  onQuickPostpone,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const afterTomorrowStr = new Date(Date.now() + 172800000).toISOString().split('T')[0];

  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  // Filter cases scheduled for the selected date
  const docketCases = cases.filter(
    (c) => c.nextSessionDate === selectedDate && c.status !== 'decided' && c.status !== 'archived'
  );

  const handlePrintDocket = () => {
    window.print();
  };

  const handleSpeakSession = (c: LegalCase, e: React.MouseEvent) => {
    e.stopPropagation();
    playJudicialChime(0.6);
    speakArabicAlert(
      `جلسة القضية رقم ${c.caseNumber}، للموكل ${c.clientName}. المحكمة: ${c.courtName}، الدائرة: ${c.chamberNumber}، مكان الانعقاد: ${c.hallLocation || 'المحددة'}. الغرض: ${c.nextSessionPurpose || 'متابعة الرول'}.`
    );
  };

  const handleSpeakAllToday = () => {
    if (docketCases.length === 0) {
      speakArabicAlert('لا توجد جلسات مجدولة في هذا التاريخ.');
      return;
    }
    playJudicialChime(0.7);
    const countText = `لديك ${docketCases.length} جلسات في رول هذا اليوم. الجلسة الأولى للموكل ${docketCases[0].clientName} أمام ${docketCases[0].courtName}.`;
    speakArabicAlert(countText);
  };

  return (
    <div className="space-y-4 sm:space-y-6 pb-20">
      {/* Date navigation bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-lg space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-amber-400 block mb-0.5">
              رول الجلسات والمواعيد القضائية اليومية
            </span>
            <h2 className="text-base sm:text-xl font-black text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-400" />
              {formatArabicDate(selectedDate)}
            </h2>
          </div>

          {/* Quick Date Presets */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setSelectedDate(todayStr)}
              className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all ${
                selectedDate === todayStr
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              جلسات اليوم
            </button>
            <button
              onClick={() => setSelectedDate(tomorrowStr)}
              className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all ${
                selectedDate === tomorrowStr
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              جلسات الغد
            </button>
            <button
              onClick={() => setSelectedDate(afterTomorrowStr)}
              className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all ${
                selectedDate === afterTomorrowStr
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              بعد يومين
            </button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-slate-800 text-slate-200 border border-slate-700 text-xs px-2.5 py-1.5 rounded-xl focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Action strip: Voice read-out & Print Docket */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="bg-slate-800 text-amber-300 font-bold px-2.5 py-1 rounded-lg border border-slate-700">
              عدد الجلسات: {docketCases.length}
            </span>
            {docketCases.length > 0 && (
              <span className="text-slate-400 hidden sm:inline">
                • رتب أولويات حضور المحاكم وقاعات الانعقاد
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSpeakAllToday}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>قراءة الرول صوتياً</span>
            </button>
            <button
              onClick={handlePrintDocket}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة رول الجلسات</span>
            </button>
          </div>
        </div>
      </div>

      {/* DOCKET SESSIONS LIST */}
      {docketCases.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 sm:p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center mx-auto text-slate-500">
            <Scale className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white">
              لا توجد جلسات مجدولة في هذا التاريخ ({selectedDate})
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              يمكنك قيد قضية جديدة أو اختيار تاريخ آخر للاطلاع على الجلسات السابقة والقادمة.
            </p>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={onAddNewCase}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>قيد قضية جديدة</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {docketCases.map((c, index) => {
            const feeSummary = calculateCaseFees(c.fees);
            return (
              <div
                key={c.id}
                onClick={() => onOpenCaseDetail(c)}
                className="group bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-amber-500/40 rounded-2xl p-4 sm:p-5 transition-all shadow-md cursor-pointer relative"
              >
                {/* Docket item number indicator */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 flex items-center justify-center font-black text-sm shrink-0">
                      #{index + 1}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-xs font-black text-white px-2.5 py-0.5 rounded-lg bg-slate-800 border border-slate-700">
                          القضية رقم: {c.caseNumber}
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
                          {c.caseType}
                        </span>
                        {c.nextSessionTime && (
                          <span className="flex items-center gap-1 text-[11px] text-slate-300 bg-slate-800 px-2 py-0.5 rounded-md">
                            <Clock className="w-3 h-3 text-amber-400" />
                            {c.nextSessionTime}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-slate-100 group-hover:text-amber-300 transition-colors">
                        الموكل: {c.clientName}
                      </h3>
                      {c.opponentName && (
                        <p className="text-xs text-slate-400">
                          ضد: <span className="text-slate-300">{c.opponentName}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Audio & Quick action buttons */}
                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={(e) => handleSpeakSession(c, e)}
                      title="استماع لتنبيه الجلسة صوتياً"
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 transition-colors"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    {c.clientPhone && (
                      <a
                        href={`tel:${c.clientPhone}`}
                        title="اتصال بالموكل"
                        className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 transition-colors"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Court and location details bar */}
                <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="text-slate-400">المحكمة:</span>
                    <strong className="text-white truncate">{c.courtName}</strong>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <span className="text-slate-400">الدائرة:</span>
                    <strong className="text-white">{c.chamberNumber}</strong>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <span className="text-slate-400">مكان الانعقاد:</span>
                    <strong className="text-white">{c.hallLocation || 'قاعة المحكمة'}</strong>
                  </div>
                </div>

                {/* Purpose of session */}
                {c.nextSessionPurpose && (
                  <div className="mt-2.5 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 text-xs text-slate-300 flex items-start gap-2">
                    <span className="text-amber-400 font-bold shrink-0">الغرض من الجلسة:</span>
                    <span>{c.nextSessionPurpose}</span>
                  </div>
                )}

                {/* Bottom Bar: Fees Button and Quick Postpone/Decision button */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/60" onClick={(e) => e.stopPropagation()}>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {/* Dedicated Fees Button for this client */}
                    <button
                      onClick={() => onOpenFeesModal(c)}
                      className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors"
                    >
                      <Coins className="w-3.5 h-3.5" />
                      <span>أتعاب الموكل: باقي {formatCurrency(feeSummary.remaining, feeSummary.currency)}</span>
                    </button>

                    {/* Dedicated PDF & Documents Button for this lawsuit */}
                    <button
                      onClick={() => onOpenCaseDetail(c, 'documents')}
                      title="فتح وإرفاق مستندات وملفات الـ PDF لهذه الدعوى"
                      className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-300 border border-rose-500/30 transition-colors"
                    >
                      <Paperclip className="w-3.5 h-3.5 text-rose-400" />
                      <span>مستندات و PDF ({c.attachments?.length || 0})</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onQuickPostpone(c)}
                      className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                    >
                      <FileEdit className="w-3.5 h-3.5 text-amber-400" />
                      <span>تسجيل قرار الجلسة / التأجيل</span>
                    </button>
                    <button
                      onClick={() => onOpenCaseDetail(c)}
                      className="text-xs font-bold text-amber-400 hover:underline px-2 py-1"
                    >
                      عرض الملف الكامل ←
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Printable Court Docket Template (Hidden on screen, shown when printing) */}
      <div className="print-only hidden p-8 text-black bg-white">
        <div className="text-center border-b-2 border-black pb-4 mb-4">
          <h1 className="text-2xl font-black">رول الجلسات القضائية اليومي للمحامي</h1>
          <p className="text-base font-bold mt-1">
            تاريخ الانعقاد: {formatArabicDate(selectedDate)} ({selectedDate})
          </p>
        </div>
        <table className="w-full text-right border-collapse border border-black text-sm">
          <thead>
            <tr className="bg-gray-200">
              <th className="border border-black p-2 w-12 text-center">م</th>
              <th className="border border-black p-2">رقم القضية</th>
              <th className="border border-black p-2">اسم الموكل</th>
              <th className="border border-black p-2">المحكمة والدائرة</th>
              <th className="border border-black p-2">مكان الانعقاد / القاعة</th>
              <th className="border border-black p-2">الغرض من الجلسة</th>
              <th className="border border-black p-2">القرار المتخذ / ملاحظات</th>
            </tr>
          </thead>
          <tbody>
            {docketCases.map((c, idx) => (
              <tr key={c.id}>
                <td className="border border-black p-2 text-center font-bold">{idx + 1}</td>
                <td className="border border-black p-2 font-bold">{c.caseNumber}</td>
                <td className="border border-black p-2 font-bold">{c.clientName}</td>
                <td className="border border-black p-2">{c.courtName} - الدائرة {c.chamberNumber}</td>
                <td className="border border-black p-2">{c.hallLocation || 'قاعة المحكمة'}</td>
                <td className="border border-black p-2">{c.nextSessionPurpose || 'مرافعة'}</td>
                <td className="border border-black p-2 h-12"></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
