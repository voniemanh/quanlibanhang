import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { PRODUCT_URL } from '../../config';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import './HomePage.css';

export default function HomePage({ currentUser }) {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const selectedCategory = queryParams.get('category');

  useEffect(() => {
    axios.get(PRODUCT_URL)
      .then(res => setProducts(res.data))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      setFilteredProducts(products.filter(p => p.category === selectedCategory));
    } else {
      setFilteredProducts(products);
    }
  }, [products, selectedCategory]);

  const handleEdit = (id) => {
    navigate(`/edit-product/${id}`);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa sản phẩm này?')) {
      await axios.delete(`${PRODUCT_URL}/${id}`);
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const handleAdd = () => {
    navigate(`/add-product`);
  };

  return (
    <>
      <div className="container my-4">
        <h2 className="mb-4">
          {selectedCategory ? `Danh sách sản phẩm: ${selectedCategory}` : 'Danh sách sản phẩm'}
        </h2>
        <div className="row">
          {filteredProducts.map(product => (
            <div key={product.id} className="col-6 col-md-4 col-lg-3 mb-4">
              <div className="card h-100 product-card">
                <img 
                  src={`https://picsum.photos/seed/${product.id}/400/250`} 
                  className="card-img-top" 
                  alt={product.name} 
                />
                <div className="card-body">
                  <h5 className="card-title">{product.name}</h5>
                  <p className="card-text">{product.description}</p>
                  <p className="mb-1"><strong>Giá:</strong> {product.price.toLocaleString()} VND</p>
                  <p className="mb-3"><strong>Tồn kho:</strong> {product.stock}</p>

                  {currentUser?.role === 'admin' ? (
                    <div className="d-flex gap-2">
                      <button 
                        className="btn btn-warning btn-sm"
                        onClick={() => handleEdit(product.id)}
                      >
                        Sửa
                      </button>
                      <button 
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(product.id)}
                      >
                        Xóa
                      </button>
                      <button 
                        className="btn btn-info btn-sm"
                        onClick={handleAdd}
                      >
                        Thêm
                      </button>
                    </div>
                  ) : (
                    <Link 
                      to={`/product-detail/${product.id}`} 
                      className="text-primary mt-2 d-inline-block"
                      style={{ textDecoration: 'underline' }}
                    >
                      Xem chi tiết →
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
