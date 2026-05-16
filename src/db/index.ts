import Dexie, { type Table } from 'dexie';
import type { Category, MonthlyRecord, ExpenseRatioPreset, Budget, UserSettings } from '../types';

export class FinanceDB extends Dexie {
  categories!: Table<Category, string>;
  monthlyRecords!: Table<MonthlyRecord, number>;
  expenseRatioPresets!: Table<ExpenseRatioPreset, number>;
  budgets!: Table<Budget, number>;
  userSettings!: Table<UserSettings, number>;

  constructor() {
    super('SimpleFinanceDB');
    this.version(1).stores({
      categories: 'id, type, sortOrder, isActive',
      monthlyRecords: '++id, month, categoryId, [month+categoryId]',
      expenseRatioPresets: '++id, categoryId',
      budgets: '++id, month, categoryId, [month+categoryId]',
      userSettings: '++id',
    });
  }
}

export const db = new FinanceDB();
