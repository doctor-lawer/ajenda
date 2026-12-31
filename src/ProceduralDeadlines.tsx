import React, { useState } from 'react';

interface DeadlineRule {
  law: string;
  article: string;
  title: string;
  days: number;
  unit: 'يوم' | 'شهر' | 'سنة';
  note: string;
}

const EGYPT_DEADLINES: DeadlineRule[] = [
  { law: 'قانون المرافعات', article: 'مادة 70', title: 'تجديد الدعوى من الشطب', days: 60, unit: 'يوم', note: 'من تاريخ قرار الشطب وإلا اعتبرت كأن لم تكن' },
  { law: 'قانون المرافعات', article: 'مادة 99', title: 'تعجيل الدعوى بعد الوقف الجزائي', days: 15, unit: 'يوم', note: 'من انتهاء مدة الوقف وإلا حكم باعتبار الدعوى كأن لم تكن' },
  { law: 'قانون المرافعات', article: 'مادة 134', title: 'سقوط الخصومة لعدم السير فيها', days: 6, unit: 'شهر', note: 'من تاريخ آخر إجراء صحيح من إجراءات التقاضي' },
  { law: 'قانون المرافعات', article: 'مادة 227', title: 'ميعاد الاستئناف في المواد المدنية والتجارية', days: 40, unit: 'يوم', note: 'من تاريخ صدور الحكم الحضوري أو إعلان الغيابي' },
  { law: 'قانون المرافعات', article: 'مادة 227', title: 'ميعاد استئناف الأحكام المستعجلة', days: 15, unit: 'يوم', note: 'أياً كانت المحكمة التي أصدرت الحكم المستعجل' },
  { law: 'قانون المرافعات', article: 'مادة 252', title: 'ميعاد الطعن بالنقض (مدني / تجاري / أحوال)', days: 60, unit: 'يوم', note: 'من تاريخ صدور الحكم المطعون فيه' },
  { law: 'قانون المرافعات', article: 'مادة 242', title: 'التماس إعادة النظر', days: 40, unit: 'يوم', note: 'من تاريخ ظهور الغش أو التزوير أو الورقة المحتجزة' },
  { law: 'قانون المرافعات', article: 'مادة 202', title: 'التظلم من أمر الأداء', days: 10, unit: 'يوم', note: 'من تاريخ إعلان المدين بأمر الأداء' },
  { law: 'قانون المرافعات', article: 'مادة 210', title: 'التظلم من الأوامر على العرائض', days: 10, unit: 'يوم', note: 'من تاريخ صدور الأمر للطالب أو إعلانه للخصم' },
  { law: 'قانون المرافعات', article: 'مادة 312', title: 'رفع دعوى استرداد المنقولات المحجوزة', days: 30, unit: 'يوم', note: 'من تاريخ الحجز أو الإشكال' },
  { law: 'الإجراءات الجنائية', article: 'مادة 398', title: 'المعارضة في الحكم الغيابي (جنح ومخالفات)', days: 10, unit: 'يوم', note: 'التالية لإعلان المتهم بالحكم الغيابي' },
  { law: 'الإجراءات الجنائية', article: 'مادة 406', title: 'استئناف أحكام الجنح والمخالفات', days: 10, unit: 'يوم', note: 'من تاريخ النطق بالحكم الحضوري أو حكم المعارضة' },
  { law: 'الإجراءات الجنائية', article: 'مادة 406', title: 'استئناف النائب العام لأحكام الجنح', days: 30, unit: 'يوم', note: 'من وقت صدور الحكم' },
  { law: 'الإجراءات الجنائية', article: 'مادة 34 حالات الطعن', title: 'الطعن بالنقض في المواد الجنائية (جنايات وجنح)', days: 60, unit: 'يوم', note: 'من تاريخ صدور الحكم الحضوري' },
  { law: 'الإجراءات الجنائية', article: 'مادة 395', title: 'إعادة إجراءات المحاكمة في الجنايات الغيابية', days: 0, unit: 'يوم', note: 'يسقط الحكم الغيابي بمجرد القبض على المحكوم عليه أو تسليم نفسه' },
  { law: 'الإجراءات الجنائية', article: 'مادة 15', title: 'انقضاء الدعوى الجنائية في الجنح', days: 3, unit: 'سنة', note: 'من يوم وقوع الجريمة أو آخر إجراء قاطع للتقادم' },
  { law: 'الإجراءات الجنائية', article: 'مادة 15', title: 'انقضاء الدعوى الجنائية في الجنايات', days: 10, unit: 'سنة', note: 'من يوم وقوع الجناية' },
  { law: 'مجلس الدولة 47/1972', article: 'مادة 24', title: 'رفع دعوى الإلغاء أمام القضاء الإداري', days: 60, unit: 'يوم', note: 'من تاريخ نشر القرار الإداري أو إعلان صاحب الشأن أو التظلم' },
  { law: 'مجلس الدولة 47/1972', article: 'مادة 44', title: 'الطعن أمام المحكمة الإدارية العليا', days: 60, unit: 'يوم', note: 'من تاريخ صدور الحكم من محكمة القضاء الإداري' },
  { law: 'قانون الإثبات', article: 'مادة 49', title: 'إعلان شواهد التزوير', days: 8, unit: 'يوم', note: 'التالية لتقرير الطعن بالتزوير في قلم الكتاب وإلا سقط الادعاء' },
  { law: 'قانون العمل 12/2003', article: 'مادة 70', title: 'اللجوء لمكتب العمل ثم المحكمة العمالية', days: 10, unit: 'يوم', note: 'لتسوية النزاع ودياً ثم إحالته للمحكمة خلال 45 يوماً' },
  { law: 'القانون المدني', article: 'مادة 374', title: 'التقادم الطويل للالتزامات والحقوق', days: 15, unit: 'سنة', note: 'ما لم ينص القانون على مدة أقصر' },
  { law: 'القانون المدني', article: 'مادة 375', title: 'تقادم الحقوق الدورية المتجددة (الأجرة والفوائد)', days: 5, unit: 'سنة', note: 'من تاريخ استحقاق كل قسط' },
];

export default function ProceduralDeadlines({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<DeadlineRule | null>(null);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);

  const filtered = EGYPT_DEADLINES.filter(
    d => d.title.includes(query) || d.law.includes(query) || d.article.includes(query) || d.note.includes(query)
  );

  const computeEnd = (r: DeadlineRule) => {
    if (r.days === 0) return 'فوري بمجرد الحضور أو التسليم';
    const d = new Date(startDate);
    if (r.unit === 'يوم') d.setDate(d.getDate() + r.days);
    else if (r.unit === 'شهر') d.setMonth(d.getMonth() + r.days);
    else if (r.unit === 'سنة') d.setFullYear(d.getFullYear() + r.days);
    return d.toISOString().split('T')[0];
  };

  return (
    <div dir="rtl" className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-slate-900 border border-amber-500/50 rounded-2xl max-w-3xl w-full p-4 space-y-3 my-auto text-xs text-slate-100">
        <div className="flex justify-between items-center border-b border-slate-800 pb-2">
          <div>
            <h2 className="font-bold text-amber-400 text-base">📖 موسوعة وحاسبة المواعيد الإجرائية في القانون المصري</h2>
            <p className="text-[11px] text-slate-400">مرافعات • إجراءات جنائية • مجلس دولة • إثبات • مدني • عمل</p>
          </div>
          <button onClick={onClose} className="px-2.5 py-1 rounded bg-slate-800">✕ إغلاق</button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="🔍 ابحث باسم الإجراء أو القانون (شطب، نقض، تزوير، معارضة)..." className="sm:col-span-2 p-2.5 rounded-xl bg-slate-950 border border-slate-700" />
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="p-2.5 rounded-xl bg-slate-950 border border-amber-500/40" />
        </div>

        {selected && (
          <div className="bg-amber-500/15 border border-amber-400/50 p-3 rounded-xl flex flex-wrap justify-between items-center gap-2">
            <div>
              <div className="font-bold text-amber-300 text-sm">{selected.title} ({selected.law} - {selected.article})</div>
              <div className="text-slate-300">{selected.note}</div>
            </div>
            <div className="text-left bg-slate-950 px-3 py-2 rounded-lg border border-amber-500/40">
              <div className="text-[10px] text-slate-400">نهاية الميعاد المحسوب:</div>
              <div className="text-base font-bold text-emerald-400" dir="ltr">{computeEnd(selected)}</div>
            </div>
          </div>
        )}

        <div className="max-h-80 overflow-y-auto space-y-1.5">
          {filtered.map((item, idx) => (
            <div key={idx} onClick={() => setSelected(item)} className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 cursor-pointer flex flex-wrap justify-between items-center gap-2">
              <div className="space-y-0.5">
                <div className="font-bold text-amber-300">{item.title} <span className="text-[10px] text-slate-400">[{item.law} — {item.article}]</span></div>
                <div className="text-slate-400">{item.note}</div>
              </div>
              <div className="px-3 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-bold whitespace-nowrap">
                {item.days > 0 ? `${item.days} ${item.unit}` : 'فوري'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
