import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ORDER_URL, PRODUCT_URL } from "../../config";
import axios from "axios";

export default function OrderList() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  useEffect(() => {
    if (!currentUser) {
      navigate("/login");
      return;
    }

    const fetchData = async () => {
      try {
        const ordersRes = await axios.get(`${ORDER_URL}?userId=${currentUser.id}`);
        const validOrders = [];
        for (const order of ordersRes.data) {
          if (!order.items || order.items.length === 0) {
            await axios.delete(`${ORDER_URL}/${order.id}`);
          } else {
            validOrders.push(order);
          }
        }
        setOrders(validOrders);
        const productsRes = await axios.get(PRODUCT_URL);
        setProducts(productsRes.data);
      } catch (err) {
        console.error("Lỗi khi tải đơn hàng:", err);
      }
    };

    fetchData();
  }, [currentUser, navigate]);

  const handleCancel = useCallback(
    async (order) => {
      if (!window.confirm("Bạn có chắc chắn muốn huỷ đơn hàng này không?")) {
        return;
      }
      try {
        for (const item of order.items) {
          const product = products.find((p) => p.id === item.productId);
          if (product) {
            const newStock = Number(product.stock) + item.quantity;
            await axios.patch(`${PRODUCT_URL}/${product.id}`, { stock: newStock });
          }
        }
        await axios.patch(`${ORDER_URL}/${order.id}`, { status: "cancelled" });
        setOrders((prev) =>
          prev.map((o) =>
            o.id === order.id ? { ...o, status: "cancelled" } : o
          )
        );
        alert("Đơn hàng đã được huỷ thành công!");
      } catch (err) {
        console.error("Lỗi khi huỷ đơn hàng:", err);
        alert("Có lỗi xảy ra khi huỷ đơn hàng!");
      }
    },
    [products]
  );

  if (!orders.length) {
    return (
      <div className="container my-4 text-center">
        <h3>Bạn chưa có đơn hàng nào</h3>
        <button className="btn btn-primary mt-3" onClick={() => navigate("/")}>
          Tiếp tục mua sắm
        </button>
      </div>
    );
  }

  return (
    <div className="container my-4">
      <h2 className="mb-4">Danh sách đơn hàng</h2>
      <table className="table table-bordered align-middle">
        <thead>
          <tr>
            <th>Mã đơn</th>
            <th>Ngày tạo</th>
            <th>Sản phẩm</th>
            <th>Số lượng</th>
            <th>Tổng tiền</th>
            <th>Trạng thái</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const totalPrice = order.items.reduce((sum, item) => {
              const product = products.find((p) => p.id === item.productId);
              return sum + (product ? product.price * item.quantity : 0);
            }, 0);
            const totalQuantity = order.items.reduce(
              (sum, item) => sum + item.quantity,
              0
            );
            return (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td>{new Date(order.createdAt).toLocaleString()}</td>
                <td>
                  {order.items.map((item, idx) => {
                    const product = products.find((p) => p.id === item.productId);
                    return (
                      <div key={idx}>
                        {product ? product.name : "Sản phẩm đã xoá"} x {item.quantity}
                      </div>
                    );
                  })}
                </td>
                <td>{totalQuantity}</td>
                <td>{totalPrice.toLocaleString()} VND</td>
                <td>
                  {order.status === "pending" && <span className="text-warning">Chờ xử lý</span>}
                  {order.status === "confirmed" && <span className="text-primary">Đã xác nhận</span>}
                  {order.status === "delivered" && <span className="text-success">Đã giao</span>}
                  {order.status === "cancelled" && <span className="text-danger">Đã huỷ</span>}
                </td>
                <td>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleCancel(order)}
                    disabled={order.status === "cancelled" || order.status === "delivered"}
                  >
                    Huỷ đơn hàng
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
