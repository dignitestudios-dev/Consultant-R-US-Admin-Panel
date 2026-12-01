import React, { useState, useEffect, useCallback } from "react";
import {
  FaUsers,
  FaBuilding,
  FaClock,
  FaCrown,
  FaUserPlus,
  FaBriefcase,
} from "react-icons/fa";
import { useNavigate } from "react-router";
import axios from "../../axios";
import { ErrorToast } from "../../components/global/Toaster";
import {
  Avatar,
  Card,
  EmptyState,
  PageHeader,
  SkeletonBlock,
  StatusBadge,
} from "../../components/ui/primitives";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

const PERIOD_OPTIONS = [
  { value: "last30days", label: "Last 30 days" },
  { value: "last6months", label: "Last 6 months" },
  { value: "last12months", label: "Last 12 months" },
];

const DummyHome = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalConsultants: 0,
    consultantsJoinedLast30Days: 0,
    totalCompanies: 0,
    companiesJoinedLast30Days: 0,
    pendingApprovals: 0,
    activeSubscriptions: 0,
  });
  const [recentActivity, setRecentActivity] = useState({
    consultants: [],
    companies: [],
  });
  const [loadingDashboard, setLoadingDashboard] = useState(true);

  const [period, setPeriod] = useState("last30days");
  const [graphs, setGraphs] = useState({
    signups: [],
    subscriptions: { active: 0, expired: 0, never: 0 },
    profileViews: [],
  });
  const [loadingGraphs, setLoadingGraphs] = useState(true);

  const fetchDashboard = useCallback(async () => {
    setLoadingDashboard(true);
    try {
      const response = await axios.get("/admin/admin-dashboard");
      if (response?.data?.success) {
        const payload = response?.data?.data;
        const s = payload?.stats;
        setStats({
          totalConsultants: s?.totalConsultants ?? 0,
          consultantsJoinedLast30Days: s?.consultantsJoinedLast30Days ?? 0,
          totalCompanies: s?.totalCompanies ?? 0,
          companiesJoinedLast30Days: s?.companiesJoinedLast30Days ?? 0,
          pendingApprovals: s?.pendingApprovals ?? 0,
          activeSubscriptions: s?.activeSubscriptions ?? 0,
        });
        setRecentActivity({
          consultants: Array.isArray(payload?.recentActivity?.consultants)
            ? payload.recentActivity.consultants
            : [],
          companies: Array.isArray(payload?.recentActivity?.companies)
            ? payload.recentActivity.companies
            : [],
        });
      } else {
        ErrorToast(response?.data?.message || "Failed to fetch dashboard data");
      }
    } catch (error) {
      console.error("Error fetching dashboard data", error);
      ErrorToast("An error occurred while fetching dashboard data.");
    } finally {
      setLoadingDashboard(false);
    }
  }, []);

  const fetchGraphs = useCallback(async (selectedPeriod) => {
    setLoadingGraphs(true);
    try {
      const response = await axios.get(`/admin/admin-dashboard/graphs?period=${selectedPeriod}`);
      if (response?.data?.success) {
        const payload = response?.data?.data;
        setGraphs({
          signups: Array.isArray(payload?.signups) ? payload.signups : [],
          subscriptions: {
            active: payload?.subscriptions?.active ?? 0,
            expired: payload?.subscriptions?.expired ?? 0,
            never: payload?.subscriptions?.never ?? 0,
          },
          profileViews: Array.isArray(payload?.profileViews) ? payload.profileViews : [],
        });
      } else {
        ErrorToast(response?.data?.message || "Failed to fetch dashboard graphs");
      }
    } catch (error) {
      console.error("Error fetching dashboard graphs", error);
      ErrorToast("An error occurred while fetching dashboard graphs.");
    } finally {
      setLoadingGraphs(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    fetchGraphs(period);
  }, [fetchGraphs, period]);

  const statCards = [
    {
      title: "Total Consultants",
      value: stats.totalConsultants,
      subtitle: `+${stats.consultantsJoinedLast30Days} in last 30 days`,
      icon: <FaUsers />,
    },
    {
      title: "New Consultants (30d)",
      value: stats.consultantsJoinedLast30Days,
      icon: <FaUserPlus />,
    },
    {
      title: "Total Companies",
      value: stats.totalCompanies,
      subtitle: `+${stats.companiesJoinedLast30Days} in last 30 days`,
      icon: <FaBuilding />,
    },
    {
      title: "New Companies (30d)",
      value: stats.companiesJoinedLast30Days,
      icon: <FaBriefcase />,
    },
    {
      title: "Pending Approvals",
      value: stats.pendingApprovals,
      icon: <FaClock />,
    },
    {
      title: "Active Subscriptions",
      value: stats.activeSubscriptions,
      icon: <FaCrown />,
    },
  ];

  const subscriptionChartData = [
    { status: "Active", count: graphs.subscriptions?.active ?? 0 },
    { status: "Expired", count: graphs.subscriptions?.expired ?? 0 },
    { status: "Never", count: graphs.subscriptions?.never ?? 0 },
  ];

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
      <PageHeader
        title="Dashboard"
        description="Live platform metrics, trends, and recent sign-ups."
        actions={
          <div
            role="tablist"
            aria-label="Graph time range"
            className="grid w-full grid-cols-3 gap-1 rounded-lg border border-border bg-card p-1 sm:inline-flex sm:w-auto"
          >
            {PERIOD_OPTIONS.map((opt) => {
              const active = period === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPeriod(opt.value)}
                  className={`flex h-9 items-center justify-center whitespace-nowrap rounded-md px-2 text-xs font-semibold transition sm:px-3 sm:text-sm ${
                    active
                      ? "bg-gradient-to-b from-[#b47f2d] to-[#956420] text-white shadow-[0_6px_20px_-8px_rgb(169_116_42/0.7)]"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        }
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card, idx) => (
          <Card key={idx} className="flex items-center gap-4 p-5">
            <span className="grid size-12 flex-none place-items-center rounded-xl bg-gold-soft text-xl text-gold">
              {card.icon}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm text-muted-foreground">{card.title}</p>
              {loadingDashboard ? (
                <SkeletonBlock className="mt-1 h-7 w-16" />
              ) : (
                <>
                  <p className="text-2xl font-extrabold tracking-tight">{card.value}</p>
                  {card.subtitle && (
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{card.subtitle}</p>
                  )}
                </>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h3 className="mb-5 text-base font-bold">Sign-ups Over Time</h3>
          {loadingGraphs ? (
            <SkeletonBlock className="h-[300px] w-full" />
          ) : !graphs.signups?.length ? (
            <EmptyState title="No signup data" message="Signup activity for this period will appear here." />
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={graphs.signups}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#243642" />
                <XAxis dataKey="date" {...chartAxis} />
                <YAxis allowDecimals={false} {...chartAxis} />
                <Tooltip {...tooltipProps} />
                <Legend wrapperStyle={{ fontSize: 13 }} />
                <Bar dataKey="consultants" name="Consultants" fill="#a9742a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="companies" name="Companies" fill="#d1a662" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="mb-5 text-base font-bold">Subscription Breakdown</h3>
          {loadingGraphs ? (
            <SkeletonBlock className="h-[300px] w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={subscriptionChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#243642" />
                <XAxis dataKey="status" {...chartAxis} />
                <YAxis allowDecimals={false} {...chartAxis} />
                <Tooltip {...tooltipProps} />
                <Bar dataKey="count" name="Consultants" fill="#c19a4d" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* Profile Views Series */}
      <Card className="mt-4 p-5">
        <h3 className="mb-5 text-base font-bold">Profile Views Activity</h3>
        {loadingGraphs ? (
          <SkeletonBlock className="h-[260px] w-full" />
        ) : !graphs.profileViews?.length ? (
          <EmptyState title="No activity data" message="Profile view activity is recorded from deployment onward." />
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={graphs.profileViews}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#243642" />
              <XAxis dataKey="date" {...chartAxis} />
              <YAxis allowDecimals={false} {...chartAxis} />
              <Tooltip {...tooltipProps} />
              <Line
                type="monotone"
                dataKey="count"
                name="Profile Views"
                stroke="#c19a4d"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#c19a4d" }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* Recent Activity */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Recent Consultants */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-4 p-5">
            <h3 className="text-lg font-bold">Recent Consultants</h3>
            <button
              type="button"
              onClick={() => navigate("/app/users")}
              className="text-sm font-semibold text-gold hover:underline"
            >
              View All
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table !min-w-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Status</th>
                  <th className="text-right">Joined</th>
                </tr>
              </thead>
              <tbody>
                {loadingDashboard ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td><SkeletonBlock className="h-5 w-36" /></td>
                      <td><SkeletonBlock className="h-5 w-20 rounded-full" /></td>
                      <td className="text-right"><SkeletonBlock className="ml-auto h-5 w-20" /></td>
                    </tr>
                  ))
                ) : !recentActivity.consultants?.length ? (
                  <tr>
                    <td colSpan={3}>
                      <EmptyState title="No recent consultants" message="New consultant sign-ups will appear here." />
                    </td>
                  </tr>
                ) : (
                  recentActivity.consultants.map((item, idx) => (
                    <tr key={item?._id ?? item?.email ?? idx}>
                      <td>
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar name={item?.fullName} className="size-9" textClass="text-xs" />
                          <div className="min-w-0">
                            <p className="truncate font-semibold">{item?.fullName || "—"}</p>
                            <p className="truncate text-xs text-muted-foreground">{item?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={item?.status} />
                      </td>
                      <td className="whitespace-nowrap text-right text-muted-foreground">
                        {item?.joinedAt ? new Date(item.joinedAt).toLocaleDateString() : "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Recent Companies */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-4 p-5">
            <h3 className="text-lg font-bold">Recent Companies</h3>
            <button
              type="button"
              onClick={() => navigate("/app/companies")}
              className="text-sm font-semibold text-gold hover:underline"
            >
              View All
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table !min-w-0">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Status</th>
                  <th className="text-right">Joined</th>
                </tr>
              </thead>
              <tbody>
                {loadingDashboard ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td><SkeletonBlock className="h-5 w-36" /></td>
                      <td><SkeletonBlock className="h-5 w-20 rounded-full" /></td>
                      <td className="text-right"><SkeletonBlock className="ml-auto h-5 w-20" /></td>
                    </tr>
                  ))
                ) : !recentActivity.companies?.length ? (
                  <tr>
                    <td colSpan={3}>
                      <EmptyState title="No recent companies" message="New company sign-ups will appear here." />
                    </td>
                  </tr>
                ) : (
                  recentActivity.companies.map((item, idx) => (
                    <tr key={item?._id ?? item?.email ?? idx}>
                      <td>
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar name={item?.fullName} className="size-9" textClass="text-xs" />
                          <div className="min-w-0">
                            <p className="truncate font-semibold">{item?.fullName || "—"}</p>
                            <p className="truncate text-xs text-muted-foreground">{item?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={item?.status} />
                      </td>
                      <td className="whitespace-nowrap text-right text-muted-foreground">
                        {item?.joinedAt ? new Date(item.joinedAt).toLocaleDateString() : "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DummyHome;
