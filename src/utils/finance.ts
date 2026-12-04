import { ClientFees } from '../types';

export interface FeeSummary {
  totalAgreed: number;
  totalPaid: number;
  remaining: number;
  currency: string;
  isFullyPaid: boolean;
  paymentPercent: number;
  installmentsCount: number;
}

export function calculateCaseFees(fees?: ClientFees): FeeSummary {
  if (!fees) {
    return {
      totalAgreed: 0,
      totalPaid: 0,
      remaining: 0,
      currency: 'ج.م',
      isFullyPaid: true,
      paymentPercent: 100,
      installmentsCount: 0,
    };
  }

  const totalAgreed = Number(fees.totalAgreed) || 0;
  const installments = Array.isArray(fees.installments) ? fees.installments : [];
  const totalPaid = installments.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const remaining = Math.max(0, totalAgreed - totalPaid);
  const paymentPercent = totalAgreed > 0 ? Math.min(100, Math.round((totalPaid / totalAgreed) * 100)) : 100;

  return {
    totalAgreed,
    totalPaid,
    remaining,
    currency: fees.currency || 'ج.م',
    isFullyPaid: remaining <= 0,
    paymentPercent,
    installmentsCount: installments.length,
  };
}

export function formatCurrency(amount: number, currency = 'ج.م'): string {
  return `${amount.toLocaleString('ar-EG')} ${currency}`;
}
