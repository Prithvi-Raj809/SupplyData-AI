import { useEffect, useState } from "react";
import { api } from "../lib/api";

const emptyInventory = {
  warehouse_id: "",
  product_id: "",
  quantity: "",
};

export default function Inventory({ isAdmin }) {
  const [items, setItems] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyInventory);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = () => {
    api.getInventory().then(setItems).catch(console.error);
    api.getWarehouses().then(setWarehouses).catch(console.error);
    api.getProducts().then(setProducts).catch(console.error);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const getWarehouseName = (id) => {
    const w = warehouses.find((wh) => wh.id === id);
    return w ? `${w.name} (${w.code})` : id;
  };

  const getProductName = (id) => {
    const p = products.find((pr) => pr.id === id);
    return p ? p.name : id;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await api.createInventory({
        warehouse_id: parseInt(form.warehouse_id, 10),
        product_id: parseInt(form.product_id, 10),
        quantity: parseInt(form.quantity, 10),
      });

      setSuccess("Inventory record added successfully");
      setForm(emptyInventory);
      setShowForm(false);
      loadData();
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
            <h1>Inventory</h1>
            <p>{isAdmin ? "Manage warehouse stock" : "Warehouse stock levels"}</p>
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
              {showForm ? "Cancel" : "+ Add Inventory"}
            </button>
          )}
        </div>
      </div>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      {isAdmin && showForm && (
        <div className="card">
          <h2>Add Inventory Stock</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Warehouse</label>
                <select
                  name="warehouse_id"
                  value={form.warehouse_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select warehouse</option>
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.code})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Product</label>
                <select
                  name="product_id"
                  value={form.product_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select product</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input
                  type="number"
                  name="quantity"
                  value={form.quantity}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>
            </div>
            <button className="btn btn-primary" disabled={loading}>
              {loading ? "Saving..." : "Save Inventory"}
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Warehouse</th>
              <th>Product</th>
              <th>Available</th>
              <th>Reserved</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td>{getWarehouseName(i.warehouse_id)}</td>
                <td>{getProductName(i.product_id)}</td>
                <td>{i.available_quantity}</td>
                <td>{i.reserved_quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
