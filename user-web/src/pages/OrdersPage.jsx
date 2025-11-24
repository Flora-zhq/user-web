import React, { useState, useEffect, useCallback } from 'react';
// 1. (新) 导入 Link
import { Link } from 'react-router-dom';
import { getOrders, issueOrder } from '../api/orderService';
import './ManagementPage.css'; // 复用通用的管理页面样式

function OrdersPage() {
  // 1. 数据和加载状态
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 2. 分页状态
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // 3. 搜索状态
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // 4. 补单加载状态
  const [issuingId, setIssuingId] = useState(null);

  // 5. 搜索防抖 Effect
  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);
    return () => {
      clearTimeout(timerId);
    };
  }, [searchTerm]);

  // 6. 获取数据的主函数 (已提取)
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await getOrders({ 
        page: page, 
        size: 20,
        search: debouncedSearch 
      });
      
      setOrders(data.items || []);
      setTotalPages(data.pages || 1);
      setTotalItems(data.total || 0);
      
      if (data.page > data.pages && data.pages > 0) {
        setPage(1);
      }
      
    } catch (err) {
      console.error("Failed to fetch orders:", err);
      setError(err.message || '加载订单列表失败');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  // 7. 触发数据获取 Effect
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);
  
  // 8. 搜索框输入处理
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  // 9. 辅助函数：格式化用户信息
  const formatUser = (user) => {
    if (!user) return 'N/A';
    return `${user.username || '未知'} (${user.mobile})`;
  };

  // 10. 辅助函数：格式化金额 (分 -> 元)
  const formatAmount = (amountInCents) => {
    return (amountInCents / 100).toFixed(2);
  };

  // 11. 手动补单处理函数
  const handleIssueOrder = async (order) => {
    const confirm = window.confirm(
      `您确定要为订单 "${order.order_id}" 手动补单 (发放服务) 吗？\n` +
      `购买用户: ${formatUser(order.user)}\n` +
      `商品: ${order.product ? order.product.product_name : 'N/A'}`
    );

    if (!confirm) {
      return;
    }

    setIssuingId(order.id);
    setError(null);

    try {
      await issueOrder(order.id);
      alert(`订单 "${order.order_id}" 补单成功！`);
      fetchOrders();
    } catch (err) {
      console.error("Failed to issue order:", err);
      setError(err.message || `补单失败，请重试`);
    } finally {
      setIssuingId(null);
    }
  };


  // 12. 渲染函数
  return (
    <div className="management-page">
      <h1 className="page-title">订单管理</h1>

      <div className="toolbar">
        <input
          type="text"
          placeholder="按订单号/支付号/用户手机号/设备UUID搜索..."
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
              <th>订单号 (ID)</th>
              <th>购买用户</th>
              <th>商品名称</th>
              <th>金额 (元)</th>
              <th>关联设备UUID</th>
              <th>支付时间</th>
              <th>发货状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="loading-text">正在加载...</td>
              </tr>
            ) : orders.length > 0 ? (
              orders.map(order => {
                const isIssuing = issuingId === order.id;
                
                return (
                  <tr key={order.id}>
                    <td>{order.order_id}</td>
                    <td>{formatUser(order.user)}</td>
                    <td>{order.product ? order.product.product_name : 'N/A'}</td>
                    <td>{formatAmount(order.amount)}</td>
                    <td>{order.device_id}</td>
                    <td>
                      {order.order_create_time ? 
                        new Date(order.order_create_time).toLocaleString() : 
                        'N/A'}
                    </td>
                    <td>
                      {order.is_issued ? 
                        <span className="status-active">已发货</span> : 
                        <span className="status-inactive">未发货</span>
                      }
                    </td>
                    <td>
                      {/* 2. (新) 将 <button> 替换为 <Link> */}
                      <Link 
                        to={`/orders/${order.id}`} 
                        className="action-button"
                      >
                        详情
                      </Link>
                      
                      {!order.is_issued && (
                        <button 
                          className="action-button-danger"
                          onClick={() => handleIssueOrder(order)}
                          disabled={isIssuing || loading}
                        >
                          {isIssuing ? '处理中...' : '手动补单'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="8" className="no-data-text">未找到订单数据</td>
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

export default OrdersPage;