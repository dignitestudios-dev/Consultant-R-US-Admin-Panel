import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, Trash2 } from "lucide-react";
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

const UserDetails = () => {
  const navigate = useNavigate();
  const { userId } = useParams();

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Delete user states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Approve / Reject states
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Fetch user details
  const fetchUser = async () => {
    try {
      const response = await axios.get(`/admin/get-user/${userId}`);
      if (response.data.success) {
        setUser(response.data.data.user);
      }
    } catch (error) {
      console.error("Error fetching user:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [userId]);

  // DELETE USER
  const handleDeleteUser = async () => {
    try {
      setIsDeleting(true);
      const res = await axios.post(`/admin/delete-user/${userId}`);

      if (res.data.success) {
        SuccessToast("User deleted successfully.");
        navigate("/app/users");
      }
    } catch (error) {
      ErrorToast("Failed to delete user.");
    } finally {
      setIsDeleting(false);
    }
  };

  // APPROVE / REJECT USER API
  const handleUpdateStatus = async (status) => {
    try {
      setIsUpdatingStatus(true);

      const res = await axios.post("/admin/approve-reject-user", {
        userId,
        status,
      });

      if (res.data.success) {
        SuccessToast(`User ${status} successfully.`);

        // Close Modals
        setShowApproveModal(false);
        setShowRejectModal(false);

        // Refresh user
        fetchUser();
      }
    } catch (error) {
      ErrorToast("Failed to update user status.");
      console.error(error);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // ---------------------------- UI START ----------------------------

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

  return (
    <div>
      <PageHeader back={<BackLink />} title="User Details" />

      {/* PROFILE CARD */}
      <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
        <Avatar
          src={user.signUpRecord?.profilePicture}
          name={user.signUpRecord?.fullName}
          className="size-20"
          textClass="text-2xl"
        />

        <div className="min-w-0">
          <h2 className="break-words text-xl font-extrabold tracking-tight">
            {user.signUpRecord?.fullName}
          </h2>
          {user.jobTitle && <p className="text-sm text-muted-foreground">{user.jobTitle}</p>}
          {user.industry && <p className="text-sm text-muted-foreground">{user.industry}</p>}
        </div>

        <div className="flex items-center gap-3 sm:ml-auto">
          {/* Approve / Reject buttons are intentionally disabled for now. */}
          <button type="button" onClick={() => setShowDeleteModal(true)} className="btn-danger">
            <Trash2 className="size-4" /> Delete User
          </button>
        </div>
      </Card>

      {/* INFO GRID */}
      <Card className="mt-6 grid grid-cols-1 gap-6 p-6 sm:grid-cols-2">
        <Fact label="Number">
          <p>{user.signUpRecord?.phone || "N/A"}</p>
          <p className="text-xs font-medium text-muted-foreground">{user.email}</p>
        </Fact>

        <Fact label="Experience">{user.experience} Years</Fact>

        <Fact label="Preferred Job Type">{user.prefferedJobTypes?.join(", ")}</Fact>

        <Fact label="Availability">
          <p>{new Date(user.availability).toDateString()}</p>
          <p className="text-xs font-medium text-muted-foreground">{user.shiftType} Shift</p>
        </Fact>

        <Fact label="Status">
          <StatusBadge status={user.status} />
        </Fact>
      </Card>

      {/* ---------------- DELETE MODAL ---------------- */}
      <Modal
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete user?"
        busy={isDeleting}
      >
        <p className="text-sm text-muted-foreground">
          Are you sure you want to delete this user? This action cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setShowDeleteModal(false)}
            disabled={isDeleting}
            className="btn-outline"
          >
            Cancel
          </button>
          <button type="button" onClick={handleDeleteUser} disabled={isDeleting} className="btn-danger">
            {isDeleting && <Spinner />}
            {isDeleting ? "Deleting..." : "Yes, Delete"}
          </button>
        </div>
      </Modal>

      {/* ---------------- APPROVE MODAL ---------------- */}
      <Modal
        open={showApproveModal}
        onClose={() => setShowApproveModal(false)}
        title="Approve user?"
        busy={isUpdatingStatus}
      >
        <p className="text-sm text-muted-foreground">Are you sure you want to approve this user?</p>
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
        title="Reject user?"
        busy={isUpdatingStatus}
      >
        <p className="text-sm text-muted-foreground">Are you sure you want to reject this user?</p>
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
            {isUpdatingStatus ? "Processing..." : "Reject"}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default UserDetails;
