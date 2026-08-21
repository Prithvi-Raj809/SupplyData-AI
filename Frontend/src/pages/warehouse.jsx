import { useEffect, useState } from "react";
import { api } from "../lib/api";

const emptyWarehouse = {
  name: "",
  code: "",
  city: "",
  state: "",
  country: "",
  latitude: "",
  longitude: "",
  capacity: "",
};

function getWarehouseStats(warehouseId, inventory) {
  const items = inventory.filter((i) => i.warehouse_id === warehouseId);
  const totalStock = items.reduce((sum, i) => sum + i.quantity, 0);
  const availableStock = items.reduce((sum, i) => sum + i.available_quantity, 0);
  const reservedStock = items.reduce((sum, i) => sum + i.reserved_quantity, 0);
  return { itemCount: items.length, totalStock, availableStock, reservedStock, items };
}

export default function Warehouses({ isAdmin }) {
  const [warehouses, setWarehouses] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyWarehouse);
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = () => {
    api.getWarehouses().then(setWarehouses).catch(console.error);
    api.getInventory().then(setInventory).catch(console.error);
    api.getProducts().then(setProducts).catch(console.error);
  };

  useEffect(() => {
    loadData();
  }, []);

  const getProductName = (id) => {
    const p = products.find((pr) => pr.id === id);
    return p ? `${p.name} (${p.sku})` : `Product #${id}`;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await api.createWarehouse({
        name: form.name,
        code: form.code,
        city: form.city,
        state: form.state,
        country: form.country,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        capacity: parseInt(form.capacity, 10),
      });

      setSuccess("Warehouse added successfully");
      setForm(emptyWarehouse);
      setShowForm(false);
      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleDetails = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h1>Warehouses</h1>
            <p>
              {isAdmin
                ? "Manage warehouse locations and view stock levels"
                : "View warehouse locations, capacity, and inventory details"}
            </p>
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
              {showForm ? "Cancel" : "+ Add Warehouse"}
            </button>
          )}
        </div>
      </div>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      {isAdmin && showForm && (
        <div className="card">
          <h2>Add New Warehouse</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Name</label>
                <input name="name" value={form.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Code</label>
                <input name="code" value={form.code} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input name="city" value={form.city} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>State</label>
                <input name="state" value={form.state} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Country</label>
                <input
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Latitude</label>
                <input
                  type="number"
                  step="any"
                  name="latitude"
                  value={form.latitude}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Longitude</label>
                <input
                  type="number"
                  step="any"
                  name="longitude"
                  value={form.longitude}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Capacity</label>
                <input
                  type="number"
                  name="capacity"
                  value={form.capacity}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <button className="btn btn-primary" disabled={loading}>
              {loading ? "Saving..." : "Save Warehouse"}
            </button>
          </form>
        </div>
      )}

      <div className="warehouse-grid">
        {warehouses.map((w) => {
          const stats = getWarehouseStats(w.id, inventory);
          const utilization =
            w.capacity > 0 ? Math.round((stats.totalStock / w.capacity) * 100) : 0;
          const isExpanded = expandedId === w.id;

          return (
            <div key={w.id} className="card warehouse-card">
              <div className="warehouse-card-header">
                <div>
                  <span className="warehouse-code">{w.code}</span>
                  <h2>{w.name}</h2>
                  <p className="warehouse-location">
                    {w.city}, {w.state}, {w.country}
                  </p>
                </div>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => toggleDetails(w.id)}
                >
                  {isExpanded ? "Hide Details" : "View Details"}
                </button>
              </div>

              <div className="warehouse-stats-row">
                <div className="warehouse-stat">
                  <span className="stat-label">Capacity</span>
                  <span className="stat-value">{w.capacity.toLocaleString()} units</span>
                </div>
                <div className="warehouse-stat">
                  <span className="stat-label">Total Stock</span>
                  <span className="stat-value">{stats.totalStock.toLocaleString()}</span>
                </div>
                <div className="warehouse-stat">
                  <span className="stat-label">Available</span>
                  <span className="stat-value success-text">{stats.availableStock.toLocaleString()}</span>
                </div>
                <div className="warehouse-stat">
                  <span className="stat-label">Reserved</span>
                  <span className="stat-value warning-text">{stats.reservedStock.toLocaleString()}</span>
                </div>
                <div className="warehouse-stat">
                  <span className="stat-label">Utilization</span>
                  <span className="stat-value">{utilization}%</span>
                </div>
              </div>

              {isExpanded && (
                <div className="warehouse-details">
                  <div className="detail-section">
                    <h3>Location Details</h3>
                    <div className="detail-grid">
                      <div className="detail-item">
                        <span className="detail-label">City</span>
                        <span>{w.city}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">State</span>
                        <span>{w.state}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Country</span>
                        <span>{w.country}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Latitude</span>
                        <span>{w.latitude}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Longitude</span>
                        <span>{w.longitude}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Coordinates</span>
                        <span>
                          {w.latitude}, {w.longitude}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="detail-section">
                    <h3>Inventory ({stats.itemCount} products)</h3>
                    {stats.items.length === 0 ? (
                      <p className="text-muted">No inventory stored at this warehouse.</p>
                    ) : (
                      <table className="warehouse-inventory-table">
                        <thead>
                          <tr>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Available</th>
                            <th>Reserved</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.items.map((item) => (
                            <tr key={item.id}>
                              <td>{getProductName(item.product_id)}</td>
                              <td>{item.quantity}</td>
                              <td>{item.available_quantity}</td>
                              <td>{item.reserved_quantity}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {warehouses.length === 0 && (
        <div className="card">
          <p className="text-muted">No warehouses found.</p>
        </div>
      )}
    </>
  );
}
