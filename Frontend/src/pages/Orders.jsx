import { useEffect, useState } from "react";
import { api } from "../lib/api";

export default function Orders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.getOrders().then(setOrders).catch(console.error);
  }, []);

  const badgeClass = (status) => {
    switch (status) {
      case "DELIVERED":
        return "badge badge-success";

      case "SHIPPED":
      case "READY_FOR_SHIPMENT":
        return "badge badge-info";

      case "RESERVED":
        return "badge badge-warning";

      case "CANCELLED":
        return "badge badge-danger";

      default:
        return "badge badge-neutral";
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Orders</h1>
        <p>Customer Orders</p>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Total Amount</th>
              <th>Items</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>{order.id}</td>

                <td>{order.customer_name}</td>

                <td>₹{order.total_amount.toLocaleString()}</td>

                <td>{order.items.length}</td>

                <td>
                  <span className={badgeClass(order.status)}>
                    {order.status}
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