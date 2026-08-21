import { useState } from "react";
import { api } from "../lib/api";

export default function Login({ onLogin }) {
  const [loginType, setLoginType] = useState("user");
  const [isLogin, setIsLogin] = useState(true);

  const [form, setForm] = useState({
    full_name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setForm({
      full_name: "",
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    });
  };

  const switchLoginType = (type) => {
    setLoginType(type);
    setError("");
    setMessage("");
    setIsLogin(true);
    resetForm();
  };

  const loginUser = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const data = await api.login(form.username, form.password);

      const isAdmin = data.role === "admin";
      const expectedAdmin = loginType === "admin";

      if (expectedAdmin && !isAdmin) {
        throw new Error("This account is not an admin. Use User Login instead.");
      }

      if (!expectedAdmin && isAdmin) {
        throw new Error("This is an admin account. Please use Admin Login.");
      }

      localStorage.setItem("token", data.access_token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("username", data.username);
      localStorage.setItem("full_name", data.full_name);

      onLogin({
        role: data.role,
        username: data.username,
        full_name: data.full_name,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const registerUser = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        full_name: form.full_name,
        username: form.username,
        email: form.email,
        password: form.password,
      };

      if (loginType === "admin") {
        await api.adminRegister(payload);
        setMessage("Admin account created. Please login.");
      } else {
        await api.register(payload);
        setMessage("Registration successful. Please login.");
      }

      setIsLogin(true);
      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = loginType === "admin";

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>SupplyData</h1>

        <div className="login-tabs">
          <button
            type="button"
            className={`login-tab ${loginType === "user" ? "active" : ""}`}
            onClick={() => switchLoginType("user")}
          >
            User
          </button>
          <button
            type="button"
            className={`login-tab ${loginType === "admin" ? "active" : ""}`}
            onClick={() => switchLoginType("admin")}
          >
            Admin
          </button>
        </div>

        <h3>
          {isLogin
            ? isAdmin
              ? "Admin Login"
              : "User Login"
            : isAdmin
            ? "Register Admin"
            : "Create User Account"}
        </h3>

        {isAdmin && isLogin && (
          <p className="login-hint">
            Admins can add products, warehouses, inventory, and vehicles from the dashboard.
          </p>
        )}

        {error && <div className="error">{error}</div>}
        {message && <div className="success">{message}</div>}

        <form onSubmit={isLogin ? loginUser : registerUser}>
          {!isLogin && (
            <input
              type="text"
              name="full_name"
              placeholder="Full Name"
              value={form.full_name}
              onChange={handleChange}
              required
            />
          )}

          <input
            type="text"
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            required
          />

          {!isLogin && (
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
            />
          )}

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
          />

          {!isLogin && (
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />
          )}

          <button disabled={loading}>
            {loading
              ? "Please wait..."
              : isLogin
              ? "Login"
              : isAdmin
              ? "Register Admin"
              : "Register"}
          </button>
        </form>

        <p className="switch">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <span
            onClick={() => {
              setError("");
              setMessage("");
              setIsLogin(!isLogin);
            }}
          >
            {isLogin ? " Register" : " Login"}
          </span>
        </p>
      </div>
    </div>
  );
}
