import { db } from './index';
import { CategoryType } from '../types';
import type { Category } from '../types';

const defaultCategories: Omit<Category, 'createdAt' | 'updatedAt'>[] = [
  // 流动资产
  { id: 'cash', name: '现金', type: CategoryType.ASSET_CURRENT, sortOrder: 1, isActive: true },
  { id: 'wechat', name: '微信余额', type: CategoryType.ASSET_CURRENT, sortOrder: 2, isActive: true },
  { id: 'alipay', name: '支付宝余额', type: CategoryType.ASSET_CURRENT, sortOrder: 3, isActive: true },
  { id: 'demand_deposit', name: '活期存款', type: CategoryType.ASSET_CURRENT, sortOrder: 4, isActive: true },
  { id: 'short_term_finance', name: '短期理财', type: CategoryType.ASSET_CURRENT, sortOrder: 5, isActive: true },
  { id: 'crypto', name: '数字货币', type: CategoryType.ASSET_CURRENT, sortOrder: 6, isActive: true },
  // 固定资产
  { id: 'property', name: '房产估值', type: CategoryType.ASSET_FIXED, sortOrder: 10, isActive: true },
  { id: 'vehicle', name: '车辆', type: CategoryType.ASSET_FIXED, sortOrder: 11, isActive: true },
  { id: 'gold_jewelry', name: '黄金首饰', type: CategoryType.ASSET_FIXED, sortOrder: 12, isActive: true },
  { id: 'housing_fund', name: '公积金', type: CategoryType.ASSET_FIXED, sortOrder: 13, isActive: true },
  { id: 'stocks', name: '股票', type: CategoryType.ASSET_FIXED, sortOrder: 14, isActive: true },
  { id: 'funds', name: '基金', type: CategoryType.ASSET_FIXED, sortOrder: 15, isActive: true },
  // 短期负债
  { id: 'credit_card', name: '信用卡欠款', type: CategoryType.LIABILITY_SHORT, sortOrder: 20, isActive: true },
  { id: 'huabei', name: '花呗', type: CategoryType.LIABILITY_SHORT, sortOrder: 21, isActive: true },
  { id: 'jdt', name: '京东白条', type: CategoryType.LIABILITY_SHORT, sortOrder: 22, isActive: true },
  { id: 'douyin_pay', name: '抖音月付', type: CategoryType.LIABILITY_SHORT, sortOrder: 23, isActive: true },
  { id: 'online_loan', name: '网贷', type: CategoryType.LIABILITY_SHORT, sortOrder: 24, isActive: true },
  // 长期负债
  { id: 'mortgage', name: '房贷', type: CategoryType.LIABILITY_LONG, sortOrder: 30, isActive: true },
  { id: 'car_loan', name: '车贷', type: CategoryType.LIABILITY_LONG, sortOrder: 31, isActive: true },
  { id: 'business_loan', name: '经营贷', type: CategoryType.LIABILITY_LONG, sortOrder: 32, isActive: true },
  { id: 'consumer_loan', name: '消费贷', type: CategoryType.LIABILITY_LONG, sortOrder: 33, isActive: true },
  // 收入
  { id: 'salary', name: '工资', type: CategoryType.INCOME, sortOrder: 40, isActive: true },
  { id: 'side_job', name: '副业', type: CategoryType.INCOME, sortOrder: 41, isActive: true },
  { id: 'crypto_income', name: '数字币套现', type: CategoryType.INCOME, sortOrder: 42, isActive: true },
  { id: 'red_packet', name: '红包', type: CategoryType.INCOME, sortOrder: 43, isActive: true },
  { id: 'other_income', name: '其他收入', type: CategoryType.INCOME, sortOrder: 44, isActive: true },
  // 固定支出
  { id: 'rent', name: '房租', type: CategoryType.EXPENSE_FIXED, sortOrder: 50, isActive: true },
  { id: 'mortgage_payment', name: '房贷月供', type: CategoryType.EXPENSE_FIXED, sortOrder: 51, isActive: true },
  { id: 'car_loan_payment', name: '车贷月供', type: CategoryType.EXPENSE_FIXED, sortOrder: 52, isActive: true },
  { id: 'insurance', name: '保险', type: CategoryType.EXPENSE_FIXED, sortOrder: 53, isActive: true },
  { id: 'property_fee', name: '物管费', type: CategoryType.EXPENSE_FIXED, sortOrder: 54, isActive: true },
  { id: 'electricity', name: '电费', type: CategoryType.EXPENSE_FIXED, sortOrder: 55, isActive: true },
  { id: 'water', name: '水费', type: CategoryType.EXPENSE_FIXED, sortOrder: 56, isActive: true },
  { id: 'gas', name: '燃气费', type: CategoryType.EXPENSE_FIXED, sortOrder: 57, isActive: true },
  { id: 'phone_internet', name: '手机宽带', type: CategoryType.EXPENSE_FIXED, sortOrder: 58, isActive: true },
  // 日常开销
  { id: 'food_drink', name: '吃喝', type: CategoryType.EXPENSE_DAILY, sortOrder: 60, isActive: true },
  { id: 'shopping', name: '购物', type: CategoryType.EXPENSE_DAILY, sortOrder: 61, isActive: true },
  { id: 'entertainment', name: '娱乐', type: CategoryType.EXPENSE_DAILY, sortOrder: 62, isActive: true },
  { id: 'social', name: '人情', type: CategoryType.EXPENSE_DAILY, sortOrder: 63, isActive: true },
  // 现金流
  { id: 'emergency_fund', name: '应急备用金', type: CategoryType.CASHFLOW, sortOrder: 70, isActive: true },
  { id: 'investment_expense', name: '投资支出', type: CategoryType.CASHFLOW, sortOrder: 71, isActive: true },
  // 支出比例类别
  { id: 'ratio_hard', name: '硬消费', type: CategoryType.EXPENSE_RATIO, sortOrder: 80, isActive: true },
  { id: 'ratio_soft', name: '软消费', type: CategoryType.EXPENSE_RATIO, sortOrder: 81, isActive: true },
  { id: 'ratio_invest', name: '投资', type: CategoryType.EXPENSE_RATIO, sortOrder: 82, isActive: true },
];

const defaultExpenseRatios = [
  { categoryId: 'ratio_hard', ratio: 50, color: '#3B82F6' },
  { categoryId: 'ratio_soft', ratio: 30, color: '#F59E0B' },
  { categoryId: 'ratio_invest', ratio: 20, color: '#22C55E' },
];

export async function seedDatabase() {
  const categoryCount = await db.categories.count();
  if (categoryCount === 0) {
    await db.categories.bulkAdd(defaultCategories);
  }
  const ratioCount = await db.expenseRatioPresets.count();
  if (ratioCount === 0) {
    await db.expenseRatioPresets.bulkAdd(defaultExpenseRatios);
  }
  const settingsCount = await db.userSettings.count();
  if (settingsCount === 0) {
    await db.userSettings.add({
      theme: 'system',
      currency: 'CNY',
      language: 'zh-CN',
    });
  }
}
