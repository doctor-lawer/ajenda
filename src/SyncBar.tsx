import React, { useState, useEffect } from 'react';
import { initCloudSync, syncNow } from './firebaseSync';
import DocumentAIAnalyzer from './DocumentAIAnalyzer';
import AppealCalculator from './AppealCalculator';
import ProceduralDeadlines from './ProceduralDeadlines';
import CourtFeesCalculator from './CourtFeesCalculator';
import AdminNoticesManager from './AdminNoticesManager';
import DocumentExporter from './DocumentExporter';
import GovAndBackupPanel from './GovAndBackupPanel';
import CameraScannerModal from './CameraScannerModal';
import { collectAllCases, speakArabicUniversal } from './AlertEngine';

interface ClientContact { id: string; name: string; phones: string[]; note: string; }

export default function SyncBar() {
  const [code, setCode] = useState(() => localStorage.getItem('ajenda_sync_code') || '');
  const [modal, setModal] = useState<'none' | 'sync' | 'contacts' | 'docai' | 'appeal' | 'deadlines' | 'fees' | 'notices' | 'export' | 'gov' | 'backup' | 'qr'>('none');

  const [contacts, setContacts] = useState<ClientContact[]>(() => {
    try { return JSON.parse(localStorage.getItem('ajenda_client_phones') || '[]'); } catch { return []; }
  });
  const [cName, setCName] = useState('');
  const [cPhonesStr, setCPhonesStr] = useState('');
  const [cNote, setCNote] = useState('');

  useEffect(() => { if (code.trim().length >= 12) initCloudSync(); }, []);
  useEffect(() => { localStorage.setItem('ajenda_client_phones', JSON.stringify(contacts)); }, [contacts]);

  const readRollAloud = () => {
    const cases = collectAllCases();
    if (!cases.length) {
      speakArabicUniversal('لا توجد جلسات مسجلة في الرول حالياً.');
      return alert('لا توجد جلسات مسجلة في الرول حالياً.');
    }
    const summary = cases
      .slice(0, 8)
      .map((c, idx) => {
        const dt = c.nextSession || c.sessionDate || c.date || '';
        const ct = c.court || 'المحكمة المختصة';
        const nm = c.clientName || c.title || c.caseNumber || 'دعوى';
        return `الجلسة رقم ${idx + 1}: ${nm}، أمام ${ct}، بتاريخ ${dt}`;
      })
      .join('. ');
    speakArabicUniversal('قراءة رول الجلسات المسجل في الأجندة. ' + summary);
  };

  const saveCode = async () => {
    const clean = code.trim();
    if (clean.length < 12) return alert('الكود يجب أن يكون 12 حرفاً على الأقل.');
    localStorage.setItem('ajenda_sync_code', clean);
    alert(await syncNow(false));
    initCloudSync();
    setModal('none');
  };

  const addClientPhones = () => {
    if (!cName.trim() || !cPhonesStr.trim()) return;
    const phones = cPhonesStr.split(/[,،\n-]+/).map((p) => p.trim()).filter(Boolean);
    setContacts([{ id: Date.now().toString(), name: cName.trim(), phones, note: cNote.trim() }, ...contacts]);
    setCName(''); setCPhonesStr(''); setCNote('');
  };

  const openWa = (name: string, raw: string) => {
    let digits = raw.replace(/\D/g, '');
    if (digits.startsWith('01')) digits = '2' + digits;
    else if (digits.startsWith('00')) digits = digits.slice(2);
    const msg = 'السلام عليكم أستاذ/ ' + name + '، تحية طيبة من مكتب المستشار/ طلعت مرعي.';
    window.open('https://whatsapp.com' + digits + '&text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
  };

  return (
    <div dir="rtl" className="bg-slate-900 border-b border-amber-500/30 px-2 py-2 text-[11px] text-slate-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto flex flex-wrap gap-1.5 items-center justify-center">
        <button onClick={readRollAloud} className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold">🔊 قراءة الرول صوتياً</button>
        <button onClick={() => setModal('docai')} className="px-2.5 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold">🔍 فحص مستند AI</button>
        <button onClick={() => setModal('deadlines')} className="px-2.5 py-1.5 rounded-lg bg-amber-600/30 text-amber-300 border border-amber-500/40 font-bold">📖 المواعيد الإجرائية</button>
        <button onClick={() => setModal('appeal')} className="px-2.5 py-1.5 rounded-lg bg-red-500/20 text-red-300 border border-red-500/40 font-bold">⏳ مواعيد الطعن</button>
        <button onClick={() => setModal('export')} className="px-2.5 py-1.5 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/40 font-bold">🖨️ قوالب وترويسة</button>
        <button onClick={() => setModal('qr')} className="px-2.5 py-1.5 rounded-lg bg-cyan-600 text-white font-bold">📲 باركود الدائرة</button>
        <button onClick={() => setModal('contacts')} className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold">📞 هواتف ({contacts.length})</button>
        <button onClick={() => setModal('notices')} className="px-2.5 py-1.5 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/40 font-bold">🗂️ أعمال إدارية</button>
        <button onClick={() => setModal('fees')} className="px-2.5 py-1.5 rounded-lg bg-teal-500/20 text-teal-300 border border-teal-500/40 font-bold">🧮 حاسبة الرسوم</button>
        <button onClick={() => setModal('gov')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-amber-300 font-bold">🌐 منصات حكومية</button>
        <button onClick={() => setModal('backup')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-200 font-bold">💾 نسخ احتياطي</button>
        <button onClick={() => setModal(modal === 'sync' ? 'none' : 'sync')} className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-emerald-300 font-bold">☁️ المزامنة</button>
      </div>

      {modal === 'sync' && (
        <div className="max-w-xl mx-auto mt-2 p-3 rounded-xl bg-slate-950 border border-amber-500/40 flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="كود المكتب السري (12 حرفاً فأكثر)..." className="flex-1 p-2 rounded bg-slate-900 border border-slate-700 text-left" dir="ltr" />
          <button onClick={saveCode} className="px-4 py-1.5 rounded bg-amber-500 text-slate-950 font-bold">حفظ</button>
        </div>
      )}

      {modal === 'contacts' && (
        <div className="max-w-3xl mx-auto mt-2 p-3 rounded-xl bg-slate-950 border border-emerald-500/40 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input value={cName} onChange={(e) => setCName(e.target.value)} placeholder="اسم الموكل..." className="p-2 rounded bg-slate-900 border border-slate-700" />
            <input value={cPhonesStr} onChange={(e) => setCPhonesStr(e.target.value)} placeholder="أرقام الهواتف (افصل بفاصلة)..." dir="ltr" className="p-2 rounded bg-slate-900 border border-slate-700 text-left" />
            <input value={cNote} onChange={(e) => setCNote(e.target.value)} placeholder="رقم القضية / ملاحظة..." className="p-2 rounded bg-slate-900 border border-slate-700" />
            <button onClick={addClientPhones} className="bg-amber-500 text-slate-950 rounded font-bold py-2">+ إضافة موكل</button>
          </div>
          <div className="max-h-52 overflow-y-auto space-y-2">
            {contacts.map((c) => (
              <div key={c.id} className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 space-y-1.5">
                <div className="flex justify-between items-center">
                  <div><b className="text-amber-300 text-xs">{c.name}</b> {c.note && <span className="text-slate-400">— {c.note}</span>}</div>
                  <button onClick={() => setContacts(contacts.filter((x) => x.id !== c.id))} className="text-red-400">✕</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {c.phones.map((ph, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
                      <span dir="ltr" className="font-bold">{ph}</span>
                      <a href={'tel:' + ph} className="px-2 py-0.5 rounded bg-sky-600 text-white font-bold">📞</a>
                      <button onClick={() => openWa(c.name, ph)} className="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold">💬 واتساب</button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {modal === 'docai' && <DocumentAIAnalyzer onClose={() => setModal('none')} />}
      {modal === 'deadlines' && <ProceduralDeadlines onClose={() => setModal('none')} />}
      {modal === 'appeal' && <AppealCalculator onClose={() => setModal('none')} />}
      {modal === 'fees' && <CourtFeesCalculator onClose={() => setModal('none')} />}
      {modal === 'notices' && <AdminNoticesManager onClose={() => setModal('none')} />}
      {modal === 'export' && <DocumentExporter onClose={() => setModal('none')} />}
      {(modal === 'gov' || modal === 'backup') && <GovAndBackupPanel mode={modal} onClose={() => setModal('none')} />}
      {modal === 'qr' && (
        <CameraScannerModal
          mode="barcode"
          onResult={(val) => {
            if (val.startsWith('http')) window.open(val, '_blank', 'noopener,noreferrer');
            else { navigator.clipboard.writeText(val); alert('تم نسخ محتوى الباركود: ' + val); }
          }}
          onClose={() => setModal('none')}
        />
      )}
    </div>
  );
}
