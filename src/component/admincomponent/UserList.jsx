
"use client";

import { useState, useEffect } from "react";

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ firstName: "", surname: "", email: "" });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      let url = `/api/admin/user?limit=100`;

      if (statusFilter !== "all") {
        url += `&status=${statusFilter}`;
      }

      if (search) {
        url += `&search=${encodeURIComponent(search)}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        setUsers(data.users);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      alert("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    if (!confirm(`Are you sure you want to ${currentStatus ? "deactivate" : "activate"} this user?`)) {
      return;
    }

    try {
      const response = await fetch('/api/admin/user', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          isActive: !currentStatus
        })
      });

      const data = await response.json();

      if (data.success) {
        // Update local state
        setUsers(users.map(user =>
          user.id === userId
            ? { ...user, isActive: !currentStatus }
            : user
        ));
        alert(data.message);
      } else {
        alert(data.message || "Failed to update user");
      }
    } catch (error) {
      console.error("Error updating user:", error);
      alert("Failed to update user");
    }
  };

  const deleteUser = async (userId, userName) => {
    if (!confirm(`Are you sure you want to delete user: ${userName}? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/user?userId=${userId}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        // Remove from local state
        setUsers(users.filter(user => user.id !== userId));
        alert(data.message);
      } else {
        alert(data.message || "Failed to delete user");
      }
    } catch (error) {
      console.error("Error deleting user:", error);
      alert("Failed to delete user");
    }
  };

  const startEdit = (user) => {
    setEditingUser(user.id);
    setEditForm({
      firstName: user.firstName,
      surname: user.surname,
      email: user.email,
    });
  };

  const cancelEdit = () => {
    setEditingUser(null);
    setEditForm({ firstName: "", surname: "", email: "" });
  };

  const saveEdit = async (userId) => {
    if (!editForm.firstName || !editForm.surname || !editForm.email) {
      alert("All fields are required");
      return;
    }

    try {
      const response = await fetch('/api/admin/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          ...editForm
        })
      });

      const data = await response.json();

      if (data.success) {
        // Update local state
        setUsers(users.map(user =>
          user.id === userId
            ? { ...user, ...data.user }
            : user
        ));
        setEditingUser(null);
        alert(data.message);
      } else {
        alert(data.message || "Failed to update user");
      }
    } catch (error) {
      console.error("Error updating user:", error);
      alert("Failed to update user");
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  if (loading) return <div className="text-center p-4">Loading users...</div>;

  return (
    <div className="container mt-4">

      {/* Search and Filter */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row">
            <div className="col-md-6">
              <form onSubmit={handleSearch} className="d-flex">
                <input
                  type="text"
                  className="form-control me-2"
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <button type="submit" className="btn btn-primary">
                  Search
                </button>
              </form>
            </div>
            <div className="col-md-6">
              <div className="d-flex align-items-center">
                <label className="me-2">Status:</label>
                <select
                  className="form-select"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setTimeout(fetchUsers, 100);
                  }}
                >
                  <option value="all">All Users</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive Only</option>
                </select>
                <button
                  className="btn btn-outline-secondary ms-2"
                  onClick={fetchUsers}
                >
                  Refresh
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Users ({users.length})</h5>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Joined Date</th>
                  <th>Portfolios</th>
                  <th>Resumes</th>
                  <th>Last Activity</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-4">
                      No users found
                    </td>
                  </tr>
                ) : (
                  users.map(user => (
                    <tr key={user.id}>
                      <td>
                        {editingUser === user.id ? (
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={editForm.firstName}
                            onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                          />
                        ) : (
                          <strong>{user.firstName} {user.surname}</strong>
                        )}
                      </td>
                      <td>
                        {editingUser === user.id ? (
                          <input
                            type="email"
                            className="form-control form-control-sm"
                            value={editForm.email}
                            onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                          />
                        ) : (
                          user.email
                        )}
                      </td>
                      <td>
                        <span className={`badge ${user.isActive ? 'bg-success' : 'bg-danger'}`}>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <span className="badge bg-info">
                          {user.portfolioCount || 0}
                        </span>
                      </td>
                      <td>
                        <span className="badge bg-warning">
                          {user.resumeCount || 0}
                        </span>
                      </td>
                        <td>
                          {editingUser === user.id ? (
                            <div className="btn-group btn-group-sm">
                              <button
                                className="btn btn-success"
                                onClick={() => saveEdit(user.id)}
                              >
                                Save
                              </button>
                              <button
                                className="btn btn-secondary"
                                onClick={cancelEdit}
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="btn-group btn-group-sm">
                              <button
                                className="btn btn-warning"
                                onClick={() => startEdit(user)}
                              >
                                Edit
                              </button>
                              <button
                                className={`btn ${user.isActive ? 'btn-danger' : 'btn-success'}`}
                                onClick={() => toggleUserStatus(user.id, user.isActive)}
                              >
                                {user.isActive ? 'Deactivate' : 'Activate'}
                              </button>
                              <button
                                className="btn btn-outline-danger"
                                onClick={() => deleteUser(user.id, `${user.firstName} ${user.surname}`)}
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}