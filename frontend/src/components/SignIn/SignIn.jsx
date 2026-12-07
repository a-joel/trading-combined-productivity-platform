import axios from "axios";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import { Link } from "react-router-dom";
import "./SignIn.css";
import WelcomeNavbar from "../WelcomeNavbar/WelcomeNavbar";
import WelcomeFooter from "../WelcomeFooter/WelcomeFooter";

// ==========================================
// 1. MOVE COMPONENTS OUTSIDE THE PARENT
// ==========================================

const LoginComponent = ({
  form,
  handleChange,
  handleSubmit,
  errors,
  setAuthView,
}) => {
  return (
    <div className="login-container">
      <form onSubmit={handleSubmit} className="login-form">
        <h1 className="login-heading">Login</h1>

        {/* Email Input */}
        <div className="input-group">
          <input
            type="email"
            id="login-email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder=" "
            className="login-input"
            required
          />
          <label htmlFor="login-email">Email</label>
        </div>
        {errors.emailError && <p className="error-msg">{errors.emailError}</p>}

        {/* Password Input */}
        <div className="input-group">
          <input
            type="password"
            id="login-password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder=" "
            className="login-input"
            required
          />
          <label htmlFor="login-password">Password</label>
        </div>
        {errors.passwordError && (
          <p className="error-msg">{errors.passwordError}</p>
        )}

        <p
          className="forgot-password"
          onClick={() => setAuthView("reset-password")}
        >
          Forgot password?
        </p>

        <p className="text-xs">
          Don't have any account?{" "}
          <Link to={"/auth/register"}>
            <span className="auth-link">Register</span>
          </Link>{" "}
        </p>

        <button type="submit" className="login-button">
          Login
        </button>
      </form>
    </div>
  );
};

const ResetPassword = ({
  resetStep,
  resetPasswordEmail,
  onChangeEmailForResetPassword,
  handleResetEmailSubmit,
  newPasswords,
  onChangeNewPassword,
  onChangeConfirmPassword,
  handleResetPasswordSubmit,
  resetErrors,
  isResetLoading,
  setAuthView,
  setResetStep,
  setResetErrors,
}) => {
  return (
    <div className="login-container">
      <form className="login-form">
        {/* STEP 1: Enter Email */}
        {resetStep === "email" && (
          <>
            <h4 className="login-heading">
              Email for password reset
            </h4>
            <div className="input-group">
              <input
                type="email"
                id="reset-email"
                name="email"
                placeholder=" "
                value={resetPasswordEmail}
                onChange={onChangeEmailForResetPassword}
                className="login-input"
                required
              />
              <label htmlFor="reset-email">Email</label>
            </div>
            {resetErrors.email && (
              <p className="error-msg">{resetErrors.email}</p>
            )}

            <button
              type="button"
              className="login-button"
              onClick={handleResetEmailSubmit}
              disabled={isResetLoading}
            >
              {isResetLoading ? "Verifying..." : "Continue"}
            </button>
          </>
        )}

        {/* STEP 2: Enter New Passwords */}
        {resetStep === "new-password" && (
          <>
            <h4 className="login-heading">Create a new password</h4>

            {/* New Password Input */}
            <div className="input-group">
              <input
                type="password"
                id="new-password"
                name="newPass"
                placeholder=" "
                value={newPasswords.newPass}
                onChange={onChangeNewPassword}
                className="login-input"
                required
              />
              <label htmlFor="new-password">New Password</label>
            </div>
            {resetErrors.newPass && (
              <p className="error-msg">{resetErrors.newPass}</p>
            )}

            {/* Confirm New Password Input */}
            <div className="input-group">
              <input
                type="password"
                id="confirm-new-password"
                name="confirmPass"
                placeholder=" "
                value={newPasswords.confirmPass}
                onChange={onChangeConfirmPassword}
                className="login-input"
                required
              />
              <label htmlFor="confirm-new-password">Confirm New Password</label>
            </div>
            {resetErrors.confirmPass && (
              <p className="error-msg">{resetErrors.confirmPass}</p>
            )}
            <button
              type="button"
              className="login-button"
              onClick={handleResetPasswordSubmit}
              disabled={isResetLoading}
            >
              {isResetLoading ? "Updating..." : "Reset Password"}
            </button>
          </>
        )}

        {/* Back to Login Link */}
        <p
          className="forgot-password"
          onClick={() => {
            setAuthView("signin");
            setResetStep("email");
            setResetErrors({});
          }}
        >
          ← Back to Login
        </p>
      </form>
    </div>
  );
};

// ==========================================
// 2. MAIN PARENT COMPONENT
// ==========================================

const SignIn = () => {
  const navigate = useNavigate();

  // --- Login States ---
  const [form, setForm] = useState({ email: "", password: "" });
  const [authView, setAuthView] = useState("signin");
  const [errors, setErrors] = useState({ emailError: "", passwordError: "" });

  // --- Reset Password States ---
  const [resetPasswordEmail, setResetPasswordEmail] = useState(""); // Fixed missing initial value
  const [resetStep, setResetStep] = useState("email");
  const [newPasswords, setNewPasswords] = useState({
    newPass: "",
    confirmPass: "",
  });
  const [resetErrors, setResetErrors] = useState({});
  const [isResetLoading, setIsResetLoading] = useState(false);

  const API_URL = import.meta.env.VITE_BASE_API_URL;

  // --- Login Handlers ---
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let newErrors = { emailError: "", passwordError: "" };

    if (!form.email.trim()) newErrors.emailError = "Email is required";
    if (!form.password.trim()) newErrors.passwordError = "Password is required";

    setErrors(newErrors);
    if (newErrors.emailError || newErrors.passwordError) return;

    try {
      const res = await axios.post(`${API_URL}/api/users/auth/signin`, form);
      const user = res.data.data;
      localStorage.setItem("token", user.token);
      localStorage.setItem("user", JSON.stringify(user));
      toast.success(`Login Successful, Welcome ${user.name}`);
      navigate("/home");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    }
  };

  // --- Reset Password Handlers ---
  const onChangeEmailForResetPassword = (e) => {
    setResetPasswordEmail(e.target.value);
    setResetErrors({});
  };

  const onChangeNewPassword = (e) => {
    setNewPasswords({ ...newPasswords, newPass: e.target.value });
    setResetErrors({});
  };

  const onChangeConfirmPassword = (e) => {
    setNewPasswords({ ...newPasswords, confirmPass: e.target.value });
    setResetErrors({});
  };

  const handleResetEmailSubmit = async (e) => {
    e.preventDefault();
    if (!resetPasswordEmail.trim()) {
      setResetErrors({ email: "Email is required" });
      return;
    }

    setIsResetLoading(true);
    try {
      const res = await axios.post(`${API_URL}/api/users/auth/check-email`, {
        email: resetPasswordEmail,
      });
      if (res.data.success) {
        setResetStep("new-password");
        toast.success("Email verified! Please enter your new password.");
      }
    } catch (error) {
      setResetErrors({
        email: error.response?.data?.message || "This email is not registered.",
      });
    } finally {
      setIsResetLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    let errs = {};

    if (newPasswords.newPass.length < 6)
      errs.newPass = "Password must be at least 6 characters";
    if (newPasswords.newPass !== newPasswords.confirmPass)
      errs.confirmPass = "Passwords do not match";

    if (Object.keys(errs).length > 0) {
      setResetErrors(errs);
      return;
    }

    setIsResetLoading(true);
    try {
      await axios.post(`${API_URL}/api/users/auth/reset-password`, {
        email: resetPasswordEmail,
        newPassword: newPasswords.newPass,
      });

      toast.success("Password reset successfully!");
      setAuthView("signin");
      setResetStep("email");
      setResetPasswordEmail("");
      setNewPasswords({ newPass: "", confirmPass: "" });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reset password");
    } finally {
      setIsResetLoading(false);
    }
  };

  // --- Render ---
  return (
    <>
      <WelcomeNavbar />

      {/* Pass the state and handlers as props to the child components */}
      {authView === "signin" ? (
        <LoginComponent
          form={form}
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          errors={errors}
          setAuthView={setAuthView}
        />
      ) : (
        <ResetPassword
          resetStep={resetStep}
          resetPasswordEmail={resetPasswordEmail}
          onChangeEmailForResetPassword={onChangeEmailForResetPassword}
          handleResetEmailSubmit={handleResetEmailSubmit}
          newPasswords={newPasswords}
          onChangeNewPassword={onChangeNewPassword}
          onChangeConfirmPassword={onChangeConfirmPassword}
          handleResetPasswordSubmit={handleResetPasswordSubmit}
          resetErrors={resetErrors}
          isResetLoading={isResetLoading}
          setAuthView={setAuthView}
          setResetStep={setResetStep}
          setResetErrors={setResetErrors}
        />
      )}

      <ToastContainer />
      <WelcomeFooter />
    </>
  );
};

export default SignIn;
