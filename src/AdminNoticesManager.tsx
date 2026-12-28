import React, { useState } from 'react';

export interface NoticeRecord {
  id: string;
  kind: 'إعلان' | 'إنذار';
  bailiffCourt: string;
  subject: string;
  noticeNumber: string;
  deliveryDate: string;
  receiptDate: string;
  linkedClient?: string;
  linkedCase?: string;
  circuitTelegram?: string;
}

export default function AdminNoticesManager({ onClose }: { onClose: () => void }) {
  const [list, setList] = useState<NoticeRecord[]>(() => {
    try { return JSON.parse(localStorage.getItem('ajenda_notices') || '[]'); } catch { return []; }
  });

  const [kind, setKind] = useState<'إعلان' | 'إنذار'>('إعلان');
  const [bailiffCourt, setBailiffCourt] = useState('');
  const [subject, setSubject] = useState('');
  const [noticeNumber, setNoticeNumber] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(new Date().toISOString().split('T')[0]);
  const [receiptDate, setReceiptDate] = useState('');
  const [linkedClient, setLinkedClient] = useState('');
  const [linkedCase, setLinkedCase] = useState('');
  const [circuitTelegram, setCircuitTelegram] = useState('');

  const toEnNum = (v: string) => v.replace(/[٠-٩]/g, d => '0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)]);

  const saveNotice = () => {
    if (!bailiffCourt.trim() || !subject.trim()) return alert('أدخل قلم محضرين المحكمة والبيان');
    const item: NoticeRecord = {
      id: Date.now().toString(),
      kind,
      bailiffCourt: bailiffCourt.trim(),
      subject: subject.trim(),
      noticeNumber: toEnNum(noticeNumber.trim()),
      deliveryDate,
      receiptDate,
      linkedClient: linkedClient.trim() || undefined,
      linkedCase: linkedCase.trim() || undefined,
      circuitTelegram: circuitTelegram.trim() || undefined,
    };
    const updated = [item, ...list];
    setList(updated);
    localStorage.setItem('ajenda_notices', JSON.stringify(updated));
    setBailiffCourt(''); setSubject(''); setNoticeNumber(''); setReceiptDate(''); setLinkedClient(''); setLinkedCase(''); setCircuitTelegram('');
    alert(`تم حفظ الـ ${kind} وربط تاريخ الاستلام بالتنبيه الصوتي التلقائي.`);
  };

  const delNotice = (id: string) => {
    const updated = list.filter(x => x.id !== id);
    setList(updated);
    localStorage.setItem('ajenda_notices', JSON.stringify(updated));
  };

  return (
    <div dir="rtl" className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-slate-900 border border-amber-500/50 rounded-2xl max-w-2xl w-full p-4 space-y-3 my-auto text-xs text-slate-100">
        <div className="flex justify-between items-center border-b border-slate-800 pb-2">
          <h2 className="font-bold text-amber-400 text-base">🗂️ الأعمال الإدارية — سجل الإعلانات والإنذارات القضائية</h2>
          <button onClick={onClose} className="px-2.5 py-1 rounded bg-slate-800">✕ إغلاق</button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="text-slate-400">النوع</label>
            <select value={kind} onChange={e => setKind(e.target.value as any)} className="w-full p-2 rounded bg-slate-950 border border-slate-700 mt-1 font-bold text-amber-300">
              <option value="إعلان">إعلان قضائي</option>
              <option value="إنذار">إنذار على يد محضر</option>
            </select>
          </div>
          <div><label className="text-slate-400">قلم محضرين محكمة ...</label><input value={bailiffCourt} onChange={e => setBailiffCourt(e.target.value)} placeholder="مثال: محضرين مدينة نصر أول" className="w-full p-2 rounded bg-slate-950 border border-slate-700 mt-1" /></div>
          <div className="sm:col-span-2"><label className="text-slate-400">البيان / الموضوع</label><input value={subject} onChange={e => setSubject(e.target.value)} placeholder="إعلان بصحيفة دعوى / إنذار عرض أجرة..." className="w-full p-2 rounded bg-slate-950 border border-slate-700 mt-1" /></div>
          <div><label className="text-slate-400">رقم الإعلان / الإنذار (أرقام إنجليزية)</label><input value={noticeNumber} onChange={e => setNoticeNumber(toEnNum(e.target.value))} placeholder="14520" dir="ltr" className="w-full p-2 rounded bg-slate-950 border border-slate-700 mt-1 text-left" /></div>
          <div><label className="text-slate-400">رابط تليجرام / باركود الدائرة (اختياري)</label><input value={circuitTelegram} onChange={e => setCircuitTelegram(e.target.value)} placeholder="https://t.me..." dir="ltr" className="w-full p-2 rounded bg-slate-950 border border-slate-700 mt-1 text-left" /></div>
          <div><label className="text-slate-400">تاريخ التسليم لقلم المحضرين</label><input type="date" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} className="w-full p-2 rounded bg-slate-950 border border-slate-700 mt-1" /></div>
          <div><label className="text-amber-400 font-bold">تاريخ الاستلام (مرتبط بالتنبيه الصوتي)</label><input type="date" value={receiptDate} onChange={e => setReceiptDate(e.target.value)} className="w-full p-2 rounded bg-slate-950 border border-amber-500/50 mt-1" /></div>
          <div><label className="text-slate-400">🔗 ربط بموكل (اختياري)</label><input value={linkedClient} onChange={e => setLinkedClient(e.target.value)} placeholder="اسم الموكل..." className="w-full p-2 rounded bg-slate-950 border border-slate-700 mt-1" /></div>
          <div><label className="text-slate-400">⚖️ ربط بقضية (اختياري)</label><input value={linkedCase} onChange={e => setLinkedCase(e.target.value)} placeholder="رقم وسنة الدعوى..." className="w-full p-2 rounded bg-slate-950 border border-slate-700 mt-1" /></div>
        </div>

        <button onClick={saveNotice} className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm">
          💾 حفظ الـ {kind} وتفعيل التنبيه الصوتي
        </button>

        <div className="max-h-44 overflow-y-auto space-y-1.5 pt-2 border-t border-slate-800">
          {list.map(n => (
            <div key={n.id} className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex flex-wrap justify-between items-center gap-2">
              <div className="space-y-0.5">
                <div><span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold ml-1">{n.kind} رقم {n.noticeNumber || '-'}</span> <b>{n.bailiffCourt}</b> — {n.subject}</div>
                <div className="text-[11px] text-slate-400">تسليم: {n.deliveryDate} | استلام: <b className="text-emerald-400">{n.receiptDate || 'لم يحدد'}</b> {n.linkedClient && `| موكل: ${n.linkedClient}`} {n.linkedCase && `| قضية: ${n.linkedCase}`}</div>
              </div>
              <div className="flex gap-1.5">
                {n.circuitTelegram && <a href={n.circuitTelegram} target="_blank" rel="noopener noreferrer" className="px-2 py-1 rounded bg-sky-600 text-white font-bold">📲 تليجرام الدائرة</a>}
                <button onClick={() => delNotice(n.id)} className="px-2 py-1 rounded bg-red-500/20 text-red-400">✕</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
