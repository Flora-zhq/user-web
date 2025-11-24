import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/authService';
import './LoginPage.css'; // 我们将在下一步创建这个 CSS 文件

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null); // 用于存储登录错误信息
  const [loading, setLoading] = useState(false); // 用于处理加载状态
  
  // useNavigate 是 react-router v6 提供的钩子, 用于页面跳转
  const navigate = useNavigate();

  // 表单提交处理函数
  const handleSubmit = async (event) => {
    // 阻止表单默认的刷新页面的行为
    event.preventDefault(); 
    
    if (!username || !password) {
      setError('用户名和密码均不能为空');
      return;
    }

    setError(null); // 清除之前的错误
    setLoading(true); // 开始加载

    try {
      // 调用我们创建的 API 服务
      await login(username, password);
      
      // 登录成功, 跳转到后台首页
      navigate('/'); 

    } catch (err) {
      // 登录失败, err 是从 authService 抛出的
      console.error(err);
      setError(err.message || '登录失败，请检查您的用户名和密码');
    } finally {
      setLoading(false); // 停止加载
    }
  };

  return (
    <div className="login-page">
      <form className="login-form" onSubmit={handleSubmit}>
        <h2>管理员登录</h2>
        
        {/* 错误信息显示区域 */}
        {error && <div className="login-error">{error}</div>}

        <div className="form-group">
          <label htmlFor="username">用户名:</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={loading} // 加载时禁用
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="password">密&nbsp;&nbsp;&nbsp;码:</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading} // 加载时禁用
          />
        </div>
        
        <button type="submit" className="login-button" disabled={loading}>
          {loading ? '登录中...' : '登 录'}
        </button>
      </form>
    </div>
  );
}

export default LoginPage;