import apiClient from './apiClient';

/**
 * 获取 App 用户列表 (分页和搜索)
 * (GET /api/v1/users/)
 */
export const getAppUsers = async ({ page = 1, size = 20, search = '' }) => {
  try {
    // 准备 URL 查询参数
    const params = {
      page,
      size,
    };
    
    // 只有当 search 不为空时才添加到参数中
    if (search) {
      params.search = search;
    }

    // apiClient.get 会自动将 params 序列化为 URL query string
    // 例如: /api/v1/users/?page=1&size=20&search=test
    const data = await apiClient.get('/api/v1/users/', { params });

    // 响应拦截器已解包, data 即为 { items: [...], total: ... }
    return data;

  } catch (error) {
    console.error('Failed to fetch app users:', error);
    throw error;
  }
};

/**
 * 更新 App 用户信息
 * (PATCH /api/v1/users/{user_id})
 */
export const updateAppUser = async (userId, updateData) => {
  try {
    // 调用 PATCH /api/v1/users/{user_id}
    const data = await apiClient.patch(`/api/v1/users/${userId}`, updateData);

    return data; // 返回更新后的 user

  } catch (error) {
    console.error('Failed to update app user:', error);
    throw error;
  }
};


/**
 * (新) 获取指定 App 用户信息
 * (GET /api/v1/users/{user_id})
 * * @param {number} userId - 要获取的用户 ID
 * @returns {Promise<object>} - 完整的 UserPublic 对象
 */
export const getAppUserById = async (userId) => {
  try {
    // 调用 GET /api/v1/users/{user_id}
    const data = await apiClient.get(`/api/v1/users/${userId}`);

    return data; // 返回 user 详情

  } catch (error) {
    console.error('Failed to fetch app user details:', error);
    throw error;
  }
};