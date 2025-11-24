import { Routes, Route } from 'react-router-dom';
import './App.css';

// 1. 导入布局和页面
import MainLayout from './components/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import UsersPage from './pages/UsersPage';
import UserDetailPage from './pages/UserDetailPage'; // (上一步添加的)
import DevicesPage from './pages/DevicesPage';

// 2. (新) 导入我们刚刚创建的设备详情页面
import DeviceDetailPage from './pages/DeviceDetailPage';

import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import FirmwarePage from './pages/FirmwarePage';
import AdminsPage from './pages/AdminsPage';
import AppUpdatesPage from './pages/AppUpdatesPage';

function App() {
  return (
    <div className="App">
      <Routes>
        {/* 规则 1: 登录页 (公开) */}
        <Route path="/login" element={<LoginPage />} />
        
        {/* 规则 2: 404 页面 (公开) */}
        <Route path="*" element={<NotFoundPage />} />

        {/* 规则 3: 受保护的后台路由 */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            {/* 首页 */}
            <Route path="/" element={<HomePage />} />
            
            {/* 用户管理 (列表页) */}
            <Route path="/users" element={<UsersPage />} />
            
            {/* 用户详情页 (动态路由) */}
            <Route path="/users/:userId" element={<UserDetailPage />} />

            {/* 设备管理 (列表页) */}
            <Route path="/devices" element={<DevicesPage />} />

            {/* 3. (新) 设备详情页 (动态路由) */}
            <Route path="/devices/:deviceId" element={<DeviceDetailPage />} />

            {/* 订单管理 (列表页) */}
            <Route path="/orders" element={<OrdersPage />} />
            
            {/* 订单详情页 (动态路由) */}
            <Route path="/orders/:orderId" element={<OrderDetailPage />} />

            {/* 固件管理 */}
            <Route path="/firmware" element={<FirmwarePage />} />

            {/* 管理员设置 */}
            <Route path="/admins" element={<AdminsPage />} />

            {/* App 更新配置页面 (不在侧边栏) */}
            <Route path="/app-updates" element={<AppUpdatesPage />} />
            
            {/* 布局内部的 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </div>
  );
}

export default App;