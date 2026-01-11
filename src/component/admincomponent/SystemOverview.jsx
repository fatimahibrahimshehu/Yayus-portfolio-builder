"use client";

import React, { useState, useEffect } from "react";

export default function SystemOverview() {
    const [stats, setStats] = useState({
        totalUsers: 0,
        activeUsers: 0,
        totalPortfolios: 0,
        publishedPortfolios: 0,
        totalResumes: 0,
        resumeDownloads: 0,
        recentUsers: [],
        systemHealth: "healthy"
    });
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState("today");

    useEffect(() => {
        fetchSystemStats();
        // Refresh every 30 seconds
        const interval = setInterval(fetchSystemStats, 30000);
        return () => clearInterval(interval);
    }, [timeRange]);

    const fetchSystemStats = async () => {
        try {
            const response = await fetch(`/api/admin/stats?range=${timeRange}`);
            const data = await response.json();

            if (data.success) {
                setStats(data.stats);
            }
        } catch (error) {
            console.error("Error fetching stats:", error);
        } finally {
            setLoading(false);
        }
    };

    const getGrowthRate = (current, previous) => {
        if (previous === 0) return 100;
        return Math.round(((current - previous) / previous) * 100);
    };

    if (loading) {
        return (
            <div className="text-center p-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="container-fluid">
            {/* Time Range Selector */}
            <div className="row mb-4">
                <div className="col-12">
                    <div className="btn-group">
                        {["today", "week", "month", "year"].map(range => (
                            <button
                                key={range}
                                className={`btn btn-outline-primary ${timeRange === range ? "active" : ""}`}
                                onClick={() => setTimeRange(range)}
                            >
                                {range.charAt(0).toUpperCase() + range.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Stats Cards */}
            <div className="row mb-4">
                {/* Total Users */}
                <div className="col-md-3 mb-3">
                    <div className="card shadow-sm border-start border-primary border-4">
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center">
                                <div>
                                    <h6 className="text-muted mb-1">Total Users</h6>
                                    <h3 className="mb-0">{stats.totalUsers.toLocaleString()}</h3>
                                </div>
                                <div className="bg-primary bg-opacity-10 p-3 rounded-circle">
                                    <span className="text-primary fs-4">👥</span>
                                </div>
                            </div>
                            <div className="mt-3">
                                <small className={`badge ${stats.activeUsers > 0 ? "bg-success" : "bg-secondary"}`}>
                                    {stats.activeUsers} active now
                                </small>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Portfolios */}
                <div className="col-md-3 mb-3">
                    <div className="card shadow-sm border-start border-success border-4">
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center">
                                <div>
                                    <h6 className="text-muted mb-1">Portfolios</h6>
                                    <h3 className="mb-0">{stats.totalPortfolios.toLocaleString()}</h3>
                                </div>
                                <div className="bg-success bg-opacity-10 p-3 rounded-circle">
                                    <span className="text-success fs-4">🎨</span>
                                </div>
                            </div>
                            <div className="mt-3">
                                <small className="badge bg-info">
                                    {stats.publishedPortfolios} published
                                </small>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Resumes */}
                <div className="col-md-3 mb-3">
                    <div className="card shadow-sm border-start border-warning border-4">
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center">
                                <div>
                                    <h6 className="text-muted mb-1">Resumes</h6>
                                    <h3 className="mb-0">{stats.totalResumes.toLocaleString()}</h3>
                                </div>
                                <div className="bg-warning bg-opacity-10 p-3 rounded-circle">
                                    <span className="text-warning fs-4">📄</span>
                                </div>
                            </div>
                            <div className="mt-3">
                                <small className="badge bg-primary">
                                    {stats.resumeDownloads} downloads
                                </small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="row mb-4">
                <div className="col-md-6 mb-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-header">
                            <h6 className="mb-0">User Growth</h6>
                        </div>
                        <div className="card-body">
                            <div className="d-flex justify-content-center align-items-center" style={{ height: "200px" }}>
                                <div className="text-center">
                                    <h2 className="text-primary">+{stats.totalUsers}</h2>
                                    <p className="text-muted">Total registered users</p>
                                    <div className="progress" style={{ height: "10px" }}>
                                        <div className="progress-bar bg-primary" style={{ width: "75%" }}></div>
                                    </div>
                                    <small className="text-muted">75% of target reached</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-6 mb-3">
                    <div className="card shadow-sm h-100">
                        <div className="card-header">
                            <h6 className="mb-0">Content Generation</h6>
                        </div>
                        <div className="card-body">
                            <div className="row text-center">
                                <div className="col-6">
                                    <h4 className="text-success">{stats.totalPortfolios}</h4>
                                    <small className="text-muted">Portfolios</small>
                                    <div className="progress mt-2" style={{ height: "8px" }}>
                                        <div className="progress-bar bg-success" style={{ width: "60%" }}></div>
                                    </div>
                                </div>
                                <div className="col-6">
                                    <h4 className="text-warning">{stats.totalResumes}</h4>
                                    <small className="text-muted">Resumes</small>
                                    <div className="progress mt-2" style={{ height: "8px" }}>
                                        <div className="progress-bar bg-warning" style={{ width: "40%" }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="row">
                <div className="col-12">
                    <div className="card shadow-sm">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <h6 className="mb-0">Recent User Activity</h6>
                            <small className="text-muted">Last 24 hours</small>
                        </div>
                        <div className="card-body">
                            {stats.recentUsers && stats.recentUsers.length > 0 ? (
                                <div className="table-responsive">
                                    <table className="table table-hover">
                                        <thead>
                                            <tr>
                                                <th>User</th>
                                                <th>Email</th>
                                                <th>Last Activity</th>
                                                <th>Status</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {stats.recentUsers.map(user => (
                                                <tr key={user._id}>
                                                    <td>
                                                        <div className="d-flex align-items-center">
                                                            <div className="bg-primary bg-opacity-10 rounded-circle me-2"
                                                                style={{ width: "30px", height: "30px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                                                <span className="text-primary small">
                                                                    {user.firstName?.charAt(0)}{user.surname?.charAt(0)}
                                                                </span>
                                                            </div>
                                                            <span>{user.firstName} {user.surname}</span>
                                                        </div>
                                                    </td>
                                                    <td>{user.email}</td>
                                                    <td>
                                                        {user.lastLogin
                                                            ? new Date(user.lastLogin).toLocaleString()
                                                            : "Never"
                                                        }
                                                    </td>
                                                    <td>
                                                        <span className={`badge ${user.isActive ? "bg-success" : "bg-danger"}`}>
                                                            {user.isActive ? "Active" : "Inactive"}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <button className="btn btn-sm btn-outline-primary">
                                                            View
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-4">
                                    <p className="text-muted">No recent activity</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}