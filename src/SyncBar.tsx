import React, { useState, useEffect } from 'react';
import { initCloudSync, syncNow } from './firebaseSync';
import DocumentAIAnalyzer from './DocumentAIAnalyzer';
import AppealCalculator from './AppealCalculator';
import CourtFeesCalculator from './CourtFeesCalculator';
import AdminNoticesManager from './AdminNoticesManager';
import DocumentExporter from './DocumentExporter';
import GovAndBackupPanel from './GovAndBackupPanel';

export default function SyncBar() {
  const [code, setCode] = useState(() => localStorage.getItem('ajenda_sync_code') || '');
  const [modal, setModal] = useState<'none' | 'sync' | 'docai' | 'appeal' | 'fees' | 'notices' | 'export' | 'gov' | 'backup'>('none');

  useEffect(() => {
    if (code.trim().length >= 12) initCloudSync();
  }, []);

  const saveCode = async () => {
    const clean = code.trim();
    if (clean.length < 12) return alert('الكود يجب أن يكون 12 حرفاً على الأقل.');
    localStorage.setItem('ajenda_sync_code', clean);
    alert(await syncNow(false));
    initCloudSync();
    setModal('none');
  };

  return (
    <div dir="rtl" className="bg-slate-900 border-b border-amber-500/30 px-2 py-2 text-[11px] text-slate-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto flex flex-wrap gap-1.5 items-center justify-center">
        <button onClick={() => setModal('docai')} className="px-2.5 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold">🔍 فحص مستند AI</button>
        <button onClick={() => setModal('appeal')} className="px-2.5 py-1.5 rounded-lg bg-red-500/20 text-red-300 border border-red-500/40 font-bold">⏳ مواعيد الطعن</button>
        <button onClick={() => setModal('notices')} className="px-2.5 py-1.5 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/40 font-bold">🗂️ أعمال إدارية وإنذارات</button>
        <button onClick={() => setModal('fees')} className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">🧮 حاسبة الرسوم</button>
        <button onClick={() => setModal('export')} className="px-2.5 py-1.5 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/40 font-bold">🖨️ محرر وترويسة وطباعة</button>
        <button onClick={() => setModal('gov')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-amber-300 font-bold">🌐 منصات حكومية</button>
        <button onClick={() => setModal('backup')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-200 font-bold">💾 نسخ احتياطي</button>
        <button onClick={() => setModal(modal === 'sync' ? 'none' : 'sync')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-emerald-300 font-bold">☁️ المزامنة</button>
      </div>

      {modal === 'sync' && (
        <div className="max-w-xl mx-auto mt-2 p-3 rounded-xl bg-slate-950 border border-amber-500/40 flex gap-2">
          <input value={code} onChange={e => setCode(e.target.value)} placeholder="كود المكتب السري (12 حرفاً فأكثر)..." className="flex-1 p-2 rounded bg-slate-900 border border-slate-700 text-left" dir="ltr" />
          <button onClick={saveCode} className="px-4 py-1.5 rounded bg-amber-500 text-slate-950 font-bold">حفظ</button>
        </div>
      )}

      {modal === 'docai' && <DocumentAIAnalyzer onClose={() => setModal('none')} />}
      {modal === 'appeal' && <AppealCalculator onClose={() => setModal('none')} />}
      {modal === 'fees' && <CourtFeesCalculator onClose={() => setModal('none')} />}
      {modal === 'notices' && <AdminNoticesManager onClose={() => setModal('none')} />}
      {modal === 'export' && <DocumentExporter onClose={() => setModal('none')} />}
      {(modal === 'gov' || modal === 'backup') && <GovAndBackupPanel mode={modal} onClose={() => setModal('none')} />}
    </div>
  );
}
