import apiClient from './apiClient';

/**
 * 获取订单列表 (分页和搜索)
 * (GET /api/v1/orders/)
 */
export const getOrders = async ({ page = 1, size = 20, search = '' }) => {
  try {
    const params = {
      page,
      size,
    };
    
    if (search) {
      params.search = search;
    }

    // 调用 GET /api/v1/orders/
    const data = await apiClient.get('/api/v1/orders/', { params });

    // 响应拦截器已解包, data 即为 { items: [...], total: ... }
    return data;

  } catch (error) {
    console.error('Failed to fetch orders:', error);
    throw error;
  }
};

/**
 * 手动补单（发放服务）
 * (POST /api/v1/orders/{order_id}/issue)
 */
export const issueOrder = async (orderId) => {
  try {
    // 调用 POST /api/v1/orders/{order_id}/issue
    const data = await apiClient.post(`/api/v1/orders/${orderId}/issue`);

    return data; // 返回更新后的 order

  } catch (error) {
    console.error('Failed to issue order:', error);
    // 抛出错误，以便 UI 组件可以捕获 (例如 409 Conflict)
    throw error;
  }
};


/**
 * (新) 获取指定订单信息
 * (GET /api/v1/orders/{order_id})
 * * @param {number} orderId - 要获取的订单 ID (rm_orders.id)
 * @returns {Promise<object>} - 完整的 OrderPublic 对象 (嵌套 product 和 user)
 */
export const getOrderById = async (orderId) => {
  try {
    // 调用 GET /api/v1/orders/{order_id}
    const data = await apiClient.get(`/api/v1/orders/${orderId}`);

    return data; // 返回完整的 order 详情

  } catch (error) {
    console.error('Failed to fetch order details:', error);
    throw error;
  }
};