import React, { useState } from 'react';
import { 
  Cloud, 
  CloudOff, 
  Download, 
  Upload, 
  RefreshCw, 
  CheckCircle2, 
  ShieldCheck, 
  HardDrive, 
  Smartphone, 
  FileJson,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { LegalCase, CloudBackupInfo } from '../types';
import { 
  exportBackupJSON, 
  importBackupJSON, 
  performCloudSync, 
  getCloudBackupInfo,
  resetToSampleCases 
} from '../utils/storage';

import { QRCodeDisplay } from './QRCodeDisplay';

interface CloudSyncViewProps {
  cases: LegalCase[];
  onRefreshCases: (newCases: LegalCase[]) => void;
  onOpenMobileInstall?: () => void;
  appUrl: string;
}

export const CloudSyncView: React.FC<CloudSyncViewProps> = ({
  cases,
  onRefreshCases,
  onOpenMobileInstall,
  appUrl,
}) => {
  const [syncInfo, setSyncInfo] = useState<CloudBackupInfo>(getCloudBackupInfo());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  // Trigger Cloud Sync
  const handleTriggerSync = async () => {
    setIsSyncing(true);
    try {
      const updatedInfo = await performCloudSync(cases);
      setSyncInfo(updatedInfo);
    } finally {
      setIsSyncing(false);
    }
  };

  // Export JSON file
  const handleExport = () => {
    exportBackupJSON(cases);
    setSyncInfo(getCloudBackupInfo());
  };

  // Import JSON file
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setImportStatus('جارٍ فك تشفير وفحص ملف النسخة الاحتياطية...');
      const loadedCases = await importBackupJSON(file);
      onRefreshCases(loadedCases);
      setSyncInfo(getCloudBackupInfo());
      setImportStatus(`تم استرجاع ${loadedCases.length} قضية وسجل بنجاح!`);
      setTimeout(() => setImportStatus(null), 4000);
    } catch (err: any) {
      alert(`خطأ أثناء استرجاع النسخة الاحتياطية: ${err.message}`);
      setImportStatus(null);
    }
  };

  // Reset to sample cases
  const handleResetSample = () => {
    if (window.confirm('هل تريد استعادة نماذج القضايا الافتراضية للتجربة؟')) {
      const defaultCases = resetToSampleCases();
      onRefreshCases(defaultCases);
      setSyncInfo(getCloudBackupInfo());
    }
  };

  // Count total sessions
  const totalSessionsCount = cases.reduce((acc, c) => acc + (c.sessions?.length || 0), 0);

  return (
    <div className="space-y-4 sm:space-y-6 pb-20">
      {/* Overview Banner */}
      <div className="bg-gradient-to-r from-cyan-950/40 via-slate-900 to-slate-900 border border-cyan-500/30 rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
              <Cloud className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                النسخ الاحتياطي والمزامنة السحابية
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  يعمل بلا إنترنت 100%
                </span>
              </h2>
              <p className="text-xs text-slate-300">
                حماية قصوى لأرشيف القضايا والأتعاب والمواعيد ضد فقدان البيانات
              </p>
            </div>
          </div>

          <button
            onClick={handleTriggerSync}
            disabled={isSyncing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all shadow-md shadow-cyan-500/20 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'جارٍ المزامنة السحابية...' : 'مزامنة سحابية فورية'}</span>
          </button>
        </div>

        {/* Sync Status Badge */}
        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-xs flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-300 font-medium">حالة المزامنة:</span>
            <span className="text-emerald-300 font-bold">{syncInfo.lastSyncMessage || 'متزامن'}</span>
          </div>
          {syncInfo.lastBackupDate && (
            <span className="text-slate-400 text-[11px]">
              آخر مزامنة: {new Date(syncInfo.lastBackupDate).toLocaleString('ar-EG')}
            </span>
          )}
        </div>
      </div>

      {/* Database Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
          <span className="text-slate-400 block mb-1">ملفات القضايا</span>
          <div className="text-xl font-black text-white">{cases.length} قضية</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
          <span className="text-slate-400 block mb-1">الجلسات والملاحظات</span>
          <div className="text-xl font-black text-amber-300">{totalSessionsCount} جلسة</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
          <span className="text-slate-400 block mb-1">الأحكام المسجلة</span>
          <div className="text-xl font-black text-purple-300">
            {cases.filter(c => c.status === 'decided').length} حكم
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
          <span className="text-slate-400 block mb-1">قاعدة البيانات المحلية</span>
          <div className="text-xl font-black text-emerald-400">آمنة ومحفوظة</div>
        </div>
      </div>

      {/* Export & Import Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Export Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                تصدير نسخة احتياطية كاملة (JSON)
              </h3>
              <p className="text-xs text-slate-400">
                حفظ نسخة من جميع القضايا والأتعاب والملاحظات في ملف على هاتفك أو حاسوبك
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-800">
            يتم تنزيل ملف بصيغة JSON يحتوي على كافة بيانات القضايا، المواعيد، سجل التأجيلات، وبيانات الأتعاب، يمكنك حفظه على Google Drive أو إرساله لنفسك عبر الواتساب.
          </p>

          <button
            onClick={handleExport}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors shadow-md shadow-amber-500/20"
          >
            <Download className="w-4 h-4 stroke-[2.5]" />
            <span>تنزيل النسخة الاحتياطية الآن</span>
          </button>
        </div>

        {/* Import Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                استرجاع نسخة احتياطية من ملف
              </h3>
              <p className="text-xs text-slate-400">
                استيراد القضايا السابقة أو نقل المفكرة من هاتف آخر بكل سهولة
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-800">
            اختر ملف النسخة الاحتياطية (.json) الذي قمت بتصديره سابقاً لإعادة تحميل جميع بياناتك في ثوانٍ معدودة.
          </p>

          <label className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/40 font-bold text-xs cursor-pointer transition-colors">
            <Upload className="w-4 h-4 stroke-[2.5]" />
            <span>اختيار ملف النسخة واسترجاعه</span>
            <input
              type="file"
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {importStatus && (
            <div className="p-2.5 rounded-xl bg-emerald-950/40 text-emerald-300 text-xs border border-emerald-800/40 text-center font-bold">
              {importStatus}
            </div>
          )}
        </div>
      </div>

      {/* Mobile App Installation & Direct QR Code Section */}
      <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/40 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3 flex-1 text-center md:text-right">
          <div className="flex items-center justify-center md:justify-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/40 shrink-0">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white">
                رمز الاستجابة السريعة (QR Code) لتشغيل وتنزيل البرنامج
              </h3>
              <p className="text-xs text-amber-300 font-bold">
                امسح الرمز أدناه بكاميرا هاتفك لفتح وتثبيت المفكرة القضائية فوراً
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
            التطبيق مصمم للعمل بكامل ميزاته على هواتف Android و iPhone. بمجرد فتح الرابط، يمكنك إضافة أيقونة المفكرة إلى الشاشة الرئيسية ليعمل بدون إنترنت وفي قاعات المحاكم.
          </p>
          {appUrl.includes('ais-dev-') && (
            <p className="text-[11px] text-amber-300/90 leading-relaxed max-w-xl">
              ملاحظة: الرابط الحالي هو رابط المعاينة النشط (يتطلب تسجيل الدخول بنفس حساب Google على الهاتف)، ولتشغيله على هواتف أخرى أو استخراج APK اضغط على <strong>خطوات التثبيت واستخراج APK</strong>.
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-1">
            <a
              href={appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-amber-400 hover:underline bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800"
            >
              فتح الرابط مباشرة في متصفحك ←
            </a>
            {onOpenMobileInstall && (
              <button
                onClick={onOpenMobileInstall}
                className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow transition-colors"
              >
                تنزيل نسخة ويندوز EXE وأندرويد APK
              </button>
            )}
          </div>
        </div>

        {/* Visible QR Code right here on screen */}
        <div className="shrink-0 bg-slate-950/90 p-4 rounded-2xl border border-slate-800 shadow-xl">
          <QRCodeDisplay url={appUrl} size={160} showDetails={true} />
        </div>
      </div>

      {/* Offline First & Security Guarantees */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          مبادئ الخصوصية والعمل بدون إنترنت (Offline-First Architecture)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-300">
          <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800 space-y-1">
            <strong className="text-amber-300 block">سرية بيانات الموكلين</strong>
            <p className="text-slate-400 text-[11px]">
              بيانات قضاياك وأسرار الموكلين تبقى مشفرة ومحفوظة على جهازك الشخصي ولا يتم بيعها أو مشاركتها.
            </p>
          </div>
          <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800 space-y-1">
            <strong className="text-cyan-300 block">العمل في قاعات المحاكم</strong>
            <p className="text-slate-400 text-[11px]">
              تعمل المفكرة بكامل وظائفها حتى في القاعات عديمة التغطية أو أثناء انقطاع شبكة الهاتف.
            </p>
          </div>
          <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800 space-y-1">
            <strong className="text-emerald-300 block">سهولة الانتقال بين الأجهزة</strong>
            <p className="text-slate-400 text-[11px]">
              يمكنك تصدير الملف ونقله من الهاتف إلى الكمبيوتر المحمول أو العكس بضغطة زر واحدة.
            </p>
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-800">
          <button
            onClick={handleResetSample}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-amber-300 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>استعادة نماذج القضايا الافتراضية للتجربة</span>
          </button>
        </div>
      </div>
    </div>
  );
};
