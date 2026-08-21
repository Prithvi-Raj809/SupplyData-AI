import { useEffect, useState } from "react";
import { api } from "../lib/api";

export default function Dashboard() {
  const [stats, setStats] = useState({});

  useEffect(() => {
    api.getStats().then(setStats).catch(console.error);
  }, []);

  return (
    <>
      <div className="page-header">
        <h1>SupplyData Dashboard</h1>
        <p>AI Powered Supply Chain</p>
      </div>

      <div className="stats-grid">
        <Stat title="Products" value={stats.products} />
        <Stat title="Warehouses" value={stats.warehouses} />
        <Stat title="Orders" value={stats.orders} />
        <Stat title="Vehicles" value={stats.vehicles} />
        <Stat title="Shipments" value={stats.shipments} />
        <Stat title="Inventory" value={stats.inventory} />
      </div>
    </>
  );
}

function Stat({ title, value }) {
  return (
    <div className="stat-card">
      <div className="label">{title}</div>
      <div className="value">{value ?? 0}</div>
    </div>
  );
}