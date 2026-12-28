
import React from "react";

function AdminDashboard() {
  const stats = [
    { title: "Total Products", value: "8", icon: "📦" },
    { title: "Total Orders", value: "0", icon: "🛒" },
    { title: "Total Customers", value: "0", icon: "👥" },
    { title: "Pending Orders", value: "0", icon: "⏳" }
  ];

  return (
    <div style={{ padding: "30px" }}>
      <h1>Admin Dashboard</h1>
      <p>Welcome to Global Trade Admin Panel</p>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "20px",
        marginTop: "30px"
      }}>
        {stats.map((item) => (
          <div
            key={item.title}
            style={{
              padding: "25px",
              borderRadius: "12px",
              background: "#ffffff",
              border: "1px solid #dddddd"
            }}
          >
            <h2>{item.icon} {item.title}</h2>
            <h1>{item.value}</h1>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminDashboard;
