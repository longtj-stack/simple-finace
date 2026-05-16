import React, { useState } from 'react';
import { Card, Form, Select, Button, Radio, Upload, message, Space, List, Input, Popconfirm } from 'antd';
import { UploadOutlined, PlusOutlined, DeleteOutlined, ExportOutlined } from '@ant-design/icons';
import { useFinanceStore } from '../stores/financeStore';
import { CURRENCIES } from '../utils';
import { CategoryType } from '../types';
import { db } from '../db';

const Settings: React.FC = () => {
  const {
    userSettings, categories,
    updateUserSettings, addCategory, deleteCategory,
  } = useFinanceStore();

  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryType, setNewCategoryType] = useState<CategoryType>(CategoryType.EXPENSE_DAILY);

  const handleExportJSON = async () => {
    const data = {
      categories: await db.categories.toArray(),
      records: await db.monthlyRecords.toArray(),
      expenseRatioPresets: await db.expenseRatioPresets.toArray(),
      budgets: await db.budgets.toArray(),
      userSettings: await db.userSettings.toArray(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `simple-finance-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    message.success('数据已导出');
  };

  const handleImportJSON = (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (data.categories) await db.categories.bulkPut(data.categories);
        if (data.records) await db.monthlyRecords.bulkPut(data.records);
        if (data.expenseRatioPresets) await db.expenseRatioPresets.bulkPut(data.expenseRatioPresets);
        if (data.budgets) await db.budgets.bulkPut(data.budgets);
        message.success('数据导入成功，请刷新页面');
      } catch {
        message.error('导入失败，文件格式不正确');
      }
    };
    reader.readAsText(file);
    return false;
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      message.warning('请输入类别名称');
      return;
    }
    const id = `custom_${Date.now()}`;
    await addCategory({
      id,
      name: newCategoryName.trim(),
      type: newCategoryType,
      sortOrder: categories.length + 1,
      isActive: true,
    });
    setNewCategoryName('');
    message.success('类别已添加');
  };

  const handleDeleteCategory = async (id: string) => {
    await deleteCategory(id);
    message.success('类别已删除');
  };

  const typeLabels: Record<string, string> = {
    [CategoryType.ASSET_CURRENT]: '流动资产',
    [CategoryType.ASSET_FIXED]: '固定资产',
    [CategoryType.LIABILITY_SHORT]: '短期负债',
    [CategoryType.LIABILITY_LONG]: '长期负债',
    [CategoryType.INCOME]: '收入',
    [CategoryType.EXPENSE_FIXED]: '固定支出',
    [CategoryType.EXPENSE_DAILY]: '日常开销',
    [CategoryType.CASHFLOW]: '现金流',
    [CategoryType.EXPENSE_RATIO]: '支出比例',
  };

  return (
    <div>
      <Card title="外观设置" size="small" style={{ marginBottom: 16 }}>
        <Form layout="vertical" size="small">
          <Form.Item label="主题模式">
            <Radio.Group
              value={userSettings?.theme || 'system'}
              onChange={(e) => updateUserSettings({ theme: e.target.value })}
            >
              <Radio.Button value="light">浅色</Radio.Button>
              <Radio.Button value="dark">深色</Radio.Button>
              <Radio.Button value="system">跟随系统</Radio.Button>
            </Radio.Group>
          </Form.Item>
          <Form.Item label="默认币种">
            <Select
              value={userSettings?.currency || 'CNY'}
              onChange={(val) => updateUserSettings({ currency: val })}
              style={{ width: 200 }}
              options={CURRENCIES.map(c => ({ value: c.code, label: `${c.name} (${c.symbol})` }))}
            />
          </Form.Item>
        </Form>
      </Card>

      <Card title="项目类别管理" size="small" style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 12 }}>
          <Space>
            <Select
              value={newCategoryType}
              onChange={setNewCategoryType}
              style={{ width: 140 }}
              size="small"
              options={Object.entries(typeLabels).map(([value, label]) => ({ value, label }))}
            />
            <Input
              placeholder="新类别名称"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              style={{ width: 160 }}
              size="small"
              onPressEnter={handleAddCategory}
            />
            <Button type="primary" icon={<PlusOutlined />} size="small" onClick={handleAddCategory}>
              添加
            </Button>
          </Space>
        </div>
        <List
          size="small"
          bordered
          dataSource={categories.filter(c => c.isActive)}
          renderItem={(item) => (
            <List.Item
              actions={[
                <Popconfirm title="确定删除此类别？" onConfirm={() => handleDeleteCategory(item.id)} okText="删除" cancelText="取消">
                  <Button type="text" danger size="small" icon={<DeleteOutlined />} />
                </Popconfirm>,
              ]}
            >
              <List.Item.Meta
                title={item.name}
                description={typeLabels[item.type] || item.type}
              />
            </List.Item>
          )}
        />
      </Card>

      <Card title="数据管理" size="small">
        <Space direction="vertical" style={{ width: '100%' }}>
          <Space>
            <Button icon={<ExportOutlined />} onClick={handleExportJSON}>导出数据 (JSON)</Button>
            <Upload
              accept=".json"
              showUploadList={false}
              beforeUpload={handleImportJSON}
            >
              <Button icon={<UploadOutlined />}>导入数据 (JSON)</Button>
            </Upload>
          </Space>
        </Space>
      </Card>
    </div>
  );
};

export default Settings;
