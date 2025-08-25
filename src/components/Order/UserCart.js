import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ORDER_URL, PRODUCT_URL } from "../../config";
import axios from "axios";

export default function UserCart() {
  const [products, setProducts] = useState([]);
  const [order, setOrder] = useState(null);
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  useEffect(() => {
    if (!currentUser) {
      navigate("/login");
      return;
    }

    const fetchData = async () => {
      try {
        const productsRes = await axios.get(PRODUCT_URL);
        setProducts(productsRes.data);

        const orderRes = await axios.get(
          `${ORDER_URL}?userId=${currentUser.id}&status=pending`
        );

        const validOrders = orderRes.data.filter(
          (o) => o.items && o.items.length > 0
        );
        setOrder(validOrders.length > 0 ? validOrders[0] : null);
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu:", err);
      }
    };

    fetchData();
  }, [currentUser, navigate]);

  const updateOrder = useCallback(
    async (newItems) => {
      if (!order) return;

      if (newItems.length === 0) {
        try {
          await axios.delete(`${ORDER_URL}/${order.id}`);
          setOrder(null);
        } catch (err) {
          console.error("Lỗi khi xoá order:", err);
        }
        return;
      }

      const updated = { ...order, items: newItems };
      setOrder(updated);
      try {
        await axios.patch(`${ORDER_URL}/${order.id}`, { items: newItems });
      } catch (err) {
        console.error("Lỗi khi cập nhật đơn hàng:", err);
      }
    },
    [order]
  );

  const handleQuantityChange = useCallback(
    (productId, delta) => {
      if (!order) return;
      const newItems = order.items.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      );
      updateOrder(newItems);
    },
    [order, updateOrder]
  );

  const handleRemove = useCallback(
    (productId) => {
      if (!order) return;
      const newItems = order.items.filter((item) => item.productId !== productId);
      updateOrder(newItems);
    },
    [order, updateOrder]
  );

  const totalPrice =
    order?.items.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0) || 0;

  if (!products.length) return <p>Đang tải...</p>;

  if (!order || order.items.length === 0) {
    return (
      <div className="container my-4 text-center">
        <h3>Giỏ hàng trống</h3>
        <button className="btn btn-primary mt-3" onClick={() => navigate("/")}>
          Tiếp tục mua sắm
        </button>
      </div>
    );
  }

  return (
    <div className="container my-4">
      <h2 className="mb-4">Giỏ hàng của bạn</h2>
      <table className="table table-bordered align-middle">
        <thead>
          <tr>
            <th>Ảnh</th>
            <th>Sản phẩm</th>
            <th>Giá</th>
            <th>Số lượng</th>
            <th>Tạm tính</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => {
            const product = products.find((p) => p.id === item.productId);
            if (!product) return null;
            return (
              <tr key={item.productId}>
                <td style={{ width: "120px" }}>
                  <img
                    src={`https://picsum.photos/seed/${product.id}/100/80`}
                    alt={product.name}
                    className="img-fluid rounded"
                  />
                </td>
                <td>{product.name}</td>
                <td>{product.price.toLocaleString()} VND</td>
                <td>
                  <div className="d-flex align-items-center">
                    <button
                      className="btn btn-sm btn-outline-secondary me-2"
                      onClick={() => handleQuantityChange(product.id, -1)}
                      disabled={item.quantity <= 1}
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      className="btn btn-sm btn-outline-secondary ms-2"
                      onClick={() => handleQuantityChange(product.id, 1)}
                      disabled={item.quantity >= product.stock}
                    >
                      +
                    </button>
                  </div>
                </td>
                <td>{(product.price * item.quantity).toLocaleString()} VND</td>
                <td>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleRemove(product.id)}
                  >
                    Xoá
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="text-end">
        <h4>Tổng cộng: {totalPrice.toLocaleString()} VND</h4>
        <button
          className="btn btn-success mt-3"
          onClick={async () => {
            try {
              for (const item of order.items) {
                const product = products.find((p) => p.id === item.productId);
                if (product) {
                  const newStock = product.stock - item.quantity;
                  await axios.patch(`${PRODUCT_URL}/${product.id}`, {
                    stock: newStock < 0 ? 0 : newStock,
                  });
                }
              }
              await axios.patch(`${ORDER_URL}/${order.id}`, {
                status: "confirmed",
              });
              alert("Đơn hàng đã được ghi nhận. Vui lòng chờ admin xử lý.");
              navigate("/order-list");
            } catch (err) {
              console.error("Lỗi khi thanh toán:", err);
              alert("Có lỗi xảy ra khi thanh toán. Vui lòng thử lại.");
            }
          }}
        >
          Đặt hàng
        </button>
      </div>
    </div>
  );
}
