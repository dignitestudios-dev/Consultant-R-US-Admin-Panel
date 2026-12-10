import React, { useState, useEffect, useCallback } from "react";
import { FaEye } from "react-icons/fa";
import { Search, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router";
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

const EXPERIENCE_OPTIONS = [
  { value: "", label: "All Experience" },
  { value: "0-5", label: "0–5 years" },
  { value: "5-10", label: "5–10 years" },
  { value: "10-15", label: "10–15 years" },
  { value: "15-20", label: "15–20 years" },
  { value: "20+", label: "20+ years" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name", label: "Name A to Z" },
  { value: "experience", label: "Most experience" },
];

const Users = () => {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [subscription, setSubscription] = useState("");
  const [gender, setGender] = useState("");
  const [industry, setIndustry] = useState("");
  const [experience, setExperience] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sort, setSort] = useState("newest");

  const [pagination, setPagination] = useState({
    itemsPerPage: 20,
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  });

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPagination((prev) => ({ ...prev, currentPage: 1 }));
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("page", pagination.currentPage);
      params.append("limit", pagination.itemsPerPage);
      if (search) params.append("search", search);
      if (subscription) params.append("subscription", subscription);
      if (gender) params.append("gender", gender);
      if (industry.trim()) params.append("industry", industry.trim());
      if (experience) params.append("experience", experience);
      if (fromDate) params.append("fromDate", fromDate);
      if (toDate) params.append("toDate", toDate);
      if (sort) params.append("sort", sort);

      const response = await axios.get(`/admin/users?${params.toString()}`);

      if (response?.data?.success) {
        const data = response?.data?.data;
        const serverPagination = response?.data?.pagination ?? data?.pagination;

        setUsers(Array.isArray(data?.users) ? data.users : []);

        setPagination((prev) => ({
          ...prev,
          itemsPerPage: serverPagination?.itemsPerPage || prev?.itemsPerPage,
          currentPage: serverPagination?.currentPage || prev?.currentPage || 1,
          totalPages: serverPagination?.totalPages > 0 ? serverPagination.totalPages : 1,
          totalItems: serverPagination?.totalItems ?? 0,
        }));
      } else {
        ErrorToast(response?.data?.message || "Failed to fetch users");
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      ErrorToast("An error occurred while fetching users.");
    } finally {
      setIsLoading(false);
    }
  }, [
    pagination.currentPage,
    pagination.itemsPerPage,
    search,
    subscription,
    gender,
    industry,
    experience,
    fromDate,
    toDate,
    sort,
  ]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleResetFilters = () => {
    setSearchInput("");
    setSearch("");
    setSubscription("");
    setGender("");
    setIndustry("");
    setExperience("");
    setFromDate("");
    setToDate("");
    setSort("newest");
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  return (
    <div>
      <PageHeader
        title="Users Management"
        description={
          !isLoading
            ? `${pagination.totalItems || users?.length || 0} registered consultants`
            : "Browse, filter, and manage registered consultants."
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
              placeholder="Search name, email, phone..."
              className="input pl-9"
              aria-label="Search users"
            />
          </div>

          <select
            value={subscription}
            onChange={(e) => {
              setSubscription(e.target.value);
              setPagination((prev) => ({ ...prev, currentPage: 1 }));
            }}
            className="input"
            aria-label="Filter by subscription"
          >
            <option value="">All Subscriptions</option>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="none">None</option>
          </select>

          <select
            value={gender}
            onChange={(e) => {
              setGender(e.target.value);
              setPagination((prev) => ({ ...prev, currentPage: 1 }));
            }}
            className="input"
            aria-label="Filter by gender"
          >
            <option value="">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>

          <select
            value={experience}
            onChange={(e) => {
              setExperience(e.target.value);
              setPagination((prev) => ({ ...prev, currentPage: 1 }));
            }}
            className="input"
            aria-label="Filter by experience"
          >
            {EXPERIENCE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={industry}
            onChange={(e) => {
              setIndustry(e.target.value);
              setPagination((prev) => ({ ...prev, currentPage: 1 }));
            }}
            placeholder="Industry (e.g. Drilling)"
            className="input"
            aria-label="Filter by industry"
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
              aria-label="Sort users"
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

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th className="w-12">#</th>
                <th>Consultant</th>
                <th>Contact</th>
                <th>Industry / Exp</th>
                <th>Subscription</th>
                <th>Joined</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 8 }).map((_, idx) => (
                  <tr key={idx}>
                    <td><SkeletonBlock className="h-5 w-6" /></td>
                    <td>
                      <div className="flex items-center gap-3">
                        <SkeletonBlock className="size-10 rounded-full" />
                        <SkeletonBlock className="h-5 w-28" />
                      </div>
                    </td>
                    <td><SkeletonBlock className="h-5 w-40" /></td>
                    <td><SkeletonBlock className="h-5 w-24" /></td>
                    <td><SkeletonBlock className="h-6 w-20 rounded-full" /></td>
                    <td><SkeletonBlock className="h-5 w-20" /></td>
                    <td className="text-right"><SkeletonBlock className="ml-auto h-9 w-28" /></td>
                  </tr>
                ))
              ) : !users?.length ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      title="No users found"
                      message="Try adjusting your search or filter criteria."
                    />
                  </td>
                </tr>
              ) : (
                users.map((user, idx) => {
                  const fullName = user?.fullName || user?.signUpRecord?.fullName || "—";
                  const photo = user?.photo || user?.signUpRecord?.profilePicture;
                  const email = user?.email || user?.signUpRecord?.email;
                  const phone = user?.phone || user?.signUpRecord?.phone;
                  const rowNum =
                    ((pagination?.currentPage ?? 1) - 1) * (pagination?.itemsPerPage ?? 20) +
                    idx +
                    1;

                  return (
                    <tr key={user?._id ?? idx}>
                      <td className="text-muted-foreground">{rowNum}</td>
                      <td>
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar src={photo} name={fullName} />
                          <div className="min-w-0">
                            <p className="truncate font-semibold">{fullName}</p>
                            {user?.gender && (
                              <p className="text-xs capitalize text-muted-foreground">
                                {user.gender}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="max-w-[240px]">
                        <p className="truncate" title={email}>
                          {email || "—"}
                        </p>
                        {phone && (
                          <p className="truncate text-xs text-muted-foreground">{phone}</p>
                        )}
                      </td>
                      <td>
                        <p className="truncate">{user?.industry || "—"}</p>
                        <p className="text-xs text-muted-foreground">
                          {user?.experience != null ? `${user.experience} yrs` : "—"}
                        </p>
                      </td>
                      <td>
                        <StatusBadge status={user?.subscription || "none"} />
                      </td>
                      <td className="whitespace-nowrap text-muted-foreground">
                        {user?.joinedAt ? new Date(user.joinedAt).toLocaleDateString() : "—"}
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          onClick={() => navigate(`/app/user-details/${user?._id}`)}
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
        onPageChange={(page) => setPagination((prev) => ({ ...prev, currentPage: page }))}
        onLimitChange={(limit) =>
          setPagination((prev) => ({ ...prev, itemsPerPage: limit, currentPage: 1 }))
        }
      />
    </div>
  );
};

export default Users;
