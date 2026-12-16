import React, { useState, useEffect } from 'react';
import { initCloudSync, syncNow } from './firebaseSync';
import DocumentAIAnalyzer from './DocumentAIAnalyzer';

interface Contact { id: string; name: string; phone: string; note: string; }

export default function SyncBar() {
  const [code, setCode] = useState(() => localStorage.getItem('ajenda_sync_code') || '');
  const [panel, setPanel] = useState<'none' | 'sync' | 'contacts'>('none');
  const [showDocAI, setShowDocAI] = useState(false);
  const [busy, setBusy] = useState(false);

  const [contacts, setContacts] = useState<Contact[]>(() => {
    try { return JSON.parse(localStorage.getItem('ajenda_contacts') || '[]'); } catch { return []; }
  });
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cNote, setCNote] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (code.trim().length >= 12) initCloudSync();
  }, []);

  useEffect(() => {
    localStorage.setItem('ajenda_contacts', JSON.stringify(contacts));
  }, [contacts]);

  const handleSaveCode = async () => {
    const clean = code.trim();
    if (clean.length < 12) return alert('يجب أن يكون الكود 12 حرفاً أو رقماً على الأقل.');
    localStorage.setItem('ajenda_sync_code', clean);
    setBusy(true);
    try {
      const msg = await syncNow(false);
      initCloudSync();
      alert(msg);
      setPanel('none');
    } catch (e: any) {
      alert('تعذر الاتصال بالسحابة: ' + e.message);
    }
    setBusy(false);
  };

  const handleManualSync = async (pull: boolean) => {
    setBusy(true);
    try { alert(await syncNow(pull)); } catch (e: any) { alert('خطأ: ' + e.message); }
    setBusy(false);
  };

  const addContact = () => {
    if (!cName.trim() || !cPhone.trim()) return;
    setContacts([{ id: Date.now().toString(), name: cName.trim(), phone: cPhone.trim(), note: cNote.trim() }, ...contacts]);
    setCName(''); setCPhone(''); setCNote('');
  };

    const openWhatsApp = (c: Contact) => {
    let digits = c.phone.replace(/\D/g, '');
    if (digits.startsWith('01')) digits = '2' + digits;
    else if (digits.startsWith('00')) digits = digits.slice(2);
    const msg = 'السلام عليكم أستاذ/ ' + c.name + '، تحية طيبة من مكتب المستشار/ طلعت مرعي.';
    window.open('https://whatsapp.com' + digits + '&text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
  };

  const active = code.trim().length >= 12;
  const filtered = contacts.filter(c => c.name.includes(search) || c.phone.includes(search) || c.note.includes(search));

  return (
    <div dir="rtl" className="bg-slate-900 border-b border-slate-800 px-3 py-1.5 text-xs text-slate-200">
      <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-2">
        <div className="flex items-center gap-2">
          <span className={'w-2 h-2 rounded-full ' + (active ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500')} />
          <span>{active ? '☁️ متصل بالسحابة' : '📴 محلي'}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button onClick={() => setShowDocAI(true)} className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-bold">
            🔍 فحص مستند بالذكاء الاصطناعي
          </button>
          <button onClick={() => setPanel(panel === 'contacts' ? 'none' : 'contacts')} className="px-2.5 py-1 rounded bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 font-bold">
            📞 الهواتف ({contacts.length})
          </button>
          <button onClick={() => setPanel(panel === 'sync' ? 'none' : 'sync')} className="px-2.5 py-1 rounded bg-slate-800 text-amber-300 font-bold">
            ☁️ المزامنة
          </button>
        </div>
      </div>

      {panel === 'sync' && (
        <div className="max-w-6xl mx-auto mt-2 p-3 rounded-xl bg-slate-950 border border-amber-500/40 space-y-2">
          <div className="flex flex-wrap gap-2">
            <input type="text" value={code} onChange={e => setCode(e.target.value)} placeholder="كود المكتب السري (12 حرفاً فأكثر)..." className="flex-1 min-w-[200px] px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-left text-sm" />
            <button disabled={busy} onClick={handleSaveCode} className="px-4 py-1.5 rounded bg-amber-500 text-slate-950 font-bold">{busy ? 'جاري...' : '💾 تفعيل'}</button>
          </div>
          {active && (
            <div className="flex flex-wrap gap-2 pt-1">
              <button disabled={busy} onClick={() => handleManualSync(false)} className="px-3 py-1 rounded bg-sky-600 text-white font-bold">⬆️ رفع للسحابة</button>
              <button disabled={busy} onClick={() => handleManualSync(true)} className="px-3 py-1 rounded bg-emerald-600 text-white font-bold">⬇️ جلب من السحابة</button>
            </div>
          )}
        </div>
      )}

      {panel === 'contacts' && (
        <div className="max-w-6xl mx-auto mt-2 p-3 rounded-xl bg-slate-950 border border-emerald-500/40 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input value={cName} onChange={e => setCName(e.target.value)} placeholder="اسم الموكل..." className="p-2 rounded bg-slate-900 border border-slate-700" />
            <input type="tel" value={cPhone} onChange={e => setCPhone(e.target.value)} placeholder="الهاتف (010...)..." className="p-2 rounded bg-slate-900 border border-slate-700 text-left" />
            <input value={cNote} onChange={e => setCNote(e.target.value)} placeholder="ملاحظة..." className="p-2 rounded bg-slate-900 border border-slate-700" />
            <button onClick={addContact} className="bg-amber-500 text-slate-950 rounded font-bold py-2">+ إضافة</button>
          </div>
          {contacts.length > 0 && <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 بحث..." className="w-full p-1.5 rounded bg-slate-900 border border-slate-800" />}
          <div className="max-h-48 overflow-y-auto space-y-1.5">
            {filtered.map(c => (
              <div key={c.id} className="flex flex-wrap justify-between items-center gap-2 bg-slate-900 px-3 py-2 rounded-lg border border-slate-800">
                <div><b className="text-amber-300">{c.name}</b> <span className="text-slate-400" dir="ltr">({c.phone})</span> {c.note && <span>— {c.note}</span>}</div>
                <div className="flex gap-1.5">
                  <a href={'tel:' + c.phone.replace(/\s+/g, '')} className="px-2.5 py-1 rounded bg-sky-600 text-white font-bold">📞 اتصال</a>
                  <button onClick={() => openWhatsApp(c)} className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold">💬 واتساب</button>
                  <button onClick={() => setContacts(contacts.filter(x => x.id !== c.id))} className="px-2 py-1 rounded bg-red-500/20 text-red-400">✕</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showDocAI && <DocumentAIAnalyzer onClose={() => setShowDocAI(false)} />}
    </div>
  );
}
