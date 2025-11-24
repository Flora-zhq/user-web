// 1. (新) 导入 useState 和 useEffect
import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../api/authService';
// 2. (新) 导入 getMe
import { getMe } from '../api/adminService'; 
import './MainLayout.css';

function MainLayout() {
  const navigate = useNavigate();

  // 3. (新) 创建 state 来存储管理员昵称
  const [adminNickname, setAdminNickname] = useState(null);

  // 4. (新) 使用 useEffect 在组件加载时获取 "me" 信息
  useEffect(() => {
    const fetchAdminInfo = async () => {
      try {
        // 调用 /api/v1/admins/me
        const data = await getMe();
        if (data && data.nickname) {
          setAdminNickname(data.nickname);
        }
      } catch (error) {
        // 错误 (包括401) 已在 apiClient 中处理 (会跳转登录页)
        // 我们只需在控制台记录一下
        console.error("Failed to fetch admin info:", error);
      }
    };

    fetchAdminInfo();
  }, []); // 空依赖数组 [] 确保只在挂载时运行一次

  
  // 退出登录的逻辑
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="main-layout">
      {/* 1. 左侧边栏 */}
      <aside className="sidebar">
        <h1 className="sidebar-title">小芒学伴</h1>
        <nav className="sidebar-nav">
          <ul>
            <li>
              <NavLink to="/">首页 (数据看板)</NavLink>
            </li>
            <li>
              <NavLink to="/users">用户管理</NavLink>
            </li>
            <li>
              <NavLink to="/devices">设备管理</NavLink>
            </li>
            <li>
              <NavLink to="/orders">订单管理</NavLink>
            </li>
            <li>
              <NavLink to="/firmware">固件管理</NavLink>
            </li>
            <li>
              <NavLink to="/admins">管理员设置</NavLink>
            </li>
          </ul>
        </nav>
      </aside>

      {/* 2. 右侧主内容区域 */}
      <div className="content-area">
        {/* 2a. 顶部导航栏 */}
        <header className="top-header">
          <div className="header-welcome">
            {/* 5. (新) 动态显示欢迎信息 */}
            <span>
              {adminNickname ? `欢迎您, ${adminNickname}` : '欢迎登录'}
            </span>
          </div>
          <button onClick={handleLogout} className="logout-button">
            退出登录
          </button>
        </header>

        {/* 2b. 页面内容 */}
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;