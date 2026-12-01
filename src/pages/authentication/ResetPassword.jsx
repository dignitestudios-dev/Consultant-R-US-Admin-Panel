import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import { IoIosArrowBack } from "react-icons/io";
import { FiLoader } from "react-icons/fi";
import { Logo } from "../../assets/export";
import { ErrorToast, SuccessToast } from "../../components/global/Toaster";
import axios from "../../axios";

const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password must be at most 128 characters."),
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const resetToken =
    location.state?.resetToken || sessionStorage.getItem("admin_reset_token") || "";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const onSubmit = async (values) => {
    if (!resetToken) {
      ErrorToast("Reset session expired. Please verify your OTP again.");
      navigate("/auth/forgot-password");
      return;
    }

    try {
      const response = await axios.post(
        "/auth/reset-password",
        {
          newPassword: values.newPassword,
          confirmPassword: values.confirmPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${resetToken}`,
          },
        }
      );

      if (response?.data?.success) {
        sessionStorage.removeItem("admin_reset_email");
        sessionStorage.removeItem("admin_reset_token");
        SuccessToast(response?.data?.message || "Password reset successfully!");
        navigate("/auth/login");
      } else {
        ErrorToast(response?.data?.message || "Failed to reset password.");
      }
    } catch (error) {
      console.error("Reset Password Error:", error);
      ErrorToast(error?.response?.data?.message || "An error occurred. Please try again.");
    }
  };

  return (
    <div className="flex w-full items-center justify-center p-4">
      <div className="surface relative flex w-full max-w-md flex-col items-center p-8 shadow-2xl">
        <Link
          to="/auth/login"
          className="mb-4 inline-flex items-center gap-1 self-start text-sm font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <IoIosArrowBack /> Back to login
        </Link>

        <div className="mb-8 flex flex-col items-center">
          <img src={Logo} alt="Consultants R US" className="mb-4 h-20 w-auto object-contain" />
          <h2 className="text-center text-2xl font-extrabold tracking-tight">Reset Password</h2>
          <p className="mt-1.5 text-center text-sm text-muted-foreground">
            Choose a new password (8–128 characters)
          </p>
        </div>

        <form className="flex w-full flex-col gap-5" noValidate onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label htmlFor="newPassword" className="label">
              New Password
            </label>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                id="newPassword"
                placeholder="New Password"
                aria-invalid={!!errors.newPassword}
                className={`input pr-12 ${errors.newPassword ? "!border-destructive" : ""}`}
                {...register("newPassword")}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition hover:text-foreground"
              >
                {showNewPassword ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
              </button>
            </div>
            {errors.newPassword && (
              <p role="alert" className="mt-1 text-sm text-destructive">
                {errors.newPassword.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="label">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                id="confirmPassword"
                placeholder="Confirm Password"
                aria-invalid={!!errors.confirmPassword}
                className={`input pr-12 ${errors.confirmPassword ? "!border-destructive" : ""}`}
                {...register("confirmPassword")}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition hover:text-foreground"
              >
                {showConfirmPassword ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p role="alert" className="mt-1 text-sm text-destructive">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-gold h-12 w-full text-[15px]">
            {isSubmitting ? (
              <>
                <FiLoader className="animate-spin text-lg" />
                Resetting...
              </>
            ) : (
              "Reset Password"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
