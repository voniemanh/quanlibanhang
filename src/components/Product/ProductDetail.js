import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { PRODUCT_URL, ORDER_URL } from '../../config';

export default function ProductDetail() {
  const { id } = useParams(); 
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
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
        const productRes = await axios.get(`${PRODUCT_URL}/${id}`);
        setProduct(productRes.data);

        const orderRes = await axios.get(
          `${ORDER_URL}?userId=${currentUser.id}&status=pending`
        );
        const validOrders = orderRes.data.filter(
          (o) => o.items && o.items.length > 0
        );
        setOrder(validOrders.length > 0 ? validOrders[0] : null);
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, currentUser, navigate]);

  const handleAddToCart = async () => {
    if (!product) return;

    try {
      let currentOrder = order;

      if (!currentOrder) {
        const newOrderRes = await axios.post(ORDER_URL, {
          userId: currentUser.id,
          items: [{ productId: product.id, quantity }],
          status: "pending",
          createdAt: new Date().toISOString(),
        });
        setOrder(newOrderRes.data);
      } else {
        const existingItem = currentOrder.items.find(
          (item) => item.productId === product.id
        );
        let newItems;

        if (existingItem) {
          newItems = currentOrder.items.map((item) =>
            item.productId === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        } else {
          newItems = [...currentOrder.items, { productId: product.id, quantity }];
        }

        await axios.patch(`${ORDER_URL}/${currentOrder.id}`, { items: newItems });
        setOrder({ ...currentOrder, items: newItems });
      }

      alert("Đã thêm vào giỏ hàng!");
      navigate("/user-cart");
    } catch (err) {
      console.error("Lỗi khi thêm vào giỏ:", err);
    }
  };

  if (loading) return <p className="text-center mt-5">Đang tải...</p>;
  if (!product) return <p className="text-center mt-5">Không tìm thấy sản phẩm</p>;

  return (
    <div className="container my-4">
      <button className="btn btn-secondary mb-3" onClick={() => navigate(-1)}>
        ← Quay lại
      </button>

      <div className="row">
        <div className="col-md-6">
          <img 
            src={`https://picsum.photos/seed/${product.id}/600/400`} 
            alt={product.name} 
            className="img-fluid rounded shadow"
          />
        </div>

        <div className="col-md-6">
          <h2>{product.name}</h2>
          <p>{product.description}</p>
          <p><strong>Giá:</strong> {product.price.toLocaleString()} VND</p>
          <p><strong>Tồn kho:</strong> {product.stock}</p>

          <div className="d-flex align-items-center mb-3">
            <label className="me-2"><strong>Số lượng:</strong></label>
            <input 
              type="number" 
              min="1" 
              max={product.stock} 
              value={quantity} 
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="form-control w-auto"
            />
          </div>

          <button 
            className="btn btn-primary" 
            onClick={handleAddToCart}
            disabled={quantity < 1 || quantity > product.stock}
          >
            Thêm vào giỏ
          </button>
        </div>
      </div>
    </div>
  );
}
