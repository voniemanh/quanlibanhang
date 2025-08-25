import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faShoppingCart, faList } from "@fortawesome/free-solid-svg-icons";
import "./NavBar.css";

function NavBar({ currentUser, setCurrentUser }) {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-light bg-light border-bottom">
        <div className="container-fluid">
          <Link className="navbar-brand fs-3" to="/">Elley' Shop</Link>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav">
              {currentUser && currentUser.role === "admin" && (
                <li className="nav-item">
                  <Link className="nav-link" to="/manage-products">Quản lý sản phẩm</Link>
                </li>
              )}
            </ul>
            <ul className="navbar-nav ms-auto d-flex align-items-center gap-3">
              {currentUser && currentUser.role !== "admin" && (
                <>
                  <li className="nav-item position-relative">
                    <Link to="/user-cart" className="btn btn-link text-dark">
                      <FontAwesomeIcon icon={faShoppingCart} />
                    </Link>
                  </li>
                  <li className="nav-item position-relative">
                    <Link className="btn btn-link text-dark" to="/order-list">
                      <FontAwesomeIcon icon={faList} />
                    </Link>
                  </li>
                </>
              )}
              <li className="nav-item">
                {currentUser ? (
                  <div className="d-flex align-items-center gap-2">
                    <span
                      className="nav-link"
                      style={{ cursor: "pointer" }}
                      onClick={() => setShowModal(true)}
                    >
                      <FontAwesomeIcon icon={faUser} className="me-1" />
                      Hello, {currentUser.username}
                    </span>
                    <button className="btn btn-link text-danger p-0" onClick={handleLogout}>Logout</button>
                  </div>
                ) : (
                  <Link className="nav-link" to="/login">
                    <FontAwesomeIcon icon={faUser} className="me-1" />
                    Login
                  </Link>
                )}
              </li>
            </ul>
          </div>
        </div>
      </nav>
      {showModal && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">User Menu</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="d-flex gap-2">
                  <button className="btn btn-primary" onClick={() => { setShowModal(false); navigate("/user-profile"); }}>
                    Go to Profile
                  </button>
                  <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Close</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default NavBar;