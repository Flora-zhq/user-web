import apiClient from './apiClient';

/**
 * (新) 获取当前登录用户信息
 * (GET /api/v1/admins/me)
 * * @returns {Promise<object>} - 当前管理员的 AdminUserPublic 对象
 */
export const getMe = async () => {
  try {
    // 调用 GET /api/v1/admins/me
    const data = await apiClient.get('/api/v1/admins/me');
    return data; // 返回 AdminUserPublic
  } catch (error) {
    console.error('Failed to fetch current admin info:', error);
    // 注意：如果 token 失效, 401 拦截器会处理跳转
    throw error;
  }
};

/**
 * 获取管理员列表 (分页和搜索)
 * (GET /api/v1/admins/)
 */
export const getAdmins = async ({ page = 1, size = 20, search = '' }) => {
  try {
    const params = {
      page,
      size,
    };
    
    if (search) {
      params.search = search;
    }

    const data = await apiClient.get('/api/v1/admins/', { params });
    return data;

  } catch (error) {
    console.error('Failed to fetch admins:', error);
    throw error;
  }
};

/**
 * 创建新管理员
 * (POST /api/v1/admins/)
 */
export const createAdmin = async ({ username, nickname, password, role = 'operator' }) => {
  try {
    const adminData = { username, nickname, password, role };
    const data = await apiClient.post('/api/v1/admins/', adminData);
    return data;

  } catch (error) {
    console.error('Failed to create admin:', error);
    throw error;
  }
};


/**
 * 更新管理员信息
 * (PATCH /api/v1/admins/{user_id})
 */
export const updateAdmin = async (userId, updateData) => {
  try {
    const data = await apiClient.patch(`/api/v1/admins/${userId}`, updateData);
    return data; // 返回更新后的 admin user

  } catch (error) {
    console.error('Failed to update admin:', error);
    throw error;
  }
};