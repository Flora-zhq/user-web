import apiClient from './apiClient';

/**
 * 获取 App 设备列表 (分页和搜索)
 * (GET /api/v1/devices/)
 */
export const getDevices = async ({ page = 1, size = 20, search = '' }) => {
  try {
    const params = {
      page,
      size,
    };
    
    if (search) {
      params.search = search;
    }

    // 调用 GET /api/v1/devices/
    const data = await apiClient.get('/api/v1/devices/', { params });

    return data; // { items: [...], total: ... }

  } catch (error) { // <-- 修正：在这里添加了 {
    console.error('Failed to fetch devices:', error);
    throw error;
  } // <-- 修正：并在这里添加了 }
};

/**
 * 更新设备信息（后台）
 * (PATCH /api/v1/devices/{device_id})
 */
export const updateDevice = async (deviceId, updateData) => {
  try {
    // 调用 PATCH /api/v1/devices/{device_id}
    const data = await apiClient.patch(`/api/v1/devices/${deviceId}`, updateData);

    return data; // 返回更新后的 device

  } catch (error) {
    console.error('Failed to update device:', error);
    throw error;
  }
};


/**
 * (新) 获取指定设备信息
 * (GET /api/v1/devices/{device_id})
 * * @param {number} deviceId - 要获取的设备 ID
 * @returns {Promise<object>} - 完整的 DevicePublic 对象 (嵌套 owner)
 */
export const getDeviceById = async (deviceId) => {
  try {
    // 调用 GET /api/v1/devices/{device_id}
    const data = await apiClient.get(`/api/v1/devices/${deviceId}`);

    return data; // 返回 device 详情

  } catch (error) {
    console.error('Failed to fetch device details:', error);
    throw error;
  }
};