import React, { useState } from "react";
import { useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FiLoader } from "react-icons/fi";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import { Logo } from "../../assets/export";
import axios from "../../axios";
import Cookies from "js-cookie";
import { ErrorToast } from "../../components/global/Toaster";

const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required.").email("Please enter a valid email address."),
  password: z
    .string()
    .min(1, "Password is required.")
    .min(8, "Password must be at least 8 characters long."),
});

const DummyLogin = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values) => {
    try {
      const response = await axios.post("/auth/admin-login", {
        email: values.email,
        password: values.password,
        role: "admin",
        fcmToken: "123",
      });

      if (response?.data?.success) {
        Cookies.set("token", response?.data?.data?.token ?? "");
        Cookies.set("user", JSON.stringify(response?.data?.data?.user ?? {}));
        navigate("/app/dashboard");
      } else {
        ErrorToast(response?.data?.message || "An unknown error occurred.");
      }
    } catch (error) {
      console.error("Login error:", error);
      ErrorToast(error?.response?.data?.message || "An error occurred. Please try again.");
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
        <form className="flex w-full flex-col gap-5" noValidate onSubmit={handleSubmit(onSubmit)}>
          {/* Email Field */}
          <div>
            <label htmlFor="email" className="label">
              Email address
            </label>
            <input
              type="email"
              id="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={!!errors.email}
              className={`input ${errors.email ? "!border-destructive" : ""}`}
              {...register("email")}
            />
            {errors.email && (
              <p role="alert" className="mt-1.5 text-sm text-destructive">
                {errors.email.message}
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
                autoComplete="current-password"
                placeholder="Enter your password"
                aria-invalid={!!errors.password}
                className={`input pr-12 ${errors.password ? "!border-destructive" : ""}`}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition hover:text-foreground"
              >
                {showPassword ? <FaRegEye /> : <FaRegEyeSlash />}
              </button>
            </div>
            {errors.password && (
              <p role="alert" className="mt-1.5 text-sm text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Forgot Password */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => navigate("/auth/forgot-password")}
              className="text-sm font-semibold text-gold transition hover:underline"
            >
              Forgot Password?
            </button>
          </div>

          {/* Submit Button */}
          <button type="submit" disabled={isSubmitting} className="btn-gold h-12 w-full text-[15px]">
            {isSubmitting ? (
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
