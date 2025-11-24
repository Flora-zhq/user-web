import React, { useState, useEffect, useCallback } from 'react';
import {
  getAppUpdates,
  updateAndroidConfig,
  updateIosConfig
} from '../api/appUpdateService'; // 1. 导入所有 services
import './ManagementPage.css'; // 复用按钮、表单样式
import './DetailPage.css';     // 复用卡片布局

// (辅助函数) 将 API 的 content 数组 转换为 <textarea> 用的字符串
const arrayToText = (contentArray) => {
  if (!Array.isArray(contentArray)) return '';
  return contentArray.join('\n');
};

// (辅助函数) 将 <textarea> 字符串 转换为 API 用的 content 数组
const textToArray = (contentText) => {
  if (typeof contentText !== 'string' || contentText.trim() === '') return [];
  // 过滤掉空行
  return contentText.split('\n').filter(line => line.trim() !== '');
};


function AppUpdatesPage() {
  // 1. State for data, loading, and errors
  // (我们使用两个独立的 state 来管理两个表单)
  const [androidData, setAndroidData] = useState(null);
  const [iosData, setIosData] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // 2. State for submission loading
  const [isSubmittingAndroid, setIsSubmittingAndroid] = useState(false);
  const [isSubmittingIos, setIsSubmittingIos] = useState(false);
  const [successMessage, setSuccessMessage] = useState(''); // 用于显示 "保存成功"

  // 3. 加载初始数据
  const fetchAppUpdates = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSuccessMessage('');
    try {
      const data = await getAppUpdates();
      
      // (重要) 转换 content 数组为字符串
      if (data.android) {
        setAndroidData({
          ...data.android,
          content: arrayToText(data.android.content)
        });
      }
      if (data.ios) {
        setIosData({
          ...data.ios,
          content: arrayToText(data.ios.content)
        });
      }
    } catch (err) {
      console.error("Failed to fetch app updates:", err);
      setError(err.message || '加载配置失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppUpdates();
  }, [fetchAppUpdates]);

  // 4. 表单 change 处理
  const handleAndroidChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    setAndroidData(prev => ({ ...prev, [name]: newValue }));
  };
  
  const handleIosChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    setIosData(prev => ({ ...prev, [name]: newValue }));
  };

  // 5. 表单 submit 处理
  const handleAndroidSubmit = async (e) => {
    e.preventDefault();
    if (!androidData.latest_version || !androidData.update_url) {
      setError("Android 版本号和更新 URL 不能为空");
      return;
    }
    
    setIsSubmittingAndroid(true);
    setError(null);
    setSuccessMessage('');
    
    // (重要) 转换 content 字符串回数组
    const apiData = {
      ...androidData,
      content: textToArray(androidData.content)
    };

    try {
      // 调用 Android 更新
      await updateAndroidConfig(apiData);
      setSuccessMessage('Android 配置更新成功！');
    } catch (err) {
      console.error("Failed to update Android config:", err);
      setError(err.message || 'Android 配置更新失败');
    } finally {
      setIsSubmittingAndroid(false);
    }
  };
  
  const handleIosSubmit = async (e) => {
    e.preventDefault();
    if (!iosData.latest_version || !iosData.update_url) {
      setError("iOS 版本号和更新 URL 不能为空");
      return;
    }

    setIsSubmittingIos(true);
    setError(null);
    setSuccessMessage('');

    // (重要) 转换 content 字符串回数组
    const apiData = {
      ...iosData,
      content: textToArray(iosData.content)
    };
    
    try {
      // 调用 iOS 更新
      await updateIosConfig(apiData);
      setSuccessMessage('iOS 配置更新成功！');
    } catch (err) {
      console.error("Failed to update iOS config:", err);
      setError(err.message || 'iOS 配置更新失败');
    } finally {
      setIsSubmittingIos(false);
    }
  };

  // 6. 渲染
  if (loading) {
    return <div className="detail-page-container"><p>正在加载 App 配置...</p></div>;
  }
  
  // 消息提示 (错误或成功)
  const renderMessages = () => (
    <>
      {error && <div className="error-message" style={{ marginBottom: '1.5rem' }}>{error}</div>}
      {successMessage && <div className="success-message" style={{ marginBottom: '1.5rem' }}>{successMessage}</div>}
    </>
  );

  return (
    <div className="detail-page-container">
      <div className="detail-page-header">
        <h1>App 更新配置</h1>
      </div>
      
      {renderMessages()}

      {/* (新) 使用 grid 布局让表单并排显示 */}
      <div className="app-updates-wrapper">
        
        {/* --- Android 卡片 --- */}
        {androidData && (
          <div className="detail-card">
            <h2>Android 配置</h2>
            {/* 复用 modal-form 样式, 但它不在 modal 里 */}
            <form className="modal-form app-update-form" onSubmit={handleAndroidSubmit}>
              <div className="form-group">
                <label htmlFor="android_latest_version">最新版本号:</label>
                <input
                  type="text"
                  id="android_latest_version"
                  name="latest_version"
                  value={androidData.latest_version}
                  onChange={handleAndroidChange}
                  disabled={isSubmittingAndroid}
                  placeholder="例如: 1.1.5"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="android_update_url">更新 URL (APK 或应用商店):</label>
                <input
                  type="text"
                  id="android_update_url"
                  name="update_url"
                  value={androidData.update_url}
                  onChange={handleAndroidChange}
                  disabled={isSubmittingAndroid}
                  placeholder="https://.../app.apk"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="android_content">更新日志 (每行一条):</label>
                <textarea
                  id="android_content"
                  name="content"
                  value={androidData.content}
                  onChange={handleAndroidChange}
                  disabled={isSubmittingAndroid}
                  rows="5"
                  placeholder="1. 修复bug...&#10;2. 优化性能..."
                />
              </div>
              <div className="form-group-checkbox">
                <input
                  type="checkbox"
                  id="android_force_update"
                  name="force_update"
                  checked={androidData.force_update}
                  onChange={handleAndroidChange}
                  disabled={isSubmittingAndroid}
                />
                <label htmlFor="android_force_update">是否强制更新</label>
              </div>
              <div className="modal-actions" style={{ justifyContent: 'flex-start' }}>
                <button 
                  type="submit" 
                  className="modal-button-submit" 
                  disabled={isSubmittingAndroid}
                >
                  {isSubmittingAndroid ? '保存中...' : '保存 Android 配置'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* --- iOS 卡片 --- */}
        {iosData && (
          <div className="detail-card">
            <h2>iOS 配置</h2>
            <form className="modal-form app-update-form" onSubmit={handleIosSubmit}>
              <div className="form-group">
                <label htmlFor="ios_latest_version">最新版本号:</label>
                <input
                  type="text"
                  id="ios_latest_version"
                  name="latest_version"
                  value={iosData.latest_version}
                  onChange={handleIosChange}
                  disabled={isSubmittingIos}
                  placeholder="例如: 1.1.5"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="ios_update_url">更新 URL (App Store):</label>
                <input
                  type="text"
                  id="ios_update_url"
                  name="update_url"
                  value={iosData.update_url}
                  onChange={handleIosChange}
                  disabled={isSubmittingIos}
                  placeholder="https://apps.apple.com/..."
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="ios_content">更新日志 (每行一条):</label>
                <textarea
                  id="ios_content"
                  name="content"
                  value={iosData.content}
                  onChange={handleIosChange}
                  disabled={isSubmittingIos}
                  rows="5"
                  placeholder="1. 修复bug...&#10;2. 优化性能..."
                />
              </div>
              <div className="form-group-checkbox">
                <input
                  type="checkbox"
                  id="ios_force_update"
                  name="force_update"
                  checked={iosData.force_update}
                  onChange={handleIosChange}
                  disabled={isSubmittingIos}
                />
                <label htmlFor="ios_force_update">是否强制更新</label>
              </div>
              <div className="modal-actions" style={{ justifyContent: 'flex-start' }}>
                <button 
                  type="submit" 
                  className="modal-button-submit" 
                  disabled={isSubmittingIos}
                >
                  {isSubmittingIos ? '保存中...' : '保存 iOS 配置'}
                </button>
              </div>
            </form>
          </div>
        )}
        
        {/* (新) 内联样式, 用于此页面的特殊布局和样式 */}
        <style>
          {`
            .app-updates-wrapper {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 1.5rem;
            }
            /* 修正表单在卡片内的边距 */
            .app-update-form {
              padding: 0 1.5rem 1.5rem 1.5rem;
            }
            /* (新) 为 <textarea> 添加样式, 它在 ManagementPage.css 中未定义 */
            .modal-form .form-group textarea {
              width: 100%;
              padding: 0.75rem;
              font-size: 1rem;
              border: 1px solid #ccc;
              border-radius: 4px;
              box-sizing: border-box;
              font-family: inherit;
              line-height: 1.5;
            }
            /* (新) 成功消息样式 */
            .success-message {
              color: #28a745;
              background-color: #e9f7ea;
              border: 1px solid #a5d6a7;
              border-radius: 4px;
              padding: 0.75rem;
              text-align: center;
            }
            /* 响应式: 在小屏幕上, 卡片堆叠 */
            @media (max-width: 900px) {
              .app-updates-wrapper {
                grid-template-columns: 1fr;
              }
            }
          `}
        </style>

      </div>
    </div>
  );
}

export default AppUpdatesPage;