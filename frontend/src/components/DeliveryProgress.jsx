import "../styles/DeliveryProgress.css";

import React from "react";

const steps = [
    "PENDING",
    "CONFIRMED",
    "SHIPPED",
    "IN_TRANSIT",
    "DELIVERED"
];

function DeliveryProgress({ status }) {
    const currentStatus = (status || "PENDING").toUpperCase();

    const currentIndex = steps.indexOf(currentStatus);

    return (
        <div className="delivery-progress">
            <h3>Shipment Progress</h3>

            {currentStatus === "CANCELLED" ? (
                <p className="cancelled">Order Cancelled</p>
            ) : (
                <div className="progress-steps">
                    {steps.map((step, index) => (
                        <div
                            key={step}
                            className={
                                index <= currentIndex
                                    ? "progress-step completed"
                                    : "progress-step"
                            }
                        >
                            <span className="step-circle">
                                {index <= currentIndex ? "✓" : index + 1}
                            </span>

                            <span className="step-label">
                                {step.replace("_", " ")}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default DeliveryProgress;
