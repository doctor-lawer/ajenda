import { LegalCase, SmartAlert } from '../types';

/**
 * Generate 3 smart alerts for each case with an active next session date:
 * 1. قبل الموعد بيومين (2 days before)
 * 2. قبل الموعد بيوم (1 day before)
 * 3. يوم العمل في السادسة صباحا (Day of session at 6:00 AM)
 */
export function generateSmartAlertsForCases(cases: LegalCase[]): SmartAlert[] {
  const alerts: SmartAlert[] = [];

  cases.forEach((item) => {
    // Only generate for cases that are active or postponed and have a valid nextSessionDate
    if (item.status === 'decided' || item.status === 'archived' || !item.nextSessionDate) {
      return;
    }

    const sessionDateStr = item.nextSessionDate; // YYYY-MM-DD
    const [year, month, day] = sessionDateStr.split('-').map(Number);
    if (!year || !month || !day) return;

    // Base date at 09:00 AM for the session
    const sessionDate = new Date(year, month - 1, day, 9, 0, 0);

    // 1. Two days before at 10:00 AM
    const twoDaysBefore = new Date(sessionDate);
    twoDaysBefore.setDate(twoDaysBefore.getDate() - 2);
    twoDaysBefore.setHours(10, 0, 0, 0);

    // 2. One day before at 10:00 AM
    const oneDayBefore = new Date(sessionDate);
    oneDayBefore.setDate(oneDayBefore.getDate() - 1);
    oneDayBefore.setHours(10, 0, 0, 0);

    // 3. Day of session at 06:00 AM
    const dayOfWorkAt6 = new Date(sessionDate);
    dayOfWorkAt6.setHours(6, 0, 0, 0);

    // Generate Alert 1: 2 days before
    alerts.push({
      id: `${item.id}-alert-2days`,
      caseId: item.id,
      clientName: item.clientName,
      caseNumber: item.caseNumber,
      courtName: item.courtName,
      chamberNumber: item.chamberNumber,
      sessionDate: sessionDateStr,
      alertType: '2_days_before',
      alertDate: twoDaysBefore.toISOString(),
      title: `تنبيه مبكر: متبقي يومان على جلسة القضية ${item.caseNumber}`,
      message: `جلسة الموكل ${item.clientName} أمام ${item.courtName} (الدائرة ${item.chamberNumber}) بعد يومين في تاريخ ${sessionDateStr}.`,
      spokenText: `تنبيه قضائي: نذكرك بأن لديك جلسة بعد يومين للموكل ${item.clientName} في القضية رقم ${item.caseNumber} أمام ${item.courtName} الدائرة ${item.chamberNumber}.`,
      isTriggered: new Date() >= twoDaysBefore,
      isRead: false,
    });

    // Generate Alert 2: 1 day before
    alerts.push({
      id: `${item.id}-alert-1day`,
      caseId: item.id,
      clientName: item.clientName,
      caseNumber: item.caseNumber,
      courtName: item.courtName,
      chamberNumber: item.chamberNumber,
      sessionDate: sessionDateStr,
      alertType: '1_day_before',
      alertDate: oneDayBefore.toISOString(),
      title: `تنبيه هام: جلسة غداً للقضية ${item.caseNumber}`,
      message: `جلسة الموكل ${item.clientName} غداً أمام ${item.courtName} - الدائرة ${item.chamberNumber} بالقاعة ${item.hallLocation || 'المحددة'}. يرجى تجهيز المستندات.`,
      spokenText: `تنبيه عاجل: غداً موعد جلسة الموكل ${item.clientName} في القضية رقم ${item.caseNumber}، المحكمة: ${item.courtName}، الدائرة: ${item.chamberNumber}، القاعة: ${item.hallLocation || 'المحددة'}.`,
      isTriggered: new Date() >= oneDayBefore,
      isRead: false,
    });

    // Generate Alert 3: Day of session at 6:00 AM
    alerts.push({
      id: `${item.id}-alert-dayof6am`,
      caseId: item.id,
      clientName: item.clientName,
      caseNumber: item.caseNumber,
      courtName: item.courtName,
      chamberNumber: item.chamberNumber,
      sessionDate: sessionDateStr,
      alertType: 'day_of_6am',
      alertDate: dayOfWorkAt6.toISOString(),
      title: `تنبيه صباحي (6:00 ص): جلسة اليوم للقضية ${item.caseNumber}`,
      message: `صباح الخير، اليوم موعد جلسة الموكل ${item.clientName} في ${item.courtName}، الدائرة ${item.chamberNumber}، القاعة ${item.hallLocation || 'الرئيسية'}. الغرض: ${item.nextSessionPurpose || 'متابعة الرول'}.`,
      spokenText: `صباح الخير حضرة الأستاذ. اليوم جلسة الموكل ${item.clientName} في القضية ${item.caseNumber}، محكمة ${item.courtName}، الدائرة ${item.chamberNumber}. نتمنى لكم التوفيق.`,
      isTriggered: new Date() >= dayOfWorkAt6,
      isRead: false,
    });
  });

  return alerts;
}

export function formatArabicDate(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, month, day);
      return new Intl.DateTimeFormat('ar-EG', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(d);
    }
    return dateStr;
  } catch {
    return dateStr;
  }
}

export function getDaysDifference(dateStr: string): number {
  if (!dateStr) return 999;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [y, m, d] = dateStr.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  target.setHours(0, 0, 0, 0);

  const diffTime = target.getTime() - today.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}
