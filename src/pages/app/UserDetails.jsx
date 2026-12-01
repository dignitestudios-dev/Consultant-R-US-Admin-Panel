import React, { useEffect, useState, useCallback } from "react";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  ExternalLink,
  FileText,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import axios from "../../axios";
import { ErrorToast, SuccessToast } from "../../components/global/Toaster";
import {
  Avatar,
  Card,
  Fact,
  Modal,
  PageHeader,
  SkeletonBlock,
  Spinner,
  StatusBadge,
} from "../../components/ui/primitives";

const BackLink = () => (
  <Link
    to="/app/users"
    className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
  >
    <ArrowLeft className="size-4" /> Back to users
  </Link>
);

const DocumentGroup = ({ title, items }) => {
  const list = Array.isArray(items) ? items.filter(Boolean) : items ? [items] : [];
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{title}</p>
      {!list.length ? (
        <p className="mt-1 text-sm text-muted-foreground">None uploaded</p>
      ) : (
        <div className="mt-2 flex flex-wrap gap-2">
          {list.map((url, idx) => (
            <a
              key={`${title}-${idx}`}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline btn-sm inline-flex items-center gap-1.5"
            >
              <FileText className="size-3.5 text-gold" />
              <span>
                {title} {list.length > 1 ? `#${idx + 1}` : ""}
              </span>
              <ExternalLink className="size-3" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

const UserDetails = () => {
  const { userId } = useParams();

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Approve / Reject modals
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Suspend / Unsuspend modal
  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [isTogglingSuspend, setIsTogglingSuspend] = useState(false);

  const fetchUser = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`/admin/get-user/${userId}`);
      if (response?.data?.success) {
        setUser(response?.data?.data?.user ?? null);
      } else {
        ErrorToast(response?.data?.message || "Failed to fetch user details.");
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      ErrorToast("Failed to fetch user details.");
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const handleUpdateStatus = async (status) => {
    try {
      setIsUpdatingStatus(true);
      const body =
        status === "rejected" && rejectReason.trim()
          ? { status, reason: rejectReason.trim() }
          : { status };

      const res = await axios.patch(`/admin/users/${userId}/status`, body);

      if (res?.data?.success) {
        SuccessToast(`User ${status} successfully.`);
        setShowApproveModal(false);
        setShowRejectModal(false);
        setRejectReason("");
        fetchUser();
      } else {
        ErrorToast(res?.data?.message || "Failed to update user status.");
      }
    } catch (error) {
      ErrorToast(error?.response?.data?.message || "Failed to update user status.");
      console.error(error);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const isSuspended = String(user?.status ?? "").toLowerCase() === "suspended";

  const handleToggleSuspend = async () => {
    try {
      setIsTogglingSuspend(true);
      const endpoint = isSuspended
        ? `/admin/users/${userId}/unsuspend`
        : `/admin/users/${userId}/suspend`;

      const res = await axios.patch(endpoint);

      if (res?.data?.success) {
        SuccessToast(
          isSuspended ? "User unsuspended successfully." : "User suspended successfully."
        );
        setShowSuspendModal(false);
        fetchUser();
      } else {
        ErrorToast(res?.data?.message || "Failed to update suspension status.");
      }
    } catch (error) {
      ErrorToast(error?.response?.data?.message || "Failed to update suspension status.");
      console.error(error);
    } finally {
      setIsTogglingSuspend(false);
    }
  };

  if (isLoading) {
    return (
      <div aria-busy="true">
        <SkeletonBlock className="mb-6 h-9 w-56" />
        <Card className="flex items-center gap-5 p-6">
          <SkeletonBlock className="size-20 rounded-xl" />
          <div className="space-y-3">
            <SkeletonBlock className="h-6 w-48" />
            <SkeletonBlock className="h-4 w-32" />
          </div>
        </Card>
        <SkeletonBlock className="mt-6 h-72 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div>
        <BackLink />
        <Card className="px-6 py-16 text-center">
          <p className="font-bold">User not found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            They may have been removed, or the link is incorrect.
          </p>
        </Card>
      </div>
    );
  }

  const fullName = user?.fullName || user?.signUpRecord?.fullName || "—";
  const photo = user?.photo || user?.signUpRecord?.profilePicture;
  const email = user?.email || user?.signUpRecord?.email;
  const phone = user?.phone || user?.signUpRecord?.phone;
  const gender = user?.gender || user?.signUpRecord?.gender;
  const statusKey = String(user?.status ?? "").toLowerCase();
  const canApproveOrReject = statusKey !== "rejected" && statusKey !== "suspended";

  return (
    <div>
      <PageHeader back={<BackLink />} title="User Details" />

      {/* PROFILE CARD */}
      <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
        <Avatar src={photo} name={fullName} className="size-20" textClass="text-2xl" />

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="break-words text-xl font-extrabold tracking-tight">{fullName}</h2>
            <StatusBadge status={user?.status} />
          </div>
          {user?.jobTitle && <p className="mt-0.5 text-sm text-muted-foreground">{user.jobTitle}</p>}
          {user?.industry && <p className="text-sm text-muted-foreground">{user.industry}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:ml-auto">
          {canApproveOrReject && statusKey !== "approved" && (
            <button
              type="button"
              onClick={() => setShowApproveModal(true)}
              className="btn-gold btn-sm"
            >
              <CheckCircle2 className="size-4" /> Approve
            </button>
          )}
          {canApproveOrReject && (
            <button
              type="button"
              onClick={() => setShowRejectModal(true)}
              className="btn-outline btn-sm border-destructive/50 text-destructive hover:bg-destructive/10"
            >
              <XCircle className="size-4" /> Reject
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowSuspendModal(true)}
            className={isSuspended ? "btn-outline btn-sm" : "btn-danger btn-sm"}
          >
            {isSuspended ? (
              <>
                <ShieldCheck className="size-4 text-success" /> Unsuspend
              </>
            ) : (
              <>
                <Ban className="size-4" /> Suspend
              </>
            )}
          </button>
        </div>
      </Card>

      {/* INFO GRID */}
      <Card className="mt-6 grid grid-cols-1 gap-6 p-6 sm:grid-cols-2 lg:grid-cols-3">
        <Fact label="Contact">
          <p>{phone || "N/A"}</p>
          <p className="text-xs font-medium text-muted-foreground">{email || "N/A"}</p>
        </Fact>

        <Fact label="Gender">
          <span className="capitalize">{gender || "N/A"}</span>
        </Fact>

        <Fact label="Experience">{user?.experience ?? 0} Years</Fact>

        <Fact label="Preferred Job Type">
          {user?.prefferedJobTypes?.length ? user.prefferedJobTypes.join(", ") : "N/A"}
        </Fact>

        <Fact label="Availability">
          <p>{user?.availability ? new Date(user.availability).toDateString() : "N/A"}</p>
          {user?.shiftType && (
            <p className="text-xs font-medium text-muted-foreground">{user.shiftType} Shift</p>
          )}
        </Fact>

        <Fact label="Subscription">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={user?.subscription?.status || "none"} />
            {user?.subscription?.renewalDate && (
              <span className="text-xs text-muted-foreground">
                Renews {new Date(user.subscription.renewalDate).toLocaleDateString()}
              </span>
            )}
          </div>
        </Fact>

        <Fact label="Joined">
          {user?.joinedAt ? new Date(user.joinedAt).toLocaleString() : "N/A"}
        </Fact>

        <Fact label="Last Active">
          {user?.lastActiveAt ? new Date(user.lastActiveAt).toLocaleString() : "N/A"}
        </Fact>
      </Card>

      {/* DOCUMENTS */}
      <Card className="mt-6 p-6">
        <h3 className="mb-4 text-base font-bold">Documents</h3>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <DocumentGroup title="Resumes" items={user?.documents?.resumes ?? user?.documents?.resume} />
          <DocumentGroup title="Certificates" items={user?.documents?.certificates} />
          <DocumentGroup title="Degrees" items={user?.documents?.degrees} />
        </div>
      </Card>

      {/* ---------------- APPROVE MODAL ---------------- */}
      <Modal
        open={showApproveModal}
        onClose={() => setShowApproveModal(false)}
        title="Approve consultant?"
        busy={isUpdatingStatus}
      >
        <p className="text-sm text-muted-foreground">
          Approving this consultant will send them an email and push notification.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setShowApproveModal(false)}
            disabled={isUpdatingStatus}
            className="btn-outline"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => handleUpdateStatus("approved")}
            disabled={isUpdatingStatus}
            className="btn-gold"
          >
            {isUpdatingStatus && <Spinner />}
            {isUpdatingStatus ? "Processing..." : "Approve"}
          </button>
        </div>
      </Modal>

      {/* ---------------- REJECT MODAL ---------------- */}
      <Modal
        open={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        title="Reject consultant?"
        busy={isUpdatingStatus}
      >
        <p className="text-sm text-muted-foreground">
          Rejection is final and cannot be undone. An email and push notification will be sent.
        </p>
        <div className="mt-4">
          <label htmlFor="reject-user-reason" className="label">
            Reason (optional)
          </label>
          <textarea
            id="reject-user-reason"
            maxLength={500}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Incomplete certification documents"
            className="input"
          />
          <p className="mt-1 text-right text-xs text-muted-foreground">
            {rejectReason.length}/500
          </p>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setShowRejectModal(false)}
            disabled={isUpdatingStatus}
            className="btn-outline"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => handleUpdateStatus("rejected")}
            disabled={isUpdatingStatus}
            className="btn-danger"
          >
            {isUpdatingStatus && <Spinner />}
            {isUpdatingStatus ? "Rejecting..." : "Reject"}
          </button>
        </div>
      </Modal>

      {/* ---------------- SUSPEND / UNSUSPEND MODAL ---------------- */}
      <Modal
        open={showSuspendModal}
        onClose={() => setShowSuspendModal(false)}
        title={isSuspended ? "Unsuspend consultant?" : "Suspend consultant?"}
        busy={isTogglingSuspend}
      >
        <p className="text-sm text-muted-foreground">
          {isSuspended
            ? "Restoring this consultant will allow them to log in and appear in searches again."
            : "Suspending this consultant invalidates their active sessions, blocks login, and hides them from company search while preserving their data."}
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setShowSuspendModal(false)}
            disabled={isTogglingSuspend}
            className="btn-outline"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleToggleSuspend}
            disabled={isTogglingSuspend}
            className={isSuspended ? "btn-gold" : "btn-danger"}
          >
            {isTogglingSuspend && <Spinner />}
            {isTogglingSuspend
              ? "Processing..."
              : isSuspended
              ? "Yes, Unsuspend"
              : "Yes, Suspend"}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default UserDetails;
