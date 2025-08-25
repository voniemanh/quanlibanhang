import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { PRODUCT_URL } from "../../config";

export default function AddProduct() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const [product, setProduct] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
  });

  if (!currentUser || currentUser.role !== "admin") {
    return <p className="text-center mt-5">Bạn không có quyền thêm sản phẩm</p>;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newProduct = {
      ...product,
      createdBy: "u1", 
    };

    axios
      .post(PRODUCT_URL, newProduct)
      .then(() => {
        alert("Thêm sản phẩm thành công!");
        navigate("/"); 
      })
      .catch((err) => {
        console.error(err);
        alert("Có lỗi xảy ra khi thêm sản phẩm.");
      });
  };

  return (
    <div className="container my-4">
      <button className="btn btn-secondary mb-3" onClick={() => navigate(-1)}>
        ← Quay lại
      </button>

      <h2>Thêm sản phẩm mới</h2>
      <form onSubmit={handleSubmit} className="mt-3">
        <div className="mb-3">
          <label className="form-label">Tên sản phẩm</label>
          <input
            type="text"
            className="form-control"
            name="name"
            value={product.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Mô tả</label>
          <textarea
            className="form-control"
            name="description"
            value={product.description}
            onChange={handleChange}
            rows="3"
          ></textarea>
        </div>

        <div className="mb-3">
          <label className="form-label">Giá (VND)</label>
          <input
            type="number"
            className="form-control"
            name="price"
            value={product.price}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Tồn kho</label>
          <input
            type="number"
            className="form-control"
            name="stock"
            value={product.stock}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" className="btn btn-success">
          Thêm sản phẩm
        </button>
      </form>
    </div>
  );
}
