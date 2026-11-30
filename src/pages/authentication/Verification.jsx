import React, { useState, useRef } from "react";
import { useNavigate } from "react-router";
import { IoIosArrowBack } from "react-icons/io";
import { FiLoader } from "react-icons/fi";
import { Logo } from "../../assets/export";
import { ErrorToast } from "../../components/global/Toaster";
import axios from "../../axios";

const Verification = () => {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [loading, setLoading] = useState(false);

  const inputRefs = useRef([]);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return; // Only allow digits

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 3) {
      inputRefs.current[index + 1].focus(); // Move to next input
    }
  };

  const handleBackspace = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handleVerifyOTP = async () => {
    const otpCode = otp.join("");
    if (otpCode.length < 4) {
      ErrorToast("Please enter the 4-digit OTP.");
      return;
    }

    setLoading(true);
    try {
      // Example API call:
      /*
      const response = await axios.post("/auth/verify-otp", { otp: otpCode });
      if (response.data.success) {
        navigate("/auth/reset-password");
      } else {
        ErrorToast(response.data.message || "Invalid OTP.");
      }
      */
      console.log("OTP entered:", otpCode);
      navigate("/auth/reset-password"); // Placeholder navigation
    } catch (error) {
      console.error("OTP Verification Error:", error);
      ErrorToast("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex items-center justify-center p-4">
      <div className="surface relative w-full max-w-md p-8 flex flex-col items-center shadow-2xl">
        {/* Logo & Title */}
        <div className="flex flex-col items-center mb-8">
          <img src={Logo} alt="logo" className="w-20 h-20 mb-4 object-contain" />
          <h2 className="text-2xl font-extrabold tracking-tight text-center">
            Verify OTP
          </h2>
          <p className="text-muted-foreground text-sm mt-1.5 text-center">
            Enter the 4-digit code sent to your email
          </p>
        </div>

        {/* OTP Inputs */}
        <div className="flex justify-between w-full max-w-xs mb-6 gap-4">
          {otp.map((digit, index) => (
            <input
              key={index}
              type="text"
              maxLength="1"
              value={digit}
              ref={(el) => (inputRefs.current[index] = el)}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleBackspace(index, e)}
              inputMode="numeric" autoComplete="one-time-code" aria-label={`Digit ${index + 1}`} className="input !h-16 !w-16 !px-0 text-center text-xl font-bold"
            />
          ))}
        </div>

        {/* Verify Button */}
        <button
          type="button"
          onClick={handleVerifyOTP}
          disabled={loading}
          className="btn-gold w-full h-12 text-[15px]"
        >
          {loading ? (
            <>
              <FiLoader className="animate-spin text-lg" />
              Verifying...
            </>
          ) : (
            "Verify OTP"
          )}
        </button>
      </div>
    </div>
  );
};

export default Verification;
