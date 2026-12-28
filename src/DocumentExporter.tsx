import React, { useState } from 'react';

interface LetterheadConfig {
  shape: 'rect' | 'square' | 'circle' | 'shield';
  officeName: string;
  lawyerName: string;
  barDegree: string;
  academicDegree: string;
  phones: string;
  address: string;
}

export default function DocumentExporter({ onClose }: { onClose: () => void }) {
  const [cfg, setCfg] = useState<LetterheadConfig>(() => {
    try {
      return JSON.parse(localStorage.getItem('ajenda_letterhead') || 'null') || {
        shape: 'shield',
        officeName: 'مكتب المستشار/ طلعت مرعي للمحاماة والاستشارات القانونية',
        lawyerName: 'المستشار/ طلعت مرعي',
        barDegree: 'المحامي بالنقض والإدارية والدستورية العليا',
        academicDegree: '',
        phones: '',
        address: '',
      };
    } catch {
      return { shape: 'shield', officeName: 'مكتب المستشار/ طلعت مرعي', lawyerName: 'المستشار/ طلعت مرعي', barDegree: 'المحامي بالنقض', academicDegree: '', phones: '', address: '' };
    }
  });

  const [showCfg, setShowCfg] = useState(false);
  const [docTitle, setDocTitle] = useState('صحيفة دعوى / طلب قضائي');
  const [content, setContent] = useState('');
  const [listening, setListening] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);

  const saveCfg = (next: LetterheadConfig) => {
    setCfg(next);
    localStorage.setItem('ajenda_letterhead', JSON.stringify(next));
  };

  // الإملاء الصوتي العربي المباشر
  const startVoiceDictation = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return alert('متصفحك الحالي لا يدعم الإملاء الصوتي المباشر، استخدم لوحة مفاتيح الهاتف أو Chrome.');
    const rec = new SR();
    rec.lang = 'ar-EG';
    rec.continuous = false;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e: any) => {
      const transcript = e.results?.[0]?.[0]?.transcript || '';
      if (transcript) setContent(prev => (prev ? prev + ' ' + transcript : transcript));
    };
    rec.start();
  };

  // الماسح الضوئي OCR لاستخراج النص من صورة مستند
  const runOCR = async (file?: File) => {
    if (!file) return;
    const apiKey = (localStorage.getItem('ajenda_gemini_key') || localStorage.getItem('ajenda_key') || '').trim();
    if (!apiKey) return alert('أدخل مفتاح Gemini API أولاً في زر الفاحص الذكي لتشغيل الماسح الضوئي OCR.');
    setOcrLoading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1] || '';
      try {
        const host = ['generativelanguage', 'googleapis', 'com'].join('.');
        const url = 'https://' + host + '/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + encodeURIComponent(apiKey);
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: 'استخرج كل النص العربي المكتوب في هذه الصورة بدقة تامة وبدون أي مقدمات أو تعليقات:' }, { inline_data: { mime_type: file.type || 'image/jpeg', data: base64 } }] }]
          })
        });
        const data = await res.json();
        const extracted = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        if (extracted) setContent(prev => (prev ? prev + '\n\n' + extracted : extracted));
      } catch {
        alert('تعذر استخراج النص من الصورة.');
      }
      setOcrLoading(false);
    };
    reader.readAsDataURL(file);
  };

  // بناء HTML للطباعة أو الحفظ PDF / Word بالترويسة أعلى يسار الصفحة الأولى
  const buildPrintableHTML = () => {
    const borderStyle =
      cfg.shape === 'circle'
        ? 'border-radius: 50%; width: 210px; height: 210px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; border: 3px double #1e293b;'
        : cfg.shape === 'square'
        ? 'width: 210px; min-height: 170px; border: 3px double #1e293b; text-align: center; padding: 10px;'
        : cfg.shape === 'shield'
        ? 'width: 240px; border: 3px solid #0f172a; border-bottom-left-radius: 40px; border-bottom-right-radius: 40px; text-align: center; padding: 10px; background: #f8fafc;'
        : 'width: 260px; border: 2px solid #1e293b; border-radius: 8px; text-align: center; padding: 8px;';

    return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>${docTitle}</title>
      <style>
        body { font-family: 'Traditional Arabic', 'Tahoma', Arial, sans-serif; padding: 30px; color: #000; line-height: 1.8; }
        .top-row { display: flex; justify-content: flex-end; margin-bottom: 20px; }
        .header-box { ${borderStyle} font-size: 13px; line-height: 1.45; }
        .doc-title { text-align: center; font-size: 22px; font-weight: bold; text-decoration: underline; margin: 15px 0; }
        .doc-body { font-size: 18px; white-space: pre-wrap; text-align: justify; }
      </style></head><body>
      <div class="top-row">
        <div class="header-box">
          <div style="font-weight:bold; font-size:15px;">⚖️ ${cfg.officeName}</div>
          <div style="font-weight:bold; font-size:14px; margin-top:3px;">${cfg.lawyerName}</div>
          <div style="font-size:12px;">${cfg.barDegree}</div>
          ${cfg.academicDegree ? `<div style="font-size:11px;">${cfg.academicDegree}</div>` : ''}
          ${cfg.phones ? `<div style="font-size:11px; direction:ltr;">📞 ${cfg.phones}</div>` : ''}
          ${cfg.address ? `<div style="font-size:11px;">📍 ${cfg.address}</div>` : ''}
        </div>
      </div>
      <div class="doc-title">${docTitle}</div>
      <div class="doc-body">${content}</div>
      </body></html>`;
  };

  const handlePrintOrPDF = () => {
    const w = window.open('', '_blank');
    if (!w) return alert('اسمح بالنوافذ المنبثقة للمعاينة والطباعة / الحفظ كـ PDF');
    w.document.write(buildPrintableHTML());
    w.document.close();
    setTimeout(() => w.print(), 400);
  };

  const handleExportWord = () => {
    const html = buildPrintableHTML();
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${docTitle || 'مستند-قانوني'}.doc`;
    a.click();
  };

  return (
    <div dir="rtl" className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-slate-900 border border-amber-500/50 rounded-2xl max-w-3xl w-full p-4 space-y-3 my-auto text-xs text-slate-100">
        <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-800 pb-2">
          <h2 className="font-bold text-amber-400 text-base">🖨️ محرر الصحف والعرائض والترويسة والطباعة</h2>
          <div className="flex gap-1.5">
            <button onClick={() => setShowCfg(!showCfg)} className="px-3 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">🏛️ إعدادات ترويسة وختم المكتب</button>
            <button onClick={onClose} className="px-2.5 py-1 rounded-lg bg-slate-800">✕</button>
          </div>
        </div>

        {showCfg && (
          <div className="bg-slate-950 border border-amber-500/30 p-3 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-slate-400">شكل الترويسة أعلى يسار الصفحة</label>
              <select value={cfg.shape} onChange={e => saveCfg({ ...cfg, shape: e.target.value as any })} className="w-full p-2 rounded bg-slate-900 border border-slate-700 mt-1">
                <option value="shield">درع قضائي مبتكر (Shield)</option>
                <option value="rect">مستطيل رسمي (Rectangle)</option>
                <option value="square">مربع متوازن (Square)</option>
                <option value="circle">ختم دائري (Circular Stamp)</option>
              </select>
            </div>
            <div><label className="text-slate-400">اسم المكتب</label><input value={cfg.officeName} onChange={e => saveCfg({ ...cfg, officeName: e.target.value })} className="w-full p-2 rounded bg-slate-900 border border-slate-700 mt-1" /></div>
            <div><label className="text-slate-400">اسم المحامي</label><input value={cfg.lawyerName} onChange={e => saveCfg({ ...cfg, lawyerName: e.target.value })} className="w-full p-2 rounded bg-slate-900 border border-slate-700 mt-1" /></div>
            <div><label className="text-slate-400">درجة القيد</label><input value={cfg.barDegree} onChange={e => saveCfg({ ...cfg, barDegree: e.target.value })} className="w-full p-2 rounded bg-slate-900 border border-slate-700 mt-1" /></div>
            <div><label className="text-slate-400">الدرجة العلمية (اختياري)</label><input value={cfg.academicDegree} onChange={e => saveCfg({ ...cfg, academicDegree: e.target.value })} placeholder="دكتوراه / ماجستير..." className="w-full p-2 rounded bg-slate-900 border border-slate-700 mt-1" /></div>
            <div><label className="text-slate-400">أرقام الهواتف (اختياري)</label><input value={cfg.phones} onChange={e => saveCfg({ ...cfg, phones: e.target.value })} dir="ltr" className="w-full p-2 rounded bg-slate-900 border border-slate-700 mt-1 text-left" /></div>
            <div className="sm:col-span-2"><label className="text-slate-400">العنوان (اختياري)</label><input value={cfg.address} onChange={e => saveCfg({ ...cfg, address: e.target.value })} className="w-full p-2 rounded bg-slate-900 border border-slate-700 mt-1" /></div>
          </div>
        )}

        <div className="flex flex-wrap gap-2 items-center">
          <input value={docTitle} onChange={e => setDocTitle(e.target.value)} placeholder="عنوان الصحيفة أو الطلب..." className="flex-1 p-2 rounded-lg bg-slate-950 border border-slate-700 font-bold" />
          <button onClick={startVoiceDictation} className={'px-3 py-2 rounded-lg font-bold ' + (listening ? 'bg-red-600 animate-pulse text-white' : 'bg-sky-600 text-white')}>
