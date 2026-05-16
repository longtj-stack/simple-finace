import React, { useState } from 'react';
import { Card, InputNumber, Button, Space, Row, Col, Typography, message } from 'antd';
import { CopyOutlined, LineChartOutlined } from '@ant-design/icons';
import { useFinanceStore } from '../stores/financeStore';
import { CategoryType } from '../types';
import { formatAmount } from '../utils';
import MonthSelector from '../components/Layout/MonthSelector';
import TrendDrawer from '../components/Charts/TrendDrawer';

const { Title } = Typography;

const BalanceSheet: React.FC = () => {
  const {
    currentMonth, categories,
    getCategoriesByType, getRecordForCategory,
    getTotalAssets, getTotalLiabilities, getNetWorth,
    saveRecord, copyFromPreviousMonth,
  } = useFinanceStore();

  const [trendCategory, setTrendCategory] = useState<string | null>(null);
  const [trendName, setTrendName] = useState('');

  const currentAssets = getCategoriesByType(CategoryType.ASSET_CURRENT);
  const fixedAssets = getCategoriesByType(CategoryType.ASSET_FIXED);
  const shortLiabilities = getCategoriesByType(CategoryType.LIABILITY_SHORT);
  const longLiabilities = getCategoriesByType(CategoryType.LIABILITY_LONG);

  const currentAssetTotal = currentAssets.reduce((sum, c) => {
    const r = getRecordForCategory(c.id);
    return sum + (r ? r.amount : 0);
  }, 0);

  const fixedAssetTotal = fixedAssets.reduce((sum, c) => {
    const r = getRecordForCategory(c.id);
    return sum + (r ? r.amount : 0);
  }, 0);

  const shortLiabilityTotal = shortLiabilities.reduce((sum, c) => {
    const r = getRecordForCategory(c.id);
    return sum + Math.abs(r ? r.amount : 0);
  }, 0);

  const longLiabilityTotal = longLiabilities.reduce((sum, c) => {
    const r = getRecordForCategory(c.id);
    return sum + Math.abs(r ? r.amount : 0);
  }, 0);

  const handleAmountChange = (categoryId: string, value: number | null) => {
    if (value !== null) {
      saveRecord({
        month: currentMonth,
        categoryId,
        amount: value,
        currency: 'CNY',
      });
    }
  };

  const handleCopyPrevious = async () => {
    await copyFromPreviousMonth(currentMonth);
    message.success('已复制上月数据');
  };

  const renderSection = (title: string, items: typeof categories, isLiability: boolean = false) => (
    <div className="finance-table">
      <div className="group-header">{title}</div>
      {items.map(item => {
        const record = getRecordForCategory(item.id);
        return (
          <div className="item-row" key={item.id}>
            <span className="item-name">{item.name}</span>
            <InputNumber
              value={record?.amount || 0}
              onChange={(val) => handleAmountChange(item.id, val)}
              formatter={(value) => `${isLiability ? '' : ''}${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => Number(value?.replace(/,/g, '') || 0)}
              style={{ width: 140 }}
              size="small"
            />
            <span
              className="trend-btn"
              onClick={() => { setTrendCategory(item.id); setTrendName(item.name); }}
            >
              <LineChartOutlined />
            </span>
          </div>
        );
      })}
      <div className="subtotal-row">
        <span>{title}合计</span>
        <span>{formatAmount(isLiability ? (items === shortLiabilities ? shortLiabilityTotal : longLiabilityTotal) : (items === currentAssets ? currentAssetTotal : fixedAssetTotal))}</span>
      </div>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <Title level={4} style={{ margin: 0 }}>资产负债表</Title>
        <Space>
          <MonthSelector />
          <Button icon={<CopyOutlined />} onClick={handleCopyPrevious}>复制上月</Button>
        </Space>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="资产" size="small">
            {renderSection('流动资产', currentAssets)}
            {renderSection('固定资产', fixedAssets)}
            <div className="total-row">
              <span>总资产</span>
              <span style={{ color: '#2B579A' }}>{formatAmount(getTotalAssets())}</span>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="负债" size="small">
            {renderSection('短期负债', shortLiabilities, true)}
            {renderSection('长期负债', longLiabilities, true)}
            <div className="total-row">
              <span>总负债</span>
              <span style={{ color: '#EF4444' }}>{formatAmount(getTotalLiabilities())}</span>
            </div>
          </Card>
          <Card size="small" style={{ marginTop: 16 }}>
            <div className="total-row" style={{ background: getNetWorth() >= 0 ? '#E8F5E9' : '#FFEBEE' }}>
              <span>净资产 = 总资产 - 总负债</span>
              <span style={{ color: getNetWorth() >= 0 ? '#22C55E' : '#EF4444' }}>
                {formatAmount(getNetWorth())}
              </span>
            </div>
          </Card>
        </Col>
      </Row>

      <TrendDrawer
        open={!!trendCategory}
        categoryId={trendCategory || ''}
        categoryName={trendName}
        onClose={() => setTrendCategory(null)}
      />
    </div>
  );
};

export default BalanceSheet;
