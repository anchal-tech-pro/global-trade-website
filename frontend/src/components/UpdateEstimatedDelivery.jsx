
import React, { useState } from "react";
import "../styles/UpdateEstimatedDelivery.css";

function UpdateEstimatedDelivery({
    orderId,
    currentDate,
    currentStatus,
    currentLocation,
    onUpdated
}) {
    const [date, setDate] = useState(
        currentDate ? currentDate.substring(0, 10) : ""
    );

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const updateETA = async () => {
        if (!date) {
            setMessage("Please select a delivery date.");
            return;
        }

        const selectedDate = new Date(`${date}T00:00:00`);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
            setMessage("Delivery date cannot be in the past.");
            return;
        }

        try {
            setLoading(true);
            setMessage("");

            const token = localStorage.getItem("authToken");

            const response = await fetch(
                `http://localhost:8080/api/tracking/${orderId}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        status: currentStatus,
                        location: currentLocation,
                        estimatedDelivery: date
                    })
                }
            );

            if (!response.ok) {
                throw new Error("Unable to update delivery date.");
            }

            setMessage("Estimated delivery updated successfully.");

            if (onUpdated) {
                onUpdated(date);
            }
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="update-eta">
            <h3>Update Estimated Delivery</h3>

            <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
            />

            <button
                type="button"
                onClick={updateETA}
                disabled={loading}
            >
                {loading ? "Updating..." : "Update ETA"}
            </button>

            {message && <p role="status">{message}</p>}
        </div>
    );
}

export default UpdateEstimatedDelivery;
