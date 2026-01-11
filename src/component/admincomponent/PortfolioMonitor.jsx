"use client";

import React, { useState, useEffect } from "react";

export default function PortfolioMonitor() {
    const [portfolios, setPortfolios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        status: "all",
        search: "",
        sortBy: "createdAt",
        sortOrder: "desc"
    });

    useEffect(() => {
        fetchPortfolios();
    }, [filters]);

    const fetchPortfolios = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams(filters).toString();
            const response = await fetch(`/api/admin/portfolios?${queryParams}`);
            const data = await response.json();

            if (data.success) {
                setPortfolios(data.portfolios);
            }
        } catch (error) {
            console.error("Error fetching portfolios:", error);
        } finally {
            setLoading(false);
        }
    };

    const togglePortfolioStatus = async (portfolioId, currentStatus) => {
        if (!confirm(`Are you sure you want to ${currentStatus ? "unpublish" : "publish"} this portfolio?`)) {
            return;
        }

        try {
            const response = await fetch(`/api/admin/portfolios/${portfolioId}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isPublished: !currentStatus })
            });

            const data = await response.json();

            if (data.success) {
                // Update local state
                setPortfolios(portfolios.map(p =>
                    p._id === portfolioId
                        ? { ...p, isPublished: !currentStatus }
                        : p
                ));
                alert(data.message);
            }
        } catch (error) {
            console.error("Error updating portfolio:", error);
            alert("Failed to update portfolio");
        }
    };

    const deletePortfolio = async (portfolioId, title) => {
        if (!confirm(`Delete portfolio "${title}"? This action cannot be undone.`)) {
            return;
        }

        try {
            const response = await fetch(`/api/admin/portfolios/${portfolioId}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (data.success) {
                setPortfolios(portfolios.filter(p => p._id !== portfolioId));
                alert(data.message);
            }
        } catch (error) {
            console.error("Error deleting portfolio:", error);
            alert("Failed to delete portfolio");
        }
    };

    const viewPortfolio = (customUrl) => {
        window.open(`/portfolio/${customUrl}`, '_blank');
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
            {/* Filters */}
            <div className="card mb-4">
                <div className="card-body">
                    <div className="row g-3">
                        <div className="col-md-4">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search portfolios..."
                                value={filters.search}
                                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                            />
                        </div>
                        <div className="col-md-3">
                            <select
                                className="form-select"
                                value={filters.status}
                                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                            >
                                <option value="all">All Status</option>
                                <option value="published">Published</option>
                                <option value="draft">Draft</option>
                            </select>
                        </div>
                        <div className="col-md-3">
                            <select
                                className="form-select"
                                value={filters.sortBy}
                                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                            >
                                <option value="createdAt">Created Date</option>
                                <option value="title">Title</option>
                                <option value="views">Views</option>
                            </select>
                        </div>
                        <div className="col-md-2">
                            <button
                                className="btn btn-primary w-100"
                                onClick={fetchPortfolios}
                            >
                                Apply
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="row mb-4">
                <div className="col-md-3">
                    <div className="card bg-primary text-white">
                        <div className="card-body">
                            <h6 className="text-white-50">Total Portfolios</h6>
                            <h3>{portfolios.length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card bg-success text-white">
                        <div className="card-body">
                            <h6 className="text-white-50">Published</h6>
                            <h3>{portfolios.filter(p => p.isPublished).length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card bg-info text-white">
                        <div className="card-body">
                            <h6 className="text-white-50">Total Views</h6>
                            <h3>{portfolios.reduce((sum, p) => sum + (p.views || 0), 0)}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card bg-warning text-white">
                        <div className="card-body">
                            <h6 className="text-white-50">Drafts</h6>
                            <h3>{portfolios.filter(p => !p.isPublished).length}</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Portfolios Table */}
            <div className="card">
                <div className="card-header d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">Portfolio Monitor</h5>
                    <span className="badge bg-primary">
                        {portfolios.length} portfolios
                    </span>
                </div>
                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-hover mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>Title</th>
                                    <th>Owner</th>
                                    <th>URL</th>
                                    <th>Views</th>
                                    <th>Status</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {portfolios.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="text-center py-4">
                                            No portfolios found
                                        </td>
                                    </tr>
                                ) : (
                                    portfolios.map(portfolio => (
                                        <tr key={portfolio._id}>
                                            <td>
                                                <strong>{portfolio.title}</strong>
                                                <div className="small text-muted">
                                                    Theme: {portfolio.theme}
                                                </div>
                                            </td>
                                            <td>
                                                {portfolio.userId?.firstName} {portfolio.userId?.surname}
                                                <div className="small text-muted">
                                                    {portfolio.userId?.email}
                                                </div>
                                            </td>
                                            <td>
                                                <a
                                                    href={`/portfolio/${portfolio.customUrl}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-decoration-none"
                                                >
                                                    /portfolio/{portfolio.customUrl}
                                                </a>
                                            </td>
                                            <td>
                                                <span className="badge bg-info">
                                                    {portfolio.views || 0} views
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`badge ${portfolio.isPublished ? "bg-success" : "bg-secondary"}`}>
                                                    {portfolio.isPublished ? "Published" : "Draft"}
                                                </span>
                                            </td>
                                            <td>
                                                {new Date(portfolio.createdAt).toLocaleDateString()}
                                            </td>
                                            <td>
                                                <div className="btn-group btn-group-sm">
                                                    <button
                                                        className="btn btn-outline-primary"
                                                        onClick={() => viewPortfolio(portfolio.customUrl)}
                                                    >
                                                        View
                                                    </button>
                                                    <button
                                                        className={`btn ${portfolio.isPublished ? "btn-warning" : "btn-success"}`}
                                                        onClick={() => togglePortfolioStatus(portfolio._id, portfolio.isPublished)}
                                                    >
                                                        {portfolio.isPublished ? "Unpublish" : "Publish"}
                                                    </button>
                                                    <button
                                                        className="btn btn-outline-danger"
                                                        onClick={() => deletePortfolio(portfolio._id, portfolio.title)}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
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