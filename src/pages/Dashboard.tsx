import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Progress, Typography, Tag } from 'antd';
import ReactECharts from 'echarts-for-react';
import { useFinanceStore } from '../stores/financeStore';
import { formatAmount, getPreviousMonth } from '../utils';
import MonthSelector from '../components/Layout/MonthSelector';
import { db } from '../db';

const { Title, Text } = Typography;

const Dashboard: React.FC = () => {
  const {
    currentMonth,
    getTotalAssets, getTotalLiabilities, getNetWorth,
    getTotalIncome, getTotalExpenses, getNetIncome,
    getBudgetUsage,
  } = useFinanceStore();

  const [prevNetWorth, setPrevNetWorth] = useState(0);
  const [netWorthHistory, setNetWorthHistory] = useState<{ month: string; value: number }[]>([]);

  useEffect(() => {
    loadPrevData();
    loadNetWorthHistory();
  }, [currentMonth]);

  const loadPrevData = async () => {
    const prevMonth = getPreviousMonth(currentMonth);
    const prevRecords = await db.monthlyRecords.where('month').equals(prevMonth).toArray();
    const categories = await db.categories.toArray();
    const assetIds = categories.filter(c => c.type === 'asset_current' || c.type === 'asset_fixed').map(c => c.id);
    const liabilityIds = categories.filter(c => c.type === 'liability_short' || c.type === 'liability_long').map(c => c.id);
    const assets = prevRecords.filter(r => assetIds.includes(r.categoryId)).reduce((s, r) => s + r.amount, 0);
    const liabilities = prevRecords.filter(r => liabilityIds.includes(r.categoryId)).reduce((s, r) => s + Math.abs(r.amount), 0);
    setPrevNetWorth(assets - liabilities);
  };

  const loadNetWorthHistory = async () => {
    const allRecords = await db.monthlyRecords.toArray();
    const categories = await db.categories.toArray();
    const assetIds = categories.filter(c => c.type === 'asset_current' || c.type === 'asset_fixed').map(c => c.id);
    const liabilityIds = categories.filter(c => c.type === 'liability_short' || c.type === 'liability_long').map(c => c.id);

    const monthMap = new Map<string, number>();
    allRecords.forEach(r => {
      if (assetIds.includes(r.categoryId)) {
        monthMap.set(r.month, (monthMap.get(r.month) || 0) + r.amount);
      }
      if (liabilityIds.includes(r.categoryId)) {
        monthMap.set(r.month, (monthMap.get(r.month) || 0) - Math.abs(r.amount));
      }
    });

    const months = Array.from(monthMap.keys()).sort();
    const history = months.slice(-6).map(m => ({ month: m, value: monthMap.get(m) || 0 }));
    setNetWorthHistory(history);
  };

  const netWorth = getNetWorth();
  const netWorthChange = prevNetWorth !== 0 ? ((netWorth - prevNetWorth) / Math.abs(prevNetWorth)) * 100 : 0;
  const netIncome = getNetIncome();
  const budget = getBudgetUsage();

  // 净资产趋势图
  const trendOption = {
    grid: { top: 20, right: 20, bottom: 30, left: 60 },
    xAxis: {
      type: 'category',
      data: netWorthHistory.map(d => { const [, m] = d.month.split('-'); return `${parseInt(m)}月`; }),
    },
    yAxis: {
      type: 'value',
      axisLabel: { formatter: (v: number) => v >= 10000 ? `${(v / 10000).toFixed(0)}万` : v.toString() },
    },
    series: [{
      type: 'line',
      data: netWorthHistory.map(d => d.value),
      smooth: true,
      areaStyle: { color: 'rgba(43, 87, 154, 0.1)' },
      lineStyle: { color: '#2B579A', width: 2 },
      itemStyle: { color: '#2B579A' },
    }],
    tooltip: {
      formatter: (params: any) => `${params.name}: ${formatAmount(params.value)}`,
    },
  };

  // 资产负债比例图
  const balanceOption = {
    title: { text: '资产负债比例', left: 'center', textStyle: { fontSize: 14 } },
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    series: [{
      type: 'pie',
      radius: ['45%', '70%'],
      data: [
        { name: '总资产', value: getTotalAssets(), itemStyle: { color: '#22C55E' } },
        { name: '总负债', value: getTotalLiabilities(), itemStyle: { color: '#EF4444' } },
      ],
      label: { formatter: '{b}\n{d}%' },
    }],
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <Title level={4} style={{ margin: 0 }}>财务概览</Title>
        <MonthSelector />
      </div>

      {/* 核心指标卡片 */}
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        <Col xs={12} md={6}>
          <Card size="small" className="stat-card">
            <div className="label">净资产</div>
            <div className="value" style={{ color: netWorth >= 0 ? '#2B579A' : '#EF4444' }}>
              {formatAmount(netWorth)}
            </div>
            <div className={`change ${netWorthChange >= 0 ? 'positive' : 'negative'}`}>
              {netWorthChange >= 0 ? '↑' : '↓'} {Math.abs(netWorthChange).toFixed(1)}% 较上月
            </div>
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card size="small" className="stat-card">
            <div className="label">本月收入</div>
            <div className="value" style={{ color: '#22C55E' }}>{formatAmount(getTotalIncome())}</div>
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card size="small" className="stat-card">
            <div className="label">本月支出</div>
            <div className="value" style={{ color: '#EF4444' }}>{formatAmount(getTotalExpenses())}</div>
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card size="small" className="stat-card">
            <div className="label">本月结余</div>
            <div className="value" style={{ color: netIncome >= 0 ? '#22C55E' : '#EF4444' }}>
              {netIncome >= 0 ? '+' : ''}{formatAmount(netIncome)}
            </div>
            <Tag color={netIncome >= 0 ? 'success' : 'error'} style={{ marginTop: 4 }}>
              {netIncome >= 0 ? '盈利' : '亏损'}
            </Tag>
          </Card>
        </Col>
      </Row>

      {/* 预算进度 */}
      {budget.total > 0 && (
        <Card size="small" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <Text type="secondary">预算使用</Text>
            <Text type="secondary">{formatAmount(budget.used)} / {formatAmount(budget.total)}</Text>
          </div>
          <Progress
            percent={Math.min(budget.percentage, 100)}
            status={budget.percentage >= 100 ? 'exception' : budget.percentage >= 80 ? 'active' : 'normal'}
          />
        </Card>
      )}

      {/* 图表区域 */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card title="净资产趋势（近6个月）" size="small">
            {netWorthHistory.length > 0 ? (
              <ReactECharts option={trendOption} style={{ height: 280 }} />
            ) : (
              <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>暂无数据，请先录入财务数据</div>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card size="small">
            <ReactECharts option={balanceOption} style={{ height: 280 }} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
