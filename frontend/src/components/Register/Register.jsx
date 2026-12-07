import { useState } from "react";
import "./Register.css";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import WelcomeNavbar from "../WelcomeNavbar/WelcomeNavbar";
import WelcomeFooter from "../WelcomeFooter/WelcomeFooter";

export default function Register({ onSwitchToSignIn }) {
  const [formData, setFormData] = useState({
    name: "",
    username: "", // Added username field
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  console.log(errors);

  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // State to hold the exact error message from the backend
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate all fields
    if (!formData.name || formData.name < 3 || formData.name > 30) {
      setErrors((prev) => ({ name: "Name must be > 3 and < 30 characters." }));
      return;
    } else {
      setErrors({ name: "" });
    }

    if (!formData.username || formData.username < 3 || formData.username > 30) {
      setErrors((prev) => ({
        username: "User name must be > 3 and < 30 characters.",
      }));
      return;
    } else {
      setErrors({ username: "" });
    }

    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setErrors((prev) => ({ email: "Email is not valid." }));
      return;
    } else {
      setErrors({ email: "" });
    }

    if (formData.password.length < 6 || formData.password.length > 50) {
      setErrors((prev) => ({
        password: "Password must between 6 to 50 characters",
      }));
      return;
    } else {
      setErrors({ username: "" });
    }

    if (formData.password !== formData.confirmPassword) {
      setErrors((prev) => ({ passwordMissmatch: "Password does not match." }));
      return;
    } else {
      setErrors({ passwordMissmatch: "" });
    }

    setLoading(true);
    setSuccess("");

    try {
      const result = await axios.post(
        `${import.meta.env.VITE_BASE_API_URL}/api/users/auth/register`,
        formData,
      );

      const user = result.data.data;
      console.log(user);

      if (result.success) {
        setSuccess("Account created successfully! Redirecting to sign in...");

        // Clear form
        setFormData({
          name: "",
          username: "",
          email: "",
          password: "",
          confirmPassword: "",
        });

        // Redirect to sign in after 2 seconds
        setTimeout(() => {
          navigate("/signin");
        }, 2000);
      } else {
        setError(result.error || "Registration failed. Please try again.");
      }
    } catch (err) {
      // Check if the error has a response from the server
      if (err.response && err.response.data && err.response.data.message) {
        // Set the exact message from your backend
        setErrorMessage(err.response.data.message);
      }

      // Handle different error responses
      if (err.response) {
        // Server responded with error
        const errorMessage =
          err.response.data?.error ||
          err.response.data?.errors?.[0] ||
          "Registration failed. Please try again.";
        setErrors(errorMessage);
      } else if (err.request) {
        // Request made but no response
        setErrors("No response from server. Please check your connection.");
      } else {
        // Something else went wrong
        setErrors("An unexpected error occurred. Please try again.");
      }
      console.error("Registration error:", err);

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <WelcomeNavbar />
      <div className="auth-container">
  <div className="auth-card">
    <div className="auth-header">
      <h1 className="auth-title">Create Account</h1>
      <p className="auth-subtitle">Start your trading journey today</p>
    </div>

    <form onSubmit={handleSubmit} className="auth-form">
      
      {/* 1. Name Input (Already updated) */}
      <div className="form-groupp">
        <div className="input-group">
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder=" " 
            className="login-input"
            required
          />
          <label htmlFor="name">Name</label>
        </div>
        {errors.name && <p className="error-msg">{errors.name}</p>}
      </div>

      {/* 2. Username Input (Updated) */}
      <div className="form-groupp">
        <div className="input-group">
          <input
            type="text"
            id="username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder=" " 
            className="login-input"
            required
          />
          <label htmlFor="username">User Name</label>
        </div>
        {errors.username && <p className="error-msg">{errors.username}</p>}
      </div>

      {/* 3. Email Input (Updated) */}
      <div className="form-groupp">
        <div className="input-group">
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder=" " 
            className="login-input"
            required
          />
          <label htmlFor="email">Email</label>
        </div>
        {errors.email && <p className="error-msg">{errors.email}</p>}
      </div>

      {/* 4. Password Input (Updated) */}
      <div className="form-groupp">
        <div className="input-group">
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder=" " 
            className="login-input"
            required
          />
          <label htmlFor="password">Password</label>
        </div>
        {errors.password && <p className="error-msg">{errors.password}</p>}
      </div>

      {/* 5. Confirm Password Input (Updated) */}
      <div className="form-groupp">
        <div className="input-group">
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder=" " 
            className="login-input"
            required
          />
          <label htmlFor="confirmPassword">Confirm Password</label>
        </div>
        {errors.passwordMissmatch && (
          <p className="error-msg">{errors.passwordMissmatch}</p>
        )}
      </div>

      <button type="submit" className="auth-btn" disabled={loading}>
        {loading ? "Creating account..." : "Create Account"}
      </button>
    </form>

    <div className="auth-footer">
      <p>
        Already have an account?{" "}
        <Link to="/auth/signin" className="auth-link">
          Sign in here
        </Link>
      </p>
    </div>
  </div>
  <ToastContainer />
</div>
      <WelcomeFooter />
    </>
  );
}
