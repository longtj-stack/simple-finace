import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider, theme as antTheme, App as AntApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import MainLayout from './components/Layout/MainLayout';
import Dashboard from './pages/Dashboard';
import BalanceSheet from './pages/BalanceSheet';
import IncomeStatement from './pages/IncomeStatement';
import CashFlow from './pages/CashFlow';
import Analysis from './pages/Analysis';
import Settings from './pages/Settings';
import { useFinanceStore } from './stores/financeStore';
import { seedDatabase } from './db/seed';

const App: React.FC = () => {
  const { loadCategories, loadExpenseRatioPresets, loadUserSettings, userSettings } = useFinanceStore();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      await seedDatabase();
      await loadCategories();
      await loadExpenseRatioPresets();
      await loadUserSettings();
      setReady(true);
    };
    init();
  }, []);

  const themeMode = userSettings?.theme || 'system';
  const isDark = themeMode === 'dark' || (themeMode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  if (!ready) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <span>加载中...</span>
      </div>
    );
  }

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: isDark ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
        token: {
          colorPrimary: '#2B579A',
          borderRadius: 8,
        },
      }}
    >
      <AntApp>
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/balance-sheet" element={<BalanceSheet />} />
              <Route path="/income-statement" element={<IncomeStatement />} />
              <Route path="/cash-flow" element={<CashFlow />} />
              <Route path="/analysis" element={<Analysis />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  );
};

export default App;
