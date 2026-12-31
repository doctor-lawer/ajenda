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
  const [docTitle, setDocTitle] = useState('صحيفة دعوى / إعلان / إنذار');
  const [marginNote, setMarginNote] = useState('');
  const [content, setContent] = useState('');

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
    const extraInfo =
      (cfg.academicDegree ? '<div style="font-size:11px;">' + cfg.academicDegree + '</div>' : '') +
      (cfg.phones ? '<div style="font-size:11px;direction:ltr;">📞 ' + cfg.phones + '</div>' : '') +
      (cfg.address ? '<div style="font-size:11px;">📍 ' + cfg.address + '</div>' : '');

    return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>' + docTitle + '</title><style>body{font-family:Tahoma,Arial,sans-serif;padding:25px;color:#000;line-height:1.75;}.page-grid{display:flex;gap:18px;align-items:flex-start;}.main-col{flex:1;}.left-col{width:255px;display:flex;flex-direction:column;gap:12px;}.header-box{' + boxCss + '}.margin-box{width:100%;height:68vh;border:2px solid #1e293b;border-radius:6px;padding:10px;box-sizing:border-box;font-size:13px;white-space:pre-wrap;}.doc-title{text-align:center;font-size:21px;font-weight:bold;text-decoration:underline;margin-bottom:14px;}.doc-body{font-size:18px;white-space:pre-wrap;text-align:justify;}</style></head><body><div class="page-grid"><div class="main-col"><div class="doc-title">' + docTitle + '</div><div class="doc-body">' + content + '</div></div><div class="left-col"><div class="header-box"><div style="font-weight:bold;font-size:15px;">⚖️ ' + cfg.officeName + '</div><div style="font-weight:bold;font-size:14px;margin-top:3px;">' + cfg.lawyerName + '</div><div style="font-size:12px;">' + cfg.barDegree + '</div>' + extraInfo + '</div><div class="margin-box"><div style="font-weight:bold;text-align:center;border-bottom:1px solid #94a3b8;padding-bottom:4px;margin-bottom:6px;">بيان المستند / محضر الإعلان</div>' + marginNote + '</div></div></div></body></html>';
  };

  const handlePrintOrPDF = () => {
    const w = window.open('', '_blank');
    if (!w) return alert('اسمح بالنوافذ المنبثقة للطباعة أو الحفظ PDF');
    w.document.write(buildPrintableHTML());
    w.document.close();
    setTimeout(() => w.print(), 400);
  };

  const handleExportWord = () => {
    const blob = new Blob(['\ufeff', buildPrintableHTML()], { type: 'application/msword' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (docTitle || 'مستند') + '.doc';
    a.click();
  };

  const shapeOptions: Array<[LetterheadConfig['shape'], string]> = [
    ['shield', '🛡️ درع قضائي'],
    ['rect', '▭ مستطيل'],
    ['square', '⬜ مربع'],
    ['circle', '⭕ دائري'],
    ['oval', '⬭ بيضاوي'],
    ['hex', '⬡ سداسي'],
  ];

  return (
    <div dir="rtl" className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-slate-900 border border-amber-500/50 rounded-2xl max-w-4xl w-full p-4 space-y-3 my-auto text-xs text-slate-100">
        <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-800 pb-2">
          <h2 className="font-bold text-amber-400 text-base">🖨️ محرر الصحف والعرائض والترويسة والطباعة</h2>
          <div className="flex gap-1.5">
            <button onClick={() => setShowCfg(!showCfg)} className="px-3 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">🏛️ الشكل الهندسي للترويسة</button>
            <button onClick={onClose} className="px-2.5 py-1 rounded-lg bg-slate-800">✕</button>
          </div>
        </div>
        {showCfg && (
          <div className="bg-slate-950 border border-amber-500/30 p-3 rounded-xl space-y-2.5">
            <div className="font-bold text-amber-300">اختر الشكل الهندسي للترويسة والختم أعلى يسار الصفحة الأولى:</div>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-1.5">
              {shapeOptions.map(([id, lbl]) => (
                <button key={id} type="button" onClick={() => saveCfg({ ...cfg, shape: id })} className={'py-2 px-1 rounded-lg font-bold border ' + (cfg.shape === id ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-900 text-slate-300 border-slate-800')}>{lbl}</button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div><label className="text-slate-400">اسم المكتب</label><input value={cfg.officeName} onChange={e => saveCfg({ ...cfg, officeName: e.target.value })} className="w-full p-2 rounded bg-slate-900 border border-slate-700 mt-1" /></div>
              <div><label className="text-slate-400">اسم المحامي</label><input value={cfg.lawyerName} onChange={e => saveCfg({ ...cfg, lawyerName: e.target.value })} className="w-full p-2 rounded bg-slate-900 border border-slate-700 mt-1" /></div>
              <div><label className="text-slate-400">درجة القيد</label><input value={cfg.barDegree} onChange={e => saveCfg({ ...cfg, barDegree: e.target.value })} className="w-full p-2 rounded bg-slate-900 border border-slate-700 mt-1" /></div>
              <div><label className="text-slate-400">الدرجة العلمية (اختياري)</label><input value={cfg.academicDegree} onChange={e => saveCfg({ ...cfg, academicDegree: e.target.value })} className="w-full p-2 rounded bg-slate-900 border border-slate-700 mt-1" /></div>
              <div><label className="text-slate-400">الهواتف (اختياري)</label><input value={cfg.phones} onChange={e => saveCfg({ ...cfg, phones: e.target.value })} dir="ltr" className="w-full p-2 rounded bg-slate-900 border border-slate-700 mt-1 text-left" /></div>
              <div><label className="text-slate-400">العنوان (اختياري)</label><input value={cfg.address} onChange={e => saveCfg({ ...cfg, address: e.target.value })} className="w-full p-2 rounded bg-slate-900 border border-slate-700 mt-1" /></div>
            </div>
          </div>
        )}
        <div className="flex flex-wrap gap-2 items-center">
          <input value={docTitle} onChange={e => setDocTitle(e.target.value)} placeholder="عنوان الصحيفة أو الإعلان أو الإنذار..." className="flex-1 p-2 rounded-lg bg-slate-950 border border-slate-700 font-bold" />
          <button onClick={() => setShowCam(true)} className="px-3 py-2 rounded-lg bg-emerald-600 text-white font-bold">📷 ماسح ضوئي حي OCR</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <div className="md:col-span-2 space-y-1"><label className="text-slate-400">متن الصحيفة / الطلب / الإنذار:</label><textarea value={content} onChange={e => setContent(e.target.value)} placeholder="انه في يوم ........ الموافق   /   / 2026..." className="w-full h-56 p-3 rounded-xl bg-slate-950 border border-slate-800 text-sm leading-relaxed" /></div>
          <div className="space-y-1"><label className="text-amber-400 font-bold">هامش يسار الصفحة الأولى (3/4 الصفحة — بيان المستند):</label><textarea value={marginNote} onChange={e => setMarginNote(e.target.value)} placeholder="بيان المستند، رقم القيد، اسم المحضر..." className="w-full h-56 p-3 rounded-xl bg-slate-950 border border-amber-500/40 text-xs leading-relaxed" /></div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <button onClick={handlePrintOrPDF} className="py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold">👁️ معاينة / طباعة / PDF</button>
          <button onClick={handleExportWord} className="py-2.5 rounded-xl bg-sky-600 text-white font-bold">📝 حفظ بصيغة Word</button>
          <button onClick={() => { navigator.clipboard.writeText(content); alert('تم النسخ'); }} className="py-2.5 rounded-xl bg-slate-800 text-slate-200 font-bold col-span-2 sm:col-span-1">📋 نسخ النص</button>
        </div>
