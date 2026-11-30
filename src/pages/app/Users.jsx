import React, { useState, useEffect } from "react";
import { FaEye } from "react-icons/fa";
import { useNavigate } from "react-router";
import axios from "../../axios";
import { Avatar, Card, EmptyState, PageHeader, SkeletonBlock } from "../../components/ui/primitives";

const Users = () => {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [activeUsers, setActiveUsers] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const [pagination, setPagination] = useState({
    itemsPerPage: 20,
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  });

  const fetchUsers = async (page = 1) => {
    setIsLoading(true);
    try {
      const response = await axios.get(
        // `/admin/admin-dashboard?page=${page}&limit=${pagination.itemsPerPage}`
        `/admin/admin-dashboard`
      );

      const data = response.data.data;
      const serverPagination = data.pagination;

      setUsers(data.users || []);
      setActiveUsers(data.activeUsers || 0);

      setPagination((prev) => ({
        ...prev,
        itemsPerPage: serverPagination.itemsPerPage || prev.itemsPerPage,
        currentPage: serverPagination.currentPage || 1,
        totalPages: serverPagination.totalPages > 0 ? serverPagination.totalPages : 1,
        totalItems: serverPagination.totalItems || 0,
      }));
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(pagination.currentPage);
  }, []);

  const handleViewClick = (userId) => {
    navigate(`/app/user-details/${userId}`);
  };

  return (
    <div>
      <PageHeader
        title="Users Management"
        description={
          !isLoading && users.length > 0
            ? `${users.length} ${users.length === 1 ? "user" : "users"}`
            : "Browse and manage registered consultants."
        }
      />

      <Card className="overflow-hidden">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th className="w-12">#</th>
                <th>Profile</th>
                <th>Email</th>
                <th>Gender</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 8 }).map((_, idx) => (
                  <tr key={idx}>
                    <td>
                      <SkeletonBlock className="h-5 w-6" />
                    </td>
                    <td>
                      <div className="flex items-center gap-3">
                        <SkeletonBlock className="size-10 rounded-full" />
                        <SkeletonBlock className="h-5 w-28" />
                      </div>
                    </td>
                    <td>
                      <SkeletonBlock className="h-5 w-44" />
                    </td>
                    <td>
                      <SkeletonBlock className="h-5 w-16" />
                    </td>
                    <td className="text-right">
                      <SkeletonBlock className="ml-auto h-9 w-32" />
                    </td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <EmptyState title="No users found" message="Registered users will appear here." />
                  </td>
                </tr>
              ) : (
                users.map((user, idx) => (
                  <tr key={user._id}>
                    <td className="text-muted-foreground">
                      {(pagination.currentPage - 1) * pagination.itemsPerPage + idx + 1}
                    </td>
                    <td>
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar
                          src={user.signUpRecord?.profilePicture}
                          name={user.signUpRecord?.fullName}
                        />
                        <span className="truncate font-semibold">{user.signUpRecord?.fullName}</span>
                      </div>
                    </td>
                    <td className="max-w-[260px] truncate" title={user.email}>
                      {user.email}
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
    </div>
  );
};

export default Users;
