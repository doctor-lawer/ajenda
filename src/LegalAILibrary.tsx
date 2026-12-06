import React, { useState, useEffect } from 'react';

export interface LegalTemplate {
  id: string;
  category: 'laws' | 'contracts' | 'pleadings';
  title: string;
  content: string;
}

const INIT: LegalTemplate[] = [
  {
    id: '1',
    category: 'laws',
    title: 'المادة 147 مدني مصري',
    content: 'العقد شريعة المتعاقدين، فلا يجوز نقضه ولا تعديله إلا باتفاق الطرفين، أو للأسباب التي يقررها القانون.',
  },
  {
    id: '2',
    category: 'contracts',
    title: 'عقد بيع ابتدائي',
    content:
      'إنه في يوم ..../..../2026 تحرر هذا العقد بين:\nأولاً: السيد/ ............ (بائع)\nثانياً: السيد/ ............ (مشترٍ)\nالبند الأول: باع الطرف الأول للطرف الثاني ما هو ............ نظير ثمن قدره ........ جنيه.',
  },
  {
    id: '3',
    category: 'pleadings',
    title: 'صحيفة دعوى صحة ونفاذ',
    content:
      'إنه في يوم ..../..../2026 بناءً على طلب السيد/ ............ وموطنه المختار مكتب المستشار/ طلعت مرعي.\nأنا .... محضر محكمة .... أعلنت السيد/ ............ ليسمع الحكم بصحة ونفاذ عقد البيع المؤرخ ..../..../2026.',
  },
];

export default function LegalAILibrary({ onBack }: { onBack?: () => void }) {
  const [tab, setTab] = useState<'ai' | 'laws' | 'contracts' | 'pleadings'>('ai');
  const [items, setItems] = useState<LegalTemplate[]>(() => {
    try {
      const saved = localStorage.getItem('ajenda_lib');
      return saved ? JSON.parse(saved) : INIT;
    } catch {
      return INIT;
    }
  });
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

  useEffect(() => {
    localStorage.setItem('ajenda_lib', JSON.stringify(items));
  }, [items]);

  const askAI = async () => {
    if (!key.trim()) {
      setShowKey(true);
      alert('أدخل مفتاح Gemini API أولاً');
      return;
    }
    if (!prompt.trim()) return;
    setBusy(true);
    setReply('');
    const sys: Record<string, string> = {
      contract: 'أنت مستشار قانوني مصري. صغ عقداً قانونياً محكماً وفق القانون المصري:',
      pleading: 'أنت محامٍ بالنقض مصري. صغ صحيفة دعوى أو مذكرة دفاع رصينة:',
      law_search: 'اذكر نصوص مواد القانون المصري ذات الصلة مع رقم المادة واسم القانون:',
      defenses: 'استخرج كافة الدفوع الشكلية والموضوعية لصالح الموكل وفق أحكام النقض المصرية:',
    };
    try {
      const host = ['generativelanguage', 'googleapis', 'com'].join('.');
      const url =
        'https://' +
        host +
        '/v1beta/models/gemini-2.5-flash:generateContent?key=' +
        encodeURIComponent(key.trim());
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: sys[task] + '\n' + prompt }] }],
        }),
      });
      const d = await r.json();
      setReply(
        d.error
          ? 'خطأ: ' + d.error.message
          : d.candidates?.[0]?.content?.parts?.[0]?.text || 'لا يوجد رد'
      );
    } catch (e: any) {
      setReply('خطأ اتصال: ' + e.message);
    }
    setBusy(false);
  };

  const saveItem = () => {
    if (!title.trim() || !body.trim()) return;
    if (sel) {
      const up: LegalTemplate = { ...sel, title, content: body };
      setItems(items.map((i) => (i.id === sel.id ? up : i)));
      setSel(up);
    } else {
      const cat: 'laws' | 'contracts' | 'pleadings' =
        tab === 'laws' || tab === 'contracts' || tab === 'pleadings' ? tab : 'contracts';
      const nw: LegalTemplate = {
        id: Date.now().toString(),
        category: cat,
        title,
        content: body,
      };
      setItems([nw, ...items]);
      setSel(nw);
    }
    setEdit(false);
  };

  const handleSaveAiToLib = () => {
    const cat: 'laws' | 'contracts' | 'pleadings' =
      task === 'contract' ? 'contracts' : task === 'law_search' ? 'laws' : 'pleadings';
    const nw: LegalTemplate = {
      id: Date.now().toString(),
      category: cat,
      title: prompt.slice(0, 50) || 'صيغة ذكاء اصطناعي',
      content: reply,
    };
    setItems([nw, ...items]);
    alert('تم الحفظ في المكتبة!');
  };

  const list = items.filter(
    (i) => i.category === tab && (i.title.includes(q) || i.content.includes(q))
  );

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-slate-100 p-4 font-sans">
      <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-2 pb-3 border-b border-amber-500/30">
        <div>
          <h1 className="text-lg font-bold text-amber-400">المساعد الذكي ومكتبة الصيغ والقوانين</h1>
          <p className="text-xs text-slate-400">مكتب المستشار/ طلعت مرعي</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowKey(!showKey)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 text-amber-300 text-xs border border-amber-500/30"
          >
            🔑 مفتاح AI
          </button>
          {onBack && (
            <button
              onClick={onBack}
              className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs"
            >
              العودة للأجندة ↩
            </button>
          )}
        </div>
      </div>

      {showKey && (
        <div className="max-w-6xl mx-auto mt-3 p-3 rounded-xl bg-slate-900 border border-amber-500/40 flex gap-2">
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="AIzaSy..."
            className="flex-1 px-3 py-1.5 rounded bg-slate-950 border border-slate-700 text-left text-sm"
          />
          <button
            onClick={() => {
              localStorage.setItem('ajenda_key', key.trim());
              setShowKey(false);
            }}
            className="px-4 py-1.5 rounded bg-amber-500 text-slate-950 font-bold text-xs"
          >
            حفظ
          </button>
        </div>
      )}

      <div className="max-w-6xl mx-auto flex flex-wrap gap-2 my-3">
        {(
          [
            ['ai', '🤖 المساعد الذكي'],
            ['laws', '⚖️ القوانين'],
            ['contracts', '📝 العقود'],
            ['pleadings', '🏛️ الصحف'],
          ] as const
        ).map(([id, lbl]) => (
          <button
            key={id}
            onClick={() => {
              setTab(id);
              setSel(null);
              setEdit(false);
            }}
            className={
              'px-3 py-2 rounded-xl font-bold text-xs ' +
              (tab === id
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 border border-slate-800')
            }
          >
            {lbl}
          </button>
        ))}
      </div>

      {tab === 'ai' ? (
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['contract', 'صياغة عقد'],
                  ['pleading', 'صياغة صحيفة'],
                  ['law_search', 'مواد قانونية'],
                  ['defenses', 'استخراج دفوع'],
                ] as const
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  onClick={() => setTask(id)}
                  className={
                    'p-2 rounded-xl text-xs font-bold border ' +
                    (task === id
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400')
                  }
                >
                  {lbl}
                </button>
              ))}
            </div>
            <textarea
              rows={6}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="اكتب تفاصيل الطلب أو الوقائع..."
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-sm"
            />
            <button
              onClick={askAI}
              disabled={busy}
              className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm"
            >
              {busy ? 'جاري التنفيذ...' : '✨ تنفيذ بالذكاء الاصطناعي'}
            </button>
          </div>
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex flex-col">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-bold text-amber-400">النتيجة:</span>
              {reply && (
                <div className="flex gap-2">
                  <button
                    onClick={() => navigator.clipboard.writeText(reply)}
                    className="px-2.5 py-1 rounded bg-slate-800 text-xs"
                  >
                    📋 نسخ
                  </button>
                  <button
                    onClick={handleSaveAiToLib}
                    className="px-2.5 py-1 rounded bg-emerald-600 text-xs font-bold"
                  >
                    💾 حفظ
                  </button>
                </div>
              )}
            </div>
            <textarea
              readOnly
              value={reply}
              className="flex-1 min-h-[260px] w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-sm whitespace-pre-wrap"
            />
          </div>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-4">
