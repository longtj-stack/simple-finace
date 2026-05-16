import React, { useEffect, useState } from 'react';
import { Drawer, Radio, Space, Statistic, Row, Col } from 'antd';
import ReactECharts from 'echarts-for-react';
import { db } from '../../db';
import { formatAmount, getMonthsRange } from '../../utils';

interface TrendDrawerProps {
  open: boolean;
  categoryId: string;
  categoryName: string;
  onClose: () => void;
}

const TrendDrawer: React.FC<TrendDrawerProps> = ({ open, categoryId, categoryName, onClose }) => {
  const [timeRange, setTimeRange] = useState<'6m' | '1y' | '3y' | 'all'>('6m');
  const [data, setData] = useState<{ month: string; value: number }[]>([]);

  useEffect(() => {
    if (open && categoryId) {
      loadData();
    }
  }, [open, categoryId, timeRange]);

  const loadData = async () => {
    const allRecords = await db.monthlyRecords
      .where('categoryId')
      .equals(categoryId)
      .toArray();

    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    let count: number;
    switch (timeRange) {
      case '6m': count = 6; break;
      case '1y': count = 12; break;
      case '3y': count = 36; break;
      default: count = 120;
    }

    const months = getMonthsRange(currentMonth, count);
    const monthMap = new Map(allRecords.map(r => [r.month, r.amount]));

    const chartData = months.map(m => ({
      month: m,
      value: monthMap.get(m) || 0,
    }));
    setData(chartData);
  };

  const values = data.map(d => d.value);
  const max = Math.max(...values, 0);
  const min = Math.min(...values, 0);
  const avg = values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  const current = values.length > 0 ? values[values.length - 1] : 0;
  const prev = values.length > 1 ? values[values.length - 2] : 0;
  const change = prev !== 0 ? ((current - prev) / Math.abs(prev)) * 100 : 0;

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const p = params[0];
        return `${p.name}<br/>${categoryName}: ${formatAmount(p.value)}`;
      },
    },
    grid: { top: 20, right: 20, bottom: 40, left: 60 },
    xAxis: {
      type: 'category',
      data: data.map(d => {
        const [, m] = d.month.split('-');
        return `${parseInt(m)}月`;
      }),
      axisLabel: { fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: (val: number) => val >= 10000 ? `${(val / 10000).toFixed(0)}万` : val.toString(),
        fontSize: 11,
      },
    },
    series: [{
      type: 'bar',
      data: data.map(d => ({
        value: d.value,
        itemStyle: { color: d.value >= 0 ? '#22C55E' : '#EF4444' },
      })),
      barWidth: '60%',
    }, {
      type: 'line',
      data: data.map(d => d.value),
      smooth: true,
      lineStyle: { color: '#2B579A', width: 2 },
      itemStyle: { color: '#2B579A' },
      symbol: 'circle',
      symbolSize: 6,
    }],
    dataZoom: [{ type: 'inside' }],
  };

  return (
    <Drawer
      title={`${categoryName} - 趋势分析`}
      placement="right"
      width={480}
      onClose={onClose}
      open={open}
    >
      <Radio.Group
        value={timeRange}
        onChange={(e) => setTimeRange(e.target.value)}
        style={{ marginBottom: 16 }}
      >
        <Space>
          <Radio.Button value="6m">半年</Radio.Button>
          <Radio.Button value="1y">一年</Radio.Button>
          <Radio.Button value="3y">三年</Radio.Button>
          <Radio.Button value="all">全部</Radio.Button>
        </Space>
      </Radio.Group>

      <ReactECharts option={option} style={{ height: 300 }} />

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={8}>
          <Statistic title="当前值" value={current} formatter={(val) => formatAmount(val as number)} />
        </Col>
        <Col span={8}>
          <Statistic title="最高值" value={max} formatter={(val) => formatAmount(val as number)} valueStyle={{ color: '#22C55E' }} />
        </Col>
        <Col span={8}>
          <Statistic title="最低值" value={min} formatter={(val) => formatAmount(val as number)} valueStyle={{ color: '#EF4444' }} />
        </Col>
      </Row>
      <Row gutter={16} style={{ marginTop: 8 }}>
        <Col span={8}>
          <Statistic title="平均值" value={avg} formatter={(val) => formatAmount(val as number)} />
        </Col>
        <Col span={8}>
          <Statistic
            title="环比变化"
            value={change}
            precision={1}
            suffix="%"
            valueStyle={{ color: change >= 0 ? '#22C55E' : '#EF4444' }}
          />
        </Col>
      </Row>
    </Drawer>
  );
};

export default TrendDrawer;
