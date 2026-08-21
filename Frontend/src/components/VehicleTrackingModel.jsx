import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

import { api } from "../lib/api";

const truckIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/1995/1995470.png",
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

export default function VehicleTrackingModal({ vehicle, onClose }) {

  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getVehicleTracking(vehicle.id)
      .then((data) => {
        setTracking(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [vehicle.id]);

  if (loading) {
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,.7)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          color: "white",
          zIndex: 999,
        }}
      >
        <h2>Loading vehicle tracking...</h2>
      </div>
    );
  }

  if (!tracking) {
    return null;
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,.7)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 999,
      }}
    >
      <div
        style={{
          width: "90%",
          maxWidth: "1000px",
          background: "#1b2433",
          color: "white",
          borderRadius: "12px",
          padding: "25px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "20px",
          }}
        >
          <h2>Live Vehicle Tracking</h2>

          <button
            className="btn btn-primary"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "20px",
          }}
        >
          <div>

            <p><b>Vehicle :</b> {tracking.vehicle_number}</p>

            <p><b>Driver :</b> {tracking.driver_name}</p>

            <p>
              <b>Status :</b>{" "}
              <span className="badge badge-success">
                {tracking.status}
              </span>
            </p>

            <p><b>Phone :</b> {tracking.driver_phone}</p>

            <hr />

            <p><b>Fuel :</b> ⛽ {tracking.fuel}%</p>

            <p>
              <b>FASTag :</b> ₹
              {tracking.fastag_balance}
            </p>

            <p>
              <b>Speed :</b>{" "}
              {tracking.speed} km/h
            </p>

            <hr />

            <p>
              <b>Destination :</b>{" "}
              {tracking.destination}
            </p>

            <p>
              <b>Distance Left :</b>{" "}
              {tracking.distance_left} km
            </p>

            <p>
              <b>ETA :</b>{" "}
              {tracking.eta}
            </p>

            <hr />

            <p>
              <b>Cargo :</b>{" "}
              {tracking.cargo}
            </p>

          </div>

          <div>

            <MapContainer
              center={[
                tracking.latitude,
                tracking.longitude,
              ]}
              zoom={11}
              style={{
                height: "420px",
                width: "100%",
                borderRadius: "10px",
              }}
            >
              <TileLayer
                attribution="OpenStreetMap"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <Marker
                position={[
                  tracking.latitude,
                  tracking.longitude,
                ]}
                icon={truckIcon}
              >
                <Popup>
                  {tracking.vehicle_number}
                </Popup>
              </Marker>

            </MapContainer>

          </div>
        </div>
      </div>
    </div>
  );
}