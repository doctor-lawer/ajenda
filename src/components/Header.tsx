import React, { useState, useEffect } from 'react';
import { 
  Scale, 
  Volume2, 
  Cloud, 
  CloudOff, 
  PlusCircle, 
  Bell, 
  RefreshCw,
  FileSpreadsheet,
  Smartphone,
  QrCode,
  BookOpen,
  Sparkles
} from 'lucide-react';
import { playJudicialChime, speakArabicAlert } from '../utils/audioAlerts';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  onOpenNewCase: () => void;
  onOpenAlerts: () => void;
  onOpenSync: () => void;
  onOpenMobileInstall?: () => void;
  onOpenLibrary?: () => void;
  onOpenAI?: () => void;
  unreadAlertsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenNewCase,
  onOpenAlerts,
  onOpenSync,
  onOpenMobileInstall,
  onOpenLibrary,
  onOpenAI,
  unreadAlertsCount,
}) => {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [isPlayingVoice, setIsPlayingVoice] = useState<boolean>(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleTestVoice = () => {
    setIsPlayingVoice(true);
    playJudicialChime(0.7);
    speakArabicAlert('أهلاً بك في المفكرة القضائية الذكية. النظام جاهز لتنبيهك بجميع مواعيد الجلسات والأحكام تلقائياً.', () => {
      setIsPlayingVoice(false);
    });
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2">
        {/* Brand & Custom Judicial Emblem */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <img
            src="./assets/aistudio/logo_a5727881.png"
            alt="شعار المفكرة القضائية والمكتبة القانونية الشاملة"
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover border border-amber-500/60 shadow-md shadow-amber-500/25 shrink-0"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-slate-100 tracking-tight flex items-center gap-1.5">
                المفكرة القضائية
                <span className="hidden sm:inline-block text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  للمحامي
                </span>
              </h1>
            </div>
            <p className="text-[11px] text-slate-400 hidden xs:block">
              إدارة الجلسات • التنبيهات الصوتية • سجل الأحكام • دفتر الأتعاب
            </p>
          </div>
        </div>

        {/* Right actions: Online Status, Voice Preview, Alerts Bell, Sync & New Case */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Online/Offline status badge */}
          <button
            onClick={onOpenSync}
            title={isOnline ? 'متصل سحابياً - انقر لإدارة المزامنة' : 'يعمل بدون إنترنت (أوفلاين) - انقر للمزامنة'}
            className={`hidden md:flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
              isOnline 
                ? 'bg-emerald-950/40 border-emerald-700/40 text-emerald-300 hover:bg-emerald-900/50' 
                : 'bg-amber-950/40 border-amber-700/40 text-amber-300 hover:bg-amber-900/50'
            }`}
          >
            {isOnline ? (
              <>
                <Cloud className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-medium">سحابي / متصل</span>
              </>
            ) : (
              <>
                <CloudOff className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-medium">أوفلاين (بلا إنترنت)</span>
              </>
            )}
          </button>

          {/* Native PWA Install Button (when installable on device) */}
          <PWAInstallButton compact />

          {onOpenLibrary && (
            <button
              onClick={onOpenLibrary}
              title="المكتبة القانونية (القوانين، صيغ العقود، صحف الدعاوى)"
              className="hidden lg:flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 transition-all active:scale-95"
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span className="font-bold">المكتبة</span>
            </button>
          )}

          {onOpenAI && (
            <button
              onClick={onOpenAI}
              title="المستشار القانوني بالذكاء الصناعي"
              className="hidden lg:flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/35 border border-purple-500/40 text-purple-200 transition-all active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-purple-300" />
              <span className="font-bold">الذكاء AI</span>
            </button>
          )}

          {/* Desktop EXE, Android APK & QR Code Button */}
          {onOpenMobileInstall && (
            <button
              onClick={onOpenMobileInstall}
              title="بناء وتنزيل EXE لويندوز و APK للأندرويد ورمز QR"
              className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 transition-all active:scale-95"
            >
              <QrCode className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline font-bold">EXE / APK</span>
            </button>
          )}

          {/* Test Voice Chime Button */}
          <button
            onClick={handleTestVoice}
            disabled={isPlayingVoice}
            title="تجربة التنبيه الصوتي الذكي"
            className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 transition-all active:scale-95"
          >
            <Volume2 className={`w-4 h-4 ${isPlayingVoice ? 'animate-pulse text-amber-400' : 'text-amber-400'}`} />
            <span className="hidden sm:inline font-medium">تجربة الصوت</span>
          </button>

          {/* Notifications Bell */}
          <button
            onClick={onOpenAlerts}
            title="التنبيهات القضائية الذكية"
            className="relative p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-colors"
          >
            <Bell className="w-4 h-4 text-slate-200" />
            {unreadAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                {unreadAlertsCount}
              </span>
            )}
          </button>

          {/* Cloud Sync Button */}
          <button
            onClick={onOpenSync}
            title="النسخ الاحتياطي والمزامنة السحابية"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-colors"
          >
            <RefreshCw className="w-4 h-4 text-cyan-400" />
          </button>

          {/* New Case Button */}
          <button
            onClick={onOpenNewCase}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-bold px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20 transition-all active:scale-95"
          >
            <PlusCircle className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-slate-950 stroke-[2.5]" />
            <span className="whitespace-nowrap">قضية جديدة</span>
          </button>
        </div>
      </div>
    </header>
  );
};
