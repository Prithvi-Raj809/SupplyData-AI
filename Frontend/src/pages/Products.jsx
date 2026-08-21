import { useEffect, useState } from "react";
import { api } from "../lib/api";

const emptyProduct = {
  sku: "",
  name: "",
  description: "",
  category: "",
  price: "",
  weight: "",
};

export default function Products({ isAdmin }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadProducts = () => {
    api.getProducts().then(setProducts).catch(console.error);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await api.createProduct({
        sku: form.sku,
        name: form.name,
        description: form.description || null,
        category: form.category,
        price: parseFloat(form.price),
        weight: parseFloat(form.weight),
      });

      setSuccess("Product added successfully");
      setForm(emptyProduct);
      setShowForm(false);
      loadProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h1>Products</h1>
            <p>{isAdmin ? "Manage product catalog" : "Available products"}</p>
          </div>
          {isAdmin && (
            <button
              className="btn btn-primary"
              onClick={() => {
                setShowForm(!showForm);
                setError("");
                setSuccess("");
              }}
            >
              {showForm ? "Cancel" : "+ Add Product"}
            </button>
          )}
        </div>
      </div>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      {isAdmin && showForm && (
        <div className="card">
          <h2>Add New Product</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>SKU</label>
                <input name="sku" value={form.sku} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Name</label>
                <input name="name" value={form.name} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <input
                name="description"
                value={form.description}
                onChange={handleChange}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Category</label>
                <input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Weight (kg)</label>
                <input
                  type="number"
                  step="0.01"
                  name="weight"
                  value={form.weight}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <button className="btn btn-primary" disabled={loading}>
              {loading ? "Saving..." : "Save Product"}
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.sku}</td>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>₹{p.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
