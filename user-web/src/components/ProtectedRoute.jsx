import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

/**
 * 检查用户是否已登录 (通过检查 localStorage 中的 access_token)
 */
const useAuth = () => {
  const token = localStorage.getItem('access_token');
  // 简单地检查 token 是否存在
  // (未来可以改进: 在这里解码 token 检查是否过期)
  return !!token; 
};

/**
 * 路由保护组件
 * * 这是 react-router v6+ 的标准写法：
 * * 1. 如果用户已登录 (useAuth() 返回 true), 
 * 它会渲染 <Outlet />。<Outlet /> 代表 "子路由", 在 App.jsx 中
 * 它将代表我们的 <HomePage />。
 * * 2. 如果用户未登录 (useAuth() 返回 false), 
 * 它会使用 <Navigate> 组件将用户重定向到 /login 页面。
 * * "replace" 属性很重要: 
 * 它会替换掉历史记录中的 "当前位置", 
 * 这样用户点击浏览器的 "后退" 按钮时, 
 * 就不会再次回到他们试图访问的受保护页面。
 */
function ProtectedRoute() {
  const isAuth = useAuth();

  return isAuth ? <Outlet /> : <Navigate to="/login" replace />;
}

export default ProtectedRoute;