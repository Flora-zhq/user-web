import React, { useState, useEffect, useCallback } from 'react';
import { getAdmins, createAdmin, updateAdmin } from '../api/adminService';
import './ManagementPage.css';

function AdminsPage() {
  // 1. 数据和加载状态
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 2. 分页状态
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // 3. 搜索状态
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // 4. 模态框 (Modal) 和表单状态
  const [showModal, setShowModal] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    nickname: '',
    password: '',
    role: 'operator'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState(null);

  // 5. (新) 切换激活状态的加载 state
  const [togglingId, setTogglingId] = useState(null); // 存储正在切换状态的 admin ID

  // 6. 搜索防抖
  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);
    return () => {
      clearTimeout(timerId);
    };
  }, [searchTerm]);

  // 7. 获取数据的主函数
  const fetchAdmins = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAdmins({ 
        page: page, 
        size: 20,
        search: debouncedSearch 
      });
      setAdmins(data.items || []);
      setTotalPages(data.pages || 1);
      setTotalItems(data.total || 0);
      if (data.page > data.pages && data.pages > 0) {
        setPage(1);
      }
    } catch (err) {
      console.error("Failed to fetch admins:", err);
      setError(err.message || '加载管理员列表失败');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  // 8. 触发数据获取 Effect
  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);
  
  // 9. 搜索框输入处理
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  // 10. 模态框和表单处理函数
  const handleOpenCreateModal = () => {
    setEditingAdmin(null);
    setFormData({
      username: '',
      nickname: '',
      password: '',
      role: 'operator'
    });
    setModalError(null);
    setIsSubmitting(false);
    setShowModal(true);
  };

  const handleOpenEditModal = (admin) => {
    setEditingAdmin(admin);
    setFormData({
      username: admin.username,
      nickname: admin.nickname,
      password: '', 
      role: admin.role,
    });
    setModalError(null);
    setIsSubmitting(false);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingAdmin(null);
  };

  const handleModalFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isEditMode = !!editingAdmin;

    // ... 验证逻辑 ...
    if (!isEditMode && !formData.username) {
      setModalError('用户名不能为空');
      return;
    }
    if (!formData.nickname) {
      setModalError('昵称不能为空');
      return;
    }
    if (!isEditMode && formData.password.length < 8) {
      setModalError('密码长度不能少于 8 位');
      return;
    }
    if (isEditMode && formData.password && formData.password.length < 8) {
      setModalError('新密码长度不能少于 8 位');
      return;
    }

    setIsSubmitting(true);
    setModalError(null);

    try {
      if (isEditMode) {
        // --- 编辑逻辑 ---
        const updateData = {
          nickname: formData.nickname,
          role: formData.role,
        };
        if (formData.password) {
          updateData.password = formData.password;
        }
        await updateAdmin(editingAdmin.id, updateData);
        alert('更新成功！');
      } else {
        // --- 创建逻辑 ---
        await createAdmin(formData);
        alert('创建成功！');
      }
      handleCloseModal();
      fetchAdmins(); 
    } catch (err) {
      console.error(err);
      setModalError(err.message || (isEditMode ? '更新失败' : '创建失败'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // 11. (新) 切换激活状态的处理函数
  const handleToggleActive = async (admin) => {
    const actionText = admin.is_active ? '禁用' : '激活';
    const confirm = window.confirm(`您确定要 "${actionText}" 管理员 "${admin.username}" 吗？`);

    if (!confirm) {
      return;
    }

    setTogglingId(admin.id); // 开始加载
    setError(null);

    try {
      // 调用 updateAdmin, 只更新 is_active 字段
      await updateAdmin(admin.id, { is_active: !admin.is_active });
      alert(`管理员 "${admin.username}" 已${actionText}！`);
      fetchAdmins(); // 刷新列表
    } catch (err) {
      console.error(`Failed to ${actionText} admin:`, err);
      // 在页面顶部显示主错误
      setError(err.message || `操作失败，请重试`);
    } finally {
      setTogglingId(null); // 停止加载
    }
  };

  // 12. 渲染模态框
  const renderFormModal = () => {
    if (!showModal) return null;
    // ... (模态框的 JSX 代码保持不变) ...
    const isEditMode = !!editingAdmin;
    const title = isEditMode ? '编辑管理员' : '创建新管理员';
    const submitText = isEditMode ? '确认更新' : '确认创建';
    const submittingText = isEditMode ? '更新中...' : '创建中...';

    return (
      <div className="modal-overlay" onClick={handleCloseModal}>
        <div className="modal-content" onClick={e => e.stopPropagation()}>
          <h2>{title}</h2>
          
          {modalError && <div className="modal-error">{modalError}</div>}

          <form className="modal-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username">用户名:</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleModalFormChange}
                disabled={isSubmitting || isEditMode}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="nickname">昵称:</label>
              <input
                type="text"
                id="nickname"
                name="nickname"
                value={formData.nickname}
                onChange={handleModalFormChange}
                disabled={isSubmitting}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">
                {isEditMode ? '新密码 (留空则不修改)' : '密码 (最少8位)'}
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleModalFormChange}
                disabled={isSubmitting}
              />
            </div>
            <div className="form-group">
              <label htmlFor="role">角色:</label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleModalFormChange}
                disabled={isSubmitting}
              >
                <option value="operator">运营 (Operator)</option>
                <option value="admin">管理员 (Admin)</option>
              </select>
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

  // 13. 主渲染函数
  return (
    <div className="management-page">
      {renderFormModal()}

      <h1 className="page-title">管理员设置</h1>

      <div className="toolbar">
        <input
          type="text"
          placeholder="按用户名或昵称搜索..."
          className="search-input"
          value={searchTerm}
          onChange={handleSearchChange}
        />
        <button className="create-button" onClick={handleOpenCreateModal}>
          创建新管理员
        </button>
      </div>
      
      {error && <div className="error-message">错误: {error}</div>}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>用户名</th>
              <th>昵称</th>
              <th>角色 (Role)</th>
              <th>最后登录</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="loading-text">正在加载...</td>
              </tr>
            ) : admins.length > 0 ? (
              admins.map(admin => {
                const isToggling = togglingId === admin.id;
                return (
                  <tr key={admin.id}>
                    <td>{admin.id}</td>
                    <td>{admin.username}</td>
                    <td>{admin.nickname}</td>
                    <td>{admin.role}</td>
                    <td>
                      {admin.last_login_at ? 
                        new Date(admin.last_login_at).toLocaleString() : 
                        '从未登录'}
                    </td>
                    <td>
                      {admin.is_active ? 
                        <span className="status-active">激活</span> : 
                        <span className="status-inactive">禁用</span>
                      }
                    </td>
                    <td>
                      <button 
                        className="action-button" 
                        onClick={() => handleOpenEditModal(admin)}
                        disabled={isToggling} /* (新) 正在切换状态时禁用 */
                      >
                        编辑
                      </button>
                      {/* (新) 添加 "禁用" / "激活" 按钮 */}
                      <button
                        className={admin.is_active ? "action-button-danger" : "action-button"}
                        onClick={() => handleToggleActive(admin)}
                        disabled={isToggling} /* (新) 禁用自身 */
                      >
                        {isToggling ? '处理中...' : (admin.is_active ? '禁用' : '激活')}
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="7" className="no-data-text">未找到管理员数据</td>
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

export default AdminsPage;
