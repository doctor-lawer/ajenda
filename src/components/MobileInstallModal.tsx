import React, { useState, useEffect, useCallback } from 'react';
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
  FileCode2,
  Globe,
  Monitor,
  RefreshCw,
  CheckCircle2,
  Clock,
  GitBranch,
  Terminal,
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

interface GitHubAsset {
  id: number;
  name: string;
  size: number;
  browser_download_url: string;
}

interface GitHubRelease {
  tag_name: string;
  name: string;
  published_at: string;
  html_url: string;
  assets: GitHubAsset[];
}

interface GitHubWorkflowRun {
  status: string;
  conclusion: string | null;
  html_url: string;
  created_at: string;
}

const DEFAULT_GITHUB_REPO = 'https://github.com/doctor-lawer/ajenda';

function parseGitHubRepo(input: string): { owner: string; repo: string } | null {
  const cleaned = input.trim().replace(/\.git$/i, '').replace(/\/+$/, '');
  const fullMatch = cleaned.match(/^https?:\/\/github\.com\/([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)$/i);
  if (fullMatch) {
    return { owner: fullMatch[1], repo: fullMatch[2] };
  }
  const shortMatch = cleaned.match(/^([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)$/);
  if (shortMatch) {
    return { owner: shortMatch[1], repo: shortMatch[2] };
  }
  return null;
}

function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export const MobileInstallModal: React.FC<MobileInstallModalProps> = ({
  isOpen,
  onClose,
  appUrl,
  sharedAppUrl,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedCmd, setCopiedCmd] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'builders' | 'pwa'>('builders');
  const [targetUrl, setTargetUrl] = useState<string>(appUrl);
  const [repoInput, setRepoInput] = useState<string>(DEFAULT_GITHUB_REPO);

  const [isLoadingGitHub, setIsLoadingGitHub] = useState<boolean>(false);
  const [latestRelease, setLatestRelease] = useState<GitHubRelease | null>(null);
  const [latestRun, setLatestRun] = useState<GitHubWorkflowRun | null>(null);
  const [releaseNotFound, setReleaseNotFound] = useState<boolean>(false);
  const [githubError, setGithubError] = useState<string | null>(null);

  const { isInstallable, isInstalled } = usePWAInstall();

  const parsedRepo = parseGitHubRepo(repoInput);
  const repoCanonicalUrl = parsedRepo
    ? `https://github.com/${parsedRepo.owner}/${parsedRepo.repo}`
    : DEFAULT_GITHUB_REPO;

  const fetchGitHubBuildStatus = useCallback(async () => {
    const repo = parseGitHubRepo(repoInput);
    if (!repo) {
      setGithubError('صيغة رابط GitHub غير صحيحة. مثال: https://github.com/doctor-lawer/ajenda');
      return;
    }

    setIsLoadingGitHub(true);
    setGithubError(null);
    setReleaseNotFound(false);

    try {
      const [releaseRes, runsRes] = await Promise.all([
        fetch(`https://api.github.com/repos/${repo.owner}/${repo.repo}/releases/latest`, {
          headers: { Accept: 'application/vnd.github+json' },
        }),
        fetch(`https://api.github.com/repos/${repo.owner}/${repo.repo}/actions/runs?per_page=1`, {
          headers: { Accept: 'application/vnd.github+json' },
        }),
      ]);

      if (releaseRes.ok) {
        const releaseData: GitHubRelease = await releaseRes.json();
        setLatestRelease(releaseData);
        setReleaseNotFound(false);
      } else if (releaseRes.status === 404) {
        setLatestRelease(null);
        setReleaseNotFound(true);
      } else {
        setLatestRelease(null);
        setGithubError('تعذر الاتصال بخادم GitHub حالياً. يمكنك فتح المستودع مباشرة.');
      }

      if (runsRes.ok) {
        const runsData = await runsRes.json();
        if (Array.isArray(runsData?.workflow_runs) && runsData.workflow_runs.length > 0) {
          setLatestRun(runsData.workflow_runs[0]);
        } else {
          setLatestRun(null);
        }
      }
    } catch {
      setGithubError('لا يوجد اتصال بالإنترنت أو تعذر الوصول إلى GitHub API.');
    } finally {
      setIsLoadingGitHub(false);
    }
  }, [repoInput]);

  useEffect(() => {
    setTargetUrl(appUrl);
  }, [appUrl, isOpen]);

  useEffect(() => {
    if (isOpen && activeTab === 'builders') {
      fetchGitHubBuildStatus();
    }
  }, [isOpen, activeTab, fetchGitHubBuildStatus]);

  if (!isOpen) return null;

  const effectiveUrl = targetUrl.trim() || appUrl;
  const isDevPreviewUrl = effectiveUrl.includes('ais-dev-');
  const isSharedPreUrl = effectiveUrl.includes('ais-pre-');

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleCopyPushCommands = () => {
    const cmds = `git init\ngit add .\ngit commit -m "Build Windows EXE & Android APK"\ngit branch -M main\ngit remote add origin ${repoCanonicalUrl}.git\ngit push -u origin main`;
    navigator.clipboard.writeText(cmds);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 3000);
  };

  const handleDownloadConfigFile = (filename: string, content: string, mime = 'application/json') => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const exeAssets =
    latestRelease?.assets?.filter((a) => a.name.toLowerCase().endsWith('.exe')) || [];
  const apkAssets =
    latestRelease?.assets?.filter((a) => a.name.toLowerCase().endsWith('.apk')) || [];

  const pwabuilderUrl = `https://www.pwabuilder.com/reportcard?site=${encodeURIComponent(effectiveUrl)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-950/70 via-slate-900 to-slate-900 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="./assets/aistudio/logo_a5727881.png"
              alt="شعار البرنامج"
              className="w-11 h-11 rounded-2xl object-cover border border-amber-500/50 shadow shrink-0"
            />
            <div>
              <h3 className="text-base sm:text-lg font-black text-white">
                تصدير وتنزيل التطبيق لويندوز (.EXE) وأندرويد (.APK)
              </h3>
              <p className="text-xs text-slate-400">
                مربوط مع مستودع المشروع لبناء الملفات التنفيذية تلقائياً والعمل أوفلاين 100%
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
            onClick={() => setActiveTab('builders')}
            className={`flex-1 py-2.5 px-3 text-xs font-bold rounded-t-xl border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'builders'
                ? 'border-amber-400 text-amber-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Monitor className="w-4 h-4" />
            <span>بناء وتنزيل EXE و APK</span>
          </button>
          <button
            onClick={() => setActiveTab('pwa')}
            className={`flex-1 py-2.5 px-3 text-xs font-bold rounded-t-xl border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'pwa'
                ? 'border-amber-400 text-amber-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>التثبيت المباشر ورمز QR</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {activeTab === 'builders' ? (
            <div className="space-y-4">
              {/* Connected GitHub Repo Banner */}
              <div className="bg-slate-950/75 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <GitBranch className="w-4 h-4" />
                    <span>عنوان مستودع GitHub لبناء EXE و APK تلقائياً:</span>
                  </div>
                  <button
                    type="button"
                    onClick={fetchGitHubBuildStatus}
                    disabled={isLoadingGitHub}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-bold transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingGitHub ? 'animate-spin text-amber-400' : ''}`} />
                    <span>فحص التنزيلات المتاحة</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={repoInput}
                    onChange={(e) => setRepoInput(e.target.value)}
                    dir="ltr"
                    className="w-full bg-slate-900 border border-slate-700 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none"
                  />
                  <a
                    href={repoCanonicalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-xs font-bold shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>فتح</span>
                  </a>
                </div>

                {githubError && (
                  <p className="text-[11px] text-rose-300">{githubError}</p>
                )}
              </div>

              {/* Live GitHub Release Downloads (If built & released) */}
              {latestRelease && (exeAssets.length > 0 || apkAssets.length > 0) && (
                <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-2xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      <div>
                        <h4 className="text-sm font-black text-emerald-300">
                          النسخ التنفيذية جاهزة للتنزيل ({latestRelease.tag_name})
                        </h4>
                        <p className="text-[11px] text-slate-300">
                          تاريخ الإصدار: {new Date(latestRelease.published_at).toLocaleDateString('ar-EG')}
                        </p>
                      </div>
                    </div>
                    <a
                      href={latestRelease.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-emerald-300 hover:underline flex items-center gap-1"
                    >
                      <span>تفاصيل الإصدار</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {exeAssets.map((asset) => (
                      <a
                        key={asset.id}
                        href={asset.browser_download_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 p-3 rounded-xl bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-sky-200 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Monitor className="w-5 h-5 text-sky-400 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-black truncate" dir="ltr">
                              {asset.name}
                            </div>
                            <div className="text-[10px] text-sky-300">
                              برنامج ويندوز • {formatFileSize(asset.size)}
                            </div>
                          </div>
                        </div>
                        <Download className="w-4 h-4 text-sky-300 shrink-0" />
                      </a>
                    ))}

                    {apkAssets.map((asset) => (
                      <a
                        key={asset.id}
                        href={asset.browser_download_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 p-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-200 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Smartphone className="w-5 h-5 text-emerald-400 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-black truncate" dir="ltr">
                              {asset.name}
                            </div>
                            <div className="text-[10px] text-emerald-300">
                              تطبيق أندرويد • {formatFileSize(asset.size)}
                            </div>
                          </div>
                        </div>
                        <Download className="w-4 h-4 text-emerald-300 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Cloud Auto-Build Status & Action Guide */}
              {(releaseNotFound || (!latestRelease && !isLoadingGitHub)) && (
                <div className="bg-amber-950/25 border border-amber-500/35 rounded-2xl p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h4 className="text-sm font-black text-amber-200">
                        تجهيز المصنع التلقائي على GitHub جاهز داخل الكود
                      </h4>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        تمت إضافة ملفات البناء الكاملة داخل هذا المشروع (<code className="text-amber-300">electron/main.cjs</code>، <code className="text-amber-300">electron-builder.json</code>، <code className="text-amber-300">capacitor.config.json</code>، وسكربت البناء السحابي <code className="text-amber-300">.github/workflows/build-installers.yml</code>). بمجرد رفع هذه النسخة إلى مستودعك <strong>doctor-lawer/ajenda</strong>، تقوم خوادم GitHub المجانية بتصنيع 3 ملفات ونشرها تلقائياً في صفحة Releases:
                      </p>
                      <ul className="text-[11px] text-slate-200 space-y-1 pt-1 pr-2 list-disc list-inside">
                        <li><code className="text-sky-300">Ajenda-Windows-Setup.exe</code> (مثبّت ويندوز كامل مع اختصار سطح المكتب)</li>
                        <li><code className="text-sky-300">Ajenda-Windows-Portable.exe</code> (نسخة محمولة تعمل مباشرة بدون تنصيب)</li>
                        <li><code className="text-emerald-300">Ajenda-Android.apk</code> (ملف APK منفصل جاهز للنقل لجميع الموبايلات)</li>
                      </ul>
                    </div>
                  </div>

                  {latestRun && (
                    <div className="bg-slate-950/70 border border-slate-800 rounded-xl px-3 py-2 flex items-center justify-between text-[11px]">
                      <span className="text-slate-300">
                        آخر عملية بناء في GitHub Actions:{' '}
                        <strong className="text-amber-300">
                          {latestRun.conclusion || latestRun.status}
                        </strong>
                      </span>
                      <a
                        href={latestRun.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-300 hover:underline font-bold"
                      >
                        عرض السجل ←
                      </a>
                    </div>
                  )}

                  {/* Git Push Instructions */}
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-cyan-300 flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5" />
                        <span>أوامر رفع المشروع إلى مستودعك لتبدأ عملية البناء فوراً:</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyPushCommands}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold"
                      >
                        {copiedCmd ? 'تم النسخ ✓' : 'نسخ الأوامر'}
                      </button>
                    </div>
                    <pre className="text-[11px] text-emerald-300 font-mono overflow-x-auto text-left leading-relaxed" dir="ltr">
{`git init
git add .
git commit -m "Build Windows EXE & Android APK"
git branch -M main
git remote add origin ${repoCanonicalUrl}.git
git push -u origin main`}
                    </pre>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`${repoCanonicalUrl}/actions`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>فتح GitHub Actions (لتشغيل البناء)</span>
                    </a>
                    <a
                      href={`${repoCanonicalUrl}/releases`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>صفحة تنزيل EXE و APK (Releases)</span>
                    </a>
                  </div>
                </div>
              )}

              {/* Instant Local Windows App & Local Batch Builders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Windows Card */}
                <div className="bg-slate-800/55 border border-sky-500/30 rounded-2xl p-4 space-y-2.5">
                  <h4 className="text-xs sm:text-sm font-black text-sky-300 flex items-center gap-2">
                    <Monitor className="w-4 h-4" />
                    تشغيل وبناء نسخة ويندوز (.EXE)
                  </h4>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    على جهاز ويندوز بعد تنزيل مجلد المشروع، شغّل ملف <code className="text-sky-300">scripts\build-windows.bat</code> بنقرة مزدوجة لإنتاج ملفي <code className="text-sky-200">Setup.exe</code> و <code className="text-sky-200">Portable.exe</code> محلياً فوراً.
                  </p>
                  {(isInstallable || isInstalled) && (
                    <div className="pt-1">
                      <PWAInstallButton />
                    </div>
                  )}
                </div>

                {/* Android APK Card */}
                <div className="bg-slate-800/55 border border-emerald-500/30 rounded-2xl p-4 space-y-2.5">
                  <h4 className="text-xs sm:text-sm font-black text-emerald-300 flex items-center gap-2">
                    <Smartphone className="w-4 h-4" />
                    بناء ملف أندرويد (.APK)
                  </h4>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    للبناء محلياً عبر Android Studio شغّل <code className="text-emerald-300">scripts\build-android.bat</code>، أو انشر الرابط العام واستخرج الـ APK فوراً عبر PWABuilder.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    <a
                      href={pwabuilderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>PWABuilder APK</span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        handleDownloadConfigFile(
                          'capacitor.config.json',
                          JSON.stringify(
                            {
                              appId: 'com.doctorlawer.ajenda',
                              appName: 'المفكرة القضائية',
                              webDir: 'dist',
                              server: { androidScheme: 'https' },
                            },
                            null,
                            2
                          )
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/30 font-bold text-[11px]"
                    >
                      <FileCode2 className="w-3 h-3" />
                      <span>capacitor.config.json</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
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
                        : 'اضغط على الزر لتثبيت المفكرة كتطبيق مستقل على الشاشة الرئيسية أو سطح المكتب فوراً.'}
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1">
                  <div className="text-sky-400 font-bold">💻 ويندوز (Chrome / Edge):</div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    من شريط العنوان اضغط أيقونة <strong>تثبيت التطبيق</strong> ليضاف لسطح المكتب وقائمة ابدأ.
                  </p>
                </div>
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
