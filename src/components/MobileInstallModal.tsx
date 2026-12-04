import React, { useState, useEffect } from 'react';
import { 
  X, 
  Smartphone, 
  Copy, 
  Check, 
  Share2, 
  Download, 
  QrCode, 
  ExternalLink,
  Package,
  AlertTriangle,
  FileCode2,
  Globe
} from 'lucide-react';
import { QRCodeDisplay } from './QRCodeDisplay';
import { PWAInstallButton } from './PWAInstallButton';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface MobileInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  appUrl: string;
  sharedAppUrl?: string;
}

export const MobileInstallModal: React.FC<MobileInstallModalProps> = ({
  isOpen,
  onClose,
  appUrl,
  sharedAppUrl,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'apk' | 'pwa'>('pwa');
  const [targetUrl, setTargetUrl] = useState<string>(appUrl);
  const { isInstallable, isInstalled } = usePWAInstall();

  useEffect(() => {
    setTargetUrl(appUrl);
  }, [appUrl, isOpen]);

  if (!isOpen) return null;

  const effectiveUrl = targetUrl.trim() || appUrl;
  const isDevPreviewUrl = effectiveUrl.includes('ais-dev-');
  const isSharedPreUrl = effectiveUrl.includes('ais-pre-');

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleDownloadCapacitorConfig = () => {
    const config = {
      appId: 'com.lawyer.judicialnotebook',
      appName: 'المفكرة القضائية للمحامي',
      webDir: 'dist',
      server: {
        androidScheme: 'https'
      }
    };
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'capacitor.config.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const pwabuilderUrl = `https://www.pwabuilder.com/reportcard?site=${encodeURIComponent(effectiveUrl)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-950/70 via-slate-900 to-slate-900 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/40">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white">
                تشغيل على الموبايل واستخراج APK
              </h3>
              <p className="text-xs text-slate-400">
                تطبيق مستقل يعمل بدون إنترنت ويمكن تثبيته على أكثر من هاتف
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

        {/* Mode Switcher Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 px-4 pt-2 gap-2">
          <button
            onClick={() => setActiveTab('pwa')}
            className={`flex-1 py-2.5 px-3 text-xs font-bold rounded-t-xl border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'pwa'
                ? 'border-amber-400 text-amber-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>الرابط النشط ورمز QR</span>
          </button>
          <button
            onClick={() => setActiveTab('apk')}
            className={`flex-1 py-2.5 px-3 text-xs font-bold rounded-t-xl border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'apk'
                ? 'border-amber-400 text-amber-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>استخراج ملف APK منفصل</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {/* Shared URL Picker & Editable Box */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                <span>الرابط المستخدم للتثبيت ورمز QR:</span>
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTargetUrl(appUrl)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                    effectiveUrl === appUrl
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
                  }`}
                >
                  الرابط النشط الآن
                </button>
                {sharedAppUrl && sharedAppUrl !== appUrl && (
                  <button
                    type="button"
                    onClick={() => setTargetUrl(sharedAppUrl)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                      effectiveUrl === sharedAppUrl
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    الرابط المنشور (Share)
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://..."
                dir="ltr"
                className="w-full bg-slate-900 border border-slate-700 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleCopy(effectiveUrl)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors shrink-0 shadow"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>نُسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>نسخ</span>
                  </>
                )}
              </button>
            </div>

            {isDevPreviewUrl && (
              <p className="text-[11px] text-emerald-300/90 leading-relaxed">
                ✓ هذا هو رابط المعاينة الشغّال حالياً. يمكنك فتحه الآن على هاتفك بشرط تسجيل الدخول في متصفح الهاتف بنفس حساب Google الخاص بك.
              </p>
            )}
            {isSharedPreUrl && (
              <p className="text-[11px] text-amber-300/90 leading-relaxed">
                تنبيه: رابط <code className="text-amber-200">ais-pre</code> يظهر رسالة <strong>not found on the server</strong> إلى أن تضغط على زر <strong>Share / Publish</strong> في أعلى AI Studio وتفعّل نشر التطبيق.
              </p>
            )}
          </div>

          {activeTab === 'apk' ? (
            <div className="space-y-4">
              {/* Honest Technical Clarification */}
              <div className="bg-amber-950/30 border border-amber-500/40 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-amber-200">
                    حل مشكلة not found on the server عند استخراج APK:
                  </p>
                  <p className="text-slate-300 leading-relaxed text-[11px]">
                    لكي يتمكن موقع <strong>PWABuilder</strong> من قراءة التطبيق وبناء ملف <strong>.apk</strong> حقيقي بدون خطأ <strong>not found</strong> أو طلب تسجيل دخول جوجل، يجب أولاً نشر التطبيق على رابط عام (Public HTTPS):
                  </p>
                </div>
              </div>

              {/* Method 1: Public Hosting + PWABuilder */}
              <div className="bg-slate-800/70 border border-emerald-500/30 rounded-2xl p-4 space-y-3">
                <h4 className="text-sm font-black text-emerald-300 flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  خطوات استخراج ملف APK جاهز للنقل (بدون برمجة):
                </h4>
                <ol className="text-xs text-slate-300 list-decimal list-inside space-y-2 leading-relaxed pr-1">
                  <li>
                    <strong>انشر التطبيق على رابط عام:</strong> من أعلى AI Studio اضغط زر <strong>Share / Deploy</strong> (واجعل الوصول Public) ثم انسخ الرابط المنشور؛ أو قم بتنزيل ملفات المشروع وبناء مجلد <code className="text-emerald-300">dist</code> ثم رفعه مجاناً بالسحب والإفلات على موقع <strong>app.netlify.com/drop</strong>.
                  </li>
                  <li>
                    <strong>الصق الرابط العام في الحقل بالأعلى</strong> (سيتم تحديث زر PWABuilder ورمز QR تلقائياً).
                  </li>
                  <li>
                    اضغط الزر الأخضر بالأسفل لفتح <strong>PWABuilder</strong> ← ثم اختر <strong>Package for Stores ← Android ← Download Package</strong> لتحصل على ملف <strong>.apk</strong> مستقل تنقله لأي هاتف عبر الواتساب أو البلوتوث.
                  </li>
                </ol>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={pwabuilderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>فتح الرابط في PWABuilder لاستخراج APK</span>
                  </a>
                </div>
              </div>

              {/* Method 2: Capacitor Offline APK (100% standalone offline bundle) */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-4 space-y-2.5">
                <h4 className="text-xs sm:text-sm font-bold text-cyan-300 flex items-center gap-2">
                  <FileCode2 className="w-4 h-4" />
                  الطريقة الاحترافية (بناء APK أوفلاين بالكامل على جهازك عبر Capacitor):
                </h4>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  هذه الطريقة لا تحتاج أي رابط إنترنت أو سيرفر نهائياً — نزّل ملفات المشروع على الكمبيوتر وشغّل الأوامر التالية مع Android Studio لإنتاج ملف APK مدمج بالكامل:
                </p>
                <pre className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-[11px] text-emerald-300 font-mono overflow-x-auto text-left" dir="ltr">
{`npm install && npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android && npx cap sync
npx cap open android  # ثم من القائمة: Build -> Build APK`}
                </pre>
                <button
                  onClick={handleDownloadCapacitorConfig}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/30 text-xs font-bold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تنزيل ملف إعدادات capacitor.config.json</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Direct 1-click PWA Install button if supported */}
              {(isInstallable || isInstalled) && (
                <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-emerald-300">
                      {isInstalled ? 'التطبيق مثبت بالفعل على هذا الجهاز ✓' : 'التثبيت المباشر متاح على هذا الجهاز!'}
                    </h4>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      {isInstalled
                        ? 'يمكنك فتح المفكرة القضائية مباشرة من الشاشة الرئيسية بدون إنترنت.'
                        : 'اضغط على الزر لتثبيت المفكرة كتطبيق مستقل على الشاشة الرئيسية فوراً.'}
                    </p>
                  </div>
                  <PWAInstallButton />
                </div>
              )}

              {/* QR Code Section */}
              <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/80 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-right">
                <div className="shrink-0">
                  <QRCodeDisplay url={effectiveUrl} size={160} showDetails={false} />
                </div>
                <div className="space-y-2 text-xs flex-1">
                  <div className="flex items-center justify-center sm:justify-start gap-1.5 font-bold text-white text-sm">
                    <QrCode className="w-4 h-4 text-amber-400" />
                    <span>امسح الرمز بكاميرا هاتفك</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed text-[11px]">
                    وجّه كاميرا الهاتف نحو الرمز لفتح التطبيق، ثم اختر <strong>«تثبيت التطبيق»</strong> من قائمة Chrome ليحفظ كل ملفاتك ويعمل بدون إنترنت وبأيقونة مستقلة.
                  </p>
                </div>
              </div>

              {/* Manual Browser Steps */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1">
                  <div className="text-emerald-400 font-bold">📱 أندرويد (Chrome):</div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    افتح الرابط ← قائمة النقاط الثلاث (⋮) ← <strong>تثبيت التطبيق (Install App)</strong>.
                  </p>
                </div>
                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1">
                  <div className="text-cyan-400 font-bold">🍎 آيفون (Safari):</div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    افتح الرابط ← زر المشاركة (<Share2 className="w-3 h-3 inline text-cyan-400" />) ← <strong>إضافة إلى الصفحة الرئيسية</strong>.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-900 px-5 py-3 border-t border-slate-800 flex items-center justify-between">
          <a
            href={effectiveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:underline"
          >
            <span>فتح في علامة تبويب جديدة</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
