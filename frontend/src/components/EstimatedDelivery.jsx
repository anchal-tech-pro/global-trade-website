import "../styles/EstimatedDelivery.css";
import React from "react";

function EstimatedDelivery({ estimatedDelivery, actualDelivery, status }) {
    const delivered = status?.toUpperCase() === "DELIVERED";

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    };

    return (
        <div className="estimated-delivery">
            <h3>Delivery Information</h3>

            <div className="delivery-date">
                <span>
                    {delivered ? "Delivered On" : "Expected Delivery"}
                </span>

                <strong>
                    {delivered
                        ? formatDate(actualDelivery)
                        : formatDate(estimatedDelivery)}
                </strong>
            </div>

            {delivered && (
                <p className="delivery-success">
                    Your order has been delivered successfully.
                </p>
            )}

            {!delivered && status?.toUpperCase() === "CANCELLED" && (
                <p className="delivery-cancelled">
                    This order has been cancelled.
                </p>
            )}
        </div>
    );
}

export default EstimatedDelivery;
