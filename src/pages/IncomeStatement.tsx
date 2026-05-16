import React, { useState } from 'react';
import { Card, InputNumber, Button, Space, Typography, message } from 'antd';
import { CopyOutlined, LineChartOutlined } from '@ant-design/icons';
import { useFinanceStore } from '../stores/financeStore';
import { CategoryType } from '../types';
import { formatAmount } from '../utils';
import MonthSelector from '../components/Layout/MonthSelector';
import TrendDrawer from '../components/Charts/TrendDrawer';

const { Title } = Typography;

const IncomeStatement: React.FC = () => {
  const {
    currentMonth, categories,
    getCategoriesByType, getRecordForCategory,
    getTotalIncome, getTotalExpenses, getNetIncome,
    saveRecord, copyFromPreviousMonth,
  } = useFinanceStore();

  const [trendCategory, setTrendCategory] = useState<string | null>(null);
  const [trendName, setTrendName] = useState('');

  const incomes = getCategoriesByType(CategoryType.INCOME);
  const fixedExpenses = getCategoriesByType(CategoryType.EXPENSE_FIXED);
  const dailyExpenses = getCategoriesByType(CategoryType.EXPENSE_DAILY);

  const fixedExpenseTotal = fixedExpenses.reduce((sum, c) => {
    const r = getRecordForCategory(c.id);
    return sum + Math.abs(r ? r.amount : 0);
  }, 0);

  const dailyExpenseTotal = dailyExpenses.reduce((sum, c) => {
    const r = getRecordForCategory(c.id);
    return sum + Math.abs(r ? r.amount : 0);
  }, 0);

  const handleAmountChange = (categoryId: string, value: number | null) => {
    if (value !== null) {
      saveRecord({ month: currentMonth, categoryId, amount: value, currency: 'CNY' });
    }
  };

  const handleCopyPrevious = async () => {
    await copyFromPreviousMonth(currentMonth);
    message.success('已复制上月数据');
  };

  const renderItem = (item: typeof categories[0]) => {
    const record = getRecordForCategory(item.id);
    return (
      <div className="item-row" key={item.id}>
        <span className="item-name">{item.name}</span>
        <InputNumber
          value={record?.amount || 0}
          onChange={(val) => handleAmountChange(item.id, val)}
          style={{ width: 140 }}
          size="small"
        />
        <span className="trend-btn" onClick={() => { setTrendCategory(item.id); setTrendName(item.name); }}>
          <LineChartOutlined />
        </span>
      </div>
    );
  };

  const netIncome = getNetIncome();

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <Title level={4} style={{ margin: 0 }}>利润表</Title>
        <Space>
          <MonthSelector />
          <Button icon={<CopyOutlined />} onClick={handleCopyPrevious}>复制上月</Button>
        </Space>
      </div>

      <Card title="本月总收入" size="small" style={{ marginBottom: 16 }}>
        <div className="finance-table">
          {incomes.map(renderItem)}
          <div className="subtotal-row">
            <span>收入合计</span>
            <span style={{ color: '#22C55E' }}>{formatAmount(getTotalIncome())}</span>
          </div>
        </div>
      </Card>

      <Card title="本月总支出" size="small" style={{ marginBottom: 16 }}>
        <div className="finance-table">
          <div className="group-header">固定支出</div>
          {fixedExpenses.map(renderItem)}
          <div className="subtotal-row">
            <span>固定支出合计</span>
            <span>{formatAmount(fixedExpenseTotal)}</span>
          </div>
          <div className="group-header">日常开销</div>
          {dailyExpenses.map(renderItem)}
          <div className="subtotal-row">
            <span>日常开销合计</span>
            <span>{formatAmount(dailyExpenseTotal)}</span>
          </div>
          <div className="total-row">
            <span>总支出合计</span>
            <span style={{ color: '#EF4444' }}>{formatAmount(getTotalExpenses())}</span>
          </div>
        </div>
      </Card>

      <Card size="small">
        <div className="total-row" style={{
          background: netIncome >= 0 ? '#E8F5E9' : '#FFEBEE',
        }}>
          <span>本月净结余 = 收入 - 支出</span>
          <span style={{ color: netIncome >= 0 ? '#22C55E' : '#EF4444', fontSize: 20 }}>
            {netIncome >= 0 ? '+' : ''}{formatAmount(netIncome)}
            <span style={{ fontSize: 12, marginLeft: 8 }}>{netIncome >= 0 ? '盈利' : '亏损'}</span>
          </span>
        </div>
      </Card>

      <TrendDrawer
        open={!!trendCategory}
        categoryId={trendCategory || ''}
        categoryName={trendName}
        onClose={() => setTrendCategory(null)}
      />
    </div>
  );
};

export default IncomeStatement;
