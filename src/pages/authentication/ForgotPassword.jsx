import React, { useState } from "react";
import { useNavigate } from "react-router";
import { IoIosArrowBack } from "react-icons/io";
import { FiLoader } from "react-icons/fi";
import { Logo } from "../../assets/export";
import { ErrorToast } from "../../components/global/Toaster";
import axios from "../../axios";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEmailChange = (e) => setEmail(e.target.value);

  const handleResetPassword = async () => {
    // For now, just navigate to verification page
    navigate("/auth/verification");

    // Uncomment and implement backend logic when ready
    /*
    setEmailError("");

    if (!email) {
      ErrorToast("Please enter your email.");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post("/auth/reset-password", { email });
      if (response.data.success) {
        navigate("/auth/login");
      } else {
        ErrorToast(response.data.message || "Failed to reset password.");
      }
    } catch (error) {
      console.error("Reset Password Error:", error);
      ErrorToast("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
    */
  };

  return (
    <div className="w-full  flex items-center justify-center  p-4">
      <div className="surface relative w-full max-w-md p-8 flex flex-col items-center shadow-2xl">
        {/* Background Logo */}
        <div className="flex flex-col items-center mb-8">
                  <img src={Logo} alt="logo" className="w-20 h-20 mb-4 object-contain" />
                  <h2 className="text-2xl font-extrabold tracking-tight text-center">
          Forgot Password
                  </h2>
                  <p className="text-muted-foreground text-sm mt-1.5 text-center">
          Enter your email to reset your password
                  </p>
                </div>

        {/* Title */}
        

        {/* Form */}
        <form className="w-full flex flex-col gap-5">
          <div>
            <input
              type="text"
              id="email"
              name="email"
              value={email}
              onChange={handleEmailChange}
              placeholder="Email Address"
              className="input"
            />
            {emailError && (
              <p className="text-destructive text-sm mt-1">{emailError}</p>
            )}
          </div>

          {/* Uncomment these fields if you want password reset directly
          <div>
            <input
              type="password"
              id="newPassword"
              name="newPassword"
              placeholder="New Password"
              value={newPassword}
              onChange={handleNewPasswordChange}
              className="input"
            />
          </div>
          <div>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={handleConfirmPasswordChange}
              className="input"
            />
          </div>
          */}

          <button
            type="button"
            onClick={handleResetPassword}
            disabled={loading}
            className="btn-gold w-full h-12 text-[15px]"
          >
            {loading ? (
              <>
                <FiLoader className="animate-spin text-lg" />
                Sending...
              </>
            ) : (
              "Forgot Password"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
