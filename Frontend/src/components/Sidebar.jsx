export default function Sidebar({ page, setPage, onLogout, user, isAdmin }) {
  return (
    <aside className="sidebar">
      <div className="logo">SupplyData</div>

      {user && (
        <div className="user-info">
          <span className="user-name">{user.full_name || user.username}</span>
          <span className={`role-badge ${isAdmin ? "admin" : "user"}`}>
            {isAdmin ? "Admin" : "User"}
          </span>
        </div>
      )}

      <button
        className={`nav-item ${page === "dashboard" ? "active" : ""}`}
        onClick={() => setPage("dashboard")}
      >
        Dashboard
      </button>

      <button
        className={`nav-item ${page === "orders" ? "active" : ""}`}
        onClick={() => setPage("orders")}
      >
        Orders
      </button>

      <button
        className={`nav-item ${page === "shipments" ? "active" : ""}`}
        onClick={() => setPage("shipments")}
      >
        Shipments
      </button>

      <button
        className={`nav-item ${page === "vehicles" ? "active" : ""}`}
        onClick={() => setPage("vehicles")}
      >
        Vehicles
      </button>

      <button
        className={`nav-item ${page === "warehouse" ? "active" : ""}`}
        onClick={() => setPage("warehouse")}
      >
        Warehouses
      </button>

      {isAdmin && (
        <>
          <div className="nav-section">Admin</div>

          <button
            className={`nav-item ${page === "products" ? "active" : ""}`}
            onClick={() => setPage("products")}
          >
            Products
          </button>

          <button
            className={`nav-item ${page === "inventory" ? "active" : ""}`}
            onClick={() => setPage("inventory")}
          >
            Inventory
          </button>

          <button
            className={`nav-item ${page === "agents" ? "active" : ""}`}
            onClick={() => setPage("agents")}
          >
            AI Agents
          </button>
        </>
      )}

      <div style={{ flex: 1 }}></div>

      <button className="nav-item logout-btn" onClick={onLogout}>
        Logout
      </button>
    </aside>
  );
}
