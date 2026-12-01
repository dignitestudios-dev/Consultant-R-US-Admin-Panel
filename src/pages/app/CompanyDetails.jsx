import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router";
import { ArrowLeft, CheckCircle2, ExternalLink, FileText, Trash2, XCircle } from "lucide-react";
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
    to="/app/companies"
    className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
  >
    <ArrowLeft className="size-4" /> Back to companies
  </Link>
);

const CompanyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCompany = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/admin/companies/${id}`);
      if (res?.data?.success) {
        setCompany(res?.data?.data?.company ?? res?.data?.data ?? null);
      } else {
        ErrorToast(res?.data?.message || "Failed to fetch company.");
      }
    } catch (err) {
      console.error("Error fetching company:", err);
      ErrorToast("Failed to fetch company details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCompany();
  }, [fetchCompany]);

  const handleUpdateStatus = async (status) => {
    try {
      setIsUpdatingStatus(true);
      const body =
        status === "rejected" && rejectReason.trim()
          ? { status, reason: rejectReason.trim() }
          : { status };

      const response = await axios.patch(`/admin/companies/${id}/status`, body);

      if (response?.data?.success) {
        SuccessToast(`Company ${status} successfully.`);
        setShowApproveModal(false);
        setShowRejectModal(false);
        setRejectReason("");
        fetchCompany();
      } else {
        ErrorToast(response?.data?.message || "Failed to update company status.");
      }
    } catch (error) {
      console.error("Error updating company status:", error);
      ErrorToast(error?.response?.data?.message || "Failed to update company status.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleDeleteCompany = async () => {
    try {
      setIsDeleting(true);
      const response = await axios.delete(`/admin/companies/${id}`);
      if (response?.data?.success) {
        SuccessToast(response?.data?.message || "Company deleted successfully.");
        navigate("/app/companies");
      } else {
        ErrorToast(response?.data?.message || "Failed to delete company.");
      }
    } catch (error) {
      console.error("Error deleting company:", error);
      ErrorToast(error?.response?.data?.message || "Failed to delete company.");
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div aria-busy="true">
        <SkeletonBlock className="mb-6 h-9 w-64" />
        <Card className="flex items-center gap-5 p-6">
          <SkeletonBlock className="size-24 rounded-full" />
          <div className="space-y-3">
            <SkeletonBlock className="h-7 w-56" />
            <SkeletonBlock className="h-4 w-36" />
          </div>
        </Card>
        <SkeletonBlock className="mt-6 h-40 w-full" />
      </div>
    );
  }

  if (!company) {
    return (
      <div>
        <BackLink />
        <Card className="px-6 py-16 text-center">
          <p className="font-bold">Company not found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            It may have been removed, or the link is incorrect.
          </p>
        </Card>
      </div>
    );
  }

  const logo = company?.logo || company?.profilePicture;
  const statusKey = String(company?.status ?? "").toLowerCase();
  const canReview = statusKey !== "rejected";
  const joined = company?.joinedAt || company?.createdAt;
  const locationParts = [company?.city, company?.state, company?.country].filter(Boolean);

  return (
    <div>
      <PageHeader
        back={<BackLink />}
        title="Company Details"
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            {canReview && statusKey !== "approved" && (
              <button
                type="button"
                onClick={() => setShowApproveModal(true)}
                className="btn-gold btn-sm"
              >
                <CheckCircle2 className="size-4" /> Approve
              </button>
            )}
            {canReview && (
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
              onClick={() => setShowDeleteModal(true)}
              className="btn-danger btn-sm"
            >
              <Trash2 className="size-4" /> Delete
            </button>
          </div>
        }
      />

      {/* Overview */}
      <Card className="flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center">
        <Avatar src={logo} name={company?.companyName} className="size-24" textClass="text-2xl" />
        <div className="min-w-0">
          <h2 className="break-words text-2xl font-extrabold tracking-tight">
            {company?.companyName}
          </h2>
          {company?.industryFocus && (
            <p className="mt-0.5 text-sm text-muted-foreground">{company.industryFocus}</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <StatusBadge status={company?.status} />
            <p className="break-all text-xs text-muted-foreground">ID: {company?._id}</p>
          </div>
        </div>
      </Card>

      {/* Info Grid */}
      <Card className="mt-6 grid grid-cols-1 gap-6 p-6 sm:grid-cols-2 lg:grid-cols-4">
        <Fact label="Contact">
          <p>{company?.email || "N/A"}</p>
          {company?.phone && (
            <p className="text-xs font-medium text-muted-foreground">{company.phone}</p>
          )}
          {company?.accountName && (
            <p className="text-xs font-medium text-muted-foreground">Account: {company.accountName}</p>
          )}
        </Fact>
        <Fact label="Company Size">{company?.companySize || "N/A"}</Fact>
        <Fact label="Website">
          {company?.webUrl?.[0] ? (
            <a
              href={company.webUrl[0]}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-full items-center gap-1 text-gold hover:underline"
            >
              <span className="truncate">{company.webUrl[0]}</span>
              <ExternalLink className="size-3.5 flex-none" />
            </a>
          ) : (
            <span className="text-muted-foreground">No Website</span>
          )}
        </Fact>
        <Fact label="Location">
          {locationParts.length ? locationParts.join(", ") : "N/A"}
        </Fact>
        <Fact label="Industry">{company?.industry || company?.industryFocus || "N/A"}</Fact>
        <Fact label="Joined">{joined ? new Date(joined).toLocaleString() : "N/A"}</Fact>
      </Card>

      {/* Description */}
      <Card className="mt-6 p-6">
        <h3 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          About Company
        </h3>
        <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed">
          {company?.description || "No description available."}
        </p>
      </Card>

      {/* LICENSE */}
      <Card className="mt-6 p-6">
        <h3 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Company License
        </h3>

        <div className="mt-3">
          {company?.licence ? (
            <a
              href={company.licence}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-block"
              title="Open license in a new tab"
            >
              {company.licence.toLowerCase().endsWith(".pdf") ? (
                <div className="flex size-40 flex-col items-center justify-center gap-2 rounded-lg border border-border bg-secondary transition group-hover:border-gold">
                  <FileText className="size-8 text-gold" />
                  <span className="text-sm font-bold">PDF</span>
                </div>
              ) : (
                <img
                  src={company.licence}
                  alt="Company License"
                  className="size-40 rounded-lg border border-border object-cover transition group-hover:border-gold"
                />
              )}
            </a>
          ) : (
            <p className="text-sm text-muted-foreground">No license uploaded.</p>
          )}
        </div>
      </Card>

      {/* Approve Confirmation Modal */}
      <Modal
        open={showApproveModal}
        onClose={() => setShowApproveModal(false)}
        title="Approve company?"
        busy={isUpdatingStatus}
      >
        <p className="text-sm text-muted-foreground">
          Approving this company allows them to log in and sends an email and push notification.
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
            {isUpdatingStatus ? "Approving..." : "Approve"}
          </button>
        </div>
      </Modal>

      {/* Reject Confirmation Modal */}
      <Modal
        open={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        title="Reject company?"
        busy={isUpdatingStatus}
      >
        <p className="text-sm text-muted-foreground">
          Rejection is final and cannot be undone. An email and push notification will be sent.
        </p>
        <div className="mt-4">
          <label htmlFor="reject-company-reason" className="label">
            Reason (optional)
          </label>
          <textarea
            id="reject-company-reason"
            maxLength={500}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Missing valid business license"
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

      {/* Soft Delete Confirmation Modal */}
      <Modal
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete company?"
        busy={isDeleting}
      >
        <p className="text-sm text-muted-foreground">
          This soft-deletes the company, hides it from lists, invalidates active sessions, and blocks login.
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
          <button
            type="button"
            onClick={handleDeleteCompany}
            disabled={isDeleting}
            className="btn-danger"
          >
            {isDeleting && <Spinner />}
            {isDeleting ? "Deleting..." : "Yes, Delete"}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default CompanyDetails;
