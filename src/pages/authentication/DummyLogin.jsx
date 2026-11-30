import React, { useState } from "react";
import { useNavigate } from "react-router";
import { FiLoader } from "react-icons/fi";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import { Logo } from "../../assets/export";
import axios from "../../axios";  // Ensure you're importing the axios instance
import Cookies from "js-cookie";
import { ErrorToast } from "../../components/global/Toaster";

const DummyLogin = () => {
  const navigate = useNavigate();

  // State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Handlers
  const handleEmailChange = (e) => setEmail(e.target.value);
  const handlePasswordChange = (e) => setPassword(e.target.value);
  const togglePasswordVisibility = () => setShowPassword(!showPassword);
  const handleForgotClick = () => navigate("/auth/forgot-password");

  const handleLogin = async () => {
    setEmailError("");
    setPasswordError("");

    // Validation
    if (!email || !password) {
      ErrorToast("Please enter both email and password.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setPasswordError("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);
    try {
      // Sending login request
      const response = await axios.post("/auth/admin-login", {
        email,
        password,
        role: "admin",  // Ensure role is passed in the request body
        fcmToken: "123",  // You might need to dynamically get the FCM token
      });

      if (response.data.success) {
        // Store token and user data in cookies
        Cookies.set("token", response.data.data.token);
        Cookies.set("user", JSON.stringify(response.data.data.user));

        // Navigate to dashboard
        navigate("/app/dashboard");
      } else {
        ErrorToast(response.data.message || "An unknown error occurred.");
      }
    } catch (error) {
      console.error("Login error:", error);
      ErrorToast("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex w-full items-center justify-center p-4">
      <div className="surface flex w-full max-w-md flex-col items-center p-8 shadow-2xl">
        {/* Logo & Title */}
        <div className="mb-8 flex flex-col items-center">
          <img src={Logo} alt="Consultants R US" className="mb-4 h-20 w-auto object-contain" />
          <h1 className="text-center text-2xl font-extrabold tracking-tight">Welcome back</h1>
          <p className="mt-1.5 text-center text-sm text-muted-foreground">
            Log in to the admin panel to continue
          </p>
        </div>

        {/* Form */}
        <form
          className="flex w-full flex-col gap-5"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!loading) handleLogin();
          }}
        >
          {/* Email Field */}
          <div>
            <label htmlFor="email" className="label">
              Email address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              autoComplete="email"
              className={`input ${emailError ? "!border-destructive" : ""}`}
              placeholder="you@example.com"
              value={email}
              onChange={handleEmailChange}
              aria-invalid={!!emailError}
            />
            {emailError && (
              <p role="alert" className="mt-1.5 text-sm text-destructive">
                {emailError}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <label htmlFor="password" className="label">
              Password
            </label>
            <div className="relative w-full">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                autoComplete="current-password"
                className={`input pr-12 ${passwordError ? "!border-destructive" : ""}`}
                placeholder="Enter your password"
                value={password}
                onChange={handlePasswordChange}
                aria-invalid={!!passwordError}
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition hover:text-foreground"
              >
                {showPassword ? <FaRegEye /> : <FaRegEyeSlash />}
              </button>
            </div>
            {passwordError && (
              <p role="alert" className="mt-1.5 text-sm text-destructive">
                {passwordError}
              </p>
            )}
          </div>

          {/* Forgot Password */}
          {/* <div className="flex justify-end">
            <button
              type="button"
              onClick={handleForgotClick}
              className="text-yellow-400 hover:text-yellow-300 text-sm font-medium transition"
            >
              Forgot Password?
            </button>
          </div> */}

          {/* Submit Button */}
          <button type="submit" disabled={loading} className="btn-gold h-12 w-full text-[15px]">
            {loading ? (
              <>
                <FiLoader className="animate-spin text-lg" />
                Logging In...
              </>
            ) : (
              "Log In"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DummyLogin;
