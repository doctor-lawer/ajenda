import React, { useState, useEffect } from 'react';

export interface LegalTemplate { id: string; category: 'laws' | 'contracts' | 'pleadings'; title: string; content: string; }

const INIT: LegalTemplate[] = [
  { id: '1', category: 'laws', title: 'المادة 147 مدني مصري', content: 'العقد شريعة المتعاقدين، فلا يجوز نقضه ولا تعديله إلا باتفاق الطرفين.' },
  { id: '2', category: 'contracts', title: 'عقد بيع ابتدائي', content: 'إنه في يوم ..../..../2026 تحرر هذا العقد بين الطرف الأول البائع والطرف الثاني المشتري...' },
  { id: '3', category: 'pleadings', title: 'صحيفة دعوى صحة ونفاذ', content: 'إنه في يوم ..../..../2026 بناءً على طلب السيد/ ........ وموطنه المختار مكتب المستشار/ طلعت مرعي...' }
];

export default function LegalAILibrary({ onBack }: { onBack?: () => void }) {
  const [tab, setTab] = useState<'ai' | 'laws' | 'contracts' | 'pleadings'>('ai');
  const [items, setItems] = useState<LegalTemplate[]>(() => { try { return JSON.parse(localStorage.getItem('ajenda_lib') || 'null') || INIT; } catch { return INIT; } });
  const [key, setKey] = useState(() => localStorage.getItem('ajenda_key') || '');
  const [showKey, setShowKey] = useState(!localStorage.getItem('ajenda_key'));
  const [task, setTask] = useState<'contract' | 'pleading' | 'law_search' | 'defenses'>('contract');
  const [prompt, setPrompt] = useState('');
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<LegalTemplate | null>(null);
  const [edit, setEdit] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  useEffect(() => { localStorage.setItem('ajenda_lib', JSON.stringify(items)); }, [items]);

  const askAI = async () => {
    if (!key.trim()) { setShowKey(true); return alert('أدخل مفتاح Gemini API أولاً'); }
    if (!prompt.trim()) return;
    setBusy(true); setReply('');
    const sys: Record<string, string> = { contract: 'صغ عقداً قانونياً مصرياً:', pleading: 'صغ صحيفة دعوى مصرية:', law_search: 'اذكر نصوص القانون المصري:', defenses: 'استخرج الدفوع القانونية:' };
    try {
      const host = ['generativelanguage', 'googleapis', 'com'].join('.');
      const r = await fetch('https://' + host + '/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(key.trim()), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: sys[task] + '\n' + prompt }] }] }) });
      const d = await r.json();
      setReply(d.error ? 'خطأ: ' + d.error.message : (d.candidates?.[0]?.content?.parts?.[0]?.text || 'لا يوجد رد'));
    } catch (e: any) { setReply('خطأ: ' + e.message); }
    setBusy(false);
  };

  const saveItem = () => {
    if (!title.trim() || !body.trim()) return;
    if (sel) { const up = { ...sel, title, content: body }; setItems(items.map(i => (i.id === sel.id ? up : i))); setSel(up); }
    else { const nw: LegalTemplate = { id: Date.now().toString(), category: tab === 'ai' ? 'contracts' : tab, title, content: body }; setItems([nw, ...items]); setSel(nw); }
    setEdit(false);
  };

  const list = items.filter(i => i.category === tab && (i.title.includes(q) || i.content.includes(q)));

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-slate-100 p-4 font-sans">
      <div className="max-w-5xl mx-auto flex justify-between items-center pb-3 border-b border-amber-500/30">
        <div><h1 className="text-lg font-bold text-amber-400">المساعد الذكي ومكتبة الصيغ</h1><p className="text-xs text-slate-400">مكتب المستشار/ طلعت مرعي</p></div>
        <div className="flex gap-2"><button onClick={() => setShowKey(!showKey)} className="px-3 py-1 rounded bg-slate-800 text-amber-300 text-xs">🔑 مفتاح AI</button>{onBack && <button onClick={onBack} className="px-3 py-1 rounded bg-amber-500 text-slate-950 font-bold text-xs">رجوع ↩</button>}</div>
      </div>
      {showKey && <div className="max-w-5xl mx-auto mt-3 p-3 rounded bg-slate-900 flex gap-2"><input type="password" value={key} onChange={e => setKey(e.target.value)} placeholder="AIzaSy..." className="flex-1 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-left text-sm" /><button onClick={() => { localStorage.setItem('ajenda_key', key.trim()); setShowKey(false); }} className="px-3 py-1 rounded bg-amber-500 text-slate-950 font-bold text-xs">حفظ</button></div>}
      <div className="max-w-5xl mx-auto flex flex-wrap gap-2 my-3">{([['ai', '🤖 الذكاء الاصطناعي'], ['laws', '⚖️ القوانين'], ['contracts', '📝 العقود'], ['pleadings', '🏛️ الصحف']] as const).map(([id, lbl]) => <button key={id} onClick={() => { setTab(id); setSel(null); setEdit(false); }} className={'px-3 py-1.5 rounded-lg font-bold text-xs ' + (tab === id ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 text-slate-300')}>{lbl}</button>)}</div>
      {tab === 'ai' ? (
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-900 p-4 rounded-xl space-y-3">
            <div className="grid grid-cols-2 gap-2">{([['contract', 'صياغة عقد'], ['pleading', 'صياغة صحيفة'], ['law_search', 'مواد قانونية'], ['defenses', 'استخراج دفوع']] as const).map(([id, lbl]) => <button key={id} onClick={() => setTask(id)} className={'p-2 rounded text-xs font-bold border ' + (task === id ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'bg-slate-950 border-slate-800')}>{lbl}</button>)}</div>
            <textarea rows={5} value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="اكتب تفاصيل الطلب..." className="w-full p-2.5 rounded bg-slate-950 border border-slate-700 text-sm" />
            <button onClick={askAI} disabled={busy} className="w-full py-2 rounded bg-amber-500 text-slate-950 font-bold text-sm">{busy ? 'جاري التنفيذ...' : '✨ تنفيذ'}</button>
          </div>
          <div className="bg-slate-900 p-4 rounded-xl flex flex-col">
            <div className="flex justify-between mb-2"><span className="text-sm font-bold text-amber-400">النتيجة:</span>{reply && <div className="flex gap-2"><button onClick={() => navigator.clipboard.writeText(reply)} className="px-2 py-1 rounded bg-slate-800 text-xs">نسخ</button><button onClick={() => { const cat = task === 'contract' ? 'contracts' : task === 'law_search' ? 'laws' : 'pleadings'; setItems([{ id: Date.now().toString(), category: cat, title: prompt.slice(0, 40) || 'صيغة AI', content: reply }, ...items]); alert('تم الحفظ!'); }} className="px-2 py-1 rounded bg-emerald-600 text-xs font-bold">حفظ بالمكتبة</button></div>}</div>
            <textarea readOnly value={reply} className="flex-1 min-h-[220px] w-full p-2.5 rounded bg-slate-950 border border-slate-800 text-sm" />
          </div>
        </div>
      ) : (
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-900 p-4 rounded-xl space-y-2">
            <div className="flex gap-2"><input value={q} onChange={e => setQ(e.target.value)} placeholder="بحث..." className="flex-1 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-sm" /><button onClick={() => { setSel(null); setTitle(''); setBody(''); setEdit(true); }} className="px-3 py-1 rounded bg-amber-500 text-slate-950 font-bold text-xs">+ إضافة</button></div>
            {list.map(i => <div key={i.id} onClick={() => { setSel(i); setEdit(false); }} className={'p-2.5 rounded cursor-pointer border ' + (sel?.id === i.id ? 'bg-amber-500/20 border-amber-400' : 'bg-slate-950 border-slate-800')}><div className="font-bold text-xs text-amber-300">{i.title}</div></div>)}
          </div>
          <div className="md:col-span-2 bg-slate-900 p-4 rounded-xl">
            {edit ? <div className="space-y-2"><input value={title} onChange={e => setTitle(e.target.value)} placeholder="العنوان..." className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-sm" /><textarea rows={10} value={body} onChange={e => setBody(e.target.value)} placeholder="النص..." className="w-full p-2.5 rounded bg-slate-950 border border-slate-700 text-sm" /><div className="flex gap-2"><button onClick={saveItem} className="px-4 py-1.5 rounded bg-emerald-600 font-bold text-xs">حفظ</button><button onClick={() => setEdit(false)} className="px-3 py-1.5 rounded bg-slate-800 text-xs">إلغاء</button></div></div>
            : sel ? <div className="space-y-2"><div className="flex justify-between pb-2 border-b border-slate-800"><h2 className="font-bold text-amber-400">{sel.title}</h2><div className="flex gap-2"><button onClick={() => navigator.clipboard.writeText(sel.content)} className="px-2 py-1 rounded bg-slate-800 text-xs">نسخ</button><button onClick={() => { setTitle(sel.title); setBody(sel.content); setEdit(true); }} className="px-2 py-1 rounded bg-amber-500/20 text-amber-300 text-xs">تعديل</button><button onClick={() => { setItems(items.filter(x => x.id !== sel.id)); setSel(null); }} className="px-2 py-1 rounded bg-red-500/20 text-red-400 text-xs">حذف</button></div></div><div className="p-3 rounded bg-slate-950 text-sm whitespace-pre-wrap min-h-[260px]">{sel.content}</div></div>
            : <div className="text-center text-slate-500 py-12 text-sm">اختر بنداً من القائمة أو اضغط «+ إضافة».</div>}
          </div>
        </div>
      )}
    </div>
  );
}
