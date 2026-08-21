const BASE = "http://127.0.0.1:8000";

async function request(path, options = {}) {
  const token = localStorage.getItem("token");

  const res = await fetch(`${BASE}${path}`, {
    headers: {"Content-Type": "application/json", 
      ...(token && {Authorization: `Bearer ${token}`,}), 
      ...options.headers,},...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({
      detail: res.statusText,
    }));

  const detail=err.detail

  const message = Array.isArray(detail)
  ? detail
      .map((d) => `${d.loc.join(".")} : ${d.msg}`)
      .join("\n")
  : detail || "Request Failed";
    throw new Error(message);
  }

  return res.json();
}

export const api = {
  login: (username, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  register: (data) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  adminRegister: (data) =>
    request("/auth/admin/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getMe: () => request("/auth/me"),

  getStats: () => request("/dashboard/stats"),

  getProducts: () => request("/products/"),
  createProduct: (data) =>
    request("/products/", {
      method: "POST",
      body: JSON.stringify(data),
    }),
    updateProduct: (productId, data) =>
    request(`/products/${productId}`, {
        method: "PUT",
        body: JSON.stringify(data),
    }),

deleteProduct: (productId) =>
    request(`/products/${productId}`, {
        method: "DELETE",
    }),

  getInventory: () => request("/inventory/"),
  createInventory: (data) =>
    request("/inventory/", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateInventory: (InventoryId, data) =>
    request(`/inventory/${InventoryId}`, {
        method: "PUT",
        body: JSON.stringify(data),
    }),

  deleteInventory: (InventoryId) =>
    request(`/inventory/${InventoryId}`, {
        method: "DELETE",
    }),

  getWarehouses: () => request("/warehouses/"),
  createWarehouse: (data) =>
    request("/warehouses/", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateWarehouse: (warehouseId, data) =>
    request(`/warehouses/${warehouseId}`, {
        method: "PUT",
        body: JSON.stringify(data),
    }),

  deleteWarehouse: (warehouseId) =>
    request(`/warehouses/${warehouseId}`, {
        method: "DELETE",
    }),

  getOrders: () => request("/orders/"),
  createOrder: (data) =>
    request("/orders/", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateOrder: (orderId, data) =>
    request(`/orders/${orderId}`, {
        method: "PUT",
        body: JSON.stringify(data),
    }),

  deleteOrder: (orderId) =>
    request(`/orders/${orderId}`, {
        method: "DELETE",
    }),


  getShipments: () => request("/shipments/"),

  getVehicles: () => request("/vehicles/"),
  createVehicle: (data) =>
    request("/vehicles/", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateVehicle: (vehicleId, data) =>
    request(`/vehicles/${vehicleId}`, {
        method: "PUT",
        body: JSON.stringify(data),
    }),
  deleteVehicle: (vehicleId) =>
    request(`/vehicles/${vehicleId}`, {
        method: "DELETE",
    }),

  getVehicleTracking: (vehicleId) =>
    request(`/vehicles/${vehicleId}/tracking`),

  getAgentLogs: () => request("/agents/logs"),

  
  fulfillOrder: (orderId) =>
    request(`/agents/fulfill/${orderId}`, {
      method: "POST",
    }),
};
