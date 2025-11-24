import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getDeviceById } from '../api/deviceService';
import './DetailPage.css'; // 复用通用的详情页 CSS

// 辅助函数：格式化日期
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  // 有些是日期 (expire_day), 有些是日期时间 (last_modified)
  // toLocaleString() 都能处理
  return new Date(dateString).toLocaleString();
};

function DeviceDetailPage() {
  // 1. 从 URL 获取 deviceId
  const { deviceId } = useParams();
  
  // 2. State
  const [device, setDevice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 3. Effect: 加载数据
  useEffect(() => {
    const fetchDeviceDetails = async () => {
      if (!deviceId) return;

      setLoading(true);
      setError(null);
      try {
        const data = await getDeviceById(deviceId);
        setDevice(data);
      } catch (err) {
        console.error("Failed to fetch device details:", err);
        setError(err.message || '加载设备详情失败');
      } finally {
        setLoading(false);
      }
    };

    fetchDeviceDetails();
  }, [deviceId]); // 当 deviceId 变化时重新加载

  // 4. 渲染加载/错误状态
  if (loading) {
    return <div className="detail-page-container"><p>正在加载设备详情...</p></div>;
  }

  if (error) {
    return <div className="detail-page-container"><p className="error-message">错误: {error}</p></div>;
  }

  if (!device) {
    return <div className="detail-page-container"><p>未找到设备。</p></div>;
  }

  // 5. 主渲染
  return (
    <div className="detail-page-container">
      {/* 标题和返回按钮 */}
      <div className="detail-page-header">
        <h1>设备详情 (ID: {device.id})</h1>
        <Link to="/devices" className="back-link">
          &larr; 返回设备列表
        </Link>
      </div>
      
      {/* 设备核心信息 */}
      <div className="detail-card">
        <h2>设备信息</h2>
        <ul className="detail-list">
          <li><span>设备 UUID:</span> {device.uuid}</li>
          <li><span>设备名称 (Title):</span> {device.title || 'N/A'}</li>
          <li><span>状态:</span> 
            {device.is_deleted ? <span className="status-inactive">已禁用</span> : <span className="status-active">正常</span>}
            {device.beta_tester && <span className="status-beta"> (Beta)</span>}
          </li>
          <li><span>设备 ID:</span> {device.id}</li>
          <li><span>硬件版本:</span> {device.hardware_version || 'N/A'}</li>
          <li><span>VIP 到期日:</span> {formatDate(device.expire_day)}</li>
          <li><span>最后修改时间:</span> {formatDate(device.last_modified)}</li>
        </ul>
      </div>

      {/* 设备主人信息 */}
      <div className="detail-card">
        <h2>设备主人信息</h2>
        {device.owner ? (
          <ul className="detail-list">
            <li><span>用户 ID:</span> {device.owner.id}</li>
            <li><span>手机号:</span> {device.owner.mobile}</li>
            <li><span>昵称:</span> {device.owner.username || 'N/A'}</li>
            {/* (新) 我们可以添加一个链接跳转到该用户的详情页 */}
            <li><span>操作:</span> 
              <Link to={`/users/${device.owner.id}`} className="action-button">
                查看该用户
              </Link>
            </li>
          </ul>
        ) : (
          <p>无主人信息 (未绑定)</p>
        )}
      </div>
    </div>
  );
}

export default DeviceDetailPage;