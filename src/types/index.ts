// 项目类别类型
export const CategoryType = {
  ASSET_CURRENT: 'asset_current',
  ASSET_FIXED: 'asset_fixed',
  LIABILITY_SHORT: 'liability_short',
  LIABILITY_LONG: 'liability_long',
  INCOME: 'income',
  EXPENSE_FIXED: 'expense_fixed',
  EXPENSE_DAILY: 'expense_daily',
  CASHFLOW: 'cashflow',
  EXPENSE_RATIO: 'expense_ratio',
} as const;
export type CategoryType = typeof CategoryType[keyof typeof CategoryType];

// 项目类别
export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  sortOrder: number;
  isActive: boolean;
  icon?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// 月度记录
export interface MonthlyRecord {
  id?: number;
  month: string; // YYYY-MM
  categoryId: string;
  amount: number;
  currency: string; // CNY, USD, HKD, EUR, JPY
  note?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// 支出比例预设
export interface ExpenseRatioPreset {
  id?: number;
  categoryId: string;
  ratio: number; // 0-100
  color: string;
}

// 预算设置
export interface Budget {
  id?: number;
  month: string; // YYYY-MM
  categoryId: string | null; // null = 总预算
  amount: number;
}

// 用户设置
export interface UserSettings {
  id?: number;
  theme: 'light' | 'dark' | 'system';
  currency: string;
  language: string;
}

// 币种配置
export interface CurrencyConfig {
  code: string;
  name: string;
  symbol: string;
  decimals: number;
}

// 趋势数据点
export interface TrendDataPoint {
  month: string;
  value: number;
}

// 支出比例数据
export interface ExpenseRatioData {
  category: string;
  presetRatio: number;
  actualRatio: number;
  presetAmount: number;
  actualAmount: number;
  color: string;
}
