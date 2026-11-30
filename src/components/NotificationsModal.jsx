import React, { useState } from "react";
import axios from "../axios";  // Your axios instance
import Cookies from "js-cookie";  // For authentication token
import { SuccessToast, ErrorToast } from "../components/global/Toaster"; // Optional: Toasts for feedback
import { Modal, Spinner } from "./ui/primitives";

const NotificationsModal = ({ isOpen, onClose, refetchNotifications }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false); // For handling loading state

  const handleCreate = async () => {
    // Prepare the notification data
    const notificationData = {
      title,
      description,
      metadata: null,  // You can modify metadata if required
    };

    try {
      setLoading(true);  // Set loading to true when the request is in progress

      // Get the token from cookies
      const token = Cookies.get("token");

      // Make the POST request to create the notification
      const response = await axios.post("/admin/create-push-notification", notificationData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.success) {
        // On success, show success toast and close the modal
        SuccessToast("Notification created successfully!");
        setTitle("");
        setDescription("");
        refetchNotifications();  // Refetch the notifications list
        onClose();
      } else {
        // On failure, show error toast
        ErrorToast(response.data.message || "Failed to create notification");
      }
    } catch (error) {
      console.error("Error creating notification", error);
      ErrorToast("An error occurred while creating the notification.");
    } finally {
      setLoading(false);  // Set loading to false when the request is complete
    }
  };

  return (
    <Modal open={isOpen} onClose={onClose} title="Create New Notification" busy={loading}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!loading) handleCreate();
        }}
        className="space-y-5"
      >
        <fieldset disabled={loading} className="space-y-5">
          <div>
            <label htmlFor="notification-title" className="label">
              Title
            </label>
            <input
              id="notification-title"
              type="text"
              placeholder="Enter title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input"
              required
            />
          </div>

          <div>
            <label htmlFor="notification-description" className="label">
              Description
            </label>
            <textarea
              id="notification-description"
              placeholder="Enter description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input"
              rows="4"
              required
            />
          </div>
        </fieldset>

        <div className="flex justify-end gap-3 pt-1">
          <button type="button" onClick={onClose} disabled={loading} className="btn-outline">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn-gold">
            {loading && <Spinner />}
            {loading ? "Creating..." : "Create"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default NotificationsModal;
