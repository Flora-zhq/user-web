import React, { useState, useEffect, useCallback } from 'react';
// 1. (新) 导入 updateFirmware 和 deleteFirmware
import { getFirmwares, createFirmware, updateFirmware, deleteFirmware } from '../api/firmwareService';
import './ManagementPage.css'; // 复用通用的管理页面样式

function FirmwarePage() {
  // 1. 数据和加载状态
  const [firmwares, setFirmwares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 2. 分页状态
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // 3. 搜索状态
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // 4. (新) 模态框 (Modal) 和表单状态
  const [showModal, setShowModal] = useState(false);
  const [editingFirmware, setEditingFirmware] = useState(null); // 跟踪编辑对象
  const [formData, setFormData] = useState({ // (新) 重命名
    platform: '',
    version: '',
    url: '',
    description: '',
    is_milestone: false // (新) 根据 API schema 添加
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState(null);

  // 5. (新) 删除加载状态
  const [deletingId, setDeletingId] = useState(null);

  // 6. 搜索防抖 Effect
  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);
    return () => {
      clearTimeout(timerId);
    };
  }, [searchTerm]);

  // 7. 获取数据的主函数 (已提取)
  const fetchFirmwares = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getFirmwares({ 
        page: page, 
        size: 20,
        search: debouncedSearch 
      });
      setFirmwares(data.items || []);
      setTotalPages(data.pages || 1);
      setTotalItems(data.total || 0);
      if (data.page > data.pages && data.pages > 0) {
        setPage(1);
      }
    } catch (err) {
      console.error("Failed to fetch firmwares:", err);
      setError(err.message || '加载固件列表失败');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  // 8. 触发数据获取 Effect
  useEffect(() => {
    fetchFirmwares();
  }, [fetchFirmwares]);
  
  // 9. 搜索框输入处理
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  // 10. (新) 模态框和表单处理函数
  const handleOpenCreateModal = () => {
    setEditingFirmware(null); // 创建模式
    setFormData({ // 重置表单
      platform: '',
      version: '',
      url: '',
      description: '',
      is_milestone: false
    });
    setModalError(null);
    setIsSubmitting(false);
    setShowModal(true);
  };
  
  const handleOpenEditModal = (firmware) => {
    setEditingFirmware(firmware); // 编辑模式
    setFormData({ // 填充表单
      platform: firmware.platform,
      version: firmware.version,
      url: firmware.url,
      description: firmware.description || '',
      is_milestone: firmware.is_milestone
    });
    setModalError(null);
    setIsSubmitting(false);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingFirmware(null); // (新) 关闭时重置
  };

  const handleModalFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    setFormData(prev => ({ ...prev, [name]: newValue }));
  };

  // (新) 重构 handleSubmit 以支持创建和编辑
  const handleSubmit = async (e) => {
    e.preventDefault();
    const isEditMode = !!editingFirmware;
    
    if (!formData.platform || !formData.version || !formData.url) {
      setModalError('平台、版本号和 URL 均不能为空');
      return;
    }

    setIsSubmitting(true);
    setModalError(null);

    try {
      if (isEditMode) {
        // --- 编辑逻辑 ---
        await updateFirmware(editingFirmware.id, formData);
        alert('固件更新成功！');
      } else {
        // --- 创建逻辑 ---
        await createFirmware(formData);
        alert('新固件发布成功！');
      }
      handleCloseModal();
      fetchFirmwares(); // 刷新列表

    } catch (err) {
      console.error(err);
      setModalError(err.message || (isEditMode ? '更新失败' : '发布失败'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // 11. (新) 删除处理函数
  const handleDeleteFirmware = async (firmware) => {
    const confirm = window.confirm(
      `您确定要删除固件吗？\n` +
      `平台: ${firmware.platform}\n` +
      `版本: ${firmware.version}`
    );

    if (!confirm) {
      return;
    }

    setDeletingId(firmware.id); // 开始加载
    setError(null);

    try {
      await deleteFirmware(firmware.id);
      alert('固件删除成功！');
      fetchFirmwares(); // 刷新列表
    } catch (err) {
      console.error("Failed to delete firmware:", err);
      setError(err.message || '删除失败，请重试');
    } finally {
      setDeletingId(null); // 停止加载
    }
  };


  // 12. (新) 渲染模态框的函数 (重构)
  const renderFormModal = () => {
    if (!showModal) return null;
    
    const isEditMode = !!editingFirmware;
    const title = isEditMode ? '编辑固件' : '发布新固件';
    const submitText = isEditMode ? '确认更新' : '确认发布';
    const submittingText = isEditMode ? '更新中...' : '发布中...';

    return (
      <div className="modal-overlay" onClick={handleCloseModal}>
        <div className="modal-content" onClick={e => e.stopPropagation()}>
          <h2>{title}</h2>
          
          {modalError && <div className="modal-error">{modalError}</div>}

          <form className="modal-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="platform">平台 (Platform):</label>
              <input
                type="text"
                id="platform"
                name="platform"
                value={formData.platform}
                onChange={handleModalFormChange}
                disabled={isSubmitting}
                placeholder="例如: v1_main"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="version">版本号 (Version):</label>
              <input
                type="text"
                id="version"
                name="version"
                value={formData.version}
                onChange={handleModalFormChange}
                disabled={isSubmitting}
                placeholder="例如: 1.3.1"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="url">固件包 URL:</label>
              <input
                type="text"
                id="url"
                name="url"
                value={formData.url}
                onChange={handleModalFormChange}
                disabled={isSubmitting}
                placeholder="https://.../firmware.bin"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="description">更新日志 (Description):</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleModalFormChange}
                disabled={isSubmitting}
                rows="4"
                placeholder="选填。例如:&#10;1. 修复了...&#10;2. 优化了..."
              />
            </div>
            
            {/* (新) 添加 is_milestone 复选框 */}
            <div className="form-group-checkbox">
              <input
                type="checkbox"
                id="is_milestone"
                name="is_milestone"
                checked={formData.is_milestone}
                onChange={handleModalFormChange}
                disabled={isSubmitting}
              />
              <label htmlFor="is_milestone">是否为里程碑 (Is Milestone) 版本</label>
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
                {isSubmitting ? submittingText : submitText}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // 13. 渲染函数
  return (
    <div className="management-page">
      {/* (新) 渲染模态框 */}
      {renderFormModal()}

      <h1 className="page-title">固件管理 (OTA)</h1>

      <div className="toolbar">
        <input
          type="text"
          placeholder="按平台 (platform) 或版本号 (version) 搜索..."
          className="search-input"
          value={searchTerm}
          onChange={handleSearchChange}
        />
        {/* (新) 按钮调用 handleOpenCreateModal */}
        <button className="create-button" onClick={handleOpenCreateModal}>
          发布新固件
        </button>
      </div>
      
      {error && <div className="error-message">错误: {error}</div>}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>平台 (Platform)</th>
              <th>版本号 (Version)</th>
              <th>更新日志</th>
              <th>里程碑</th>
              <th>发布时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="loading-text">正在加载...</td>
              </tr>
            ) : firmwares.length > 0 ? (
              firmwares.map(fw => {
                const isDeleting = deletingId === fw.id;
                return (
                  <tr key={fw.id}>
                    <td>{fw.id}</td>
                    <td>{fw.platform}</td>
                    <td>{fw.version}</td>
                    <td title={fw.description || ''}>
                      {fw.description ? fw.description.substring(0, 50) + (fw.description.length > 50 ? '...' : '') : 'N/A'}
                    </td>
                    <td>
                      {fw.is_milestone ? 
                        <span className="status-active">是</span> : 
                        <span>否</span>
                      }
                    </td>
                    <td>
                      {fw.created_at ? 
                        new Date(fw.created_at).toLocaleString() : 
                        'N/A'}
                    </td>
                    <td>
                      {/* (新) 修改 "详情" 为 "编辑" */}
                      <button 
                        className="action-button"
                        onClick={() => handleOpenEditModal(fw)}
                        disabled={isDeleting || loading}
                      >
                        编辑
                      </button>
                      {/* (新) 添加 "删除" 按钮 */}
                      <button 
                        className="action-button-danger"
                        onClick={() => handleDeleteFirmware(fw)}
                        disabled={isDeleting || loading}
                      >
                        {isDeleting ? '删除中...' : '删除'}
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="7" className="no-data-text">未找到固件数据</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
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

export default FirmwarePage;