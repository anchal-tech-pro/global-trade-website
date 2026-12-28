
import React, { useCallback, useEffect, useMemo, useState } from "react";

const API = "http://localhost:8080/api";

function Orders() {
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);

    const [productId, setProductId] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [destination, setDestination] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const getToken = () => (
        localStorage.getItem("authToken") ||
        sessionStorage.getItem("authToken")
    );

    const apiRequest = async (path, options = {}) => {
        const token = getToken();

        if (!token) {
            throw new Error("Login token missing. Please login again.");
        }

        const response = await fetch(`${API}${path}`, {
            ...options,
            headers: {
                ...(options.body ? {
                    "Content-Type": "application/json"
                } : {}),
                ...options.headers,
                Authorization: `Bearer ${token}`
            }
        });

        const responseText = await response.text();

        let data = {};

        if (responseText.trim()) {
            try {
                data = JSON.parse(responseText);
            } catch {
                data = { message: responseText };
            }
        }

        if (!response.ok) {
            throw new Error(
                data.message || `API Error: ${response.status}`
            );
        }

        return data;
    };

    const loadData = useCallback(async () => {
        try {
            setLoading(true);

            const [productData, orderData] = await Promise.all([
                apiRequest("/products"),
                apiRequest("/orders")
            ]);

            setProducts(Array.isArray(productData) ? productData : []);
            setOrders(Array.isArray(orderData) ? orderData : []);

            setMessage("");
            setMessageType("");
        } catch (error) {
            setMessage(error.message);
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleSubmit = async (event) => {
        event.preventDefault();

        setMessage("");
        setMessageType("");

        const selectedProduct = products.find(
            product => product.id === Number(productId)
        );

        const requestedQuantity = Number(quantity);

        if (!selectedProduct) {
            setMessage("Please select a valid product.");
            setMessageType("error");
            return;
        }

        if (
            !Number.isInteger(requestedQuantity) ||
            requestedQuantity < 1
        ) {
            setMessage("Quantity must be a whole number greater than zero.");
            setMessageType("error");
            return;
        }

        if (requestedQuantity > Number(selectedProduct.quantity)) {
            setMessage("Requested quantity exceeds available stock.");
            setMessageType("error");
            return;
        }

        if (!destination.trim()) {
            setMessage("Please enter the delivery destination.");
            setMessageType("error");
            return;
        }

        try {
            setLoading(true);

            await apiRequest("/orders", {
                method: "POST",
                body: JSON.stringify({
                    product: {
                        id: Number(productId)
                    },
                    quantity: requestedQuantity,
                    destination: destination.trim()
                })
            });

            setMessage("Order created successfully!");
            setMessageType("success");

            setProductId("");
            setQuantity(1);
            setDestination("");

            await loadData();
        } catch (error) {
            setMessage(error.message);
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    const filteredOrders = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return [...orders]
            .filter(order => {
                const matchesSearch =
                    String(order.id).includes(normalizedSearch) ||
                    order.product?.name?.toLowerCase().includes(normalizedSearch) ||
                    order.destination?.toLowerCase().includes(normalizedSearch);

                const matchesStatus =
                    statusFilter === "ALL" ||
                    order.status?.toUpperCase() === statusFilter;

                return matchesSearch && matchesStatus;
            })
            .sort((a, b) => {
                if (!a.createdAt) return 1;
                if (!b.createdAt) return -1;

                return new Date(b.createdAt) - new Date(a.createdAt);
            });
    }, [orders, search, statusFilter]);

    const money = (value) =>
        `₹${Number(value || 0).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        })}`;

    const formatDate = (value) => {
        if (!value) return "-";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "-"
            : date.toLocaleString("en-IN");
    };

    const getStatusClass = (status) => (
        String(status || "")
            .toLowerCase()
            .replaceAll("_", "-")
    );

    return (
        <main className="products-section order-management">

            <div className="order-page-heading">
                <div>
                    <h1>My Orders</h1>
                    <p>Create orders and manage your order history.</p>
                </div>

                <button
                    type="button"
                    onClick={loadData}
                    disabled={loading}
                >
                    Refresh Orders
                </button>
            </div>

            <form className="product-form" onSubmit={handleSubmit}>
                <h2>Create New Order</h2>

                <label htmlFor="order-product">Select Product</label>

                <select
                    id="order-product"
                    value={productId}
                    onChange={event => setProductId(event.target.value)}
                    required
                >
                    <option value="">Select Product</option>

                    {products.map(product => (
                        <option
                            key={product.id}
                            value={product.id}
                            disabled={Number(product.quantity) <= 0}
                        >
                            {product.name} - {money(product.price)}
                            {" "} (Stock: {product.quantity})
                        </option>
                    ))}
                </select>

                <label htmlFor="order-quantity">Quantity</label>

                <input
                    id="order-quantity"
                    type="number"
                    min="1"
                    step="1"
                    value={quantity}
                    onChange={event => setQuantity(event.target.value)}
                    required
                />

                <label htmlFor="order-destination">Delivery Destination</label>

                <input
                    id="order-destination"
                    type="text"
                    maxLength="250"
                    value={destination}
                    onChange={event => setDestination(event.target.value)}
                    placeholder="Enter destination"
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Please wait..." : "Place Order"}
                </button>
            </form>

            {message && (
                <p
                    role="status"
                    className={messageType === "error"
                        ? "admin-error"
                        : "admin-success"}
                >
                    {message}
                </p>
            )}

            <section className="order-history-section">

                <div className="order-history-heading">
                    <div>
                        <h2>Order History</h2>
                        <p>
                            Showing {filteredOrders.length} of {orders.length} orders
                        </p>
                    </div>
                </div>

                <div className="order-history-filters">
                    <input
                        type="search"
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                        placeholder="Search order ID, product or destination..."
                    />

                    <select
                        value={statusFilter}
                        onChange={event => setStatusFilter(event.target.value)}
                    >
                        <option value="ALL">All Statuses</option>
                        <option value="PENDING">Pending</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="SHIPPED">Shipped</option>
                        <option value="IN_TRANSIT">In Transit</option>
                        <option value="DELIVERED">Delivered</option>
                        <option value="CANCELLED">Cancelled</option>
                    </select>
                </div>

                {loading && orders.length === 0 ? (
                    <p>Loading your orders...</p>
                ) : filteredOrders.length === 0 ? (
                    <div className="product-card">
                        <p>No matching orders found.</p>
                    </div>
                ) : (
                    <div className="admin-table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Product</th>
                                    <th>Quantity</th>
                                    <th>Total Price</th>
                                    <th>Destination</th>
                                    <th>Status</th>
                                    <th>Order Date</th>
                                    <th>Details</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredOrders.map(order => (
                                    <tr key={order.id}>
                                        <td>#{order.id}</td>
                                        <td>{order.product?.name || "-"}</td>
                                        <td>{order.quantity}</td>
                                        <td>{money(order.totalPrice)}</td>
                                        <td>{order.destination || "-"}</td>
                                        <td>
                                            <span className={`order-status ${getStatusClass(order.status)}`}>
                                                {order.status || "UNKNOWN"}
                                            </span>
                                        </td>
                                        <td>{formatDate(order.createdAt)}</td>
                                        <td>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedOrder(order)}
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

            </section>

            {selectedOrder && (
                <section className="product-card order-details-panel">
                    <h2>Order Details #{selectedOrder.id}</h2>

                    <p>
                        <strong>Product:</strong>{" "}
                        {selectedOrder.product?.name || "-"}
                    </p>

                    <p>
                        <strong>Quantity:</strong>{" "}
                        {selectedOrder.quantity}
                    </p>

                    <p>
                        <strong>Total Price:</strong>{" "}
                        {money(selectedOrder.totalPrice)}
                    </p>

                    <p>
                        <strong>Destination:</strong>{" "}
                        {selectedOrder.destination || "-"}
                    </p>

                    <p>
                        <strong>Status:</strong>{" "}
                        {selectedOrder.status}
                    </p>

                    <p>
                        <strong>Order Date:</strong>{" "}
                        {formatDate(selectedOrder.createdAt)}
                    </p>

                    <button
                        type="button"
                        onClick={() => setSelectedOrder(null)}
                    >
                        Close Details
                    </button>
                </section>
            )}

        </main>
    );
}

export default Orders;
