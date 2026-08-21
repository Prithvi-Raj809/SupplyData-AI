import { useEffect, useState } from "react";
import { api } from "../lib/api";

export default function Shipments() {
  const [shipments, setShipments] = useState([]);

  useEffect(() => {
    api.getShipments().then(setShipments).catch(console.error);
  }, []);

  return (
    <>
      <div className="page-header">
        <h1>Shipments</h1>
        <p>Shipment Tracking</p>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Order</th>
              <th>Vehicle ID</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {shipments.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{s.order_id}</td>
                <td>{s.vehicle_id}</td>
                <td>
                  <span className="badge badge-info">
                    {s.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}