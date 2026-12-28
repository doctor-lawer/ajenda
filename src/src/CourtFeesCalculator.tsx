import React, { useState } from 'react';

export default function CourtFeesCalculator({ onClose }: { onClose: () => void }) {
  const [feeType, setFeeType] = useState<'proportional' | 'fixed_partial' | 'fixed_full' | 'appeal' | 'urgent'>('proportional');
  const [claimStr, setClaimStr] = useState('');

  // تحويل الأرقام الهندية لإنجليزية تلقائياً
  const normalizeNum = (v: string) => v.replace(/[٠-٩]/g, d => '0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)]).replace(/[^0-9.]/g, '');
  const claim = Number(claimStr) || 0;

  // حساب الرسوم النسبية ورسوم الخدمات وفق القانون 90 لسنة 1944 المعدل بالقانون 126 لسنة 2009
  const calculate = () => {
    if (feeType === 'fixed_partial') return { base: 30, services: 15, stamp: 10, total: 55, note: 'رسم ثابت جزئي (ق 126 لسنة 2009)' };
    if (feeType === 'fixed_full') return { base: 75, services: 37.5, stamp: 15, total: 127.5, note: 'رسم ثابت كلي / غير مقدر القيمة' };
    if (feeType === 'urgent') return { base: 30, services: 15, stamp: 10, total: 55, note: 'دعوى مستعجلة / إشكال تنفيذ' };
    if (feeType === 'appeal') return { base: 100, services: 50, stamp: 20, total: 170, note: 'رسم استئناف غير مقدر (أو نسبي على المحكوم به)' };

    // الرسم النسبي (تعديل القانون 126 لسنة 2009): 2% حتى 250 جنيه، 3% حتى 2000، 4% حتى 4000، 5% فيما زاد
    let base = 0;
    if (claim <= 250) base = claim * 0.02;
    else if (claim <= 2000) base = 5 + (claim - 250) * 0.03;
    else if (claim <= 4000) base = 57.5 + (claim - 2000) * 0.04;
    else base = 137.5 + (claim - 4000) * 0.05;

    base = Math.max(base, 30);
    const services = +(base * 0.5).toFixed(2); // صندوق الخدمات الصحية والاجتماعية 50%
    const stamp = 20;
    return { base: +base.toFixed(2), services, stamp, total: +(base + services + stamp).toFixed(2), note: 'رسم نسبي + 50% صندوق خدمات (ق 126/2009)' };
  };

  const res = calculate();

  return (
    <div dir="rtl" className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3">
      <div className="bg-slate-900 border border-amber-500/50 rounded-2xl max-w-lg w-full p-5 space-y-3 text-xs text-slate-100">
        <div className="flex justify-between items-center border-b border-slate-800 pb-2">
          <div>
            <h2 className="font-bold text-amber-400 text-base">🧮 حاسبة الرسوم القضائية المصرية</h2>
            <p className="text-[11px] text-slate-400">وفق القانون 90 لسنة 1944 وتعديلاته بالقانون 126 لسنة 2009</p>
          </div>
          <button onClick={onClose} className="px-2.5 py-1 rounded bg-slate-800">✕</button>
        </div>

        <div className="space-y-2.5">
          <div>
            <label className="text-slate-400">نوع الدعوى / الرسم</label>
            <select value={feeType} onChange={e => setFeeType(e.target.value as any)} className="w-full p-2.5 rounded bg-slate-950 border border-slate-700 mt-1">
              <option value="proportional">دعوى مقدرة القيمة (رسم نسبي متدرج)</option>
              <option value="fixed_partial">دعوى غير مقدرة القيمة — محكمة جزئية (رسم ثابت)</option>
              <option value="fixed_full">دعوى غير مقدرة القيمة — محكمة ابتدائية/كلية (رسم ثابت)</option>
              <option value="urgent">دعوى مستعجلة / إشكال في التنفيذ</option>
              <option value="appeal">صحيفة استئناف (رسم ثابت مبدئي)</option>
            </select>
          </div>

          {feeType === 'proportional' && (
            <div>
              <label className="text-slate-400">قيمة المطالبة / الطلبات (بالجنيه المصري — أرقام إنجليزية)</label>
              <input
                type="text"
                inputMode="numeric"
                value={claimStr}
                onChange={e => setClaimStr(normalizeNum(e.target.value))}
                placeholder="مثال: 50000"
                className="w-full p-2.5 rounded bg-slate-950 border border-slate-700 mt-1 text-left font-bold text-sm"
                dir="ltr"
              />
            </div>
          )}
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="flex justify-between"><span>الرسم القضائي الأساسي:</span><b className="text-amber-300" dir="ltr">{res.base} EGP</b></div>
          <div className="flex justify-between"><span>صندوق الخدمات الصحية والاجتماعية (50%):</span><b className="text-sky-300" dir="ltr">{res.services} EGP</b></div>
          <div className="flex justify-between"><span>دمغة هندسية / محاماة تقديرية:</span><b className="text-slate-300" dir="ltr">{res.stamp} EGP</b></div>
          <div className="flex justify-between pt-2 border-t border-slate-800 text-sm">
            <span className="font-bold text-emerald-400">الإجمالي التقديري للسداد:</span>
            <b className="text-emerald-400 text-base" dir="ltr">{res.total} EGP</b>
          </div>
          <div className="text-[11px] text-slate-400 pt-1">{res.note}</div>
        </div>
      </div>
    </div>
  );
}
