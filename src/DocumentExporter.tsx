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
    margin: 'صحيفة دعوى\nالطالب:\n...............\nضد:\n...............\nرقم: .... / 2026\nجلسة:  /  / 2026',
    body: 'إنه في يوم ............ الموافق    /    / 2026\nبناء على طلب السيد/ ............................ المقيم في ............................ ومحله المختار مكتب المستشار/ طلعت مرعي المحامي بالنقض.\n\nأنا ........................ محضر محكمة ........................ قد انتقلت في تاريخه أعلاه إلى حيث إقامة:\nالسيد/ ............................ المقيم في ............................ مخاطباً مع/ ............................\n\nوأعلنته بالآتي\n(الوقائع والموضوع)\n........................................................................\n\nبناء عليه\nأنا المحضر سالف الذكر قد انتقلت وسلمته صورة من هذه الصحيفة وكلفته بالحضور أمام محكمة ........................ بجلستها يوم ............ الموافق    /    / 2026 أمام الدائرة (......) ليسمع الحكم عليه:\nأولاً: ............................\nثانياً: إلزامه بالمصاريف ومقابل أتعاب المحاماة.\n\nولأجل العلم،،،',
  },
  notice: {
    title: 'إعلان قضائي',
    margin: 'إعلان قضائي\nرقم: .......\nمحضرين: .......\nاستلام:  /  / 2026',
    body: 'إنه في يوم ............ الموافق    /    / 2026\nبناء على طلب السيد/ ............................ ومحله المختار مكتب المستشار/ طلعت مرعي المحامي بالنقض.\n\nأنا ........................ محضر محكمة ........................ قد انتقلت إلى محل إقامة:\nالسيد/ ............................ المقيم في ............................ مخاطباً مع/ ............................\n\nوأعلنته بالآتي\nنبهت على المعلن إليه وسلمته صورة طبق الأصل من ............................ للعلم بما جاء به ونفاذ مفعوله قانوناً.\n\nولأجل العلم،،،',
  },
  warning: {
    title: 'إنذار على يد محضر',
    margin: 'إنذار على يد محضر\nرقم: .......\nمحضرين: .......\nالمنذر: ........',
    body: 'إنه في يوم ............ الموافق    /    / 2026\nبناء على طلب السيد/ ............................ المقيم في ............................ ومحله المختار مكتب المستشار/ طلعت مرعي المحامي بالنقض.\n\nأنا ........................ محضر محكمة ........................ قد انتقلت إلى حيث إقامة:\nالسيد/ ............................ المقيم في ............................ مخاطباً مع/ ............................\n\nوأنذرته بالآتي\nينبه المنذر على المنذر إليه بضرورة ............................ خلال أجل غايته ........ يوماً من تاريخ استلام هذا الإنذار، وإلا سيضطر المنذر لاتخاذ كافة الإجراءات القانونية.\n\nولأجل العلم،،،',
  },
  appeal: {
    title: 'صحيفة استئناف',
    margin: 'صحيفة استئناف\nالحكم: .... / ....\nجلسة:  /  / 2026',
    body: 'إنه في يوم ............ الموافق    /    / 2026\nبناء على طلب السيد/ ............................ ومحله المختار مكتب المستشار/ طلعت مرعي المحامي بالنقض.\n\nأنا ........................ محضر محكمة ........................ قد انتقلت إلى محل إقامة:\nالسيد/ ............................ المقيم في ............................ مخاطباً مع/ ............................\n\nوأعلنته بالآتي\nاستئناف الحكم الصادر في الدعوى رقم ........ لسنة ........ بجلسة    /    / 2026.\n\nبناء عليه\nكلفته بالحضور أمام محكمة استئناف ................ بجلستها يوم ............ الموافق    /    / 2026 ليسمع الحكم بقبول الاستئناف شكلاً وفي الموضوع بإلغاء الحكم المستأنف.\n\nولأجل العلم،،،',
  },
};

export default function DocumentExporter({ onClose }: { onClose: () => void }) {
  const [cfg, setCfg] = useState<LetterheadConfig>(() => {
    try {
      return (
        JSON.parse(localStorage.getItem('ajenda_letterhead') || 'null') || {
          shape: 'shield',
          officeName: 'مكتب المستشار/ طلعت مرعي للمحاماة',
          lawyerName: 'المستشار/ طلعت مرعي',
          barDegree: 'المحامي بالنقض والإدارية والدستورية',
          academicDegree: '',
          phones: '',
          address: '',
        }
      );
    } catch {
      return {
        shape: 'shield',
        officeName: 'مكتب المستشار/ طلعت مرعي',
        lawyerName: 'المستشار/ طلعت مرعي',
        barDegree: 'المحامي بالنقض',
        academicDegree: '',
        phones: '',
        address: '',
      };
    }
  });

  const [showCfg, setShowCfg] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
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
      rect: 'width:165px;border:2px solid #0f172a;border-radius:6px;padding:6px;',
      square: 'width:160px;min-height:145px;border:3px double #0f172a;padding:6px;',
      circle: 'width:165px;height:165px;border-radius:50%;border:3px double #0f172a;display:flex;flex-direction:column;justify-content:center;padding:8px;',
      oval: 'width:165px;height:130px;border-radius:50%;border:2px solid #0f172a;display:flex;flex-direction:column;justify-content:center;padding:8px;',
      shield: 'width:165px;border:2px solid #0f172a;border-bottom-left-radius:35px;border-bottom-right-radius:35px;padding:7px;background:#f8fafc;',
      hex: 'width:165px;border:2px solid #0f172a;clip-path:polygon(10% 0%,90% 0%,100% 50%,90% 100%,10% 100%,0% 50%);padding:10px 14px;background:#f8fafc;',
    };
    const boxCss =
      (shapes[cfg.shape] || shapes.rect) +
      'text-align:center;font-size:10px;line-height:1.35;box-sizing:border-box;';
    const extra =
      (cfg.academicDegree ? '<div>' + cfg.academicDegree + '</div>' : '') +
      (cfg.phones ? '<div dir="ltr">📞 ' + cfg.phones + '</div>' : '') +
      (cfg.address ? '<div>📍 ' + cfg.address + '</div>' : '');
    return (
      '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>' +
      docTitle +
      '</title><style>@page{size:A4;margin:14mm;}body{font-family:Tahoma,Arial,sans-serif;margin:0;padding:10px;color:#000;line-height:1.75;}.grid{display:flex;gap:14px;align-items:flex-start;}.main{flex:1;}.left{width:165px;flex-shrink:0;display:flex;flex-direction:column;gap:10px;}.head{' +
      boxCss +
      '}.margin{width:100%;height:70vh;border:1.5px solid #1e293b;border-radius:5px;padding:7px;box-sizing:border-box;font-size:11px;line-height:1.45;white-space:pre-wrap;}.title{text-align:center;font-size:20px;font-weight:bold;text-decoration:underline;margin-bottom:12px;}.body{font-size:16px;white-space:pre-wrap;text-align:justify;}</style></head><body><div class="grid"><div class="main"><div class="title">' +
      docTitle +
      '</div><div class="body">' +
      content +
      '</div></div><div class="left"><div class="head"><b>⚖️ ' +
      cfg.officeName +
      '</b><br/><b>' +
      cfg.lawyerName +
      '</b><br/>' +
      cfg.barDegree +
      extra +
      '</div><div class="margin"><div style="font-weight:bold;text-align:center;border-bottom:1px solid #94a3b8;padding-bottom:3px;margin-bottom:5px;">بيان المستند</div>' +
      marginNote +
      '</div></div></div></body></html>'
    );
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
    a.href = URL.createObjectURL(
      new Blob(['\ufeff', buildPrintableHTML()], { type: 'application/msword' })
    );
    a.download = (docTitle || 'مستند') + '.doc';
    a.click();
  };

  const shapesList: Array<[LetterheadConfig['shape'], string]> = [
    ['shield', '🛡️ درع'],
    ['rect', '▭ مستطيل'],
    ['square', '⬜ مربع'],
    ['circle', '⭕ دائري'],
    ['oval', '⬭ بيضاوي'],
    ['hex', '⬡ سداسي'],
  ];

  return (
    <div dir="rtl" className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-2 overflow-y-auto">
      <div className="bg-slate-900 border border-amber-500/50 rounded-2xl max-w-4xl w-full p-3.5 space-y-2.5 my-auto text-xs text-slate-100">
        <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-800 pb-2">
          <h2 className="font-bold text-amber-400 text-sm">🖨️ قوالب الصحف والإعلانات والإنذارات والترويسة</h2>
          <div className="flex gap-1.5">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold"
            >
              {showPreview ? '✏️ العودة للتحرير' : '👁️ معاينة صفحة A4 كاملة'}
            </button>
            <button
              onClick={() => setShowCfg(!showCfg)}
              className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold"
            >
              🏛️ الترويسة
            </button>
            <button onClick={onClose} className="px-2.5 py-1 rounded-lg bg-slate-800">
              ✕
            </button>
          </div>
        </div>

        {showPreview ? (
          <div className="bg-slate-800 p-2 rounded-xl flex justify-center overflow-auto max-h-[75vh]">
