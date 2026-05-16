import React, { useState, useEffect } from 'react';
import { Layout, Menu, theme } from 'antd';
import {
  DashboardOutlined,
  AccountBookOutlined,
  FundOutlined,
  DollarOutlined,
  LineChartOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useMediaQuery } from '../../hooks/useMediaQuery';

const { Sider, Content, Header } = Layout;

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: '首页' },
  { key: '/balance-sheet', icon: <AccountBookOutlined />, label: '资产负债表' },
  { key: '/income-statement', icon: <FundOutlined />, label: '利润表' },
  { key: '/cash-flow', icon: <DollarOutlined />, label: '现金流表' },
  { key: '/analysis', icon: <LineChartOutlined />, label: '趋势分析' },
  { key: '/settings', icon: <SettingOutlined />, label: '设置' },
];

const mobileMenuItems = [
  { key: '/', icon: <DashboardOutlined />, label: '首页' },
  { key: '/balance-sheet', icon: <AccountBookOutlined />, label: '记账' },
  { key: '/analysis', icon: <LineChartOutlined />, label: '分析' },
  { key: '/settings', icon: <SettingOutlined />, label: '我的' },
];

const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery('(max-width: 768px)');
  const { token } = theme.useToken();

  useEffect(() => {
    if (isMobile) {
      setCollapsed(true);
    }
  }, [isMobile]);

  if (isMobile) {
    return (
      <Layout style={{ minHeight: '100vh' }}>
        <Content style={{ padding: '12px', marginBottom: 56, overflow: 'auto' }}>
          <Outlet />
        </Content>
        <Layout.Footer style={{
          position: 'fixed', bottom: 0, left: 0, right: 0,
          padding: 0, background: token.colorBgContainer,
          borderTop: `1px solid ${token.colorBorderSecondary}`,
          zIndex: 100,
        }}>
          <Menu
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={mobileMenuItems}
            onClick={({ key }) => navigate(key)}
            style={{ display: 'flex', justifyContent: 'space-around' }}
          />
        </Layout.Footer>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={200}
        style={{ background: token.colorBgContainer }}
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          padding: collapsed ? 0 : '0 20px',
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
        }}>
          <span style={{ fontSize: collapsed ? 20 : 18, fontWeight: 700, color: token.colorPrimary }}>
            {collapsed ? '简' : '简账'}
          </span>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ borderRight: 0, marginTop: 8 }}
        />
      </Sider>
      <Layout>
        <Header style={{
          padding: '0 24px',
          background: token.colorBgContainer,
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}>
          {React.createElement(collapsed ? MenuUnfoldOutlined : MenuFoldOutlined, {
            style: { fontSize: 18, cursor: 'pointer' },
            onClick: () => setCollapsed(!collapsed),
          })}
          <span style={{ fontSize: 16, fontWeight: 600 }}>个人财务管理</span>
        </Header>
        <Content style={{ margin: 16, padding: 24, background: token.colorBgLayout, borderRadius: 8, overflow: 'auto' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
