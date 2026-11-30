import React, { useState, useEffect } from "react";
import { FaEye } from "react-icons/fa";
import { useNavigate } from "react-router";
import axios from "../../axios"; // <-- using axios.js
import {
  Avatar,
  Card,
  EmptyState,
  PageHeader,
  SkeletonBlock,
  StatusBadge,
} from "../../components/ui/primitives";

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
];

const Companies = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [companies, setCompanies] = useState([]);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all"); // <-- Track selected status filter

  const fetchCompanies = async () => {
    try {
      setIsLoading(true);

      // Build query string based on page and statusFilter
      const queryParams = new URLSearchParams();
      queryParams.append("page", page);
      if (statusFilter !== "all") {
        queryParams.append("status", statusFilter);
      }

      const response = await axios.get(`/admin/get-contractors?${queryParams.toString()}`);

      if (response.data?.success) {
        setCompanies(response.data.data);
      }
    } catch (error) {
      console.log("Fetch error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Fetch companies when the page or status filter changes
    fetchCompanies();
  }, [page, statusFilter]);

  const handleViewClick = (id) => {
    navigate(`/app/company-details/${id}`);
  };

  const handleStatusChange = (status) => {
    setStatusFilter(status);
    setPage(1); // Reset to page 1 when filter changes
  };

  return (
    <div>
      <PageHeader
        title="Companies Management"
        description="Review company sign-ups and approve verified companies."
        actions={
          <div
            role="tablist"
            aria-label="Filter companies by status"
            className="inline-flex gap-1 rounded-lg border border-border bg-card p-1"
          >
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleStatusChange(tab.value)}
                  className={`h-9 rounded-md px-4 text-sm font-semibold transition ${
                    active
                      ? "bg-gradient-to-b from-[#b47f2d] to-[#956420] text-white shadow-[0_6px_20px_-8px_rgb(169_116_42/0.7)]"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        }
      />

      <Card className="overflow-hidden">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th className="w-12">#</th>
                <th>Company Name</th>
                <th>Email</th>
                <th>Joined Date</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <tr key={idx}>
                    <td>
                      <SkeletonBlock className="h-5 w-6" />
                    </td>
                    <td>
                      <div className="flex items-center gap-3">
                        <SkeletonBlock className="size-10 rounded-full" />
                        <SkeletonBlock className="h-5 w-32" />
                      </div>
                    </td>
                    <td>
                      <SkeletonBlock className="h-5 w-44" />
                    </td>
                    <td>
                      <SkeletonBlock className="h-5 w-20" />
                    </td>
                    <td>
                      <SkeletonBlock className="h-6 w-20 rounded-full" />
                    </td>
                    <td className="text-right">
                      <SkeletonBlock className="ml-auto h-9 w-32" />
                    </td>
                  </tr>
                ))
              ) : companies.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      title="No companies found"
                      message={
                        statusFilter === "all"
                          ? "Companies will appear here once they sign up."
                          : `There are no ${statusFilter} companies right now.`
                      }
                    />
                  </td>
                </tr>
              ) : (
                companies.map((company, index) => (
                  <tr key={company._id}>
                    <td className="text-muted-foreground">{index + 1}</td>
                    <td>
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar src={company.profilePicture} name={company.companyName} />
                        <span className="truncate font-semibold">{company.companyName}</span>
                      </div>
                    </td>
                    <td className="max-w-[260px] truncate" title={company.email}>
                      {company.email}
                    </td>
                    <td className="whitespace-nowrap">
                      {new Date(company.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <StatusBadge status={company.status} />
                    </td>
                    <td className="text-right">
                      <button
                        type="button"
                        onClick={() => handleViewClick(company._id)}
                        className="btn-outline btn-sm"
                      >
                        <FaEye className="size-3.5 text-gold" /> View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default Companies;
