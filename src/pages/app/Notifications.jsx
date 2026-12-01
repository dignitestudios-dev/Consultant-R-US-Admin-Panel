import React, { useState, useEffect, useCallback } from "react";
import axios from "../../axios";
import { Bell, Building2, Clock, Globe, Plus, RotateCcw, Search, Trash2, UserCheck, Users } from "lucide-react";
import NotificationsModal from "../../components/NotificationsModal";
import { ErrorToast, SuccessToast } from "../../components/global/Toaster";
import {
  Card,
  EmptyState,
  Modal,
  PageHeader,
  Pagination,
  SelectDropdown,
  SkeletonBlock,
  Spinner,
} from "../../components/ui/primitives";

const AUDIENCE_LABELS = {
  all: "All users",
  consultants: "Consultants",
  companies: "Companies",
};

const AUDIENCE_FILTER_OPTIONS = [
  { value: "all", label: "All Audiences", icon: <Globe className="size-4" /> },
  { value: "consultants", label: "Consultants only", icon: <UserCheck className="size-4" /> },
  { value: "companies", label: "Companies only", icon: <Building2 className="size-4" /> },
];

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
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [recipientType, setRecipientType] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [pagination, setPagination] = useState({
    currentPage: 1,
    itemsPerPage: 20,
    totalItems: 0,
    totalPages: 1,
  });

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPagination((prev) => ({ ...prev, currentPage: 1 }));
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("page", pagination.currentPage);
      params.append("limit", pagination.itemsPerPage);
      if (search) params.append("search", search);
      if (recipientType && recipientType !== "all") {
        params.append("recipientType", recipientType);
      }
      if (fromDate) params.append("fromDate", fromDate);
      if (toDate) params.append("toDate", toDate);

      const response = await axios.get(`/admin/notifications?${params.toString()}`);

      if (response?.data?.success) {
        const list = Array.isArray(response?.data?.data)
          ? response.data.data
          : Array.isArray(response?.data?.data?.notifications)
          ? response.data.data.notifications
          : [];
        const serverPagination = response?.data?.pagination;

        setNotifications(list);
        setPagination((prev) => ({
          ...prev,
          currentPage: serverPagination?.currentPage || prev?.currentPage || 1,
          itemsPerPage: serverPagination?.itemsPerPage || prev?.itemsPerPage || 20,
          totalItems: serverPagination?.totalItems ?? list.length,
          totalPages: serverPagination?.totalPages > 0 ? serverPagination.totalPages : 1,
        }));
      } else {
        ErrorToast(response?.data?.message || "Failed to fetch notifications");
      }
    } catch (error) {
      console.error("Error fetching notifications", error);
      ErrorToast("An error occurred while fetching notifications.");
    } finally {
      setLoading(false);
    }
  }, [
    pagination.currentPage,
    pagination.itemsPerPage,
    search,
    recipientType,
    fromDate,
    toDate,
  ]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleResetFilters = () => {
    setSearchInput("");
    setSearch("");
    setRecipientType("all");
    setFromDate("");
    setToDate("");
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    try {
      setIsDeleting(true);
      const res = await axios.delete(`/admin/notifications/${deleteTarget._id}`);
      if (res?.data?.success) {
        SuccessToast(res?.data?.message || "Notification removed from history.");
        setDeleteTarget(null);
        fetchNotifications();
      } else {
        ErrorToast(res?.data?.message || "Failed to delete notification.");
      }
    } catch (error) {
      console.error("Error deleting notification:", error);
      ErrorToast(error?.response?.data?.message || "Failed to delete notification.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Push Notifications"
        description="Send targeted push notifications and review delivery history."
        actions={
          <button type="button" onClick={() => setIsModalOpen(true)} className="btn-gold">
            <Plus className="size-4" /> Create
          </button>
        }
      />

      {/* Search & Filters */}
      <Card className="mb-5 p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title or message..."
              className="input pl-9"
              aria-label="Search notifications"
            />
          </div>

          <SelectDropdown
            value={recipientType}
            onChange={(val) => {
              setRecipientType(val);
              setPagination((prev) => ({ ...prev, currentPage: 1 }));
            }}
            options={AUDIENCE_FILTER_OPTIONS}
            ariaLabel="Filter by audience"
          />

          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPagination((prev) => ({ ...prev, currentPage: 1 }));
            }}
            className="input"
            aria-label="Sent from date"
            title="Sent from date"
          />

          <div className="flex gap-2">
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setPagination((prev) => ({ ...prev, currentPage: 1 }));
              }}
              className="input flex-1"
              aria-label="Sent to date"
              title="Sent to date"
            />
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn-outline h-11 px-3"
              title="Reset filters"
              aria-label="Reset filters"
            >
              <RotateCcw className="size-4" />
            </button>
          </div>
        </div>
      </Card>

      {/* Notifications Cards */}
      <section aria-label="Notifications" className="space-y-3">
        {loading ? (
          [...Array(5)].map((_, index) => <SkeletonLoader key={index} />)
        ) : !notifications?.length ? (
          <Card>
            <EmptyState
              title="No notifications found"
              message="Create a push notification or adjust your filters."
            />
          </Card>
        ) : (
          notifications.map((notification, idx) => {
            const sentTime = notification?.sentAt || notification?.createdAt;
            const audienceKey = String(notification?.recipientType || "all").toLowerCase();
            const audienceLabel = AUDIENCE_LABELS[audienceKey] || notification?.recipientType || "All";

            return (
              <Card
                key={notification?._id ?? idx}
                className="flex gap-4 p-5 transition-colors hover:border-[#374856]"
              >
                <span className="hidden size-10 flex-none place-items-center rounded-full bg-gold-soft text-gold sm:grid">
                  <Bell className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="break-words text-base font-bold leading-tight sm:text-lg">
                        {notification?.title}
                      </h2>
                      <span className="inline-flex items-center gap-1 rounded-full bg-gold/15 px-2.5 py-0.5 text-xs font-bold text-gold">
                        <Users className="size-3" />
                        {audienceLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock size={13} aria-hidden="true" />
                        {sentTime ? new Date(sentTime).toLocaleString() : "—"}
                      </p>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(notification)}
                        className="grid size-8 place-items-center rounded-lg text-muted-foreground transition hover:bg-destructive/15 hover:text-destructive"
                        title="Remove from history"
                        aria-label="Remove notification from history"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-foreground/80">
                    {notification?.description || notification?.message}
                  </p>

                  {(notification?.recipientCount != null || notification?.deliveredCount != null) && (
                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
                      {notification?.recipientCount != null && (
                        <span>
                          Recipients:{" "}
                          <strong className="text-foreground">{notification.recipientCount}</strong>
                        </span>
                      )}
                      {notification?.deliveredCount != null && (
                        <span>
                          Delivered:{" "}
                          <strong className="text-success">{notification.deliveredCount}</strong>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            );
          })
        )}
      </section>

      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        itemsPerPage={pagination.itemsPerPage}
        onPageChange={(page) => setPagination((prev) => ({ ...prev, currentPage: page }))}
        onLimitChange={(limit) =>
          setPagination((prev) => ({ ...prev, itemsPerPage: limit, currentPage: 1 }))
        }
      />

      {/* Create Modal */}
      <NotificationsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        refetchNotifications={fetchNotifications}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Remove notification from history?"
        busy={isDeleting}
      >
        <p className="text-sm text-muted-foreground">
          This removes the record from admin history. It does not retract push notifications already
          delivered to user devices.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            disabled={isDeleting}
            className="btn-outline"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="btn-danger"
          >
            {isDeleting && <Spinner />}
            {isDeleting ? "Removing..." : "Remove"}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default Notifications;
