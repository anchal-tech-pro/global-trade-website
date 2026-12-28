import "../styles/MonthlyReports.css";
import React, { useEffect, useState } from "react";

const API = "http://localhost:8080/api/admin/reports";

function MonthlyReports() {
    const [year, setYear] = useState(new Date().getFullYear());
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchReports = async () => {
        setLoading(true);
        setError("");

        try {
            const token = localStorage.getItem("authToken");

            const response = await fetch(
                `${API}/monthly-summary?year=${year}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Unable to load monthly reports");
            }

            const data = await response.json();
            setReports(data.monthlyReports || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, [year]);

    const totalOrders = reports.reduce(
        (sum, item) => sum + item.totalOrders, 0
    );

    const totalRevenue = reports.reduce(
        (sum, item) => sum + item.totalRevenue, 0
    );

    const totalQuantity = reports.reduce(
        (sum, item) => sum + item.totalQuantity, 0
    );

    return (
        <div className="monthly-reports">
            <h1>Monthly Import / Export Reports</h1>

            <label htmlFor="reportYear">Select Year:</label>

            <select
                id="reportYear"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
            >
                {Array.from(
                    { length: 6 },
                    (_, i) => new Date().getFullYear() - i
                ).map((item) => (
                    <option key={item} value={item}>
                        {item}
                    </option>
                ))}
            </select>

            {loading && <p>Loading reports...</p>}
            {error && <p role="alert">{error}</p>}

            {!loading && !error && (
                <>
                    <div className="report-summary">
                        <div>
                            <h3>Total Orders</h3>
                            <p>{totalOrders}</p>
                        </div>

                        <div>
                            <h3>Total Revenue</h3>
                            <p>₹{totalRevenue.toFixed(2)}</p>
                        </div>

                        <div>
                            <h3>Total Quantity</h3>
                            <p>{totalQuantity}</p>
                        </div>
                    </div>

                    <h2>Monthly Details</h2>

                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Month</th>
                                    <th>Orders</th>
                                    <th>Revenue</th>
                                    <th>Quantity</th>
                                </tr>
                            </thead>

                            <tbody>
                                {reports.map((item) => (
                                    <tr key={item.month}>
                                        <td>{item.month}</td>
                                        <td>{item.totalOrders}</td>
                                        <td>
                                            ₹{Number(
                                                item.totalRevenue
                                            ).toFixed(2)}
                                        </td>
                                        <td>{item.totalQuantity}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
}

export default MonthlyReports;
