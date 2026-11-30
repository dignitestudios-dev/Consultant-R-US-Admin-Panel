import React, { useState, useEffect } from "react";
import { FaUsers, FaClipboardList, FaFileContract, FaBell, FaChevronRight, FaChevronLeft, FaEye } from "react-icons/fa";
import { useNavigate } from "react-router";
import axios from "../../axios";  // Import axios instance
import Cookies from "js-cookie";
import { ErrorToast } from "../../components/global/Toaster";
import { Avatar, Card, EmptyState, PageHeader, SkeletonBlock } from "../../components/ui/primitives";
import { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from "recharts";

const DummyHome = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    activeUsers: 0,
    jobPostings: 0,
    contracts: 0,
    notifications: 0,
  });
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    itemsPerPage: 20,
  });
  const [loading, setLoading] = useState(false);

  // Fetch dashboard data
  const fetchDashboardData = async (page = 1) => {
    setLoading(true);
    try {
      const token = Cookies.get("token");
      const response = await axios.get(`/admin/admin-dashboard?page=${page}&limit=${pagination.itemsPerPage}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.success) {
        setStats({
          activeUsers: response.data.data.activeUsers,
          jobPostings: response.data.data.jobPostings,
          contracts: response.data.data.contracts,
          notifications: response.data.data.notifications,
        });
        setUsers(response.data.data.users);
        setPagination({
          ...pagination,
          currentPage: response.data.data.pagination.currentPage,
          totalPages: response.data.data.pagination.totalPages,
        });
      } else {
        ErrorToast(response.data.message || "Failed to fetch dashboard data");
      }
    } catch (error) {
      console.error("Error fetching dashboard data", error);
      ErrorToast("An error occurred while fetching dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData(pagination.currentPage);
  }, [pagination.currentPage]);

  const handleViewAll = () => {
    navigate('/app/users');
  };

  const handleViewClick = (userId) => {
    navigate(`/app/user-details/${userId}`);
  };

  const statCards = [
    { title: "Active Users", value: stats.activeUsers, icon: <FaUsers /> },
    { title: "Job Postings", value: stats.jobPostings, icon: <FaClipboardList /> },
    { title: "Contracts", value: stats.contracts, icon: <FaFileContract /> },
    { title: "Notifications", value: stats.notifications, icon: <FaBell /> },
  ];

  const lineData = [
    { name: "Jan", Users: 100, Listers: 50 },
    { name: "Feb", Users: 200, Listers: 150 },
    { name: "Mar", Users: 300, Listers: 180 },
    { name: "Apr", Users: 350, Listers: 200 },
    { name: "May", Users: 400, Listers: 250 },
    { name: "Jun", Users: 500, Listers: 300 },
    { name: "Jul", Users: 600, Listers: 400 },
    { name: "Aug", Users: 735, Listers: 500 },
    { name: "Sep", Users: 650, Listers: 480 },
    { name: "Oct", Users: 700, Listers: 520 },
    { name: "Nov", Users: 720, Listers: 540 },
    { name: "Dec", Users: 800, Listers: 600 },
  ];

  const subscriptionData = [
    { plan: "Basic", subscribers: 120 },
    { plan: "Standard", subscribers: 90 },
    { plan: "Premium", subscribers: 60 },
  ];

  const handlePageChange = (page) => {
    if (page < 1 || page > pagination.totalPages) return;
    setPagination({ ...pagination, currentPage: page });
  };

  const chartAxis = { stroke: "#9db0bd", fontSize: 12, tickLine: false, axisLine: false };
  const tooltipProps = {
    cursor: { fill: "rgb(255 255 255 / 0.04)" },
    contentStyle: {
      background: "#132630",
      border: "1px solid #243642",
      borderRadius: 10,
      color: "#fff",
      fontSize: 13,
    },
    labelStyle: { color: "#9db0bd" },
  };

  return (
    <div>
      <PageHeader title="Dashboard" description="Overview of your data" />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card, idx) => (
          <Card key={idx} className="flex items-center gap-4 p-5">
            <span className="grid size-12 flex-none place-items-center rounded-xl bg-gold-soft text-xl text-gold">
              {card.icon}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm text-muted-foreground">{card.title}</p>
              {loading ? (
                <SkeletonBlock className="mt-1 h-7 w-16" />
              ) : (
                <p className="text-2xl font-extrabold tracking-tight">{card.value}</p>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h3 className="mb-5 text-base font-bold">Revenue by Users</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#243642" />
              <XAxis dataKey="name" {...chartAxis} />
              <YAxis {...chartAxis} />
              <Tooltip {...tooltipProps} />
              <Legend wrapperStyle={{ fontSize: 13 }} />
              <Bar dataKey="Users" fill="#a9742a" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Listers" fill="#d1a662" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5">
          <h3 className="mb-5 text-base font-bold">Subscription Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={subscriptionData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#243642" />
              <XAxis dataKey="plan" {...chartAxis} />
              <YAxis {...chartAxis} />
              <Tooltip {...tooltipProps} />
              <Legend wrapperStyle={{ fontSize: 13 }} />
              <Bar dataKey="subscribers" fill="#c19a4d" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Recent Users Section */}
      <Card className="mt-6 overflow-hidden">
        <div className="flex items-center justify-between gap-4 p-5">
          <h3 className="text-lg font-bold">Users Management</h3>
          <button
            type="button"
            onClick={handleViewAll}
            className="text-sm font-semibold text-gold hover:underline"
          >
            View All
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th className="w-12">#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Signup Date</th>
                <th>Gender</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && users.length === 0 ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 6 }).map((__, j) => (
                      <td key={j}>
                        <SkeletonBlock className="h-5 w-full max-w-[140px]" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState title="No users yet" message="New sign-ups will appear here." />
                  </td>
                </tr>
              ) : (
                users.map((user, idx) => (
                  <tr key={user._id}>
                    <td className="text-muted-foreground">{idx + 1}</td>
                    <td>
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar
                          src={user.signUpRecord?.profilePicture}
                          name={user.signUpRecord?.fullName}
                          className="size-9"
                          textClass="text-xs"
                        />
                        <span className="truncate font-semibold">{user.signUpRecord?.fullName}</span>
                      </div>
                    </td>
                    <td className="max-w-[240px] truncate" title={user.signUpRecord?.email}>
                      {user.signUpRecord?.email}
                    </td>
                    <td className="whitespace-nowrap">
                      {user.signUpRecord?.createdAt
                        ? new Date(user.signUpRecord.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="capitalize">{user.signUpRecord?.gender}</td>
                    <td className="text-right">
                      <button
                        type="button"
                        onClick={() => handleViewClick(user._id)}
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

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => handlePageChange(pagination.currentPage - 1)}
            disabled={pagination.currentPage <= 1}
            className="btn-outline btn-sm size-9 !px-0"
            aria-label="Previous Page"
          >
            <FaChevronLeft className="size-3.5" />
          </button>
          {[...Array(pagination.totalPages)].map((_, index) => (
            <button
              type="button"
              key={index}
              onClick={() => handlePageChange(index + 1)}
              aria-current={pagination.currentPage === index + 1 ? "page" : undefined}
              className={`${
                pagination.currentPage === index + 1 ? "btn-gold" : "btn-outline"
              } btn-sm min-w-9 !px-3`}
            >
              {index + 1}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handlePageChange(pagination.currentPage + 1)}
            disabled={pagination.currentPage >= pagination.totalPages}
            className="btn-outline btn-sm size-9 !px-0"
            aria-label="Next Page"
          >
            <FaChevronRight className="size-3.5" />
          </button>
        </nav>
      )}
    </div>
  );
};

export default DummyHome;
