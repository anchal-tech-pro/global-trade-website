
import React, { useEffect, useMemo, useState } from "react";
import ProductCard from "../components/ProductCard.jsx";

const API_URL = "http://localhost:8080/api/products";

function Products() {
  const [products, setProducts] = useState([]);
  const [showProducts, setShowProducts] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    category: "",
    description: "",
    price: "",
    quantity: "",
    originCountry: "India",
  });

  const getToken = () => localStorage.getItem("authToken");

  // Fetch all products from backend
  const fetchProducts = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();

      const productList = Array.isArray(data)
        ? data
        : Array.isArray(data.value)
        ? data.value
        : Array.isArray(data.content)
        ? data.content
        : [];

      setProducts(productList);
    } catch (err) {
      setError(err.message);
      console.error("Product loading error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Handle form input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Reset product form
  const resetForm = () => {
    setForm({
      name: "",
      category: "",
      description: "",
      price: "",
      quantity: "",
      originCountry: "India",
    });

    setEditingId(null);
  };

  // Add or update product
  const handleSubmit = async (event) => {
    event.preventDefault();

    const token = getToken();

    if (!token) {
      setError("Please login first.");
      return;
    }

    setError("");
    setMessage("");

    try {
      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...form,
            price: Number(form.price),
            quantity: Number(form.quantity),
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          response.status === 403
            ? "Only ADMIN can manage products."
            : `Request failed: ${response.status}`
        );
      }

      setMessage("Product saved successfully!");
      resetForm();
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  // Edit product
  const handleEdit = (product) => {
    setEditingId(product.id);

    setForm({
      name: product.name || "",
      category: product.category || "",
      description: product.description || "",
      price: product.price ?? "",
      quantity: product.quantity ?? "",
      originCountry: product.originCountry || "India",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete product
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;

    const token = getToken();

    if (!token) {
      setError("Please login first.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(
          response.status === 403
            ? "Only ADMIN can delete products."
            : `Delete failed: ${response.status}`
        );
      }

      setMessage("Product deleted successfully!");
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  // Dynamic categories
  const categories = useMemo(() => {
    const unique = [
      ...new Set(
        products.map((product) => product.category).filter(Boolean)
      ),
    ];

    return ["All", ...unique];
  }, [products]);

  // Search and category filtering
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const text = search.trim().toLowerCase();

      const matchesSearch =
        (product.name || "").toLowerCase().includes(text) ||
        (product.category || "").toLowerCase().includes(text);

      const matchesCategory =
        category === "All" || product.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  return (
    <main>
      {/* Product Hero Section */}
      <section className="hero">
        <div className="container hero-content">
          <p className="hero-subtitle">
            OUR PRODUCT COLLECTION
          </p>

          <h1>
            Explore Our <span>Products</span>
          </h1>

          <p className="hero-description">
            Discover quality products for international trade.
          </p>
        </div>
      </section>

      {/* Product Management Section */}
      <section className="section products-section">
        <div className="container">

          <h2 className="section-title">
            {editingId ? "Update Product" : "Add New Product"}
          </h2>

          <form onSubmit={handleSubmit} className="product-form">

            <input
              name="name"
              placeholder="Product Name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <input
              name="category"
              placeholder="Category"
              value={form.category}
              onChange={handleChange}
              required
            />

            <textarea
              name="description"
              placeholder="Description"
              value={form.description}
              onChange={handleChange}
            />

            <input
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Price"
              value={form.price}
              onChange={handleChange}
              required
            />

            <input
              name="quantity"
              type="number"
              min="0"
              placeholder="Quantity"
              value={form.quantity}
              onChange={handleChange}
              required
            />

            <input
              name="originCountry"
              placeholder="Origin Country"
              value={form.originCountry}
              onChange={handleChange}
              required
            />

            <button type="submit">
              {editingId ? "Update Product" : "Add Product"}
            </button>

            {editingId && (
              <button type="button" onClick={resetForm}>
                Cancel Edit
              </button>
            )}

          </form>

          {message && <p>{message}</p>}

          {error && (
            <p style={{ color: "red" }}>{error}</p>
          )}

          {/* Clickable Our Products Heading */}
          <h2
            className="section-title"
            onClick={() => setShowProducts(!showProducts)}
            style={{ cursor: "pointer" }}
          >
            Our Products {showProducts ? "▲" : "▼"}
          </h2>

          {/* Products are visible only when heading is clicked */}
          {showProducts && (
            <>

              {/* Search Products */}
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="product-search"
              />

              {/* Category Filter */}
              <div className="category-filter">
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={
                      category === item ? "active-category" : ""
                    }
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>

              {/* Product Loading and Display */}
              {loading ? (
                <p>Loading products...</p>
              ) : error && products.length === 0 ? (
                <p>{error}</p>
              ) : (
                <>
                  <p>
                    Showing {filteredProducts.length} of{" "}
                    {products.length} products
                  </p>

                  <div className="product-grid">

                    {filteredProducts.length > 0 ? (
                      filteredProducts.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={{
                            ...product,
                            origin:
                              product.originCountry || "India",
                            availability:
                              product.quantity > 0
                                ? "Available"
                                : "Out of Stock",
                          }}
                          onEdit={handleEdit}
                          onDelete={handleDelete}
                        />
                      ))
                    ) : (
                      <p>No products found.</p>
                    )}

                  </div>
                </>
              )}

            </>
          )}

        </div>
      </section>
    </main>
  );
}

export default Products;
