import React, { useState, useEffect } from 'react';
import { AppealAlertItem } from './AppealCalculator';
import { NoticeRecord } from './AdminNoticesManager';

interface ActiveAlarm {
  id: string;
  category: 'جلسة' | 'طعن' | 'إعلان' | 'إنذار';
  title: string;
  court: string;
  dateStr: string;
  speechText: string;
}

// دالة نطق عربي هجينة تعمل على أندرويد وويندوز
export function speakArabicUniversal(text: string) {
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ar-EG';
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    }
  } catch {}
  try {
    const clean = text.slice(0, 190);
    const audio = new Audio(
      'https://google.com' +
        encodeURIComponent(clean)
    );
    audio.play().catch(() => {});
  } catch {}
}

// استخراج جميع القضايا من التخزين المحلي لقراءة الرول أو التنبيه
export function collectAllCases(): any[] {
  const out: any[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k) continue;
    try {
      const parsed = JSON.parse(localStorage.getItem(k) || 'null');
      if (Array.isArray(parsed)) {
        parsed.forEach((item) => {
          if (item && typeof item === 'object' && (item.nextSession || item.sessionDate || item.court || item.caseNumber)) {
            out.push(item);
          }
        });
      }
    } catch {}
  }
  return out;
}

export default function AlertEngine() {
  const [alarm, setAlarm] = useState<ActiveAlarm | null>(null);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  useEffect(() => {
    const checkAlerts = () => {
      const now = new Date();
      const hr = now.getHours();
      const todayStr = now.toISOString().split('T')[0];
      const slot = `${todayStr}_${hr >= 18 ? 'PM18' : hr >= 6 ? 'AM06' : 'EARLY'}`;

      const diffDays = (targetDate: string) => {
        if (!targetDate) return 999;
        const m = String(targetDate).match(/(\d{4}-\d{2}-\d{2})/);
        if (!m) return 999;
        const t = new Date(m[1] + 'T00:00:00').getTime();
        const c = new Date(todayStr + 'T00:00:00').getTime();
        return Math.round((t - c) / 86400000);
      };

      const found: ActiveAlarm[] = [];

      // 1. فحص الجلسات
      collectAllCases().forEach((c: any) => {
        const sDate = c.nextSession || c.sessionDate || c.date;
        const diff = diffDays(sDate);
        if (diff >= 0 && diff <= 2 && ((diff > 0 && hr >= 18) || (diff === 0 && hr >= 6))) {
          const id = `sess_${c.id || sDate}_${slot}`;
          const dayName = new Date(sDate).toLocaleDateString('ar-EG', { weekday: 'long' });
          const court = c.court || 'المحكمة المختصة';
          found.push({
            id,
            category: 'جلسة',
            title: c.title || c.caseNumber || c.clientName || 'قضية بالجدول',
            court,
            dateStr: `${dayName} ${sDate}`,
            speechText: `تنبيه هام من أجندة المستشار طلعت. لديك جلسة في ${court} يوم ${dayName} الموافق ${sDate}`,
          });
        }
      });

      // 2. فحص مواعيد الطعن (قبل 5 أيام حتى اليوم الأخير)
      try {
        const appeals: AppealAlertItem[] = JSON.parse(localStorage.getItem('ajenda_appeals') || '[]');
        appeals.forEach((a) => {
          const diff = diffDays(a.deadlineDate);
          if (diff >= 0 && diff <= 5 && (hr >= 18 || (diff === 0 && hr >= 6))) {
            const id = `app_${a.id}_${slot}`;
            const dayName = new Date(a.deadlineDate).toLocaleDateString('ar-EG', { weekday: 'long' });
            found.push({
              id,
              category: 'طعن',
              title: a.caseTitle,
              court: a.court,
              dateStr: `${dayName} ${a.deadlineDate} (متبقي ${diff} يوم)`,
              speechText: `تنبيه ميعاد طعن. ينتهي ميعاد الطعن في ${a.court} يوم ${dayName} الموافق ${a.deadlineDate}`,
            });
          }
        });
      } catch {}

      // 3. فحص الإعلانات والإنذارات
      try {
        const notices: NoticeRecord[] = JSON.parse(localStorage.getItem('ajenda_notices') || '[]');
        notices.forEach((n) => {
          const diff = diffDays(n.receiptDate);
          if (diff >= 0 && diff <= 2 && ((diff > 0 && hr >= 18) || (diff === 0 && hr >= 6))) {
            const id = `not_${n.id}_${slot}`;
            const dayName = new Date(n.receiptDate).toLocaleDateString('ar-EG', { weekday: 'long' });
            found.push({
              id,
              category: n.kind,
              title: `${n.kind} رقم ${n.noticeNumber} — ${n.subject}`,
              court: n.bailiffCourt,
              dateStr: `${dayName} ${n.receiptDate}`,
              speechText: `تنبيه ${n.kind} من ${n.bailiffCourt} موعد الاستلام يوم ${dayName} الموافق ${n.receiptDate}`,
            });
          }
        });
      } catch {}

      const next = found.find((x) => !dismissedIds.includes(x.id) && !localStorage.getItem('done_' + x.id));
      if (next && (!alarm || alarm.id !== next.id)) {
        setAlarm(next);
        speakArabicUniversal(next.speechText);
      }
    };

    checkAlerts();
    const timer = setInterval(checkAlerts, 25000);
    return () => clearInterval(timer);
  }, [dismissedIds, alarm]);

  const stopAlarm = () => {
    if (!alarm) return;
    try { window.speechSynthesis.cancel(); } catch {}
    localStorage.setItem('done_' + alarm.id, '1');
    setDismissedIds((prev) => [...prev, alarm.id]);
    setAlarm(null);
  };

  if (!alarm) return null;

  return (
    <div dir="rtl" className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4">
      <div className="bg-red-950 border-2 border-amber-400 rounded-2xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl">
        <div className="text-4xl">🔔</div>
        <h2 className="text-xl font-bold text-amber-300">تنبيه {alarm.category} عاجل</h2>
        <div className="bg-slate-950/80 p-4 rounded-xl border border-red-500/40 space-y-1.5 text-sm">
          <div className="text-amber-400 font-bold text-base">{alarm.court}</div>
          <div className="text-white font-bold">{alarm.dateStr}</div>
          <div className="text-slate-300 text-xs">{alarm.title}</div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => speakArabicUniversal(alarm.speechText)} className="flex-1 py-2.5 rounded-xl bg-slate-800 text-amber-300 font-bold text-xs">
            🔊 إعادة النطق
          </button>
          <button onClick={stopAlarm} className="flex-1 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm">
            ✓ إنهاء التنبيه
          </button>
        </div>
      </div>
    </div>
  );
}
