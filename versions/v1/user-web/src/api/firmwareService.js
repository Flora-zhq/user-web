import apiClient from './apiClient';

/**
 * 获取固件版本列表 (分页和搜索)
 * (GET /api/v1/firmware/)
 */
export const getFirmwares = async ({ page = 1, size = 20, search = '' }) => {
  try {
    const params = {
      page,
      size,
    };
    
    if (search) {
      params.search = search;
    }

    const data = await apiClient.get('/api/v1/firmware/', { params });
    return data;

  } catch (error) {
    console.error('Failed to fetch firmwares:', error);
    throw error;
  }
};

/**
 * 创建新固件版本
 * (POST /api/v1/firmware/)
 */
export const createFirmware = async (firmwareData) => {
  try {
    const data = await apiClient.post('/api/v1/firmware/', firmwareData);
    return data; 

  } catch (error) {
    console.error('Failed to create firmware:', error);
    throw error;
  }
};


/**
 * (新) 更新固件版本信息
 * (PATCH /api/v1/firmware/{version_id})
 * * @param {number} versionId - 要更新的固件 ID
 * @param {object} updateData - 要更新的数据 (来自 FirmwareUpdate schema)
 * @returns {Promise<object>} - 更新后的 FirmwarePublic 对象
 */
export const updateFirmware = async (versionId, updateData) => {
  try {
    // 调用 PATCH
    const data = await apiClient.patch(`/api/v1/firmware/${versionId}`, updateData);
    return data; // 返回更新后的 firmware object

  } catch (error) {
    console.error('Failed to update firmware:', error);
    throw error;
  }
};

/**
 * (新) 删除固件版本
 * (DELETE /api/v1/firmware/{version_id})
 * * @param {number} versionId - 要删除的固件 ID
 * @returns {Promise<object>} - { success: true }
 */
export const deleteFirmware = async (versionId) => {
  try {
    // 调用 DELETE
    // 响应拦截器会处理 200 { success: true }
    const data = await apiClient.delete(`/api/v1/firmware/${versionId}`);
    return data; 

  } catch (error) {
    console.error('Failed to delete firmware:', error);
    throw error;
  }
};