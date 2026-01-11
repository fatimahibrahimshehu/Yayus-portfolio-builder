"use client";

import React, { useState, useEffect } from "react";

export default function ResumeMonitor() {
    const [resumes, setResumes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        search: "",
        template: "all",
        sortBy: "downloadCount"
    });

    useEffect(() => {
        fetchResumes();
    }, [filters]);

    const fetchResumes = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams(filters).toString();
            const response = await fetch(`/api/admin/resumes?${queryParams}`);
            const data = await response.json();

            if (data.success) {
                setResumes(data.resumes);
            }
        } catch (error) {
            console.error("Error fetching resumes:", error);
        } finally {
            setLoading(false);
        }
    };

    const downloadResume = (fileName) => {
        // In a real app, this would download the actual PDF
        alert(`Would download: ${fileName}`);
    };

    const viewResume = (resumeId) => {
        window.open(`/api/resumes/${resumeId}/preview`, '_blank');
    };

    const deleteResume = async (resumeId, title) => {
        if (!confirm(`Delete resume "${title}"? This action cannot be undone.`)) {
            return;
        }

        try {
            const response = await fetch(`/api/admin/resumes/${resumeId}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (data.success) {
                setResumes(resumes.filter(r => r._id !== resumeId));
                alert(data.message);
            }
        } catch (error) {
            console.error("Error deleting resume:", error);
            alert("Failed to delete resume");
        }
    };

    // Helper function to get most popular template with count
    const getMostPopularTemplate = () => {
        if (resumes.length === 0) return "N/A";

        const templateCounts = resumes.reduce((acc, r) => {
            if (r.template) {
                acc[r.template] = (acc[r.template] || 0) + 1;
            }
            return acc;
        }, {});

        // Find template with highest count
        let mostPopular = "N/A";
        let highestCount = 0;

        Object.entries(templateCounts).forEach(([template, count]) => {
            if (count > highestCount) {
                highestCount = count;
                mostPopular = `${template} (${count})`;
            }
        });

        return mostPopular;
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
                                placeholder="Search resumes..."
                                value={filters.search}
                                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                            />
                        </div>
                        <div className="col-md-3">
                            <select
                                className="form-select"
                                value={filters.template}
                                onChange={(e) => setFilters({ ...filters, template: e.target.value })}
                            >
                                <option value="all">All Templates</option>
                                <option value="modern">Modern</option>
                                <option value="classic">Classic</option>
                                <option value="creative">Creative</option>
                                <option value="minimal">Minimal</option>
                                <option value="professional">Professional</option>
                            </select>
                        </div>
                        <div className="col-md-3">
                            <select
                                className="form-select"
                                value={filters.sortBy}
                                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                            >
                                <option value="downloadCount">Most Downloads</option>
                                <option value="viewCount">Most Views</option>
                                <option value="createdAt">Newest</option>
                                <option value="title">Title</option>
                            </select>
                        </div>
                        <div className="col-md-2">
                            <button
                                className="btn btn-primary w-100"
                                onClick={fetchResumes}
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
                            <h6 className="text-white-50">Total Resumes</h6>
                            <h3>{resumes.length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card bg-success text-white">
                        <div className="card-body">
                            <h6 className="text-white-50">Total Downloads</h6>
                            <h3>{resumes.reduce((sum, r) => sum + (r.downloadCount || 0), 0)}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card bg-info text-white">
                        <div className="card-body">
                            <h6 className="text-white-50">Total Views</h6>
                            <h3>{resumes.reduce((sum, r) => sum + (r.viewCount || 0), 0)}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card bg-warning text-white">
                        <div className="card-body">
                            <h6 className="text-white-50">Most Popular Template</h6>
                            <h3>{getMostPopularTemplate()}</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Resumes Table */}
            <div className="card">
                <div className="card-header d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">Resume Monitor</h5>
                    <span className="badge bg-primary">
                        {resumes.length} resumes generated
                    </span>
                </div>
                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-hover mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>Title</th>
                                    <th>Owner</th>
                                    <th>Template</th>
                                    <th>Downloads</th>
                                    <th>Views</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {resumes.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="text-center py-4">
                                            No resumes found
                                        </td>
                                    </tr>
                                ) : (
                                    resumes.map(resume => (
                                        <tr key={resume._id}>
                                            <td>
                                                <strong>{resume.title}</strong>
                                                {resume.isPublic && (
                                                    <span className="badge bg-success ms-2">Public</span>
                                                )}
                                            </td>
                                            <td>
                                                {resume.userId?.firstName} {resume.userId?.surname}
                                                <div className="small text-muted">
                                                    {resume.userId?.email}
                                                </div>
                                            </td>
                                            <td>
                                                <span className="badge bg-info">
                                                    {resume.template}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge bg-success">
                                                    {resume.downloadCount || 0} downloads
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge bg-warning">
                                                    {resume.viewCount || 0} views
                                                </span>
                                            </td>
                                            <td>
                                                {new Date(resume.createdAt).toLocaleDateString()}
                                            </td>
                                            <td>
                                                <div className="btn-group btn-group-sm">
                                                    <button
                                                        className="btn btn-outline-primary"
                                                        onClick={() => viewResume(resume._id)}
                                                    >
                                                        Preview
                                                    </button>
                                                    <button
                                                        className="btn btn-outline-success"
                                                        onClick={() => downloadResume(`${resume.userId?.firstName}_${resume.userId?.surname}_Resume.pdf`)}
                                                    >
                                                        Download
                                                    </button>
                                                    <button
                                                        className="btn btn-outline-danger"
                                                        onClick={() => deleteResume(resume._id, resume.title)}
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