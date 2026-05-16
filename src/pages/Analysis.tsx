import React, { useState } from 'react';
import { Card, Select, Radio, Row, Col, Empty } from 'antd';
import ReactECharts from 'echarts-for-react';
import { useFinanceStore } from '../stores/financeStore';
import { formatAmount } from '../utils';
import { db } from '../db';

const Analysis: React.FC = () => {
  const { categories } = useFinanceStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [timeRange, setTimeRange] = useState<'6m' | '1y' | '3y' | 'all'>('1y');
  const [chartData, setChartData] = useState<{ month: string; value: number }[]>([]);

  const handleCategoryChange = async (categoryId: string) => {
    setSelectedCategory(categoryId);
    if (!categoryId) return;

    const records = await db.monthlyRecords.where('categoryId').equals(categoryId).toArray();
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    let count = timeRange === '6m' ? 6 : timeRange === '1y' ? 12 : timeRange === '3y' ? 36 : 120;
    const months: string[] = [];
    const [year, m] = currentMonth.split('-').map(Number);
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(year, m - 1 - i, 1);
      months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    }

    const monthMap = new Map(records.map(r => [r.month, r.amount]));
    setChartData(months.map(m => ({ month: m, value: monthMap.get(m) || 0 })));
  };

  const handleTimeRangeChange = (range: '6m' | '1y' | '3y' | 'all') => {
    setTimeRange(range);
    if (selectedCategory) handleCategoryChange(selectedCategory);
  };

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const p = params[0];
        const cat = categories.find(c => c.id === selectedCategory);
        return `${p.name}<br/>${cat?.name || ''}: ${formatAmount(p.value)}`;
      },
    },
    grid: { top: 30, right: 30, bottom: 40, left: 70 },
    xAxis: {
      type: 'category',
      data: chartData.map(d => { const [y, m] = d.month.split('-'); return `${y}-${parseInt(m)}`; }),
      axisLabel: { rotate: 45, fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: (v: number) => Math.abs(v) >= 10000 ? `${(v / 10000).toFixed(1)}万` : v.toString(),
      },
    },
    series: [{
      type: 'bar',
      data: chartData.map(d => ({
        value: d.value,
        itemStyle: { color: d.value >= 0 ? '#22C55E' : '#EF4444', borderRadius: [4, 4, 0, 0] },
      })),
      barMaxWidth: 30,
    }, {
      type: 'line',
      data: chartData.map(d => d.value),
      smooth: true,
      lineStyle: { color: '#2B579A', width: 2 },
      itemStyle: { color: '#2B579A' },
      symbol: 'circle',
      symbolSize: 6,
    }],
    dataZoom: [{ type: 'inside' }, { type: 'slider' }],
  };

  const categoryOptions = categories.map(c => ({
    value: c.id,
    label: c.name,
  }));

  return (
    <div>
      <Card size="small" style={{ marginBottom: 16 }}>
        <Row gutter={[16, 12]} align="middle">
          <Col xs={24} sm={12} md={8}>
            <Select
              placeholder="选择要分析的项目"
              value={selectedCategory || undefined}
              onChange={handleCategoryChange}
              options={categoryOptions}
              style={{ width: '100%' }}
              showSearch
              allowClear
              onClear={() => { setSelectedCategory(''); setChartData([]); }}
            />
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Radio.Group value={timeRange} onChange={(e) => handleTimeRangeChange(e.target.value)}>
              <Radio.Button value="6m">半年</Radio.Button>
              <Radio.Button value="1y">一年</Radio.Button>
              <Radio.Button value="3y">三年</Radio.Button>
              <Radio.Button value="all">全部</Radio.Button>
            </Radio.Group>
          </Col>
        </Row>
      </Card>

      {chartData.length > 0 ? (
        <Card title={`${categories.find(c => c.id === selectedCategory)?.name || ''} - 趋势分析`} size="small">
          <ReactECharts option={option} style={{ height: 400 }} />
        </Card>
      ) : (
        <Card size="small">
          <Empty description="请选择一个项目查看趋势" />
        </Card>
      )}
    </div>
  );
};

export default Analysis;
