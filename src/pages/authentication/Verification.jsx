import React, { useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { IoIosArrowBack } from "react-icons/io";
import { FiLoader } from "react-icons/fi";
import { Logo } from "../../assets/export";
import { ErrorToast, SuccessToast } from "../../components/global/Toaster";
import axios from "../../axios";

const OTP_LENGTH = 6;

const verificationSchema = z.object({
  otp: z
    .string()
    .regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), `Please enter the ${OTP_LENGTH}-digit OTP.`),
});

const Verification = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || sessionStorage.getItem("admin_reset_email") || "";
  const inputRefs = useRef([]);

  const {
    watch,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(verificationSchema),
    defaultValues: { otp: "" },
  });

  const otpValue = watch("otp") || "";
  const digits = Array.from({ length: OTP_LENGTH }, (_, i) => otpValue[i] || "");

  const updateOtpDigits = (nextDigits) => {
    setValue("otp", nextDigits.join(""), { shouldValidate: true });
  };

  const handleChange = (index, value) => {
    const clean = value.replace(/\D/g, "");
    if (!clean && value !== "") return;

    if (clean.length > 1) {
      const chars = clean.slice(0, OTP_LENGTH).split("");
      const next = Array(OTP_LENGTH).fill("");
      chars.forEach((ch, idx) => {
        next[idx] = ch;
      });
      updateOtpDigits(next);
      inputRefs.current[Math.min(chars.length, OTP_LENGTH - 1)]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = clean;
    updateOtpDigits(next);

    if (clean && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleBackspace = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const onSubmit = async (values) => {
    if (!email) {
      ErrorToast("Missing email. Please start from Forgot Password.");
      navigate("/auth/forgot-password");
      return;
    }

    try {
      const response = await axios.post("/auth/admin-verify-reset-otp", {
        email,
        otp: values.otp,
      });

      if (response?.data?.success) {
        const resetToken = response?.data?.data?.token;
        if (!resetToken) {
          ErrorToast("Reset token missing in response.");
          return;
        }
        sessionStorage.setItem("admin_reset_token", resetToken);
        SuccessToast(response?.data?.message || "OTP verified!");
        navigate("/auth/reset-password", { state: { resetToken } });
      } else {
        ErrorToast(response?.data?.message || "Invalid OTP.");
      }
    } catch (error) {
      console.error("OTP Verification Error:", error);
      ErrorToast(error?.response?.data?.message || "An error occurred. Please try again.");
    }
  };

  return (
    <div className="flex w-full items-center justify-center p-4">
      <div className="surface relative flex w-full max-w-md flex-col items-center p-8 shadow-2xl">
        <Link
          to="/auth/forgot-password"
          className="mb-4 inline-flex items-center gap-1 self-start text-sm font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <IoIosArrowBack /> Back
        </Link>

        <div className="mb-8 flex flex-col items-center">
          <img src={Logo} alt="Consultants R US" className="mb-4 h-20 w-auto object-contain" />
          <h2 className="text-center text-2xl font-extrabold tracking-tight">Verify OTP</h2>
          <p className="mt-1.5 text-center text-sm text-muted-foreground">
            Enter the 6-digit code sent to{" "}
            <span className="font-semibold text-foreground">{email || "your email"}</span>
          </p>
        </div>

        <form className="flex w-full flex-col items-center" noValidate onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-3 flex w-full justify-between gap-2">
            {digits.map((digit, index) => (
              <input
                key={index}
                type="text"
                maxLength={OTP_LENGTH}
                value={digit}
                ref={(el) => (inputRefs.current[index] = el)}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleBackspace(index, e)}
                inputMode="numeric"
                autoComplete="one-time-code"
                aria-label={`Digit ${index + 1}`}
                className={`input !h-14 !w-12 !px-0 text-center text-xl font-bold ${
                  errors.otp ? "!border-destructive" : ""
                }`}
              />
            ))}
          </div>

          {errors.otp && (
            <p role="alert" className="mb-4 text-sm text-destructive">
              {errors.otp.message}
            </p>
          )}

          <button type="submit" disabled={isSubmitting} className="btn-gold mt-3 h-12 w-full text-[15px]">
            {isSubmitting ? (
              <>
                <FiLoader className="animate-spin text-lg" />
                Verifying...
              </>
            ) : (
              "Verify OTP"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Verification;
