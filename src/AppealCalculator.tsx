import React, { useState } from 'react';

export interface AppealAlertItem {
  id: string;
  caseTitle: string;
  court: string;
  judgmentDate: string;
  deadlineDate: string;
  appealType: string;
}

const APPEAL_RULES = [
  { id: 'civ_appeal', law: 'مرافعات 13/1968', label: 'استئناف حكم مدني / تجاري / أحوال (40 يوماً)', days: 40 },
  { id: 'civ_urgent', law: 'مرافعات 13/1968', label: 'استئناف حكم مستعجل / إشكال (15 يوماً)', days: 15 },
  { id: 'civ_cassation', law: 'مرافعات 13/1968', label: 'طعن بالنقض مدني / تجاري (60 يوماً)', days: 60 },
  { id: 'crim_opp', law: 'إجراءات 150/1950', label: 'معارضة في حكم جنحة غيابي (10 أيام من الإعلان)', days: 10 },
  { id: 'crim_appeal', law: 'إجراءات 150/1950', label: 'استئناف حكم جنحة حضوري (10 أيام من الحكم)', days: 10 },
  { id: 'crim_cassation', law: 'إجراءات 150/1950', label: 'طعن بالنقض جنائي / جنايات (60 يوماً)', days: 60 },
  { id: 'admin_appeal', law: 'مجلس الدولة 47/1972', label: 'طعن أمام الإدارية العليا / استئناف إداري (60 يوماً)', days: 60 },
];

export default function AppealCalculator({ onClose }: { onClose: () => void }) {
  const [caseTitle, setCaseTitle] = useState('');
  const [court, setCourt] = useState('');
  const [ruleId, setRuleId] = useState('civ_appeal');
  const [jDate, setJDate] = useState(new Date().toISOString().split('T')[0]);

  const rule = APPEAL_RULES.find(r => r.id === ruleId) || APPEAL_RULES[0];
  const calcDeadline = () => {
    const d = new Date(jDate);
    d.setDate(d.getDate() + rule.days);
    return d.toISOString().split('T')[0];
  };

  const deadline = calcDeadline();

  const saveAppealAlert = () => {
    if (!caseTitle.trim()) return alert('اكتب عنوان أو رقم القضية أولاً');
    const existing: AppealAlertItem[] = JSON.parse(localStorage.getItem('ajenda_appeals') || '[]');
    const item: AppealAlertItem = {
      id: Date.now().toString(),
      caseTitle: caseTitle.trim(),
      court: court.trim() || 'المحكمة المختصة',
      judgmentDate: jDate,
      deadlineDate: deadline,
      appealType: rule.label,
    };
    localStorage.setItem('ajenda_appeals', JSON.stringify([item, ...existing]));
    alert(`تم تفعيل التنبيه الصوتي لميعاد الطعن! سيبدأ التنبيه قبل ${deadline} بـ 5 أيام وحتى اليوم الأخير.`);
    onClose();
  };

  return (
    <div dir="rtl" className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3">
      <div className="bg-slate-900 border border-amber-500/50 rounded-2xl max-w-lg w-full p-5 space-y-3 text-xs text-slate-100">
        <div className="flex justify-between items-center border-b border-slate-800 pb-2">
          <h2 className="font-bold text-amber-400 text-base">⏳ حاسبة وتفعيل ميعاد الطعن على الحكم</h2>
          <button onClick={onClose} className="px-2.5 py-1 rounded bg-slate-800">✕</button>
        </div>

        <div className="space-y-2.5">
          <div><label className="text-slate-400">بيان / رقم القضية</label><input value={caseTitle} onChange={e => setCaseTitle(e.target.value)} placeholder="مثال: الدعوى 1250 لسنة 2026 مدني كلي..." className="w-full p-2 rounded bg-slate-950 border border-slate-700 mt-1" /></div>
          <div><label className="text-slate-400">المحكمة</label><input value={court} onChange={e => setCourt(e.target.value)} placeholder="محكمة شمال القاهرة..." className="w-full p-2 rounded bg-slate-950 border border-slate-700 mt-1" /></div>
          <div>
            <label className="text-slate-400">نوع الطعن والقانون المنظم</label>
            <select value={ruleId} onChange={e => setRuleId(e.target.value)} className="w-full p-2 rounded bg-slate-950 border border-slate-700 mt-1">
              {APPEAL_RULES.map(r => <option key={r.id} value={r.id}>[{r.law}] {r.label}</option>)}
            </select>
          </div>
          <div><label className="text-slate-400">تاريخ صدور الحكم (أو الإعلان)</label><input type="date" value={jDate} onChange={e => setJDate(e.target.value)} className="w-full p-2 rounded bg-slate-950 border border-slate-700 mt-1" /></div>
        </div>

        <div className="bg-amber-500/15 border border-amber-400/50 p-3 rounded-xl text-center space-y-1">
          <div className="text-slate-300">آخر ميعاد قانوني للطعن ({rule.days} يوماً):</div>
          <div className="text-xl font-bold text-amber-400" dir="ltr">{deadline}</div>
          <div className="text-[11px] text-emerald-300">يبدأ التنبيه الصوتي تلقائياً قبل الميعاد بـ 5 أيام</div>
        </div>

        <button onClick={saveAppealAlert} className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm">
          🔔 حفظ وتفعيل التنبيه الصوتي للطعن
        </button>
      </div>
    </div>
  );
}
