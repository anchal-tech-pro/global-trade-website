import React, { useEffect, useState } from "react";
import UpdateEstimatedDelivery from "../components/UpdateEstimatedDelivery";
import { useNavigate } from "react-router-dom";
import "../styles/AdminDashboard.css";

const API = "http://localhost:8080/api";

const emptyProduct = {
  name: "",
  category: "",
  description: "",
  price: "",
  quantity: "",
  originCountry: "",
};

function AdminDashboard() {
  const navigate = useNavigate();

  const [activePage, setActivePage] = useState("dashboard");

  const [dashboard, setDashboard] = useState({});
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [report, setReport] = useState([]);
  const [tracking, setTracking] = useState([]);

  const [products, setProducts] = useState([]);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productSearch, setProductSearch] = useState("");

  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);

  const [selectedOrder, setSelectedOrder] = useState("");

  const [trackingForm, setTrackingForm] = useState({
    status: "SHIPPED",
    location: "",
    estimatedDelivery: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("authToken");

  const request = async (url, options = {}) => {
    const response = await fetch(`${API}${url}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || `Request failed (${response.status})`);
    }

    if (response.status === 204) {
      return null;
    }

    return response.json();
  };

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("user") || "null");

    if (!token || savedUser?.role !== "ADMIN") {
      navigate("/login");
      return;
    }

    loadDashboard();
  }, []);

  // DASHBOARD
  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await request("/admin/dashboard");
      setDashboard(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // CUSTOMERS
  const loadCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await request("/admin/customers");
      setCustomers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // PRODUCTS
  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await request("/products");
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleProductChange = (event) => {
    const { name, value } = event.target;

    setProductForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const saveProduct = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const productData = {
        ...productForm,
        price: Number(productForm.price),
        quantity: Number(productForm.quantity),
      };

      if (
        !productData.name.trim() ||
        !productData.category.trim() ||
        !productData.originCountry.trim() ||
        productData.price <= 0 ||
        productData.quantity < 0
      ) {
        throw new Error("Please enter valid product details.");
      }

      if (editingProductId !== null) {
        await request(`/products/${editingProductId}`, {
          method: "PUT",
          body: JSON.stringify(productData),
        });

        setSuccess("Product updated successfully!");
      } else {
        await request("/products", {
          method: "POST",
          body: JSON.stringify(productData),
        });

        setSuccess("Product added successfully!");
      }

      setProductForm(emptyProduct);
      setEditingProductId(null);

      await loadProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const editProduct = (product) => {
    setEditingProductId(product.id);

    setProductForm({
      name: product.name || "",
      category: product.category || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      quantity: String(product.quantity ?? ""),
      originCountry: product.originCountry || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const cancelEdit = () => {
    setEditingProductId(null);
    setProductForm(emptyProduct);
    setError("");
    setSuccess("");
  };

  const deleteProduct = async (id) => {
    if (!window.confirm(`Delete product #${id}?`)) return;

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await request(`/products/${id}`, {
        method: "DELETE",
      });

      setSuccess("Product deleted successfully!");
      await loadProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter((product) => {
    const search = productSearch.toLowerCase();

    return (
      product.name?.toLowerCase().includes(search) ||
      product.category?.toLowerCase().includes(search) ||
      product.originCountry?.toLowerCase().includes(search)
    );
  });

  // ORDERS
  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await request("/admin/orders");
      setOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await request(`/admin/orders/${orderId}/status`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });

      setSuccess("Order status updated successfully!");
      await loadOrders();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getNextStatuses = (status) => {
    const transitions = {
      PENDING: ["CONFIRMED", "SHIPPED", "CANCELLED"],
      CONFIRMED: ["SHIPPED", "CANCELLED"],
      SHIPPED: ["IN_TRANSIT"],
      IN_TRANSIT: ["DELIVERED"],
      DELIVERED: [],
      CANCELLED: [],
    };

    return transitions[status?.toUpperCase()] || [];
  };

  const filteredOrders = orders.filter((order) => {
    const search = orderSearch.trim().toLowerCase();

    const matchesSearch =
      String(order.id).includes(search) ||
      order.product?.name?.toLowerCase().includes(search) ||
      order.destination?.toLowerCase().includes(search);

    const matchesStatus =
      orderStatusFilter === "ALL" ||
      order.status?.toUpperCase() === orderStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const viewOrderDetails = async (orderId) => {
    try {
      setError("");

      const data = await request(`/admin/orders/${orderId}`);
      setSelectedOrderDetails(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteOrder = async (order) => {
    const confirmed = window.confirm(
      `Delete Order #${order.id}? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await request(`/admin/orders/${order.id}`, {
        method: "DELETE",
      });

      setSelectedOrderDetails(null);
      setSuccess("Order deleted successfully!");

      await loadOrders();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // REPORTS
  const loadReports = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await request("/admin/reports/monthly");
      setReport(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // TRACKING
  const loadTracking = async (orderId) => {
    setSelectedOrder(orderId);

    if (!orderId) {
      setTracking([]);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await request(`/tracking/${orderId}`);
      setTracking(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateShipment = async (event) => {
    event.preventDefault();

    if (!selectedOrder) {
      setError("Please select an order.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await request(`/tracking/${selectedOrder}`, {
        method: "POST",
        body: JSON.stringify(trackingForm),
      });

      setSuccess("Shipment tracking updated!");

      await loadTracking(selectedOrder);

      setTrackingForm({
        status: "SHIPPED",
        location: "",
        estimatedDelivery: "",
      });

      await loadOrders();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // NAVIGATION
  const openPage = (page) => {
    setActivePage(page);
    setError("");
    setSuccess("");

    if (page === "dashboard") loadDashboard();
    if (page === "customers") loadCustomers();
    if (page === "products") loadProducts();

    if (page === "orders" || page === "shipments") {
      loadOrders();
    }

    if (page === "reports") loadReports();
  };

  const logout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    sessionStorage.removeItem("authToken");

    navigate("/login");
  };

  const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>Global Trade</h2>
        <p className="admin-label">ADMIN PANEL</p>

        <button onClick={() => openPage("dashboard")}>Dashboard</button>

        <button onClick={() => openPage("customers")}>Customers</button>

        <button onClick={() => openPage("products")}>Products</button>
        <button type="button" onClick={() => navigate("/admin/reports")}>
          Monthly Reports
        </button>
        <button onClick={() => openPage("orders")}>Orders</button>

        <button onClick={() => openPage("shipments")}>Shipments</button>

        <button onClick={() => openPage("reports")}>Sales Reports</button>

        <button className="admin-logout" onClick={logout}>
          Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>
              {activePage === "dashboard"
                ? "Admin Dashboard"
                : activePage === "reports"
                  ? "Sales Reports"
                  : activePage.charAt(0).toUpperCase() + activePage.slice(1)}
            </h1>

            <p>Manage your Global Trade business</p>
          </div>

          <span className="admin-role">ADMIN</span>
        </header>

        {error && <p className="admin-error">{error}</p>}

        {success && <p className="admin-success">{success}</p>}

        {loading && <p className="admin-loading">Loading data...</p>}

        {/* DASHBOARD */}
        {activePage === "dashboard" && (
          <section className="admin-cards">
            <div className="admin-card">
              <h3>Total Users</h3>
              <strong>{dashboard.totalUsers ?? 0}</strong>
            </div>

            <div className="admin-card">
              <h3>Total Customers</h3>
              <strong>{dashboard.totalCustomers ?? 0}</strong>
            </div>

            <div className="admin-card">
              <h3>Total Products</h3>
              <strong>{dashboard.totalProducts ?? 0}</strong>
            </div>

            <div className="admin-card">
              <h3>Total Orders</h3>
              <strong>{dashboard.totalOrders ?? 0}</strong>
            </div>

            <div className="admin-card">
              <h3>Total Order Value</h3>
              <strong>{money(dashboard.totalRevenue)}</strong>
            </div>
          </section>
        )}

        {/* CUSTOMERS */}
        {activePage === "customers" && (
          <section className="admin-section">
            <h2>Customer Management</h2>

            <div className="admin-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                  </tr>
                </thead>

                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer.id}>
                      <td>{customer.id}</td>
                      <td>{customer.name}</td>
                      <td>{customer.email}</td>
                      <td>{customer.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {customers.length === 0 && <p>No customers found.</p>}
            </div>
          </section>
        )}

        {/* PRODUCTS */}
        {activePage === "products" && (
          <section className="admin-section product-management">
            <div className="product-heading">
              <div>
                <h2>Product Management</h2>
                <p>Add, edit and manage your products.</p>
              </div>

              <span className="product-total">{products.length} Products</span>
            </div>

            <form className="product-form" onSubmit={saveProduct}>
              <h3>
                {editingProductId !== null ? "Edit Product" : "Add New Product"}
              </h3>

              <div className="product-form-grid">
                <div>
                  <label>Product Name *</label>
                  <input
                    name="name"
                    value={productForm.name}
                    onChange={handleProductChange}
                    placeholder="Enter product name"
                    required
                  />
                </div>

                <div>
                  <label>Category *</label>
                  <input
                    name="category"
                    value={productForm.category}
                    onChange={handleProductChange}
                    placeholder="e.g. Agriculture"
                    required
                  />
                </div>

                <div>
                  <label>Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    min="0.01"
                    step="0.01"
                    value={productForm.price}
                    onChange={handleProductChange}
                    placeholder="Enter price"
                    required
                  />
                </div>

                <div>
                  <label>Stock Quantity *</label>
                  <input
                    type="number"
                    name="quantity"
                    min="0"
                    step="1"
                    value={productForm.quantity}
                    onChange={handleProductChange}
                    placeholder="Enter quantity"
                    required
                  />
                </div>

                <div>
                  <label>Origin Country *</label>
                  <input
                    name="originCountry"
                    value={productForm.originCountry}
                    onChange={handleProductChange}
                    placeholder="e.g. India"
                    required
                  />
                </div>

                <div className="product-description">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={productForm.description}
                    onChange={handleProductChange}
                    placeholder="Describe your product"
                    rows="3"
                  />
                </div>
              </div>

              <div className="product-form-actions">
                <button type="submit" disabled={loading}>
                  {editingProductId !== null ? "Update Product" : "Add Product"}
                </button>

                {editingProductId !== null && (
                  <button
                    type="button"
                    className="product-cancel"
                    onClick={cancelEdit}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>

            <div className="product-list-heading">
              <h3>All Products</h3>

              <input
                className="product-search"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search name, category or country..."
              />
            </div>

            <div className="admin-table-wrap">
              <table className="product-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Origin</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product.id}>
                      <td>{product.id}</td>
                      <td>{product.name}</td>
                      <td>{product.category}</td>
                      <td>{money(product.price)}</td>
                      <td>{product.quantity}</td>
                      <td>{product.originCountry}</td>

                      <td>
                        <div className="product-actions">
                          <button
                            className="product-edit"
                            onClick={() => editProduct(product)}
                          >
                            Edit
                          </button>

                          <button
                            className="product-delete"
                            onClick={() => deleteProduct(product.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredProducts.length === 0 && (
                <p className="product-empty">No products found.</p>
              )}
            </div>
          </section>
        )}

        {/* ORDER MANAGEMENT */}
        {activePage === "orders" && (
          <section className="admin-section">
            <h2>Order Management</h2>

            <div className="order-toolbar">
              <input
                type="text"
                placeholder="Search Order ID, product or destination..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
              />

              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">PENDING</option>
                <option value="CONFIRMED">CONFIRMED</option>
                <option value="SHIPPED">SHIPPED</option>
                <option value="IN_TRANSIT">IN_TRANSIT</option>
                <option value="DELIVERED">DELIVERED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>

            <p>
              Showing {filteredOrders.length} of {orders.length} orders
            </p>

            <div className="admin-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Amount</th>
                    <th>Destination</th>
                    <th>Status</th>
                    <th>Update Status</th>
                    <th>Details</th>
                    <th>Delete</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map((order) => {
                    const nextStatuses = getNextStatuses(order.status);

                    return (
                      <tr key={order.id}>
                        <td>#{order.id}</td>
                        <td>{order.product?.name || "-"}</td>
                        <td>{order.quantity}</td>
                        <td>{money(order.totalPrice)}</td>
                        <td>{order.destination}</td>
                        <td>{order.status}</td>

                        <td>
                          <select
                            value={order.status}
                            disabled={nextStatuses.length === 0 || loading}
                            onChange={(e) =>
                              updateOrderStatus(order.id, e.target.value)
                            }
                          >
                            <option value={order.status}>{order.status}</option>

                            {nextStatuses.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td>
                          <button
                            type="button"
                            onClick={() => viewOrderDetails(order.id)}
                          >
                            View
                          </button>
                        </td>

                        <td>
                          <button
                            type="button"
                            className="product-delete"
                            disabled={loading}
                            onClick={() => deleteOrder(order)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredOrders.length === 0 && <p>No matching orders found.</p>}
            </div>

            {selectedOrderDetails && (
              <div className="order-details">
                <h3>Order Details #{selectedOrderDetails.id}</h3>

                <p>
                  <strong>Product:</strong>{" "}
                  {selectedOrderDetails.product?.name || "-"}
                </p>

                <p>
                  <strong>Quantity:</strong> {selectedOrderDetails.quantity}
                </p>

                <p>
                  <strong>Total Amount:</strong>{" "}
                  {money(selectedOrderDetails.totalPrice)}
                </p>

                <p>
                  <strong>Destination:</strong>{" "}
                  {selectedOrderDetails.destination}
                </p>

                <p>
                  <strong>Status:</strong> {selectedOrderDetails.status}
                </p>
                <UpdateEstimatedDelivery
                  orderId={selectedOrderDetails.id}
                  currentDate={selectedOrderDetails.estimatedDelivery}
                  currentStatus={selectedOrderDetails.status}
                  currentLocation={selectedOrderDetails.location || ""}
                  onUpdated={() => loadOrders()}
                />

                <button
                  type="button"
                  onClick={() => setSelectedOrderDetails(null)}
                >
                  Close Details
                </button>
              </div>
            )}
          </section>
        )}

        {/* SHIPMENTS */}
        {activePage === "shipments" && (
          <section className="admin-section">
            <h2>Shipment Management</h2>

            <label>Select Order</label>

            <select
              value={selectedOrder}
              onChange={(e) => loadTracking(e.target.value)}
            >
              <option value="">Choose an order</option>

              {orders.map((order) => (
                <option key={order.id} value={order.id}>
                  Order #{order.id} - {order.destination}
                </option>
              ))}
            </select>

            <form className="admin-form" onSubmit={updateShipment}>
              <label>Shipment Status</label>

              <select
                value={trackingForm.status}
                onChange={(e) =>
                  setTrackingForm({
                    ...trackingForm,
                    status: e.target.value,
                  })
                }
              >
                <option value="CONFIRMED">CONFIRMED</option>
                <option value="SHIPPED">SHIPPED</option>
                <option value="IN_TRANSIT">IN_TRANSIT</option>
                <option value="DELIVERED">DELIVERED</option>
              </select>

              <label>Current Location</label>

              <input
                required
                value={trackingForm.location}
                onChange={(e) =>
                  setTrackingForm({
                    ...trackingForm,
                    location: e.target.value,
                  })
                }
                placeholder="Enter shipment location"
              />

              <label>Estimated Delivery</label>

              <input
                type="date"
                value={trackingForm.estimatedDelivery}
                onChange={(e) =>
                  setTrackingForm({
                    ...trackingForm,
                    estimatedDelivery: e.target.value,
                  })
                }
              />

              <button type="submit" disabled={loading}>
                Update Shipment
              </button>
            </form>

            <h3>Tracking History</h3>

            <div className="admin-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Location</th>
                    <th>Estimated Delivery</th>
                    <th>Updated At</th>
                  </tr>
                </thead>

                <tbody>
                  {tracking.map((item) => (
                    <tr key={item.id}>
                      <td>{item.status}</td>
                      <td>{item.location}</td>
                      <td>{item.estimatedDelivery || "-"}</td>
                      <td>
                        {item.updatedAt
                          ? new Date(item.updatedAt).toLocaleString()
                          : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* REPORTS */}
        {activePage === "reports" && (
          <section className="admin-section">
            <h2>Monthly Sales Reports</h2>

            <div className="admin-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Total Orders</th>
                    <th>Order Value</th>
                  </tr>
                </thead>

                <tbody>
                  {report.map((item) => (
                    <tr key={item.month}>
                      <td>{item.month}</td>
                      <td>{item.orders}</td>
                      <td>{money(item.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
