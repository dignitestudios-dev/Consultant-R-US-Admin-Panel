import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, CheckCircle2, ExternalLink, FileText } from "lucide-react";
import axios from "../../axios"; //
import Cookies from "js-cookie";  // Import js-cookie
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

  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);  // Modal state
  const [isApproving, setIsApproving] = useState(false);  // Approving state

  // Retrieve token from cookies
  const token = Cookies.get("token");

  // Fetch company info
  const fetchCompany = async () => {
    try {
      setLoading(true);

      const res = await axios.get(`/admin/get-contractor/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,  // Include token in the header
        },
      });

      if (res.data?.success) {
        setCompany(res.data.data);
      }
    } catch (err) {
      console.log("Error fetching company:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompany();
  }, [id]);

  // Handle approval action (PATCH request)
  const handleApprove = async () => {
    try {
      setIsApproving(true); // Disable button during approval
      const response = await axios.patch(
        `/admin/contractors/${id}/approve`,
        {}, // Empty body (can be adjusted if needed)
        {
          headers: {
            Authorization: `Bearer ${token}`,  // Include token in the header
          },
        }
      );

      if (response.data?.success) {
        setCompany(prevCompany => ({ ...prevCompany, status: 'approved' }));
        setIsModalOpen(false); // Close modal after successful approval
      } else {
        console.error("Approval failed:", response.data?.message || "Unknown error");
      }
    } catch (error) {
      console.error("Error approving company:", error);
    } finally {
      setIsApproving(false); // Re-enable button after completion
    }
  };

  // Open modal on Approve button click
  const openApproveModal = () => {
    setIsModalOpen(true);
  };

  // Close the modal
  const closeModal = () => {
    setIsModalOpen(false);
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

  return (
    <div>
      <PageHeader
        back={<BackLink />}
        title="Company Details"
        actions={
          /* Show Approve Button Only If Status is Not "approved" */
          company.status !== "approved" && (
            <button type="button" onClick={openApproveModal} className="btn-gold">
              <CheckCircle2 className="size-4" /> Approve
            </button>
          )
        }
      />

      {/* Overview */}
      <Card className="flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center">
        <Avatar
          src={company.profilePicture}
          name={company.companyName}
          className="size-24"
          textClass="text-2xl"
        />
        <div className="min-w-0">
          <h2 className="break-words text-2xl font-extrabold tracking-tight">{company.companyName}</h2>
          {company.industryFocus && (
            <p className="mt-0.5 text-sm text-muted-foreground">{company.industryFocus}</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <StatusBadge status={company.status} />
            <p className="break-all text-xs text-muted-foreground">ID: {company._id}</p>
          </div>
        </div>
      </Card>

      {/* Info Grid */}
      <Card className="mt-6 grid grid-cols-1 gap-6 p-6 sm:grid-cols-2 lg:grid-cols-4">
        <Fact label="Email">{company.email}</Fact>
        <Fact label="Company Size">{company.companySize || "N/A"}</Fact>
        <Fact label="Website">
          {company.webUrl?.[0] ? (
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
          {company.city}, {company.state}, {company.country}
        </Fact>
      </Card>

      {/* Description */}
      <Card className="mt-6 p-6">
        <h3 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          About Company
        </h3>
        <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed">
          {company.description || "No description available."}
        </p>
      </Card>

      {/* LICENSE */}
      <Card className="mt-6 p-6">
        <h3 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Company License
        </h3>

        <div className="mt-3">
          {company.licence ? (
            <a
              href={company.licence}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-block"
              title="Open license in a new tab"
            >
              {company.licence.toLowerCase().endsWith(".pdf") ? (
                // PDF fallback preview
                <div className="flex size-40 flex-col items-center justify-center gap-2 rounded-lg border border-border bg-secondary transition group-hover:border-gold">
                  <FileText className="size-8 text-gold" />
                  <span className="text-sm font-bold">PDF</span>
                </div>
              ) : (
                // Image preview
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
      <Modal open={isModalOpen} onClose={closeModal} title="Confirm approval" busy={isApproving}>
        <p className="text-sm text-muted-foreground">
          Are you sure you want to approve this company?
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={closeModal} disabled={isApproving} className="btn-outline">
            Cancel
          </button>
          <button type="button" onClick={handleApprove} disabled={isApproving} className="btn-gold">
            {isApproving && <Spinner />}
            {isApproving ? "Approving..." : "Approve"}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default CompanyDetails;
