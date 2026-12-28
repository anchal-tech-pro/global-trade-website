
import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API = "http://localhost:8080/api";

function Dashboard() {
    const navigate = useNavigate();

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token =
        localStorage.getItem("authToken") ||
        sessionStorage.getItem("authToken");

    const user = JSON.parse(
        localStorage.getItem("user") || "null"
    );

    useEffect(() => {
        if (!token || user?.role !== "CUSTOMER") {
            navigate("/login");
            return;
        }

        loadDashboard();
    }, []);

    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `${API}/dashboard/customer`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to load dashboard."
                );
            }

            setDashboard(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
        sessionStorage.removeItem("authToken");
        sessionStorage.removeItem("user");

        navigate("/login");
    };

    const money = (value) =>
        `₹${Number(value || 0).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        })}`;

    const getStatusClass = (status) => {
        return String(status || "")
            .toLowerCase()
            .replaceAll("_", "-");
    };

    if (loading) {
        return (
            <main className="products-section">
                <p>Loading your dashboard...</p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="products-section">
                <h2>Dashboard Error</h2>
                <p role="alert">{error}</p>
                <button onClick={loadDashboard}>
                    Try Again
                </button>
            </main>
        );
    }

    if (!dashboard) {
        return null;
    }

    return (
        <main className="products-section customer-dashboard">

            <div className="customer-dashboard-header">
                <div>
                    <h1>Welcome, {dashboard.name || "Customer"}!</h1>
                    <p>{dashboard.email}</p>
                    <p>Manage and track your Global Trade orders.</p>
                </div>

                <button type="button" onClick={logout}>
                    Logout
                </button>
            </div>

            <section className="customer-dashboard-cards">

                <div className="product-card">
                    <h3>Total Orders</h3>
                    <strong>{dashboard.totalOrders ?? 0}</strong>
                </div>

                <div className="product-card">
                    <h3>Pending</h3>
                    <strong>{dashboard.pendingOrders ?? 0}</strong>
                </div>

                <div className="product-card">
                    <h3>Shipped</h3>
                    <strong>{dashboard.shippedOrders ?? 0}</strong>
                </div>

                <div className="product-card">
                    <h3>In Transit</h3>
                    <strong>{dashboard.inTransitOrders ?? 0}</strong>
                </div>

                <div className="product-card">
                    <h3>Delivered</h3>
                    <strong>{dashboard.deliveredOrders ?? 0}</strong>
                </div>

                <div className="product-card">
                    <h3>Cancelled</h3>
                    <strong>{dashboard.cancelledOrders ?? 0}</strong>
                </div>

            </section>

            <section className="customer-dashboard-summary">
                <div className="product-card">
                    <h3>Total Order Value</h3>
                    <strong>{money(dashboard.totalOrderValue)}</strong>
                </div>

                <div className="product-card">
                    <h3>Total Items Ordered</h3>
                    <strong>{dashboard.totalQuantity ?? 0}</strong>
                </div>
            </section>

            <section className="customer-dashboard-orders">
                <div className="customer-dashboard-section-heading">
                    <h2>Recent Orders</h2>
                    <Link to="/orders">View All Orders</Link>
                </div>

                {dashboard.recentOrders?.length > 0 ? (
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
                                    <th>Date</th>
                                </tr>
                            </thead>

                            <tbody>
                                {dashboard.recentOrders.map(order => (
                                    <tr key={order.id}>
                                        <td>#{order.id}</td>
                                        <td>{order.productName}</td>
                                        <td>{order.quantity}</td>
                                        <td>{money(order.totalPrice)}</td>
                                        <td>{order.destination}</td>
                                        <td>
                                            <span className={`order-status ${getStatusClass(order.status)}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td>
                                            {order.createdAt
                                                ? new Date(order.createdAt).toLocaleDateString("en-IN")
                                                : "-"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="product-card">
                        <p>You have not placed any orders yet.</p>
                        <Link to="/products">Explore Products</Link>
                    </div>
                )}
            </section>

            <div className="customer-dashboard-actions">
                <Link to="/products">Browse Products</Link>
                <Link to="/orders">Order History</Link>
                <Link to="/tracking">Track Shipment</Link>
            </div>

        </main>
    );
}

export default Dashboard;
