import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getAppUserById } from '../api/userService';
import './DetailPage.css'; // 复用通用的详情页 CSS

// 辅助函数：格式化日期
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleString();
};

function UserDetailPage() {
  // 1. 从 URL 获取 userId
  const { userId } = useParams();
  
  // 2. State
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 3. Effect: 加载数据
  useEffect(() => {
    const fetchUserDetails = async () => {
      if (!userId) return;

      setLoading(true);
      setError(null);
      try {
        const data = await getAppUserById(userId);
        setUser(data);
      } catch (err) {
        console.error("Failed to fetch user details:", err);
        setError(err.message || '加载用户详情失败');
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [userId]); // 当 userId 变化时重新加载

  // 4. 渲染加载/错误状态
  if (loading) {
    return <div className="detail-page-container"><p>正在加载用户详情...</p></div>;
  }

  if (error) {
    return <div className="detail-page-container"><p className="error-message">错误: {error}</p></div>;
  }

  if (!user) {
    return <div className="detail-page-container"><p>未找到用户。</p></div>;
  }

  // 5. 主渲染
  return (
    <div className="detail-page-container">
      {/* 标题和返回按钮 */}
      <div className="detail-page-header">
        <h1>用户详情 (ID: {user.id})</h1>
        <Link to="/users" className="back-link">
          &larr; 返回用户列表
        </Link>
      </div>
      
      {/* 订单核心信息 */}
      <div className="detail-card">
        <h2>用户信息</h2>
        <ul className="detail-list">
          <li><span>手机号 (Mobile):</span> {user.mobile}</li>
          <li><span>昵称 (Username):</span> {user.username || 'N/A'}</li>
          <li><span>状态:</span> {user.is_deleted ? <span className="status-inactive">已禁用</span> : <span className="status-active">正常</span>}</li>
          <li><span>用户 ID:</span> {user.id}</li>
          <li><span>城市 (City):</span> {user.city || 'N/A'}</li>
          <li><span>注册时间 (create_at):</span> {formatDate(user.create_at)}</li>
          <li><span>最后登录时间:</span> {formatDate(user.last_login_time)}</li>
          <li><span>最后登录 IP:</span> {user.last_login_ip || 'N/A'}</li>
          <li><span>消息通知:</span> {user.message_switch ? '开启' : '关闭'}</li>
          <li><span>邀请 ID:</span> {user.invite_id}</li>
        </ul>
      </div>

      {/* (未来) 可以在这里添加该用户的 "设备列表" 或 "订单列表" */}
      {/*
      <div className="detail-card">
        <h2>名下设备</h2>
        <p>(开发中...)</p>
      </div>
      */}

    </div>
  );
}

export default UserDetailPage;