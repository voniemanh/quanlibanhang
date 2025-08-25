import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PRODUCT_URL, USER_URL, ORDER_URL } from "../../config";
import axios from "axios";

export default function ProductManage({ currentUser }) {
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState({});
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser || currentUser.role !== "admin") {
      navigate("/");
      return;
    }
    const fetchData = async () => {
      try {
        const [productRes, userRes, orderRes] = await Promise.all([
          axios.get(PRODUCT_URL),
          axios.get(USER_URL),
          axios.get(ORDER_URL),
        ]);
        setProducts(productRes.data);
        const userMap = {};
        userRes.data.forEach((u) => {
          userMap[u.id] = u.username;
        });
        setUsers(userMap);
        setOrders(orderRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, [currentUser, navigate]);

  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc muốn xoá sản phẩm này?")) {
      try {
        await axios.delete(`${PRODUCT_URL}/${id}`);
        setProducts((prev) => prev.filter((p) => p.id !== id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const updateOrderStatus = async (order, newStatus) => {
    try {
      if (order.status !== newStatus) {
        if (newStatus === "confirmed") {
          const updatedProducts = [...products];
          order.items.forEach((item) => {
            const prod = updatedProducts.find((p) => p.id === item.productId);
            if (prod) prod.stock -= item.quantity;
          });
          setProducts(updatedProducts);
          await Promise.all(
            updatedProducts.map((p) =>
              axios.put(`${PRODUCT_URL}/${p.id}`, p)
            )
          );
        }
        if (newStatus === "cancelled" && order.status === "confirmed") {
          const updatedProducts = [...products];
          order.items.forEach((item) => {
            const prod = updatedProducts.find((p) => p.id === item.productId);
            if (prod) prod.stock += item.quantity;
          });
          setProducts(updatedProducts);
          await Promise.all(
            updatedProducts.map((p) =>
              axios.put(`${PRODUCT_URL}/${p.id}`, p)
            )
          );
        }
        const updatedOrder = { ...order, status: newStatus };
        await axios.put(`${ORDER_URL}/${order.id}`, updatedOrder);
        setOrders((prev) =>
          prev.map((o) => (o.id === order.id ? updatedOrder : o))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container my-4">
      <h1 className="mb-3">Quản lý sản phẩm</h1>
      <button
        className="btn btn-success mb-3"
        onClick={() => navigate("/add-product")}
      >
        + Thêm sản phẩm
      </button>

      <table className="table table-bordered table-striped mb-5">
        <thead className="table-light">
          <tr>
            <th>Tên</th>
            <th>Giá</th>
            <th>Tồn kho</th>
            <th>Người tạo</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.price.toLocaleString()} đ</td>
              <td>{p.stock}</td>
              <td>{users[p.createdBy] || "—"}</td>
              <td>
                <button
                  className="btn btn-primary btn-sm me-2"
                  onClick={() => navigate(`/edit-product/${p.id}`)}
                >
                  Sửa
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(p.id)}
                >
                  Xoá
                </button>
              </td>
            </tr>
          ))}
          {products.length === 0 && (
            <tr>
              <td colSpan="5" className="text-center">
                Không có sản phẩm nào
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <h1 className="mb-3">Quản lý đơn hàng</h1>
      <table className="table table-bordered table-striped">
        <thead className="table-light">
          <tr>
            <th>Mã đơn</th>
            <th>Người đặt</th>
            <th>Chi tiết sản phẩm</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => {
            let orderTotal = 0;
            return (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{users[o.userId] || "—"}</td>
                <td>
                  <table className="table table-sm mb-0">
                    <thead>
                      <tr>
                        <th>Tên</th>
                        <th>Số lượng</th>
                        <th>Đơn giá</th>
                        <th>Thành tiền</th>
                      </tr>
                    </thead>
                    <tbody>
                      {o.items.map((i) => {
                        const prod = products.find((p) => p.id === i.productId);
                        const price = prod ? prod.price : 0;
                        const lineTotal = price * i.quantity;
                        orderTotal += lineTotal;
                        return (
                          <tr key={i.productId}>
                            <td>{prod ? prod.name : "—"}</td>
                            <td>{i.quantity}</td>
                            <td>{price.toLocaleString()} đ</td>
                            <td>{lineTotal.toLocaleString()} đ</td>
                          </tr>
                        );
                      })}
                      <tr>
                        <td colSpan="3" className="text-end fw-bold">
                          Tổng cộng:
                        </td>
                        <td className="fw-bold">{orderTotal.toLocaleString()} đ</td>
                      </tr>
                    </tbody>
                  </table>
                </td>
                <td>{o.status}</td>
                <td>
                  <select
                    value={o.status}
                    onChange={(e) => updateOrderStatus(o, e.target.value)}
                    className="form-select form-select-sm"
                  >
                    <option value="pending">Chờ xử lý</option>
                    <option value="confirmed">Đã xác nhận</option>
                    <option value="delivered">Đã giao</option>
                    <option value="cancelled">Đã huỷ</option>
                  </select>
                </td>
              </tr>
            );
          })}
          {orders.length === 0 && (
            <tr>
              <td colSpan="5" className="text-center">
                Không có đơn hàng nào
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
