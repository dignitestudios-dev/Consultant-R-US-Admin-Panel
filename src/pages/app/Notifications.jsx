import React, { useState, useEffect } from "react";
import axios from "../../axios"; // Your axios instance
import { Bell, Clock, Plus } from "lucide-react";
import NotificationsModal from "../../components/NotificationsModal";
import { ErrorToast } from "../../components/global/Toaster"; // Optional: for error handling
import { Card, EmptyState, PageHeader, SkeletonBlock } from "../../components/ui/primitives";

const SkeletonLoader = () => (
  <Card className="space-y-3 p-5" aria-hidden="true">
    <SkeletonBlock className="h-5 w-1/2" />
    <SkeletonBlock className="h-4 w-5/6" />
    <SkeletonBlock className="h-4 w-2/3" />
  </Card>
);

const Notifications = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  // Function to fetch notifications
  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await axios.get("/admin/get-admin-notifications");
      if (response.data.success) {
        setNotifications(response.data.data);
      } else {
        ErrorToast(response.data.message || "Failed to fetch notifications");
      }
    } catch (error) {
      console.error("Error fetching notifications", error);
      ErrorToast("An error occurred while fetching notifications.");
    } finally {
      setLoading(false);
    }
  };

  // Call fetchNotifications on component mount
  useEffect(() => {
    fetchNotifications();
  }, []);

  // Function to open the modal
  const handleCreateClick = () => {
    setIsModalOpen(true);
  };

  // Function to close the modal
  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Push notifications sent to app users."
        actions={
          <button type="button" onClick={handleCreateClick} className="btn-gold">
            <Plus className="size-4" /> Create
          </button>
        }
      />

      {/* Notifications Cards */}
      <section aria-label="Notifications" className="space-y-3">
        {loading ? (
          // Show Skeleton Loader while data is loading
          [...Array(5)].map((_, index) => <SkeletonLoader key={index} />)
        ) : notifications.length === 0 ? (
          <Card>
            <EmptyState
              title="No notifications yet"
              message="Create a push notification to send it to your users."
            />
          </Card>
        ) : (
          notifications.map((notification) => (
            <Card
              key={notification._id}
              className="flex gap-4 p-5 transition-colors hover:border-[#374856]"
            >
              <span className="hidden size-10 flex-none place-items-center rounded-full bg-gold-soft text-gold sm:grid">
                <Bell className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                  <h2 className="break-words text-base font-bold leading-tight sm:text-lg">
                    {notification.title}
                  </h2>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock size={13} aria-hidden="true" />
                    {new Date(notification.createdAt).toLocaleString()}
                  </p>
                </div>
                <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-foreground/80">
                  {notification.description}
                </p>
              </div>
            </Card>
          ))
        )}
      </section>

      {/* Modal */}
      <NotificationsModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        refetchNotifications={fetchNotifications} // Pass the refetch function here
      />
    </div>
  );
};

export default Notifications;
