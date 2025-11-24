import apiClient from './apiClient';

/**
 * 获取 App 更新配置 (Android 和 iOS)
 * (GET /api/v1/app-updates/)
 * * @returns {Promise<object>} - 包含 { android: {...}, ios: {...} } 的对象
 */
export const getAppUpdates = async () => {
  try {
    // 调用 GET /api/v1/app-updates/
    const data = await apiClient.get('/api/v1/app-updates/');

    // 响应拦截器已解包, data 即为 { android: {...}, ios: {...} }
    return data;

  } catch (error) {
    console.error('Failed to fetch app updates:', error);
    throw error;
  }
};

/**
 * 更新 Android 的 App 配置
 * (PUT /api/v1/app-updates/android)
 * * @param {object} configData - 配置数据 (AppUpdateInfo schema)
 * @param {string} configData.latest_version
 * @param {string[]} configData.content - 更新日志数组
 * @param {string} configData.update_url
 * @param {boolean} configData.force_update
 * @returns {Promise<object>} - 更新后的 Android 配置
 */
export const updateAndroidConfig = async (configData) => {
  try {
    // 调用 PUT /api/v1/app-updates/android
    const data = await apiClient.put('/api/v1/app-updates/android', configData);
    return data;

  } catch (error) {
    console.error('Failed to update Android config:', error);
    throw error;
  }
};

/**
 * 更新 iOS 的 App 配置
 * (PUT /api/v1/app-updates/ios)
 * * @param {object} configData - 配置数据 (AppUpdateInfo schema)
 * @param {string} configData.latest_version
 * @param {string[]} configData.content - 更新日志数组
 * @param {string} configData.update_url
 * @param {boolean} configData.force_update
 * @returns {Promise<object>} - 更新后的 iOS 配置
 */
export const updateIosConfig = async (configData) => {
  try {
    // 调用 PUT /api/v1/app-updates/ios
    const data = await apiClient.put('/api/v1/app-updates/ios', configData);
    return data;

  } catch (error) { // <--- (修正) 在这里添加了 {
    console.error('Failed to update iOS config:', error);
    throw error;
  } // <--- (修正) 在这里添加了 }
};