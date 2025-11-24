import axios from 'axios';

// 1. 创建 Axios 实例
const apiClient = axios.create({
  // 您的后端 API 基础 URL (根据您的文档)
  baseURL: 'http://127.0.0.1:8001',
  
  // 默认超时时间 (例如: 10 秒)
  timeout: 10000,
  
  // 默认请求头
  headers: {
    'Content-Type': 'application/json',
  }
});

// 2. (重要) 请求拦截器
// 我们将在登录功能完成后回到这里, 添加自动发送 Token 的逻辑
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    
    // 如果 Token 存在, 附加到 Authorization 请求头
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 3. (重要) 响应拦截器
// 根据您的 API 文档, 所有成功响应都被 { success: true, data: ... } 包裹
// 这个拦截器会为我们自动“解包”，让业务代码直接获取 data
apiClient.interceptors.response.use(
  (response) => {
    // 检查响应数据是否是我们期望的 { success: true, data: ... } 结构
    if (response.data && response.data.success === true && typeof response.data.data !== 'undefined') {
      // 直接返回 data 字段
      return response.data.data;
    }

    // 某些响应 (例如删除) 可能是 { success: true } 且没有 data
    if (response.data && response.data.success === true) {
      return response.data; // 返回 { success: true }
    }
    
    // 如果响应结构不匹配 (例如非 200 状态码但未抛出错误), 按原样返回
    return response.data;
  },
  (error) => {
    // 在这里统一处理 HTTP 错误 (例如 401 未授权, 404, 500)
    console.error('API Error:', error.response || error.message);
    
    // (新) 我们在此处添加 401 Token 失效后自动跳转登录页的逻辑
    if (error.response && error.response.status === 401) {
      
      // 检查是否已经在登录页, 避免无限循环 (可选, 但安全)
      if (window.location.pathname !== '/login') {
        console.warn('Token expired or invalid (401). Redirecting to login.');
        
        // 1. 清除无效的 token
        localStorage.removeItem('access_token');
        
        // 2. 跳转到登录页
        // (在 JS 模块中无法使用 useNavigate, window.location 是最简单的方式)
        window.location.href = '/login';
        
        // 返回一个被拒绝的 Promise, 停止后续的 .catch() 链 (可选)
        return Promise.reject(new Error('Token expired. Redirecting to login.'));
      }
    }

    // 将错误信息抛出, 以便业务代码中的 .catch() 可以捕获
    // 422 验证错误通常包含 detail 字段
    if (error.response && error.response.data && error.response.data.detail) {
      // (新) 优化 422 错误:
      // 如果 detail 是一个数组 (FastAPI 验证错误), 我们尝试格式化它
      if (Array.isArray(error.response.data.detail)) {
        try {
          // 将 [{ loc: ['body', 'username'], msg: '...'}, ...] 格式化为 "username: ..."
          const formattedError = error.response.data.detail
            .map(err => `${err.loc[err.loc.length - 1]}: ${err.msg}`)
            .join('; ');
          return Promise.reject(new Error(formattedError));
        } catch (e) {
          // 格式化失败, 按原样返回
          return Promise.reject(new Error(JSON.stringify(error.response.data.detail)));
        }
      }
      // 如果 detail 是字符串 (例如 HTTPException)
      return Promise.reject(new Error(error.response.data.detail));
    }

    return Promise.reject(error);
  }
);

export default apiClient;