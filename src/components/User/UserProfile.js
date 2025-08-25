import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { USER_URL } from '../../config';
import 'bootstrap/dist/css/bootstrap.min.css';

function UserProfile({ currentUser, setCurrentUser }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    axios.get(`${USER_URL}/${currentUser.id}`)
      .then(response => setUser(response.data))
      .catch(error => console.error("Lỗi khi tải dữ liệu người dùng!", error));
  }, [currentUser, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    axios.put(`${USER_URL}/${currentUser.id}`, user)
      .then(response => {
        setCurrentUser(response.data);
        alert("Cập nhật thông tin thành công!");
        navigate('/user-profile');
      })
      .catch(error => {
        console.error("Lỗi khi cập nhật thông tin!", error);
      });
  };

  if (!user) return <div className="text-center mt-5">Đang tải dữ liệu...</div>;

  return (
    <div className="container mt-5" style={{ maxWidth: '600px' }}>
      <div className="card shadow p-4">
        <h2 className="mb-4 text-center text-primary">Cập nhật thông tin cá nhân</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Họ tên:</label>
            <input 
              type="text" 
              name="name" 
              className="form-control" 
              value={user.name || ''} 
              onChange={handleChange} 
              placeholder="Nhập họ tên" 
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Username:</label>
            <input 
              type="text" 
              name="username" 
              className="form-control" 
              value={user.username || ''} 
              onChange={handleChange} 
              placeholder="Nhập tên đăng nhập" 
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Password:</label>
            <input 
              type="password" 
              name="password" 
              className="form-control" 
              value={user.password || ''} 
              onChange={handleChange} 
              placeholder="Nhập mật khẩu" 
            />
          </div>
          <div className="text-center">
            <button type="submit" className="btn btn-primary px-4">Lưu thay đổi</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UserProfile;
