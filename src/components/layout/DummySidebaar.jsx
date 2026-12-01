import { NavLink, useNavigate } from "react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, KeyRound, LogOut } from "lucide-react";
import { sidebarData } from "../../static/Sidebar";
import { Logo } from "../../assets/export";
import { Modal, Spinner } from "../ui/primitives";
import axios from "../../axios";
import { ErrorToast, SuccessToast } from "../global/Toaster";

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters.")
      .max(128, "New password must be at most 128 characters."),
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New password and confirmation do not match.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password must differ from your current password.",
    path: ["newPassword"],
  });

/** Top navigation bar (kept under the old file name so imports stay stable). */
const DummySidebar = () => {
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const handleLogout = () => {
    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
    });

    localStorage.clear();
    sessionStorage.clear();

    navigate("/auth/login");
  };

  const closeChangePasswordModal = () => {
    reset();
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setShowChangePasswordModal(false);
  };

  const onChangePasswordSubmit = async (values) => {
    try {
      const response = await axios.post("/auth/change-password", {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });

      if (response?.data?.success) {
        SuccessToast(response?.data?.message || "Password changed successfully.");
        closeChangePasswordModal();
      } else {
        ErrorToast(response?.data?.message || "Failed to change password.");
      }
    } catch (error) {
      console.error("Change password error:", error);
      ErrorToast(error?.response?.data?.message || "Failed to change password.");
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#374856] bg-card/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:gap-4 sm:px-6">
          <NavLink to="/app/dashboard" aria-label="Consultants R US admin, home" className="flex-none">
            <img src={Logo} alt="Consultants R US" className="h-12 w-auto" />
          </NavLink>

          <nav aria-label="Main" className="ml-1 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
            {sidebarData?.map((item) => (
              <NavLink
                key={item?.link}
                to={item?.link}
                title={item?.title}
                className="group relative flex h-16 flex-none items-center gap-2 px-3 text-sm font-semibold"
              >
                {({ isActive }) => (
                  <>
                    <span
                      aria-hidden="true"
                      className={`[&>svg]:size-[18px] lg:hidden ${
                        isActive ? "text-gold" : "text-muted-foreground group-hover:text-foreground"
                      }`}
                    >
                      {item?.icon}
                    </span>
                    <span
                      className={`max-lg:sr-only ${
                        isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                      }`}
                    >
                      {item?.title}
                    </span>
                    {isActive && (
                      <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-gold" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex flex-none items-center gap-2">
            <button
              type="button"
              onClick={() => setShowChangePasswordModal(true)}
              className="btn-outline btn-sm"
              aria-label="Change password"
              title="Change password"
            >
              <KeyRound className="size-4 text-gold" />
              <span className="max-md:sr-only">Password</span>
            </button>

            <button
              type="button"
              onClick={() => setShowLogoutModal(true)}
              className="btn-outline btn-sm"
              aria-label="Log out"
            >
              <LogOut className="size-4" />
              <span className="max-sm:sr-only">Log out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Change Password Modal */}
      <Modal
        open={showChangePasswordModal}
        onClose={closeChangePasswordModal}
        title="Change Password"
        busy={isSubmitting}
      >
        <form
          onSubmit={handleSubmit(onChangePasswordSubmit)}
          noValidate
          className="space-y-4"
        >
          <fieldset disabled={isSubmitting} className="space-y-4">
            <div>
              <label htmlFor="current-password" className="label">
                Current Password
              </label>
              <div className="relative">
                <input
                  id="current-password"
                  type={showCurrentPassword ? "text" : "password"}
                  placeholder="Enter current password"
                  aria-invalid={!!errors.currentPassword}
                  className={`input pr-12 ${errors.currentPassword ? "!border-destructive" : ""}`}
                  {...register("currentPassword")}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                  className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition hover:text-foreground"
                >
                  {showCurrentPassword ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                </button>
              </div>
              {errors.currentPassword && (
                <p role="alert" className="mt-1 text-sm text-destructive">
                  {errors.currentPassword.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="new-password" className="label">
                New Password
              </label>
              <div className="relative">
                <input
                  id="new-password"
                  type={showNewPassword ? "text" : "password"}
                  placeholder="8–128 characters"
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
              <label htmlFor="confirm-new-password" className="label">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  id="confirm-new-password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm new password"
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
          </fieldset>

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={closeChangePasswordModal}
              disabled={isSubmitting}
              className="btn-outline"
            >
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-gold">
              {isSubmitting && <Spinner />}
              {isSubmitting ? "Saving..." : "Update Password"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Logout Modal */}
      <Modal
        open={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        title="Log out of the admin panel?"
        dismissOnOverlay
      >
        <p className="text-sm text-muted-foreground">You&apos;ll need to sign in again to continue.</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={() => setShowLogoutModal(false)} className="btn-outline">
            Cancel
          </button>
          <button type="button" onClick={handleLogout} className="btn-danger">
            Log out
          </button>
        </div>
      </Modal>
    </>
  );
};

export default DummySidebar;
