import React, { useState, useEffect, useCallback } from 'react';
// 1. (新) 导入 Link
import { Link } from 'react-router-dom';
import { getAppUsers, updateAppUser } from '../api/userService';
import './ManagementPage.css'; // 已经包含 modal 样式

function UsersPage() {
  // 1. 数据和加载状态
  const [users, setUsers] = useState([]);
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
  const [editingUser, setEditingUser] = useState(null); // 跟踪正在编辑的 App 用户
  const [formData, setFormData] = useState({
    username: '', // 昵称
    password: ''  // 新密码
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState(null);

  // 5. (新) 切换激活状态的加载 state
  const [togglingId, setTogglingId] = useState(null); // 存储正在切换状态的 user ID

  // 6. 搜索防抖
  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500); 

    return () => {
      clearTimeout(timerId);
    };
  }, [searchTerm]);

  // 7. 获取数据的主函数 (提取出来)
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAppUsers({ 
        page: page, 
        size: 20,
        search: debouncedSearch 
      });
      setUsers(data.items || []);
      setTotalPages(data.pages || 1);
      setTotalItems(data.total || 0);
      if (data.page > data.pages && data.pages > 0) {
        setPage(1);
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setError(err.message || '加载用户列表失败');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  // 8. 触发数据获取 Effect
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);
  
  // 9. 搜索框输入处理
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  // 10. (新) 模态框和表单处理函数
  const handleOpenEditModal = (user) => {
    setEditingUser(user); 
    setFormData({
      username: user.username || '', // 昵称
      password: '', // 密码留空, 表示不修改
    });
    setModalError(null);
    setIsSubmitting(false);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUser(null);
  };

  const handleModalFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 模态框提交 (更新昵称/密码)
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.username) {
      setModalError('昵称不能为空');
      return;
    }
    if (formData.password && formData.password.length < 6) {
      setModalError('新密码长度不能少于 6 位');
      return;
    }

    setIsSubmitting(true);
    setModalError(null);

    try {
      const updateData = {
        username: formData.username,
      };
      if (formData.password) {
        updateData.password = formData.password;
      }
      
      await updateAppUser(editingUser.id, updateData);
      alert('用户信息更新成功！');
      handleCloseModal();
      fetchUsers(); // 刷新列表

    } catch (err) {
      console.error("Failed to update user:", err);
      setModalError(err.message || '更新失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 11. (新) 切换激活状态 (禁用/激活)
  const handleToggleActive = async (user) => {
    // API 中字段是 is_deleted
    const actionText = user.is_deleted ? '激活' : '禁用';
    const confirm = window.confirm(`您确定要 "${actionText}" 用户 "${user.mobile}" 吗？`);

    if (!confirm) {
      return;
    }

    setTogglingId(user.id);
    setError(null);

    try {
      await updateAppUser(user.id, { is_deleted: !user.is_deleted });
      alert(`用户 "${user.mobile}" 已${actionText}！`);
      fetchUsers(); // 刷新列表
    } catch (err) {
      console.error(`Failed to ${actionText} user:`, err);
      setError(err.message || `操作失败，请重试`);
    } finally {
      setTogglingId(null);
    }
  };

  // 12. (新) 渲染模态框
  const renderFormModal = () => {
    if (!showModal) return null;

    return (
      <div className="modal-overlay" onClick={handleCloseModal}>
        <div className="modal-content" onClick={e => e.stopPropagation()}>
          <h2>编辑 App 用户</h2>
          
          {modalError && <div className="modal-error">{modalError}</div>}

          <form className="modal-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="mobile">手机号 (只读):</label>
              <input
                type="text"
                id="mobile"
                name="mobile"
                value={editingUser.mobile}
                disabled
              />
            </div>
            <div className="form-group">
              <label htmlFor="username">昵称:</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleModalFormChange}
                disabled={isSubmitting}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">重置密码 (留空则不修改):</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleModalFormChange}
                disabled={isSubmitting}
              />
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

  // 13. 主渲染函数
  return (
    <div className="management-page">
      {/* (新) 渲染模态框 */}
      {renderFormModal()}

      <h1 className="page-title">App 用户管理</h1>

      <div className="toolbar">
        <input
          type="text"
          placeholder="按手机号或昵称搜索..."
          className="search-input"
          value={searchTerm}
          onChange={handleSearchChange}
        />
        {/* (未来) App 用户通常不在后台创建 */}
      </div>
      
      {error && <div className="error-message">错误: {error}</div>}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>手机号</th>
              <th>昵称</th>
              <th>注册时间</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="loading-text">正在加载...</td>
              </tr>
            ) : users.length > 0 ? (
              users.map(user => {
                const isToggling = togglingId === user.id;
                return (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.mobile}</td>
                    <td>{user.username || 'N/A'}</td>
                    <td>{new Date(user.create_at).toLocaleString()}</td>
                    <td>
                      {user.is_deleted ? 
                        <span className="status-inactive">已禁用</span> : 
                        <span className="status-active">正常</span>
                      }
                    </td>
                    <td>
                      {/* 2. (新) 添加 "详情" 按钮 */}
                      <Link
                        to={`/users/${user.id}`}
                        className="action-button"
                      >
                        详情
                      </Link>
                      <button 
                        className="action-button"
                        onClick={() => handleOpenEditModal(user)}
                        disabled={isToggling}
                      >
                        编辑
                      </button>
                      <button
                        className={user.is_deleted ? "action-button" : "action-button-danger"}
                        onClick={() => handleToggleActive(user)}
                        disabled={isToggling}
                      >
                        {isToggling ? '处理中...' : (user.is_deleted ? '激活' : '禁用')}
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="6" className="no-data-text">未找到用户数据</td>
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

export default UsersPage;