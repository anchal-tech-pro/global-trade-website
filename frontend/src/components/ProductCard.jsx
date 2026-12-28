
import React from "react";

function ProductCard({ product, onEdit, onDelete }) {
  if (!product) return null;

  return (
    <article className="product-card">
      <div className="product-image">
        <img
          src={product.image || "https://placehold.co/600x400?text=Product"}
          alt={product.name || "Product"}
        />
      </div>

      <div className="product-info">
        <span className="product-category">
          {product.category}
        </span>

        <h3>{product.name}</h3>

        <p>{product.description}</p>

        <div className="product-details">
          <span>{product.origin}</span>
          <span>{product.availability}</span>
        </div>

        <p><strong>Price:</strong> ₹{product.price}</p>
        <p><strong>Quantity:</strong> {product.quantity}</p>

        {(onEdit || onDelete) && (
          <div className="product-actions">
            {onEdit && (
              <button type="button" onClick={() => onEdit(product)}>
                Edit
              </button>
            )}

            {onDelete && (
              <button type="button" onClick={() => onDelete(product.id)}>
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export default ProductCard;
