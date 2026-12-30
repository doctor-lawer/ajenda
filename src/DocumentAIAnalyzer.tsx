import React, { useState } from 'react';

export default function DocumentAIAnalyzer({ onClose }: { onClose: () => void }) {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('ajenda_gemini_key') || localStorage.getItem('ajenda_key') || '');
  const [fileData, setFileData] = useState<{ base64: string; mime: string; name: string } | null>(null);
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const full = reader.result as string;
      const base64 = full.split(',')[1] || '';
      setFileData({ base64, mime: file.type || 'image/jpeg', name: file.name });
    };
    reader.readAsDataURL(file);
  };

  const analyzeDoc = async () => {
    if (!apiKey.trim()) return alert('أدخل مفتاح Gemini API أولاً أو اضغط على زر الحصول على مفتاح API');
    if (!fileData) return alert('اختر صورة المستند أو ملف PDF أولاً');
    localStorage.setItem('ajenda_gemini_key', apiKey.trim());
    setLoading(true);
    setResult('');

    const promptText =
      'أنت مستشار قانوني ومحامٍ بالنقض مصري خبير. افحص هذا المستند المرفق بدقة متناهية وقدم تقريراً قانونياً منظماً يشمل:\n' +
      '1. ملخص المستند والأطراف والتواريخ.\n' +
      '2. الثغرات القانونية ونقاط القوة والضعف وفق القانون المصري وأحكام النقض.\n' +
      '3. المواعيد القانونية الحتمية (طعن، استئناف، تقادم، سقوط) إن وجدت.\n' +
      '4. النصيحة القانونية والخطوات العملية المقترحة للموكل.\n' +
      (question.trim() ? '\nاستفسار إضافي من المستشار: ' + question.trim() : '');

    const models = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.0-flash'];
    const host = ['generativelanguage', 'googleapis', 'com'].join('.');
    let lastError = '';

    for (const model of models) {
      try {
        const url = 'https://' + host + '/v1beta/models/' + model + ':generateContent?key=' + encodeURIComponent(apiKey.trim());
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }, { inline_data: { mime_type: fileData.mime, data: fileData.base64 } }] }]
          })
        });
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) { setResult(text); setLoading(false); return; }
        lastError = data.error?.message || 'لم يتم استخراج رد';
      } catch (e: any) { lastError = e.message; }
    }
    setResult('تنبيه: ' + lastError);
    setLoading(false);
  };

  return (
    <div dir="rtl" className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-slate-900 border border-amber-500/50 rounded-2xl max-w-3xl w-full p-4 space-y-3 my-auto text-slate-100">
        <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-800 pb-2">
          <div>
            <h2 className="font-bold text-amber-400 text-base">🔍 الفاحص القانوني الذكي للمستندات</h2>
            <p className="text-[11px] text-slate-400">قراءة العقود والصحف والأحكام وتقديم النصح القانوني</p>
          </div>
          <div className="flex gap-1.5">
            <a href="https://google.com" target="_blank" rel="noopener noreferrer" className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold text-xs">
              🔑 الحصول على مفتاح API مجاناً
            </a>
            <button onClick={onClose} className="px-3 py-1 rounded-lg bg-slate-800 text-xs">✕ إغلاق</button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="الصق مفتاح Gemini API (AIzaSy...)..." className="p-2 rounded-lg bg-slate-950 border border-slate-700 text-left" />
          <label className="p-2 rounded-lg bg-slate-950 border border-amber-500/40 text-amber-300 font-bold text-center cursor-pointer truncate">
            {fileData ? '📄 ' + fileData.name : '📎 اختر صورة المستند أو ملف PDF'}
            <input type="file" accept="image/*,application/pdf" onChange={e => handleFile(e.target.files?.[0])} className="hidden" />
          </label>
        </div>

        <input value={question} onChange={e => setQuestion(e.target.value)} placeholder="سؤال محدد حول المستند (اختياري)..." className="w-full p-2 rounded-lg bg-slate-950 border border-slate-700 text-xs" />

        <button onClick={analyzeDoc} disabled={loading} className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm">
          {loading ? '⏳ جاري قراءة المستند وفحصه قانونياً...' : '⚖️ فحص المستند وتقديم النصح القانوني'}
        </button>

        {result && (
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-emerald-400">التقرير والرأي القانوني:</span>
              <button onClick={() => { navigator.clipboard.writeText(result); alert('تم نسخ التقرير!'); }} className="px-2.5 py-1 rounded bg-slate-800 text-slate-200">📋 نسخ التقرير</button>
            </div>
            <textarea readOnly value={result} className="w-full h-64 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs leading-relaxed whitespace-pre-wrap" />
          </div>
        )}
      </div>
    </div>
  );
}
