import React, { useState } from 'react';
import { 
  Volume2, 
  Bell, 
  Calendar, 
  Clock, 
  Scale, 
  CheckCircle2, 
  AlertCircle, 
  Radio, 
  Play, 
  Square,
  Sparkles
} from 'lucide-react';
import { LegalCase, SmartAlert } from '../types';
import { generateSmartAlertsForCases, formatArabicDate } from '../utils/notificationEngine';
import { playJudicialChime, speakArabicAlert, requestNotificationPermission } from '../utils/audioAlerts';

interface SmartAlertsViewProps {
  cases: LegalCase[];
  onOpenCaseDetail: (c: LegalCase) => void;
}

export const SmartAlertsView: React.FC<SmartAlertsViewProps> = ({
  cases,
  onOpenCaseDetail,
}) => {
  const [activeTypeFilter, setActiveTypeFilter] = useState<'all' | '2_days_before' | '1_day_before' | 'day_of_6am'>('all');
  const [isPlayingAlertId, setIsPlayingAlertId] = useState<string | null>(null);
  const [notificationGranted, setNotificationGranted] = useState<boolean>(
    'Notification' in window && Notification.permission === 'granted'
  );

  const alerts = generateSmartAlertsForCases(cases);

  const filteredAlerts = alerts.filter((a) => {
    if (activeTypeFilter === 'all') return true;
    return a.alertType === activeTypeFilter;
  });

  const handlePlayVoice = (alert: SmartAlert) => {
    setIsPlayingAlertId(alert.id);
    playJudicialChime(0.7);
    speakArabicAlert(alert.spokenText, () => {
      setIsPlayingAlertId(null);
    });
  };

  const handleEnableSystemNotifications = async () => {
    const granted = await requestNotificationPermission();
    setNotificationGranted(granted);
    if (granted) {
      alert('تم تفعيل إشعارات المتصفح بنجاح! ستصلك التنبيهات حتى أثناء استخدام تطبيقات أخرى.');
    } else {
      alert('يرجى السماح بالإشعارات من إعدادات المتصفح.');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 pb-20">
      {/* Intro Header Card */}
      <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/30 rounded-2xl p-4 sm:p-5 shadow-lg space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/40">
              <Volume2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                نظام التنبيهات الصوتية الذكية
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">
                  3 مستويات ذكية
                </span>
              </h2>
              <p className="text-xs text-slate-300">
                برمجة تلقائية لمواعيد التنبيه القضائي: قبل يومين • قبل يوم • يوم الجلسة بالسادسة صباحاً
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!notificationGranted ? (
              <button
                onClick={handleEnableSystemNotifications}
                className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors shadow"
              >
                <Bell className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>تفعيل إشعارات الهاتف / المتصفح</span>
              </button>
            ) : (
              <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-800/40 px-3 py-1.5 rounded-xl">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>الإشعارات مفعلة</span>
              </span>
            )}
          </div>
        </div>

        {/* The 3 Alert Tier Description Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 text-amber-400 font-bold">
              <Radio className="w-3.5 h-3.5" />
              <span>1. قبل الموعد بيومين</span>
            </div>
            <p className="text-slate-400 text-[11px]">
              تذكير مبكر لتجهيز حافظة المستندات ومذكرات الدفاع والمستندات المطلوبة.
            </p>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 text-cyan-400 font-bold">
              <Radio className="w-3.5 h-3.5" />
              <span>2. قبل الموعد بيوم</span>
            </div>
            <p className="text-slate-400 text-[11px]">
              تنبيه هام نهائي للتحقق من قاعة المحكمة والدائرة وتنسيق حضور الشهود أو الموكل.
            </p>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
              <Radio className="w-3.5 h-3.5" />
              <span>3. يوم العمل في السادسة صباحاً</span>
            </div>
            <p className="text-slate-400 text-[11px]">
              تنبيه صباحي باكر (06:00 ص) لافتتاح الرول والانطلاق إلى المحكمة بموعد محدد.
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <button
          onClick={() => setActiveTypeFilter('all')}
          className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition-colors ${
            activeTypeFilter === 'all'
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
          }`}
        >
          جميع التنبيهات ({alerts.length})
        </button>
        <button
          onClick={() => setActiveTypeFilter('2_days_before')}
          className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition-colors ${
            activeTypeFilter === '2_days_before'
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
          }`}
        >
          قبل الموعد بيومين
        </button>
        <button
          onClick={() => setActiveTypeFilter('1_day_before')}
          className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition-colors ${
            activeTypeFilter === '1_day_before'
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
          }`}
        >
          قبل الموعد بيوم
        </button>
        <button
          onClick={() => setActiveTypeFilter('day_of_6am')}
          className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition-colors ${
            activeTypeFilter === 'day_of_6am'
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
          }`}
        >
          يوم العمل (السادسة صباحاً)
        </button>
      </div>

      {/* Alerts List */}
      {filteredAlerts.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
          <Volume2 className="w-10 h-10 mx-auto text-slate-600 mb-2" />
          <p className="text-xs">لا توجد تنبيهات نشطة في هذا التصنيف حالياً.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAlerts.map((alert) => {
            const isPlaying = isPlayingAlertId === alert.id;
            const targetCase = cases.find((c) => c.id === alert.caseId);

            return (
              <div
                key={alert.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 sm:p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                      alert.alertType === '2_days_before'
                        ? 'bg-amber-950/40 text-amber-300 border-amber-800/40'
                        : alert.alertType === '1_day_before'
                        ? 'bg-cyan-950/40 text-cyan-300 border-cyan-800/40'
                        : 'bg-emerald-950/40 text-emerald-300 border-emerald-800/40'
                    }`}>
                      {alert.alertType === '2_days_before'
                        ? 'مستوى 1: قبل الموعد بيومين'
                        : alert.alertType === '1_day_before'
                        ? 'مستوى 2: قبل الموعد بيوم'
                        : 'مستوى 3: يوم الجلسة (6:00 ص)'}
                    </span>
                    <span className="text-xs font-black text-white bg-slate-800 px-2 py-0.5 rounded">
                      {alert.caseNumber}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-white">
                    {alert.title}
                  </h3>

                  <p className="text-xs text-slate-300 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800 leading-relaxed">
                    {alert.message}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" />
                      تاريخ الجلسة: {formatArabicDate(alert.sessionDate)}
                    </span>
                    <span>•</span>
                    <span>المحكمة: {alert.courtName} (الدائرة {alert.chamberNumber})</span>
                  </div>
                </div>

                {/* Right: Audio Trigger & Case jump */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  <button
                    onClick={() => handlePlayVoice(alert)}
                    disabled={isPlaying}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
                      isPlaying
                        ? 'bg-amber-400 text-slate-950 animate-pulse'
                        : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 active:scale-95'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{isPlaying ? 'جارٍ النطق الصوتي...' : 'استماع للتنبيه الآن'}</span>
                  </button>

                  {targetCase && (
                    <button
                      onClick={() => onOpenCaseDetail(targetCase)}
                      className="text-xs text-slate-400 hover:text-white font-medium hover:underline"
                    >
                      فتح ملف القضية ←
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
