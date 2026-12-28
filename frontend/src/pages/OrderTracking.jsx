
import React, { useState } from "react";
import "../styles/OrderTracking.css";

function OrderTracking() {
  const [orderId, setOrderId] = useState("");
  const [tracking, setTracking] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const searchOrder = async (event) => {
    event.preventDefault();

    setMessage("");
    setTracking([]);
    setLoading(true);

    const token = localStorage.getItem("authToken");

    if (!token) {
      setMessage("Please login first.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/tracking/${orderId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to find tracking details."
        );
      }

      if (data.length === 0) {
        setMessage(
          "Tracking updates are not available for this order yet."
        );
      } else {
        setTracking(data);
      }

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const latestTracking =
    tracking.length > 0
      ? tracking[tracking.length - 1]
      : null;

  return (
    <main className="tracking-page">

      <div className="tracking-header">
        <span className="tracking-label">
          GLOBAL TRADE LOGISTICS
        </span>

        <h1>Track Your Shipment</h1>

        <p>
          Check your order status and shipment updates.
        </p>
      </div>

      <form
        className="tracking-search"
        onSubmit={searchOrder}
      >
        <input
          type="number"
          min="1"
          placeholder="Enter your Order ID"
          value={orderId}
          onChange={(event) =>
            setOrderId(event.target.value)
          }
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Searching..." : "Track Order"}
        </button>
      </form>

      {message && (
        <p className="tracking-message" role="status">
          {message}
        </p>
      )}

      {latestTracking && (
        <section className="tracking-result">

          <div className="tracking-summary">
            <div>
              <span>Order ID</span>
              <h2>#{latestTracking.orderId}</h2>
            </div>

            <div>
              <span>Current Status</span>
              <h2>{latestTracking.status.replaceAll("_", " ")}</h2>
            </div>

            <div>
              <span>Current Location</span>
              <h2>{latestTracking.location}</h2>
            </div>

            <div>
              <span>Estimated Delivery</span>
              <h2>
                {latestTracking.estimatedDelivery || "Not available"}
              </h2>
            </div>
          </div>

          <h2 className="history-title">
            Shipment Tracking History
          </h2>

          <div className="tracking-timeline">

            {tracking.map((item) => (
              <article
                className="timeline-item"
                key={item.id}
              >
                <div className="timeline-dot"></div>

                <div className="timeline-content">

                  <h3>
                    {item.status.replaceAll("_", " ")}
                  </h3>

                  <p>
                    <strong>Location:</strong> {item.location}
                  </p>

                  <p>
                    <strong>Updated:</strong>{" "}
                    {new Date(item.updatedAt).toLocaleString()}
                  </p>

                </div>
              </article>
            ))}

          </div>
        </section>
      )}

    </main>
  );
}

export default OrderTracking;
