import React, { useState, useEffect, useCallback } from 'react';
// 1. (新) 导入 Link
import { Link } from 'react-router-dom';
import { getDevices, updateDevice } from '../api/deviceService';
import './ManagementPage.css'; // 复用通用的管理页面样式

function DevicesPage() {
  // 1. 数据和加载状态
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 2. 分页状态
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // 3. 搜索状态 (带防抖)
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // 4. (新) 模态框 (Modal) 和表单状态
  const [showModal, setShowModal] = useState(false);
  const [editingDevice, setEditingDevice] = useState(null); // 跟踪正在编辑的设备
  const [formData, setFormData] = useState({
    title: '', // 设备名称
    beta_tester: false // 是否为 beta
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState(null);

  // 5. (新) 切换激活状态的加载 state
  const [togglingId, setTogglingId] = useState(null); // 存储正在切换状态的 device ID

  // 6. 搜索防抖 Effect
  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);
    return () => {
      clearTimeout(timerId);
    };
  }, [searchTerm]);

  // 7. 获取数据的主函数 (提取出来)
  const fetchDevices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await getDevices({ 
        page: page, 
        size: 20,
        search: debouncedSearch 
      });
      
      setDevices(data.items || []);
      setTotalPages(data.pages || 1);
      setTotalItems(data.total || 0);
      
      if (data.page > data.pages && data.pages > 0) {
        setPage(1);
      }
      
    } catch (err) {
      console.error("Failed to fetch devices:", err);
      setError(err.message || '加载设备列表失败');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  // 8. 触发数据获取 Effect
  useEffect(() => {
    fetchDevices();
  }, [fetchDevices]);
  
  // 9. 搜索框输入处理
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(1); // 搜索时重置到第一页
  };

  // 10. 辅助函数：格式化设备主人信息
  const formatOwner = (owner) => {
    if (!owner) return 'N/A';
    return `${owner.username || '未知昵称'} (${owner.mobile})`;
  };

  // 11. (新) 模态框和表单处理函数
  const handleOpenEditModal = (device) => {
    setEditingDevice(device); 
    setFormData({
      title: device.title || '', // 设备名称
      beta_tester: device.beta_tester // Beta 状态
    });
    setModalError(null);
    setIsSubmitting(false);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingDevice(null);
  };

  const handleModalFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    // (新) 处理复选框
    const newValue = type === 'checkbox' ? checked : value;
    setFormData(prev => ({ ...prev, [name]: newValue }));
  };

  // 模态框提交 (更新名称/Beta状态)
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title) {
      setModalError('设备名称不能为空');
      return;
    }

    setIsSubmitting(true);
    setModalError(null);

    try {
      const updateData = {
        title: formData.title,
        beta_tester: formData.beta_tester,
      };
      
      await updateDevice(editingDevice.id, updateData);
      alert('设备信息更新成功！');
      handleCloseModal();
      fetchDevices(); // 刷新列表

    } catch (err) {
      console.error("Failed to update device:", err);
      setModalError(err.message || '更新失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 12. (新) 切换激活状态 (禁用/激活)
  const handleToggleActive = async (device) => {
    // API 中字段是 is_deleted
    const actionText = device.is_deleted ? '激活' : '禁用';
    const confirm = window.confirm(`您确定要 "${actionText}" 设备 "${device.uuid}" 吗？`);

    if (!confirm) {
      return;
    }

    setTogglingId(device.id);
    setError(null);

    try {
      await updateDevice(device.id, { is_deleted: !device.is_deleted });
      alert(`设备 "${device.uuid}" 已${actionText}！`);
      fetchDevices(); // 刷新列表
    } catch (err) {
      console.error(`Failed to ${actionText} device:`, err);
      setError(err.message || `操作失败，请重试`);
    } finally {
      setTogglingId(null);
    }
  };

  // 13. (新) 渲染模态框
  const renderFormModal = () => {
    if (!showModal) return null;

    return (
      <div className="modal-overlay" onClick={handleCloseModal}>
        <div className="modal-content" onClick={e => e.stopPropagation()}>
          <h2>编辑设备信息</h2>
          
          {modalError && <div className="modal-error">{modalError}</div>}

          <form className="modal-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="uuid">设备UUID (只读):</label>
              <input
                type="text"
                id="uuid"
                name="uuid"
                value={editingDevice.uuid}
                disabled
              />
            </div>
            <div className="form-group">
              <label htmlFor="title">设备名称:</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleModalFormChange}
                disabled={isSubmitting}
                required
              />
            </div>
            
            {/* (新) Beta Tester 复选框 */}
            <div className="form-group-checkbox">
              <input
                type="checkbox"
                id="beta_tester"
                name="beta_tester"
                checked={formData.beta_tester}
                onChange={handleModalFormChange}
                disabled={isSubmitting}
              />
              <label htmlFor="beta_tester">设为 Beta 测试设备</label>
            </div>
            
            <div className="modal-actions">
              <button 
                type="button" 
                className="modal-button-cancel" 
                onClick={handleCloseModal} 
                disabled={isSubmitting}
              >
                取消
              </button>
              <button 
                type="submit" 
                className="modal-button-submit" 
                disabled={isSubmitting}
              >
                {isSubmitting ? '更新中...' : '确认更新'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // 14. 主渲染函数
  return (
    <div className="management-page">
      {/* (新) 渲染模态框 */}
      {renderFormModal()}

      <h1 className="page-title">设备管理</h1>

      <div className="toolbar">
        <input
          type="text"
          placeholder="按设备UUID/名称或主人手机号/昵称搜索..."
          className="search-input"
          value={searchTerm}
          onChange={handleSearchChange}
        />
      </div>
      
      {error && <div className="error-message">错误: {error}</div>}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>设备UUID</th>
              <th>设备名称</th>
              <th>设备主人</th>
              <th>VIP到期日</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="loading-text">正在加载...</td>
              </tr>
            ) : devices.length > 0 ? (
              devices.map(device => {
                const isToggling = togglingId === device.id;
                return (
                  <tr key={device.id}>
                    <td>{device.id}</td>
                    <td>{device.uuid}</td>
                    <td>{device.title || 'N/A'}</td>
                    <td>{formatOwner(device.owner)}</td>
                    <td>
                      {device.expire_day ? 
                        new Date(device.expire_day).toLocaleDateString() : 
                        'N/A'}
                    </td>
                    <td>
                      {device.is_deleted ? 
                        <span className="status-inactive">已禁用</span> : 
                        <span className="status-active">正常</span>
                      }
                      {device.beta_tester && <span className="status-beta"> (Beta)</span>}
                    </td>
                    <td>
                      {/* 2. (新) 添加 "详情" 按钮 */}
                      <Link
                        to={`/devices/${device.id}`}
                        className="action-button"
                      >
                        详情
                      </Link>
                      <button 
                        className="action-button"
                        onClick={() => handleOpenEditModal(device)}
                        disabled={isToggling}
                      >
                        编辑
                      </button>
                      <button
                        className={device.is_deleted ? "action-button" : "action-button-danger"}
                        onClick={() => handleToggleActive(device)}
                        disabled={isToggling}
                      >
                        {isToggling ? '处理中...' : (device.is_deleted ? '激活' : '禁用')}
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="7" className="no-data-text">未找到设备数据</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {/* 分页控制器 */}
      <div className="pagination-container">
        <button 
          onClick={() => setPage(p => Math.max(p - 1, 1))}
          disabled={page === 1 || loading}
        >
          上一页
        </button>
        <span className="pagination-info">
          第 {page} / {totalPages} 页 (共 {totalItems} 条)
        </span>
        <button 
          onClick={() => setPage(p => Math.min(p + 1, totalPages))}
          disabled={page === totalPages || loading}
        >
          下一页
        </button>
      </div>
    </div>
  );
}

export default DevicesPage;