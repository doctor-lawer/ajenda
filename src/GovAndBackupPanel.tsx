import React from 'react';
import { syncNow } from './firebaseSync';

const GOV_LINKS = [
  { name: '🇪🇬 منصة مصر الرقمية', url: 'https://digital.gov.eg' },
  { name: '⚖️ بوابة وزارة العدل', url: 'https://moj.gov.eg' },
  { name: '🏛️ خدمات المحاكم الإلكترونية', url: 'https://ecourts.gov.eg' },
  { name: '🛡️ منصة النيابة العامة الرقمية', url: 'https://ppo.gov.eg' },
  { name: '🏢 الهيئة العامة للاستثمار', url: 'https://gafi.gov.eg' },
  { name: '🧾 مصلحة الضرائب المصرية', url: 'https://eta.gov.eg' },
  { name: '🎓 نقابة المحامين المصرية', url: 'https://egyls.com' },
];

export default function GovAndBackupPanel({ mode, onClose }: { mode: 'gov' | 'backup'; onClose: () => void }) {
  const exportLocal = () => {
    const dump: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k) dump[k] = localStorage.getItem(k) || '';
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(dump)], { type: 'application/json' }));
    a.download = 'ajenda-backup-' + new Date().toISOString().split('T')[0] + '.json';
    a.click();
  };

  const importLocal = (file?: File) => {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const dump = JSON.parse(r.result as string);
        Object.keys(dump).forEach(k => localStorage.setItem(k, dump[k]));
        alert('تمت استعادة النسخة الاحتياطية بنجاح!');
        window.location.reload();
      } catch {
        alert('ملف النسخة الاحتياطية غير صالح.');
      }
    };
    r.readAsText(file);
  };

  return (
    <div dir="rtl" className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3">
      <div className="bg-slate-900 border border-amber-500/50 rounded-2xl max-w-lg w-full p-5 space-y-4 text-xs text-slate-100">
        <div className="flex justify-between items-center border-b border-slate-800 pb-2">
          <h2 className="font-bold text-amber-400 text-base">
            {mode === 'gov' ? '🌐 بوابة المنصات الحكومية والقضائية' : '💾 النسخ الاحتياطي والاستعادة (محلي / سحابي)'}
          </h2>
          <button onClick={onClose} className="px-2.5 py-1 rounded bg-slate-800">✕</button>
        </div>

        {mode === 'gov' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {GOV_LINKS.map(g => (
              <a key={g.url} href={g.url} target="_blank" rel="noopener noreferrer" className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 font-bold text-amber-300 text-center transition">
                {g.name}
              </a>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
              <div className="font-bold text-emerald-400">📁 النسخ الاحتياطي المحلي (ملف على الجهاز أو Google Drive)</div>
              <div className="flex gap-2">
                <button onClick={exportLocal} className="flex-1 py-2 rounded-lg bg-emerald-600 text-white font-bold">⬇️ تصدير نسخة كاملة</button>
                <label className="flex-1 py-2 rounded-lg bg-slate-800 text-amber-300 font-bold text-center cursor-pointer">
                  ⬆️ استعادة من ملف
                  <input type="file" accept=".json" onChange={e => importLocal(e.target.files?.[0])} className="hidden" />
                </label>
              </div>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
              <div className="font-bold text-sky-400">☁️ النسخ الاحتياطي السحابي الفوري</div>
              <div className="flex gap-2">
                <button onClick={async () => alert(await syncNow(false))} className="flex-1 py-2 rounded-lg bg-sky-600 text-white font-bold">⬆️ حفظ نسخة في السحابة</button>
                <button onClick={async () => alert(await syncNow(true))} className="flex-1 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold">⬇️ استعادة من السحابة</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
