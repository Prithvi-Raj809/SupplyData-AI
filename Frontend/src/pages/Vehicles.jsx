import { useEffect, useState } from "react";
import { api } from "../lib/api";
import VehicleTrackingModal from "../components/VehicleTrackingModel";

const emptyVehicle = {
  vehicle_number: "",
  driver_name: "",
  capacity: "",
  driver_phone: "",
  fastag_balance: "",
  fuel: "",
  speed: "",
  destination: "",
  distance_left: "",
  eta: "",
  cargo: "",
  latitude: "",
  longitude: "",
  status: "",
};

export default function Vehicles({ isAdmin }) {
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const [form, setForm] = useState(emptyVehicle);

  const [showForm, setShowForm] = useState(false);

  const [editingVehicleId, setEditingVehicleId] = useState(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  // -----------------------------------
  // GET ALL VEHICLES
  // -----------------------------------

  const loadVehicles = () => {
    api
      .getVehicles()
      .then(setVehicles)
      .catch((err) => {
        console.error(err);
        setError(err.message || "Failed to load vehicles");
      });
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  // -----------------------------------
  // HANDLE INPUT CHANGE
  // -----------------------------------

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // -----------------------------------
  // EDIT VEHICLE
  // -----------------------------------

  const handleEdit = (vehicle) => {
    setEditingVehicleId(vehicle.id);

    setForm({
      vehicle_number: vehicle.vehicle_number || "",
      driver_name: vehicle.driver_name || "",
      capacity: vehicle.capacity ?? "",
      driver_phone: vehicle.driver_phone || "",
      fastag_balance: vehicle.fastag_balance ?? "",
      fuel: vehicle.fuel ?? "",
      speed: vehicle.speed ?? "",
      destination: vehicle.destination || "",
      distance_left: vehicle.distance_left ?? "",
      eta: vehicle.eta || "",
      cargo: vehicle.cargo || "",
      latitude: vehicle.latitude ?? "",
      longitude: vehicle.longitude ?? "",
      status: vehicle.status || "",
    });

    setShowForm(true);

    setError("");
    setSuccess("");
  };

  // -----------------------------------
  // DELETE VEHICLE
  // -----------------------------------

  const handleDelete = async (vehicleId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this vehicle?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.deleteVehicle(vehicleId);

      setSuccess("Vehicle deleted successfully");

      // Reload vehicles from database
      loadVehicles();
    } catch (err) {
      setError(err.message || "Failed to delete vehicle");
    }
  };

  // -----------------------------------
  // CREATE / UPDATE VEHICLE
  // -----------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    // Prepare data for backend
    const data = {
      vehicle_number: form.vehicle_number.trim(),

      driver_name: form.driver_name.trim(),

      driver_phone: form.driver_phone.trim(),

      capacity: parseInt(form.capacity, 10),

      fastag_balance: parseFloat(form.fastag_balance),

      fuel: parseInt(form.fuel, 10),

      speed: parseInt(form.speed, 10),

      destination: form.destination.trim(),

      distance_left: parseFloat(form.distance_left),

      eta: form.eta.trim(),

      cargo: form.cargo.trim(),

      latitude: parseFloat(form.latitude),

      longitude: parseFloat(form.longitude),

      status: form.status,
    };

    try {
      // -----------------------------------
      // UPDATE
      // -----------------------------------

      if (editingVehicleId !== null) {
        await api.updateVehicle(editingVehicleId, data);

        setSuccess("Vehicle updated successfully");
      }

      // -----------------------------------
      // CREATE
      // -----------------------------------

      else {
        await api.createVehicle(data);

        setSuccess("Vehicle added successfully");
      }

      // Reset form
      setForm({ ...emptyVehicle });

      // Exit edit mode
      setEditingVehicleId(null);

      // Close form
      setShowForm(false);

      // Reload data from database
      loadVehicles();
    } catch (err) {
      console.error(err);

      setError(err.message || "Failed to save vehicle");
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------
  // CANCEL FORM
  // -----------------------------------

  const handleCancel = () => {
    setForm({ ...emptyVehicle });

    setEditingVehicleId(null);

    setShowForm(false);

    setError("");
    setSuccess("");
  };

  // -----------------------------------
  // OPEN ADD FORM
  // -----------------------------------

  const handleAddVehicle = () => {
    setForm({ ...emptyVehicle });

    setEditingVehicleId(null);

    setShowForm(true);

    setError("");
    setSuccess("");
  };

  return (
    <>
      {/* -----------------------------------
          PAGE HEADER
      ----------------------------------- */}

      <div className="page-header">
        <div>
          <h1>Vehicles</h1>

          <p>Track and monitor delivery vehicles</p>
        </div>

        {isAdmin && (
          <button
            className="btn btn-primary"
            onClick={
              showForm
                ? handleCancel
                : handleAddVehicle
            }
          >
            {showForm ? "Cancel" : "+ Add Vehicle"}
          </button>
        )}
      </div>

      {/* -----------------------------------
          ERROR MESSAGE
      ----------------------------------- */}

      {error && (
        <div className="error">
          {error}
        </div>
      )}

      {/* -----------------------------------
          SUCCESS MESSAGE
      ----------------------------------- */}

      {success && (
        <div className="success">
          {success}
        </div>
      )}

      {/* -----------------------------------
          ADD / EDIT FORM
      ----------------------------------- */}

      {isAdmin && showForm && (
        <div className="card">

          <h2>
            {editingVehicleId !== null
              ? "Edit Vehicle"
              : "Add New Vehicle"}
          </h2>

          <form onSubmit={handleSubmit}>

            <div className="form-row">

              {/* VEHICLE NUMBER */}

              <div className="form-group">
                <label>Vehicle Number</label>

                <input
                  type="text"
                  name="vehicle_number"
                  value={form.vehicle_number}
                  onChange={handleChange}
                  placeholder="e.g. KA05MW2789"
                  required
                />
              </div>

              {/* DRIVER NAME */}

              <div className="form-group">
                <label>Driver Name</label>

                <input
                  type="text"
                  name="driver_name"
                  value={form.driver_name}
                  onChange={handleChange}
                  placeholder="Enter driver name"
                  required
                />
              </div>

              {/* CAPACITY */}

              <div className="form-group">
                <label>Capacity (kg)</label>

                <input
                  type="number"
                  name="capacity"
                  value={form.capacity}
                  onChange={handleChange}
                  min="1"
                  step="1"
                  required
                />
              </div>

              {/* DRIVER PHONE */}

              <div className="form-group">
                <label>Phone Number</label>

                <input
                  type="tel"
                  name="driver_phone"
                  value={form.driver_phone}
                  onChange={handleChange}
                  pattern="[0-9]{10}"
                  maxLength="10"
                  title="Please enter a 10-digit phone number"
                  placeholder="10 digit phone number"
                  required
                />
              </div>

              {/* FASTAG */}

              <div className="form-group">
                <label>FASTag Balance</label>

                <input
                  type="number"
                  name="fastag_balance"
                  value={form.fastag_balance}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              {/* FUEL */}

              <div className="form-group">
                <label>Fuel (%)</label>

                <input
                  type="number"
                  name="fuel"
                  value={form.fuel}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  step="1"
                  required
                />
              </div>

              {/* SPEED */}

              <div className="form-group">
                <label>Speed (km/h)</label>

                <input
                  type="number"
                  name="speed"
                  value={form.speed}
                  onChange={handleChange}
                  min="0"
                  max="200"
                  step="1"
                  required
                />
              </div>

              {/* DESTINATION */}

              <div className="form-group">
                <label>Destination</label>

                <input
                  type="text"
                  name="destination"
                  value={form.destination}
                  onChange={handleChange}
                  placeholder="e.g. Bangalore"
                  required
                />
              </div>

              {/* DISTANCE LEFT */}

              <div className="form-group">
                <label>Distance Left (km)</label>

                <input
                  type="number"
                  name="distance_left"
                  value={form.distance_left}
                  onChange={handleChange}
                  min="0"
                  step="0.1"
                  required
                />
              </div>

              {/* ETA */}

              <div className="form-group">
                <label>
                  Estimated Time of Arrival (ETA)
                </label>

                <input
                  type="text"
                  name="eta"
                  value={form.eta}
                  onChange={handleChange}
                  placeholder="e.g. 2 hrs 30 mins"
                  required
                />
              </div>

              {/* CARGO */}

              <div className="form-group">
                <label>Cargo</label>

                <input
                  type="text"
                  name="cargo"
                  value={form.cargo}
                  onChange={handleChange}
                  placeholder="Enter cargo details"
                  required
                />
              </div>

              {/* LATITUDE */}

              <div className="form-group">
                <label>Latitude</label>

                <input
                  type="number"
                  name="latitude"
                  value={form.latitude}
                  onChange={handleChange}
                  min="-90"
                  max="90"
                  step="0.000001"
                  placeholder="e.g. 12.971598"
                  required
                />
              </div>

              {/* LONGITUDE */}

              <div className="form-group">
                <label>Longitude</label>

                <input
                  type="number"
                  name="longitude"
                  value={form.longitude}
                  onChange={handleChange}
                  min="-180"
                  max="180"
                  step="0.000001"
                  placeholder="e.g. 77.594566"
                  required
                />
              </div>

              {/* STATUS */}

              <div className="form-group">
                <label>Status</label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select Status
                  </option>

                  <option value="AVAILABLE">
                    Available
                  </option>

                  <option value="IN_TRANSIT">
                    In Transit
                  </option>

                  <option value="LOADING">
                    Loading
                  </option>

                  <option value="UNLOADING">
                    Unloading
                  </option>

                  <option value="MAINTENANCE">
                    Maintenance
                  </option>

                  <option value="BREAKDOWN">
                    Breakdown
                  </option>

                  <option value="OFFLINE">
                    Offline
                  </option>

                  <option value="DATA_NOT_AVAILABLE">
                    Data Not Available
                  </option>
                </select>
              </div>

            </div>

            {/* SUBMIT BUTTON */}
           <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading
                ? "Saving..."
                : editingVehicleId !== null
                ? "Update Vehicle"
                : "Save Vehicle"}
            </button>

            {/* CANCEL EDIT */}

            {editingVehicleId !== null && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCancel}
                disabled={loading}
              >
                Cancel Edit
              </button>
            )}
          </div>
          </form>
        </div>
      )}

      {/* -----------------------------------
          VEHICLE TABLE
      ----------------------------------- */}

      <div className="card">

        <table>

          <thead>
            <tr>
              <th>Vehicle</th>
              <th>Driver</th>
              <th>Status</th>
              <th>Capacity</th>
              <th>Tracking</th>

              {isAdmin && (
                <th>Actions</th>
              )}
            </tr>
          </thead>

          <tbody>

            {vehicles.length === 0 ? (

              <tr>
                <td
                  colSpan={isAdmin ? 6 : 5}
                  style={{
                    textAlign: "center",
                  }}
                >
                  No vehicles found
                </td>
              </tr>

            ) : (

              vehicles.map((v) => (

                <tr key={v.id}>

                  {/* VEHICLE */}

                  <td>
                    {v.vehicle_number}
                  </td>

                  {/* DRIVER */}

                  <td>
                    {v.driver_name}
                  </td>

                  {/* STATUS */}

                  <td>
                    <span className="badge badge-success">
                      {v.status}
                    </span>
                  </td>

                  {/* CAPACITY */}

                  <td>
                    {v.capacity} kg
                  </td>

                  {/* TRACK */}

                  <td>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        setSelectedVehicle(v)
                      }
                    >
                      Track
                    </button>
                  </td>

                  {/* ACTIONS */}

                  {isAdmin && (
                    <td>
                     <div style={{ display: "flex", gap: "10px" }}>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() =>
                          handleEdit(v)
                        }
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() =>
                          handleDelete(v.id)
                        }
                      >
                        Delete
                      </button>
                     </div>
                    </td>
                  )}

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

      {/* -----------------------------------
          TRACKING MODAL
      ----------------------------------- */}

      {selectedVehicle && (
        <VehicleTrackingModal
          vehicle={selectedVehicle}
          onClose={() =>
            setSelectedVehicle(null)
          }
        />
      )}
    </>
  );
}