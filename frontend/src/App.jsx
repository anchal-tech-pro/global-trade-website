
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import MainLayout from "./layouts/MainLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Products from "./pages/Products.jsx";
import Contact from "./pages/Contact.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

import Dashboard from "./pages/Dashboard.jsx";
import Orders from "./pages/Orders.jsx";
import OrderTracking from "./pages/OrderTracking.jsx";

// Correct full Admin Dashboard component
import AdminDashboard from "./pages/AdminDashboard.jsx";

import MonthlyReports from "./pages/MonthlyReports.jsx";

import "./App.css";
import "./styles/Responsive.css";

function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>

          {/* Public Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/products" element={<Products />} />
          <Route path="/contact" element={<Contact />} />

          {/* Authentication */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Customer Pages */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/tracking" element={<OrderTracking />} />

          {/* Admin Protected Pages */}
          <Route
            element={<ProtectedRoute allowedRoles={["ADMIN"]} />}
          >
            <Route
              path="/admin"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/reports"
              element={<MonthlyReports />}
            />
          </Route>

        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}

export default App;
