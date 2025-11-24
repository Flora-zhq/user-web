import apiClient from './apiClient';

/**
 * 管理员登录服务
 * * @param {string} username - 登录用户名
 * @param {string} password - 登录密码
 * @returns {Promise<object>} - 包含 access_token 和 token_type 的对象
 */
export const login = async (username, password) => {
  try {
    // 调用 POST /api/v1/auth/login 接口
    // 请求体 { username, password } 会被 axios 自动序列化为 JSON
    const data = await apiClient.post('/api/v1/auth/login', {
      username,
      password
    });

    // 登录成功, data 应该是 { access_token: "...", token_type: "bearer" }
    // 这是因为我们的 apiClient 响应拦截器自动解包了 { success: true, data: ... }
    
    // 我们在此处将 token 存储到 localStorage
    if (data && data.access_token) {
      localStorage.setItem('access_token', data.access_token);
    }
    
    return data;

  } catch (error) {
    // 如果 apiClient 抛出错误 (例如 400, 422, 500)
    console.error('Login failed:', error);
    // 将错误向上抛出，以便 UI 组件可以捕获并显示
    throw error;
  }
};

/**
 * 管理员退出登录服务
 */
export const logout = () => {
  // 退出登录非常简单, 只需要清除本地存储的 token
  localStorage.removeItem('access_token');
  // (可选) 未来可以在这里添加一个调用后端 /logout 接口的逻辑 (如果后端提供)
};