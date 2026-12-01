import React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Building2, Globe, UserCheck } from "lucide-react";
import axios from "../axios";
import { SuccessToast, ErrorToast } from "../components/global/Toaster";
import { Modal, SelectDropdown, Spinner } from "./ui/primitives";

const AUDIENCE_OPTIONS = [
  { value: "all", label: "All users", icon: <Globe className="size-4" /> },
  { value: "consultants", label: "Consultants only", icon: <UserCheck className="size-4" /> },
  { value: "companies", label: "Companies only", icon: <Building2 className="size-4" /> },
];

const notificationSchema = z.object({
  recipientType: z.enum(["all", "consultants", "companies"]),
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(100, "Title must be at most 100 characters."),
  message: z
    .string()
    .trim()
    .min(1, "Message is required.")
    .max(500, "Message must be at most 500 characters."),
});

const NotificationsModal = ({ isOpen, onClose, refetchNotifications }) => {
  const {
    control,
    register,
    watch,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(notificationSchema),
    defaultValues: {
      recipientType: "all",
      title: "",
      message: "",
    },
  });

  const titleValue = watch("title") || "";
  const messageValue = watch("message") || "";

  const handleClose = () => {
    reset();
    onClose?.();
  };

  const onSubmit = async (values) => {
    try {
      const response = await axios.post("/admin/notifications", {
        title: values.title,
        message: values.message,
        recipientType: values.recipientType,
      });

      if (response?.data?.success) {
        SuccessToast("Notification sent successfully!");
        reset();
        refetchNotifications?.();
        onClose?.();
      } else {
        ErrorToast(response?.data?.message || "Failed to create notification");
      }
    } catch (error) {
      console.error("Error creating notification", error);
      ErrorToast(
        error?.response?.data?.message || "An error occurred while creating the notification."
      );
    }
  };

  return (
    <Modal open={isOpen} onClose={handleClose} title="Create Push Notification" busy={isSubmitting}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <fieldset disabled={isSubmitting} className="space-y-4">
          <div>
            <label htmlFor="notification-audience" className="label">
              Audience
            </label>
            <Controller
              name="recipientType"
              control={control}
              render={({ field }) => (
                <SelectDropdown
                  id="notification-audience"
                  value={field.value}
                  onChange={field.onChange}
                  options={AUDIENCE_OPTIONS}
                  disabled={isSubmitting}
                  ariaLabel="Select notification audience"
                />
              )}
            />
            {errors.recipientType && (
              <p role="alert" className="mt-1 text-sm text-destructive">
                {errors.recipientType.message}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="notification-title" className="label">
                Title
              </label>
              <span className="text-xs text-muted-foreground">{titleValue.length}/100</span>
            </div>
            <input
              id="notification-title"
              type="text"
              maxLength={100}
              placeholder="Enter title"
              aria-invalid={!!errors.title}
              className={`input ${errors.title ? "!border-destructive" : ""}`}
              {...register("title")}
            />
            {errors.title && (
              <p role="alert" className="mt-1 text-sm text-destructive">
                {errors.title.message}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="notification-message" className="label">
                Message
              </label>
              <span className="text-xs text-muted-foreground">{messageValue.length}/500</span>
            </div>
            <textarea
              id="notification-message"
              maxLength={500}
              placeholder="Enter notification message"
              aria-invalid={!!errors.message}
              className={`input ${errors.message ? "!border-destructive" : ""}`}
              {...register("message")}
            />
            {errors.message && (
              <p role="alert" className="mt-1 text-sm text-destructive">
                {errors.message.message}
              </p>
            )}
          </div>
        </fieldset>

        <div className="flex justify-end gap-3 pt-1">
          <button type="button" onClick={handleClose} disabled={isSubmitting} className="btn-outline">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-gold">
            {isSubmitting && <Spinner />}
            {isSubmitting ? "Sending..." : "Send Notification"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default NotificationsModal;
