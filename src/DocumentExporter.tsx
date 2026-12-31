import React, { useState } from 'react';
import CameraScannerModal from './CameraScannerModal';

interface LetterheadConfig {
  shape: 'rect' | 'square' | 'circle' | 'shield' | 'oval' | 'hex';
  officeName: string;
  lawyerName: string;
  barDegree: string;
  academicDegree: string;
  phones: string;
  address: string;
}

const TEMPLATES: Record<string, { title: string; margin: string; body: string }> = {
  lawsuit: {
    title: 'صحيفة دعوى مبتدأة',
    margin: 'صحيفة دعوى\nالطالب: .................\nضد: ....................\nرقم: ..... لسنة 2026\nجلسة:   /   / 2026',
    body: 'إنه في يوم ............ الموافق    /    / 2026\nبناء على طلب السيد/ ............................ المقيم في ............................ ومحله المختار مكتب المستشار/ طلعت مرعي المحامي بالنقض.\n\nأنا ........................ محضر محكمة ........................ قد انتقلت في تاريخه أعلاه إلى حيث إقامة:\nالسيد/ ............................ المقيم في ............................ مخاطباً مع/ ............................\n\nوأعلنته بالآتي\n(الوقائع والموضوع)\n........................................................................\n\nبناء عليه\nأنا المحضر سالف الذكر قد انتقلت وسلمته صورة من هذه الصحيفة وكلفته بالحضور أمام محكمة ........................ بجلستها يوم ............ الموافق    /    / 2026 أمام الدائرة (......) ليسمع الحكم عليه:\nأولاً: ............................\nثانياً: إلزامه بالمصاريف ومقابل أتعاب المحاماة.\n\nولأجل العلم،،،',
  },
  notice: {
    title: 'إعلان قضائي',
    margin: 'إعلان قضائي\nرقم: ........\nقلم محضرين: ........\nتاريخ الاستلام:   /   / 2026',
    body: 'إنه في يوم ............ الموافق    /    / 2026\nبناء على طلب السيد/ ............................ ومحله المختار مكتب المستشار/ طلعت مرعي المحامي بالنقض.\n\nأنا ........................ محضر محكمة ........................ قد انتقلت إلى محل إقامة:\nالسيد/ ............................ المقيم في ............................ مخاطباً مع/ ............................\n\nوأعلنته بالآتي\nنبهت على المعلن إليه وسلمته صورة طبق الأصل من ............................ للعلم بما جاء به ونفاذ مفعوله قانوناً.\n\nولأجل العلم،،،',
  },
  warning: {
    title: 'إنذار على يد محضر',
    margin: 'إنذار على يد محضر\nرقم: ........\nقلم محضرين: ........\nالمنذر: ..............',
    body: 'إنه في يوم ............ الموافق    /    / 2026\nبناء على طلب السيد/ ............................ المقيم في ............................ ومحله المختار مكتب المستشار/ طلعت مرعي المحامي بالنقض.\n\nأنا ........................ محضر محكمة ........................ قد انتقلت إلى حيث إقامة:\nالسيد/ ............................ المقيم في ............................ مخاطباً مع/ ............................\n\nوأنذرته بالآتي\nينبه المنذر على المنذر إليه بضرورة ............................ خلال أجل غايته ........ يوماً من تاريخ استلام هذا الإنذار، وإلا سيضطر المنذر لاتخاذ كافة الإجراءات القانونية.\n\nولأجل العلم،،،',
  },
  appeal: {
    title: 'صحيفة استئناف',
    margin: 'صحيفة استئناف\nعن الحكم رقم ..... لسنة ....\nجلسة:   /   / 2026',
    body: 'إنه في يوم ............ الموافق    /    / 2026\nبناء على طلب السيد/ ............................ ومحله المختار مكتب المستشار/ طلعت مرعي المحامي بالنقض.\n\nأنا ........................ محضر محكمة ........................ قد انتقلت إلى محل إقامة:\nالسيد/ ............................ المقيم في ............................ مخاطباً مع/ ............................\n\nوأعلنته بالآتي\nاستئناف الحكم الصادر في الدعوى رقم ........ لسنة ........ بجلسة    /    / 2026.\n\nبناء عليه\nكلفته بالحضور أمام محكمة استئناف ................ بجلستها يوم ............ الموافق    /    / 2026 ليسمع الحكم بقبول الاستئناف شكلاً وفي الموضوع بإلغاء الحكم المستأنف.\n\nولأجل العلم،،،',
  },
};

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
  const [showCam, setShowCam] = useState(false);
  const [docTitle, setDocTitle] = useState(TEMPLATES.lawsuit.title);
  const [marginNote, setMarginNote] = useState(TEMPLATES.lawsuit.margin);
  const [content, setContent] = useState(TEMPLATES.lawsuit.body);

  const applyTemplate = (k: string) => {
    const t = TEMPLATES[k];
    if (!t) return;
    setDocTitle(t.title);
    setMarginNote(t.margin);
    setContent(t.body);
  };

  const saveCfg = (next: LetterheadConfig) => {
    setCfg(next);
    localStorage.setItem('ajenda_letterhead', JSON.stringify(next));
  };

  const buildPrintableHTML = () => {
    const shapes: Record<string, string> = {
      rect: 'width:250px;border:2px solid #0f172a;border-radius:6px;padding:8px;',
      square: 'width:190px;min-height:170px;border:3px double #0f172a;padding:10px;',
      circle: 'width:200px;height:200px;border-radius:50%;border:3px double #0f172a;display:flex;flex-direction:column;justify-content:center;padding:12px;',
      oval: 'width:250px;height:165px;border-radius:50%;border:2px solid #0f172a;display:flex;flex-direction:column;justify-content:center;padding:12px;',
      shield: 'width:240px;border:3px solid #0f172a;border-bottom-left-radius:45px;border-bottom-right-radius:45px;padding:10px;background:#f8fafc;',
      hex: 'width:240px;border:3px solid #0f172a;clip-path:polygon(10% 0%,90% 0%,100% 50%,90% 100%,10% 100%,0% 50%);padding:14px 20px;background:#f8fafc;',
    };
    const boxCss = (shapes[cfg.shape] || shapes.rect) + 'text-align:center;font-size:13px;line-height:1.4;box-sizing:border-box;';
    const extra = (cfg.academicDegree ? '<div>' + cfg.academicDegree + '</div>' : '') + (cfg.phones ? '<div dir="ltr">📞 ' + cfg.phones + '</div>' : '') + (cfg.address ? '<div>📍 ' + cfg.address + '</div>' : '');
    return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>' + docTitle + '</title><style>body{font-family:Tahoma,Arial,sans-serif;padding:25px;color:#000;line-height:1.75;}.grid{display:flex;gap:18px;align-items:flex-start;}.main{flex:1;}.left{width:255px;display:flex;flex-direction:column;gap:12px;}.head{' + boxCss + '}.margin{width:100%;height:68vh;border:2px solid #1e293b;border-radius:6px;padding:10px;box-sizing:border-box;font-size:13px;white-space:pre-wrap;}.title{text-align:center;font-size:21px;font-weight:bold;text-decoration:underline;margin-bottom:14px;}.body{font-size:18px;white-space:pre-wrap;text-align:justify;}</style></head><body><div class="grid"><div class="main"><div class="title">' + docTitle + '</div><div class="body">' + content + '</div></div><div class="left"><div class="head"><b>⚖️ ' + cfg.officeName + '</b><br/><b>' + cfg.lawyerName + '</b><br/>' + cfg.barDegree + extra + '</div><div class="margin"><div style="font-weight:bold;text-align:center;border-bottom:1px solid #94a3b8;padding-bottom:4px;margin-bottom:6px;">بيان المستند / محضر الإعلان</div>' + marginNote + '</div></div></div></body></html>';
  };

  const handlePrintOrPDF = () => {
    const w = window.open('', '_blank');
    if (!w) return alert('اسمح بالنوافذ المنبثقة للطباعة أو الحفظ PDF');
    w.document.write(buildPrintableHTML());
    w.document.close();
    setTimeout(() => w.print(), 400);
  };

  const handleExportWord = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff', buildPrintableHTML()], { type: 'application/msword' }));
    a.download = (docTitle || 'مستند') + '.doc';
    a.click();
  };

  const shapesList: Array<[LetterheadConfig['shape'], string]> = [['shield', '🛡️ درع'], ['rect', '▭ مستطيل'], ['square', '⬜ مربع'], ['circle', '⭕ دائري'], ['oval', '⬭ بيضاوي'], ['hex', '⬡ سداسي']];

  return (
    <div dir="rtl" className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-slate-900 border border-amber-500/50 rounded-2xl max-w-4xl w-full p-4 space-y-3 my-auto text-xs text-slate-100">
        <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-800 pb-2">
          <h2 className="font-bold text-amber-400 text-base">🖨️ قوالب الصحف والإعلانات والإنذارات والترويسة</h2>
          <div className="flex gap-1.5">
            <button onClick={() => setShowCfg(!showCfg)} className="px-3 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">🏛️ الشكل الهندسي للترويسة</button>
            <button onClick={onClose} className="px-2.5 py-1 rounded-lg bg-slate-800">✕</button>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 items-center bg-slate-950 p-2 rounded-xl border border-slate-800">
          <span className="text-amber-400 font-bold ml-1">📄 قوالب جاهزة:</span>
          <button onClick={() => applyTemplate('lawsuit')} className="px-2.5 py-1 rounded bg-slate-800 hover:bg-amber-500 hover:text-slate-950 font-bold">صحيفة دعوى</button>
          <button onClick={() => applyTemplate('notice')} className="px-2.5 py-1 rounded bg-slate-800 hover:bg-amber-500 hover:text-slate-950 font-bold">إعلان قضائي</button>
          <button onClick={() => applyTemplate('warning')} className="px-2.5 py-1 rounded bg-slate-800 hover:bg-amber-500 hover:text-slate-950 font-bold">إنذار على يد محضر</button>
          <button onClick={() => applyTemplate('appeal')} className="px-2.5 py-1 rounded bg-slate-800 hover:bg-amber-500 hover:text-slate-950 font-bold">صحيفة استئناف</button>
        </div>
        {showCfg && (
                <div className="bg-slate-950 border border-amber-500/30 p-3 rounded-xl space-y-2.5">
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {shapesList.map(([id, lbl]) => (
                <button key={id} type="button" onClick={() => saveCfg({ ...cfg, shape: id })} className={'py-2 px-1 rounded-lg font-bold border ' + (cfg.shape === id ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-900 text-slate-300 border-slate-800')}>{lbl}</button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input value={cfg.officeName} onChange={e => saveCfg({ ...cfg, officeName: e.target.value })} placeholder="اسم المكتب" className="p-2 rounded bg-slate-900 border border-slate-700" />
              <input value={cfg.lawyerName} onChange={e => saveCfg({ ...cfg, lawyerName: e.target.value })} placeholder="اسم المحامي" className="p-2 rounded bg-slate-900 border border-slate-700" />
              <input value={cfg.barDegree} onChange={e => saveCfg({ ...cfg, barDegree: e.target.value })} placeholder="درجة القيد" className="p-2 rounded bg-slate-900 border border-slate-700" />
              <input value={cfg.academicDegree} onChange={e => saveCfg({ ...cfg, academicDegree: e.target.value })} placeholder="الدرجة العلمية (اختياري)" className="p-2 rounded bg-slate-900 border border-slate-700" />
              <input value={cfg.phones} onChange={e => saveCfg({ ...cfg, phones: e.target.value })} placeholder="الهواتف (اختياري)" dir="ltr" className="p-2 rounded bg-slate-900 border border-slate-700 text-left" />
              <input value={cfg.address} onChange={e => saveCfg({ ...cfg, address: e.target.value })} placeholder="العنوان (اختياري)" className="p-2 rounded bg-slate-900 border border-slate-700" />
            </div>
          </div>
        )}
        <div className="flex flex-wrap gap-2 items-center">
          <input value={docTitle} onChange={e => setDocTitle(e.target.value)} placeholder="عنوان الصحيفة أو الإعلان أو الإنذار..." className="flex-1 p-2 rounded-lg bg-slate-950 border border-slate-700 font-bold" />
          <button onClick={() => setShowCam(true)} className="px-3 py-2 rounded-lg bg-emerald-600 text-white font-bold">📷 ماسح ضوئي حي OCR</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <div className="md:col-span-2 space-y-1"><label className="text-slate-400">متن الصحيفة / الطلب / الإنذار:</label><textarea value={content} onChange={e => setContent(e.target.value)} className="w-full h-56 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs leading-relaxed" /></div>
          <div className="space-y-1"><label className="text-amber-400 font-bold">هامش يسار الصفحة الأولى (3/4 الصفحة — بيان المستند):</label><textarea value={marginNote} onChange={e => setMarginNote(e.target.value)} className="w-full h-56 p-3 rounded-xl bg-slate-950 border border-amber-500/40 text-xs leading-relaxed" /></div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <button onClick={handlePrintOrPDF} className="py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold">👁️ معاينة / طباعة / PDF</button>
          <button onClick={handleExportWord} className="py-2.5 rounded-xl bg-sky-600 text-white font-bold">📝 حفظ بصيغة Word</button>
          <button onClick={() => { navigator.clipboard.writeText(content); alert('تم النسخ'); }} className="py-2.5 rounded-xl bg-slate-800 text-slate-200 font-bold col-span-2 sm:col-span-1">📋 نسخ النص</button>
        </div>
        {showCam && <CameraScannerModal mode="ocr" onResult={txt => setContent(p => (p ? p + '\n' + txt : txt))} onClose={() => setShowCam(false)} />}
      </div>
    </div>
  );
}

