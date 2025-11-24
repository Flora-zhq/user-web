import apiClient from './apiClient';

/**
 * 获取数据看板统计数据
 * (GET /api/v1/dashboard/statistics)
 * * @returns {Promise<object>} 包含 total_app_users, total_devices, total_orders 的对象
 */
export const getDashboardStats = async () => {
  try {
    // apiClient 的响应拦截器会自动解包 { success: true, data: ... }
    // 所以我们在这里会直接收到 data 对象
    const data = await apiClient.get('/api/v1/dashboard/statistics');
    return data;
  } catch (error) {
    // 统一的错误处理已在 apiClient 中完成, 
    // 这里我们只需再次抛出, 以便 HomePage 组件的 catch 块可以捕获
    console.error('Failed to fetch dashboard stats:', error);
    throw error;
  }
};