import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrderById } from '../api/orderService';
import './DetailPage.css'; // (新) 我们将在下一步创建这个通用的详情页 CSS

// 辅助函数：格式化金额 (分 -> 元)
const formatAmount = (amountInCents) => {
  if (typeof amountInCents !== 'number') return 'N/A';
  return (amountInCents / 100).toFixed(2);
};

// 辅助函数：格式化日期
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleString();
};

function OrderDetailPage() {
  // 1. 从 URL 获取 orderId
  const { orderId } = useParams();
  
  // 2. State
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 3. Effect: 加载数据
  useEffect(() => {
    const fetchOrderDetails = async () => {
      if (!orderId) return;

      setLoading(true);
      setError(null);
      try {
        const data = await getOrderById(orderId);
        setOrder(data);
      } catch (err) {
        console.error("Failed to fetch order details:", err);
        setError(err.message || '加载订单详情失败');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderId]); // 当 orderId 变化时重新加载

  // 4. 渲染加载/错误状态
  if (loading) {
    return <div className="detail-page-container"><p>正在加载订单详情...</p></div>;
  }

  if (error) {
    return <div className="detail-page-container"><p className="error-message">错误: {error}</p></div>;
  }

  if (!order) {
    return <div className="detail-page-container"><p>未找到订单。</p></div>;
  }

  // 5. 主渲染
  return (
    <div className="detail-page-container">
      {/* 标题和返回按钮 */}
      <div className="detail-page-header">
        <h1>订单详情 (ID: {order.id})</h1>
        <Link to="/orders" className="back-link">
          &larr; 返回订单列表
        </Link>
      </div>
      
      {/* 订单核心信息 */}
      <div className="detail-card">
        <h2>订单信息</h2>
        <ul className="detail-list">
          <li><span>订单号 (order_id):</span> {order.order_id}</li>
          <li><span>微信支付号 (tenpay_id):</span> {order.tenpay_id || 'N/A'}</li>
          <li><span>支付状态:</span> {order.is_issued ? <span className="status-active">已发货/已支付</span> : <span className="status-inactive">未发货</span>}</li>
          <li><span>支付金额:</span> <strong>¥ {formatAmount(order.amount)}</strong></li>
          <li><span>支付时间 (order_create_time):</span> {formatDate(order.order_create_time)}</li>
          <li><span>服务开始时间:</span> {formatDate(order.service_start_time)}</li>
          <li><span>服务结束时间:</span> {formatDate(order.service_end_time)}</li>
          <li><span>关联设备 UUID (device_id):</span> {order.device_id}</li>
        </ul>
      </div>

      {/* 购买人信息 */}
      <div className="detail-card">
        <h2>购买人信息</h2>
        {order.user ? (
          <ul className="detail-list">
            <li><span>用户 ID:</span> {order.user.id}</li>
            <li><span>手机号:</span> {order.user.mobile}</li>
            <li><span>昵称:</span> {order.user.username || 'N/A'}</li>
            <li><span>注册时间:</span> {formatDate(order.user.create_at)}</li>
          </ul>
        ) : (
          <p>无用户信息</p>
        )}
      </div>
      
      {/* 商品信息 */}
      <div className="detail-card">
        <h2>商品信息</h2>
        {order.product ? (
          <ul className="detail-list">
            <li><span>商品 ID:</span> {order.product.product_id}</li>
            <li><span>商品名称:</span> {order.product.product_name}</li>
            <li><span>商品标题:</span> {order.product.title || 'N/A'}</li>
            <li><span>商品价格 (元):</span> {order.product.price}</li>
            <li><span>商品类型:</span> {order.product.product_type}</li>
          </ul>
        ) : (
          <p>无商品信息</p>
        )}
      </div>

    </div>
  );
}

export default OrderDetailPage;