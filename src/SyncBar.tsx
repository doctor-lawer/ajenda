import React, { useState, useEffect } from 'react';
import { initCloudSync } from './firebaseSync';

export default function SyncBar() {
  const [code, setCode] = useState(() => localStorage.getItem('ajenda_sync_code') || '');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (code.trim().length >= 12) initCloudSync();
  }, []);

  const saveCode = () => {
    const clean = code.trim();
    if (clean.length < 12) {
      alert('يجب أن يكون كود المكتب السري 12 حرفاً أو رقماً على الأقل لحماية بياناتك.');
      return;
    }
    localStorage.setItem('ajenda_sync_code', clean);
    initCloudSync();
    setOpen(false);
    alert('تم تفعيل المزامنة السحابية بنجاح! أدخل نفس الكود على الجهاز الآخر.');
  };

  const active = code.trim().length >= 12;

  return (
    <div dir="rtl" className="bg-slate-900 border-b border-slate-800 px-3 py-1.5 text-xs text-slate-200">
      <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-2">
        <div className="flex items-center gap-2">
          <span className={'w-2 h-2 rounded-full ' + (active ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500')} />
          <span>{active ? '☁️ المزامنة السحابية مفعّلة بين أجهزتك' : '📴 وضع العمل المحلي (غير مربوط بالسحابة)'}</span>
        </div>
        <button onClick={() => setOpen(!open)} className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold">
          {active ? '⚙️ إعدادات المزامنة' : '🔗 ربط الكمبيوتر والموبايل'}
        </button>
      </div>
      {open && (
        <div className="max-w-6xl mx-auto mt-2 p-3 rounded-xl bg-slate-950 border border-amber-500/40 flex flex-wrap gap-2 items-center">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="اكتب كود سري للمكتب (12 حرفاً فأكثر مثل: TalaatLaw2026)..."
            className="flex-1 min-w-[220px] px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-left text-sm"
          />
          <button onClick={saveCode} className="px-4 py-1.5 rounded bg-amber-500 text-slate-950 font-bold">
            💾 حفظ وتفعيل المزامنة
          </button>
        </div>
      )}
    </div>
  );
}
