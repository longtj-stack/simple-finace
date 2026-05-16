import React, { useState } from 'react';
import { Card, InputNumber, Button, Space, Row, Col, Typography, Slider, Empty } from 'antd';
import { LineChartOutlined, EditOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { useFinanceStore } from '../stores/financeStore';
import { formatAmount, formatPercent } from '../utils';
import MonthSelector from '../components/Layout/MonthSelector';
import TrendDrawer from '../components/Charts/TrendDrawer';

const { Title } = Typography;

const CashFlow: React.FC = () => {
  const {
    currentMonth, records, expenseRatioPresets, categories,
    getRecordForCategory, getExpenseRatioData, getTotalExpenses,
    saveRecord, updateExpenseRatioPresets,
  } = useFinanceStore();

  const [trendCategory, setTrendCategory] = useState<string | null>(null);
  const [trendName, setTrendName] = useState('');
  const [editingRatios, setEditingRatios] = useState(false);

  const emergencyFund = getRecordForCategory('emergency_fund');
  const investmentExpense = getRecordForCategory('investment_expense');
  const totalFixedExpenses = getTotalExpenses();
  const freeCash = (records.find(r => r.categoryId === 'salary')?.amount || 0) - totalFixedExpenses;

  const ratioData = getExpenseRatioData();

  const handleAmountChange = (categoryId: string, value: number | null) => {
    if (value !== null) {
      saveRecord({ month: currentMonth, categoryId, amount: value, currency: 'CNY' });
    }
  };

  // 饼图配置
  const getPieOption = (data: typeof ratioData, title: string) => ({
    title: { text: title, left: 'center', textStyle: { fontSize: 14 } },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)',
    },
    legend: { bottom: 0, textStyle: { fontSize: 12 } },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
      label: { show: true, formatter: '{b}\n{d}%' },
      data: data.map(d => ({
        name: d.category,
        value: Math.round(d.actualAmount),
        itemStyle: { color: d.color },
      })),
    }],
  });

  const presetPieOption = {
    ...getPieOption(ratioData.map(d => ({ ...d, actualAmount: d.presetAmount })), '预设比例'),
  };

  const actualPieOption = getPieOption(ratioData, '实际比例');

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <Title level={4} style={{ margin: 0 }}>现金流表</Title>
        <Space>
          <MonthSelector />
        </Space>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Card title="现金流概览" size="small">
            <div className="finance-table">
              <div className="item-row">
                <span className="item-name">应急备用金</span>
                <InputNumber
                  value={emergencyFund?.amount || 0}
                  onChange={(val) => handleAmountChange('emergency_fund', val)}
                  style={{ width: 140 }}
                  size="small"
                />
                <span className="trend-btn" onClick={() => { setTrendCategory('emergency_fund'); setTrendName('应急备用金'); }}>
                  <LineChartOutlined />
                </span>
              </div>
              <div className="item-row">
                <span className="item-name">每月固定硬性支出</span>
                <span className="item-amount" style={{ color: '#EF4444' }}>{formatAmount(totalFixedExpenses)}</span>
              </div>
              <div className="item-row">
                <span className="item-name">每月可自由支配资金</span>
                <span className="item-amount" style={{ color: freeCash >= 0 ? '#22C55E' : '#EF4444' }}>{formatAmount(freeCash)}</span>
              </div>
              <div className="item-row">
                <span className="item-name">投资支出</span>
                <InputNumber
                  value={investmentExpense?.amount || 0}
                  onChange={(val) => handleAmountChange('investment_expense', val)}
                  style={{ width: 140 }}
                  size="small"
                />
                <span className="trend-btn" onClick={() => { setTrendCategory('investment_expense'); setTrendName('投资支出'); }}>
                  <LineChartOutlined />
                </span>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card
            title="现金流支出比例分析"
            size="small"
            extra={<Button type="link" icon={<EditOutlined />} onClick={() => setEditingRatios(!editingRatios)}>设置比例</Button>}
          >
            {ratioData.length > 0 ? (
              <>
                <Row gutter={16}>
                  <Col span={12}>
                    <ReactECharts option={presetPieOption} style={{ height: 220 }} />
                  </Col>
                  <Col span={12}>
                    <ReactECharts option={actualPieOption} style={{ height: 220 }} />
                  </Col>
                </Row>
                <div style={{ marginTop: 12 }}>
                  {ratioData.map((d, i) => {
                    const diff = Math.abs(d.actualRatio - d.presetRatio);
                    const isOver = d.actualRatio > d.presetRatio;
                    return (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 13 }}>
                        <span>{d.category}</span>
                        <span>
                          预设 {formatPercent(d.presetRatio)} → 实际 {formatPercent(d.actualRatio)}
                          {diff > 10 && <span style={{ color: isOver ? '#EF4444' : '#F59E0B', marginLeft: 4 }}>
                            {isOver ? '↑' : '↓'}{formatPercent(diff)}
                          </span>}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <Empty description="暂无支出数据" />
            )}
          </Card>
        </Col>
      </Row>

      {editingRatios && (
        <Card title="支出比例设置" size="small" style={{ marginTop: 16 }}>
          {expenseRatioPresets.map((preset, i) => {
            const cat = categories.find(c => c.id === preset.categoryId);
            return (
              <div key={i} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span>{cat?.name || preset.categoryId}</span>
                  <span>{preset.ratio}%</span>
                </div>
                <Slider
                  value={preset.ratio}
                  onChange={(val) => {
                    const newPresets = [...expenseRatioPresets];
                    newPresets[i] = { ...newPresets[i], ratio: val };
                    updateExpenseRatioPresets(newPresets);
                  }}
                  marks={{ 0: '0%', 50: '50%', 100: '100%' }}
                />
              </div>
            );
          })}
        </Card>
      )}

      <TrendDrawer
        open={!!trendCategory}
        categoryId={trendCategory || ''}
        categoryName={trendName}
        onClose={() => setTrendCategory(null)}
      />
    </div>
  );
};

export default CashFlow;
