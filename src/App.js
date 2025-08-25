import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import "./App.css";

import Navbar from "./components/NavBar/NavBar";
import Homepage from "./components/HomePage/HomePage";
import Login from "./components/Authen/Login";
import Register from "./components/Authen/Register";
import UserProfile from "./components/User/UserProfile";
import ProductDetail from "./components/Product/ProductDetail";
import UserCart from "./components/Order/UserCart";
import ProductManage from "./components/Product/ProductManage";
import EditProduct from "./components/Product/EditProduct";
import AddProduct from "./components/Product/AddProduct";
import OrderList from "./components/Order/OrderList";
import 'bootstrap/dist/css/bootstrap.min.css';

const getSavedUser = () => {
  const savedUser = localStorage.getItem("currentUser");
  return savedUser ? JSON.parse(savedUser) : null;
};

const ProtectedRoute = ({ user, children }) => {
  return user ? children : <Navigate to="/login" replace />;
};

function App() {
  const [currentUser, setCurrentUser] = useState(getSavedUser);
  const isAdmin = currentUser?.role === "admin";

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("currentUser");
    }
  }, [currentUser]);

  return (
    <div className="App">
      <Navbar currentUser={currentUser} setCurrentUser={setCurrentUser} />

      <main>
        <Routes>
          {/* Public routes */}
          <Route
            path="/"
            element={
              <Homepage
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
              />
            }
          />
          <Route path="/login" element={<Login setCurrentUser={setCurrentUser} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/product-detail/:id" element={<ProductDetail />} />

          {/* User routes */}
          <Route
            path="/user-profile"
            element={
              <ProtectedRoute user={currentUser}>
                <UserProfile currentUser={currentUser} setCurrentUser={setCurrentUser} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user-cart"
            element={
              <ProtectedRoute user={currentUser}>
                <UserCart currentUser={currentUser} setCurrentUser={setCurrentUser} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/order-list"
            element={
              <ProtectedRoute user={currentUser}>
                <OrderList currentUser={currentUser} setCurrentUser={setCurrentUser} />
              </ProtectedRoute>
            }
          />

          {/* Admin routes */}
          {isAdmin && (
            <>
              <Route
                path="/manage-products"
                element={
                  <ProtectedRoute user={currentUser}>
                    <ProductManage currentUser={currentUser} />
                  </ProtectedRoute>
                }
              />
              <Route path="/edit-product/:id" element={<EditProduct />} />
              <Route path="/add-product" element={<AddProduct />} />
            </>
          )}
        </Routes>
      </main>

      <footer>
        <div className="container">
          <p className="text-center">&copy; 2025 Elley's Shop. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
