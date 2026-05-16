import type { CurrencyConfig } from '../types';

export const CURRENCIES: CurrencyConfig[] = [
  { code: 'CNY', name: '人民币', symbol: '¥', decimals: 2 },
  { code: 'USD', name: '美元', symbol: '$', decimals: 2 },
  { code: 'HKD', name: '港币', symbol: 'HK$', decimals: 2 },
  { code: 'EUR', name: '欧元', symbol: '€', decimals: 2 },
  { code: 'JPY', name: '日元', symbol: '¥', decimals: 0 },
];

export function formatAmount(amount: number, currency: string = 'CNY'): string {
  const config = CURRENCIES.find(c => c.code === currency) || CURRENCIES[0];
  const formatted = Math.abs(amount).toLocaleString('zh-CN', {
    minimumFractionDigits: config.decimals,
    maximumFractionDigits: config.decimals,
  });
  const sign = amount < 0 ? '-' : '';
  return `${sign}${config.symbol}${formatted}`;
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function getMonthLabel(month: string): string {
  const [year, m] = month.split('-');
  return `${year}年${parseInt(m)}月`;
}

export function getPreviousMonth(month: string): string {
  const [year, m] = month.split('-').map(Number);
  const date = new Date(year, m - 2, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export function getMonthsRange(month: string, count: number): string[] {
  const months: string[] = [];
  const [year, m] = month.split('-').map(Number);
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(year, m - 1 - i, 1);
    months.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  }
  return months;
}
