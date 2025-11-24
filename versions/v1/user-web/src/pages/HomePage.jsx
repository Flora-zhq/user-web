import React, { useState, useEffect } from 'react';
// 1. 我们需要一个新的 API 服务来获取数据看板统计
import { getDashboardStats } from '../api/dashboardService'; 
// (我们将在下一步创建 dashboardService.js)

// 简单的卡片样式
const cardStyles = {
  container: {
    display: 'flex',
    gap: '1.5rem',
    flexWrap: 'wrap',
  },
  card: {
    flex: 1,
    minWidth: '250px',
    backgroundColor: '#ffffff',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
  },
  cardTitle: {
    margin: 0,
    fontSize: '1rem',
    color: '#555',
    fontWeight: 500,
  },
  cardValue: {
    margin: '0.5rem 0 0 0',
    fontSize: '2.5rem',
    color: '#111',
    fontWeight: 700,
  }
};

function HomePage() {
  // 2. 设置 state 来存储统计数据
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 3. 使用 useEffect 在组件加载时自动获取数据
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);
        // 调用 API
        const data = await getDashboardStats();
        setStats(data);
      } catch (err) {
        console.error("Failed to fetch dashboard stats:", err);
        setError(err.message || '加载统计数据失败');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []); // 空依赖数组 [] 意味着这个 effect 只在组件挂载时运行一次

  // 4. 根据加载和错误状态显示不同内容
  const renderContent = () => {
    if (loading) {
      return <p>正在加载数据...</p>;
    }

    if (error) {
      return <p style={{ color: 'red' }}>错误: {error}</p>;
    }

    if (!stats) {
      return <p>暂无数据。</p>;
    }

    // 5. 渲染统计数据卡片
    return (
      <div style={cardStyles.container}>
        <div style={cardStyles.card}>
          <h3 style={cardStyles.cardTitle}>App 注册用户总数</h3>
          <p style={cardStyles.cardValue}>{stats.total_app_users}</p>
        </div>
        <div style={cardStyles.card}>
          <h3 style={cardStyles.cardTitle}>已绑定的设备总数</h3>
          <p style={cardStyles.cardValue}>{stats.total_devices}</p>
        </div>
        <div style={cardStyles.card}>
          <h3 style={cardStyles.cardTitle}>已支付的订单总数</h3>
          <p style={cardStyles.cardValue}>{stats.total_orders}</p>
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* 注意：旧的 <header> 和退出按钮已删除。
        MainLayout 已经在顶部显示了 "欢迎登录" 和 "退出登录"。
        这里只需要添加一个页面标题。
      */}
      <h1 style={{ margin: '0 0 1.5rem 0' }}>数据看板</h1>
      {renderContent()}
    </div>
  );
}

export default HomePage;