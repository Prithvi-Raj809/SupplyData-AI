import { useEffect, useState } from "react";

import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Inventory from "./pages/Inventory";
import Orders from "./pages/Orders";
import Vehicles from "./pages/Vehicles";
import Shipments from "./pages/Shipment";
import Agents from "./pages/Agents";
import Warehouses from "./pages/warehouse";
import { api } from "./lib/api";

function App() {
  const [page, setPage] = useState("dashboard");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    api
      .getMe()
      .then((me) => {
        setUser(me);
        localStorage.setItem("role", me.role);
        localStorage.setItem("username", me.username);
        localStorage.setItem("full_name", me.full_name);
      })
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("username");
        localStorage.removeItem("full_name");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("username");
    localStorage.removeItem("full_name");
    setUser(null);
    setPage("dashboard");
  };

  if (loading) {
    return (
      <div className="login-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const isAdmin = user.role === "admin";

  return (
    <div className="app">
      <Sidebar
        page={page}
        setPage={setPage}
        onLogout={handleLogout}
        user={user}
        isAdmin={isAdmin}
      />

      <main className="main">
        {page === "dashboard" && <Dashboard />}
        {page === "products" && <Products isAdmin={isAdmin} />}
        {page === "inventory" && <Inventory isAdmin={isAdmin} />}
        {page === "orders" && <Orders />}
        {page === "vehicles" && <Vehicles isAdmin={isAdmin} />}
        {page === "shipments" && <Shipments />}
        {page === "agents" && <Agents />}
        {page === "warehouse" && <Warehouses isAdmin={isAdmin} />}
      </main>
    </div>
  );
}

export default App;
