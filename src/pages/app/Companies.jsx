import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router";
import { FaEye } from "react-icons/fa";
import { Search, RotateCcw } from "lucide-react";
import axios from "../../axios";
import { ErrorToast } from "../../components/global/Toaster";
import {
  Avatar,
  Card,
  EmptyState,
  PageHeader,
  Pagination,
  SkeletonBlock,
  StatusBadge,
} from "../../components/ui/primitives";

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name", label: "Name A to Z" },
];

const Companies = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [companies, setCompanies] = useState([]);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0 });

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [industry, setIndustry] = useState("");
  const [companySize, setCompanySize] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [city, setCity] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sort, setSort] = useState("newest");

  const [pagination, setPagination] = useState({
    itemsPerPage: 20,
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPagination((prev) => ({ ...prev, currentPage: 1 }));
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchCompanies = useCallback(async () => {
    try {
      setIsLoading(true);

      const queryParams = new URLSearchParams();
      queryParams.append("page", pagination.currentPage);
      queryParams.append("limit", pagination.itemsPerPage);
      if (search) queryParams.append("search", search);
      if (statusFilter !== "all") queryParams.append("status", statusFilter);
      if (industry.trim()) queryParams.append("industry", industry.trim());
      if (companySize.trim()) queryParams.append("companySize", companySize.trim());
      if (stateFilter.trim()) queryParams.append("state", stateFilter.trim());
      if (city.trim()) queryParams.append("city", city.trim());
      if (fromDate) queryParams.append("fromDate", fromDate);
      if (toDate) queryParams.append("toDate", toDate);
      if (sort) queryParams.append("sort", sort);

      const response = await axios.get(`/admin/companies?${queryParams.toString()}`);

      if (response?.data?.success) {
        const data = response?.data?.data;
        const serverPagination = response?.data?.pagination ?? data?.pagination;

        setCompanies(Array.isArray(data?.companies) ? data.companies : []);
        setCounts({
          pending: data?.counts?.pending ?? 0,
          approved: data?.counts?.approved ?? 0,
          rejected: data?.counts?.rejected ?? 0,
        });
        setPagination((prev) => ({
          ...prev,
          itemsPerPage: serverPagination?.itemsPerPage || prev?.itemsPerPage,
          currentPage: serverPagination?.currentPage || prev?.currentPage || 1,
          totalPages: serverPagination?.totalPages > 0 ? serverPagination.totalPages : 1,
          totalItems: serverPagination?.totalItems ?? 0,
        }));
      } else {
        ErrorToast(response?.data?.message || "Failed to fetch companies.");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      ErrorToast("An error occurred while fetching companies.");
    } finally {
      setIsLoading(false);
    }
  }, [
    pagination.currentPage,
    pagination.itemsPerPage,
    search,
    statusFilter,
    industry,
    companySize,
    stateFilter,
    city,
    fromDate,
    toDate,
    sort,
  ]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const handleStatusChange = (status) => {
    setStatusFilter(status);
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatusFilter("all");
    setIndustry("");
    setCompanySize("");
    setStateFilter("");
    setCity("");
    setFromDate("");
    setToDate("");
    setSort("newest");
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const totalAllCount =
    (counts.pending ?? 0) + (counts.approved ?? 0) + (counts.rejected ?? 0);

  return (
    <div>
      <PageHeader
        title="Companies Management"
        description="Review company sign-ups, filter by location or industry, and manage approvals."
        actions={
          <div
            role="tablist"
            aria-label="Filter companies by status"
            className="inline-flex flex-wrap gap-1 rounded-lg border border-border bg-card p-1"
          >
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.value;
              const badgeCount =
                tab.value === "all" ? totalAllCount : counts?.[tab.value] ?? 0;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleStatusChange(tab.value)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-sm font-semibold transition ${
                    active
                      ? "bg-gradient-to-b from-[#b47f2d] to-[#956420] text-white shadow-[0_6px_20px_-8px_rgb(169_116_42/0.7)]"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                      active ? "bg-white/20 text-white" : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    {badgeCount}
                  </span>
                </button>
              );
            })}
          </div>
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
              placeholder="Search company name or email..."
              className="input pl-9"
              aria-label="Search companies"
            />
          </div>

          <input
            type="text"
            value={industry}
            onChange={(e) => {
              setIndustry(e.target.value);
              setPagination((prev) => ({ ...prev, currentPage: 1 }));
            }}
            placeholder="Industry (e.g. Energy)"
            className="input"
            aria-label="Filter by industry"
          />

          <input
            type="text"
            value={companySize}
            onChange={(e) => {
              setCompanySize(e.target.value);
              setPagination((prev) => ({ ...prev, currentPage: 1 }));
            }}
            placeholder="Company size (e.g. 51-200)"
            className="input"
            aria-label="Filter by company size"
          />

          <input
            type="text"
            value={stateFilter}
            onChange={(e) => {
              setStateFilter(e.target.value);
              setPagination((prev) => ({ ...prev, currentPage: 1 }));
            }}
            placeholder="State (e.g. Texas)"
            className="input"
            aria-label="Filter by state"
          />

          <input
            type="text"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPagination((prev) => ({ ...prev, currentPage: 1 }));
            }}
            placeholder="City (e.g. Houston)"
            className="input"
            aria-label="Filter by city"
          />

          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPagination((prev) => ({ ...prev, currentPage: 1 }));
            }}
            className="input"
            aria-label="Joined from date"
            title="Joined from date"
          />

          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPagination((prev) => ({ ...prev, currentPage: 1 }));
            }}
            className="input"
            aria-label="Joined to date"
            title="Joined to date"
          />

          <div className="flex gap-2">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPagination((prev) => ({ ...prev, currentPage: 1 }));
              }}
              className="input flex-1"
              aria-label="Sort companies"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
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

      <Card className="overflow-hidden">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th className="w-12">#</th>
                <th>Company</th>
                <th>Email</th>
                <th>Industry / Size</th>
                <th>Location</th>
                <th>Joined Date</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <tr key={idx}>
                    <td><SkeletonBlock className="h-5 w-6" /></td>
                    <td>
                      <div className="flex items-center gap-3">
                        <SkeletonBlock className="size-10 rounded-full" />
                        <SkeletonBlock className="h-5 w-32" />
                      </div>
                    </td>
                    <td><SkeletonBlock className="h-5 w-44" /></td>
                    <td><SkeletonBlock className="h-5 w-24" /></td>
                    <td><SkeletonBlock className="h-5 w-28" /></td>
                    <td><SkeletonBlock className="h-5 w-20" /></td>
                    <td><SkeletonBlock className="h-6 w-20 rounded-full" /></td>
                    <td className="text-right"><SkeletonBlock className="ml-auto h-9 w-28" /></td>
                  </tr>
                ))
              ) : !companies?.length ? (
                <tr>
                  <td colSpan={8}>
                    <EmptyState
                      title="No companies found"
                      message={
                        statusFilter === "all"
                          ? "Try adjusting your search or filters."
                          : `There are no ${statusFilter} companies matching these filters.`
                      }
                    />
                  </td>
                </tr>
              ) : (
                companies.map((company, index) => {
                  const logo = company?.logo || company?.profilePicture;
                  const joined = company?.joinedAt || company?.createdAt;
                  const rowNum =
                    ((pagination?.currentPage ?? 1) - 1) * (pagination?.itemsPerPage ?? 20) +
                    index +
                    1;
                  const locationParts = [company?.city, company?.state].filter(Boolean);

                  return (
                    <tr key={company?._id ?? index}>
                      <td className="text-muted-foreground">{rowNum}</td>
                      <td>
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar src={logo} name={company?.companyName} />
                          <span className="truncate font-semibold">{company?.companyName}</span>
                        </div>
                      </td>
                      <td className="max-w-[240px] truncate" title={company?.email}>
                        {company?.email || "—"}
                      </td>
                      <td>
                        <p className="truncate">{company?.industry || "—"}</p>
                        {company?.companySize && (
                          <p className="text-xs text-muted-foreground">{company.companySize}</p>
                        )}
                      </td>
                      <td className="truncate">
                        {locationParts.length ? locationParts.join(", ") : "—"}
                      </td>
                      <td className="whitespace-nowrap text-muted-foreground">
                        {joined ? new Date(joined).toLocaleDateString() : "—"}
                      </td>
                      <td>
                        <StatusBadge status={company?.status} />
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          onClick={() => navigate(`/app/company-details/${company?._id}`)}
                          className="btn-outline btn-sm"
                        >
                          <FaEye className="size-3.5 text-gold" /> View Details
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        itemsPerPage={pagination.itemsPerPage}
        onPageChange={(p) => setPagination((prev) => ({ ...prev, currentPage: p }))}
        onLimitChange={(limit) =>
          setPagination((prev) => ({ ...prev, itemsPerPage: limit, currentPage: 1 }))
        }
      />
    </div>
  );
};

export default Companies;
