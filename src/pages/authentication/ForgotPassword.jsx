import React from "react";
import { Link, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { IoIosArrowBack } from "react-icons/io";
import { FiLoader } from "react-icons/fi";
import { Logo } from "../../assets/export";
import { ErrorToast, SuccessToast } from "../../components/global/Toaster";
import axios from "../../axios";

const forgotPasswordSchema = z.object({
  email: z.string().trim().min(1, "Email is required.").email("Please enter a valid email address."),
});

const ForgotPassword = () => {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values) => {
    try {
      const response = await axios.post("/auth/admin-forgot-password", { email: values.email });
      if (response?.data?.success) {
        SuccessToast(response?.data?.message || "OTP sent to your email.");
        sessionStorage.setItem("admin_reset_email", values.email);
        navigate("/auth/verification", { state: { email: values.email } });
      } else {
        ErrorToast(response?.data?.message || "Failed to send OTP.");
      }
    } catch (error) {
      console.error("Forgot Password Error:", error);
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
          <h2 className="text-center text-2xl font-extrabold tracking-tight">Forgot Password</h2>
          <p className="mt-1.5 text-center text-sm text-muted-foreground">
            Enter your admin email to receive a reset OTP
          </p>
        </div>

        <form className="flex w-full flex-col gap-5" noValidate onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label htmlFor="email" className="label">
              Email address
            </label>
            <input
              type="email"
              id="email"
              placeholder="admin@example.com"
              aria-invalid={!!errors.email}
              className={`input ${errors.email ? "!border-destructive" : ""}`}
              {...register("email")}
            />
            {errors.email && (
              <p role="alert" className="mt-1 text-sm text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-gold h-12 w-full text-[15px]">
            {isSubmitting ? (
              <>
                <FiLoader className="animate-spin text-lg" />
                Sending OTP...
              </>
            ) : (
              "Send Reset OTP"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
