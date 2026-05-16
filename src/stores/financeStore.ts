import { create } from 'zustand';
import { db } from '../db';
import { Category, CategoryType, MonthlyRecord, ExpenseRatioPreset, Budget, UserSettings, ExpenseRatioData } from '../types';
import { getCurrentMonth } from '../utils';

interface FinanceState {
  // 数据
  categories: Category[];
  records: MonthlyRecord[];
  expenseRatioPresets: ExpenseRatioPreset[];
  budgets: Budget[];
  userSettings: UserSettings | null;

  // 当前选中月份
  currentMonth: string;

  // 加载状态
  loading: boolean;

  // 操作方法
  setCurrentMonth: (month: string) => void;
  loadCategories: () => Promise<void>;
  loadRecords: (month?: string) => Promise<void>;
  loadAllRecords: () => Promise<void>;
  loadExpenseRatioPresets: () => Promise<void>;
  loadBudgets: (month?: string) => Promise<void>;
  loadUserSettings: () => Promise<void>;
  saveRecord: (record: MonthlyRecord) => Promise<void>;
  updateCategory: (category: Category) => Promise<void>;
  addCategory: (category: Category) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  updateExpenseRatioPresets: (presets: ExpenseRatioPreset[]) => Promise<void>;
  saveBudget: (budget: Budget) => Promise<void>;
  updateUserSettings: (settings: Partial<UserSettings>) => Promise<void>;
  copyFromPreviousMonth: (month: string) => Promise<void>;

  // 计算属性
  getCategoriesByType: (type: CategoryType) => Category[];
  getRecordForCategory: (categoryId: string) => MonthlyRecord | undefined;
  getTotalAssets: () => number;
  getTotalLiabilities: () => number;
  getNetWorth: () => number;
  getTotalIncome: () => number;
  getTotalExpenses: () => number;
  getNetIncome: () => number;
  getExpenseRatioData: () => ExpenseRatioData[];
  getBudgetUsage: () => { total: number; used: number; percentage: number };
}

export const useFinanceStore = create<FinanceState>((set, get) => ({
  categories: [],
  records: [],
  expenseRatioPresets: [],
  budgets: [],
  userSettings: null,
  currentMonth: getCurrentMonth(),
  loading: false,

  setCurrentMonth: (month) => {
    set({ currentMonth: month });
    get().loadRecords(month);
    get().loadBudgets(month);
  },

  loadCategories: async () => {
    const allCats = await db.categories.toArray();
    const categories = allCats.filter(c => c.isActive !== false).sort((a, b) => a.sortOrder - b.sortOrder);
    set({ categories });
  },

  loadRecords: async (month) => {
    const m = month || get().currentMonth;
    const records = await db.monthlyRecords.where('month').equals(m).toArray();
    set({ records });
  },

  loadAllRecords: async () => {
    const records = await db.monthlyRecords.toArray();
    set({ records });
  },

  loadExpenseRatioPresets: async () => {
    const presets = await db.expenseRatioPresets.toArray();
    set({ expenseRatioPresets: presets });
  },

  loadBudgets: async (month) => {
    const m = month || get().currentMonth;
    const budgets = await db.budgets.where('month').equals(m).toArray();
    set({ budgets });
  },

  loadUserSettings: async () => {
    const settings = await db.userSettings.toCollection().first();
    set({ userSettings: settings || null });
  },

  saveRecord: async (record) => {
    const existing = await db.monthlyRecords
      .where('[month+categoryId]')
      .equals([record.month, record.categoryId])
      .first();

    if (existing) {
      await db.monthlyRecords.update(existing.id!, { amount: record.amount, currency: record.currency, note: record.note, updatedAt: new Date() });
    } else {
      await db.monthlyRecords.add({ ...record, createdAt: new Date(), updatedAt: new Date() });
    }
    await get().loadRecords(record.month);
  },

  updateCategory: async (category) => {
    await db.categories.put(category);
    await get().loadCategories();
  },

  addCategory: async (category) => {
    await db.categories.add(category);
    await get().loadCategories();
  },

  deleteCategory: async (id) => {
    await db.categories.update(id, { isActive: false });
    await get().loadCategories();
  },

  updateExpenseRatioPresets: async (presets) => {
    await db.transaction('rw', db.expenseRatioPresets, async () => {
      await db.expenseRatioPresets.clear();
      await db.expenseRatioPresets.bulkAdd(presets);
    });
    set({ expenseRatioPresets: presets });
  },

  saveBudget: async (budget) => {
    const existing = await db.budgets
      .where('[month+categoryId]')
      .equals([budget.month, budget.categoryId || ''])
      .first();

    if (existing) {
      await db.budgets.update(existing.id!, { amount: budget.amount });
    } else {
      await db.budgets.add(budget);
    }
    await get().loadBudgets(budget.month);
  },

  updateUserSettings: async (settings) => {
    const current = get().userSettings;
    if (current) {
      await db.userSettings.update(current.id!, settings);
      set({ userSettings: { ...current, ...settings } });
    } else {
      const id = await db.userSettings.add({ ...settings } as UserSettings);
      const updated = await db.userSettings.get(id);
      set({ userSettings: updated || null });
    }
  },

  copyFromPreviousMonth: async (month) => {
    const [year, m] = month.split('-').map(Number);
    const prevDate = new Date(year, m - 2, 1);
    const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

    const prevRecords = await db.monthlyRecords.where('month').equals(prevMonth).toArray();

    await db.transaction('rw', db.monthlyRecords, async () => {
      for (const record of prevRecords) {
        const existing = await db.monthlyRecords
          .where('[month+categoryId]')
          .equals([month, record.categoryId])
          .first();
        if (!existing) {
          await db.monthlyRecords.add({
            ...record,
            month,
            id: undefined,
            createdAt: new Date(),
            updatedAt: new Date(),
          });
        }
      }
    });
    await get().loadRecords(month);
  },

  getCategoriesByType: (type) => {
    return get().categories.filter(c => c.type === type);
  },

  getRecordForCategory: (categoryId) => {
    return get().records.find(r => r.categoryId === categoryId);
  },

  getTotalAssets: () => {
    const { categories, records } = get();
    const assetIds = categories.filter(c => c.type === CategoryType.ASSET_CURRENT || c.type === CategoryType.ASSET_FIXED).map(c => c.id);
    return records.filter(r => assetIds.includes(r.categoryId)).reduce((sum, r) => sum + r.amount, 0);
  },

  getTotalLiabilities: () => {
    const { categories, records } = get();
    const liabilityIds = categories.filter(c => c.type === CategoryType.LIABILITY_SHORT || c.type === CategoryType.LIABILITY_LONG).map(c => c.id);
    return records.filter(r => liabilityIds.includes(r.categoryId)).reduce((sum, r) => sum + Math.abs(r.amount), 0);
  },

  getNetWorth: () => {
    return get().getTotalAssets() - get().getTotalLiabilities();
  },

  getTotalIncome: () => {
    const { categories, records } = get();
    const incomeIds = categories.filter(c => c.type === CategoryType.INCOME).map(c => c.id);
    return records.filter(r => incomeIds.includes(r.categoryId)).reduce((sum, r) => sum + r.amount, 0);
  },

  getTotalExpenses: () => {
    const { categories, records } = get();
    const expenseIds = categories.filter(c => c.type === CategoryType.EXPENSE_FIXED || c.type === CategoryType.EXPENSE_DAILY).map(c => c.id);
    return records.filter(r => expenseIds.includes(r.categoryId)).reduce((sum, r) => sum + Math.abs(r.amount), 0);
  },

  getNetIncome: () => {
    return get().getTotalIncome() - get().getTotalExpenses();
  },

  getExpenseRatioData: () => {
    const { categories, records, expenseRatioPresets } = get();
    const totalExpenses = get().getTotalExpenses();
    if (totalExpenses === 0) return [];

    // 硬消费 = 固定支出合计
    const fixedIds = categories.filter(c => c.type === CategoryType.EXPENSE_FIXED).map(c => c.id);
    const fixedTotal = records.filter(r => fixedIds.includes(r.categoryId)).reduce((sum, r) => sum + Math.abs(r.amount), 0);

    // 软消费 = 日常开销合计
    const dailyIds = categories.filter(c => c.type === CategoryType.EXPENSE_DAILY).map(c => c.id);
    const dailyTotal = records.filter(r => dailyIds.includes(r.categoryId)).reduce((sum, r) => sum + Math.abs(r.amount), 0);

    // 投资 = 投资支出
    const investRecord = records.find(r => r.categoryId === 'investment_expense');
    const investTotal = investRecord ? Math.abs(investRecord.amount) : 0;

    const actuals: Record<string, number> = {
      ratio_hard: fixedTotal,
      ratio_soft: dailyTotal,
      ratio_invest: investTotal,
    };

    return expenseRatioPresets.map(preset => {
      const actual = actuals[preset.categoryId] || 0;
      return {
        category: categories.find(c => c.id === preset.categoryId)?.name || preset.categoryId,
        presetRatio: preset.ratio,
        actualRatio: totalExpenses > 0 ? (actual / totalExpenses) * 100 : 0,
        presetAmount: totalExpenses * preset.ratio / 100,
        actualAmount: actual,
        color: preset.color,
      };
    });
  },

  getBudgetUsage: () => {
    const { budgets } = get();
    const totalBudget = budgets.find(b => b.categoryId === null)?.amount || 0;
    const totalUsed = get().getTotalExpenses();
    return {
      total: totalBudget,
      used: totalUsed,
      percentage: totalBudget > 0 ? (totalUsed / totalBudget) * 100 : 0,
    };
  },
}));
