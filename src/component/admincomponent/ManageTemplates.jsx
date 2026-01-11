"use client";

import React, { useState, useEffect } from "react";

export default function ManageTemplates() {
    const [activeTab, setActiveTab] = useState("resume"); 
    const [resumeTemplates, setResumeTemplates] = useState([]);
    const [portfolioThemes, setPortfolioThemes] = useState([]);
    const [templateUsage, setTemplateUsage] = useState({});
    const [themeUsage, setThemeUsage] = useState({});
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState(null);
    const [formData, setFormData] = useState({
        name: "",
        category: "professional",
        description: "",
        thumbnail: "",
        isActive: true,
        colors: {
            primary: "#0d6efd",
            secondary: "#6c757d",
            background: "#ffffff",
            text: "#212529"
        }
    });

    useEffect(() => {
        fetchTemplatesAndUsage();
    }, []);

    const fetchTemplatesAndUsage = async () => {
        try {
            setLoading(true);

            // Fetch all data in parallel
            const [resumeResponse, portfolioResponse, usageResponse] = await Promise.all([
                fetch('/api/admin/templates/resume'),
                fetch('/api/admin/templates/portfolio'),
                fetch('/api/admin/templates/usage') // New endpoint for real usage data
            ]);

            const resumeData = await resumeResponse.json();
            const portfolioData = await portfolioResponse.json();
            const usageData = await usageResponse.json();

            if (resumeData.success) setResumeTemplates(resumeData.templates);
            if (portfolioData.success) setPortfolioThemes(portfolioData.themes);

            if (usageData.success) {
                setTemplateUsage(usageData.templateUsage || {});
                setThemeUsage(usageData.themeUsage || {});
            }

        } catch (error) {
            console.error("Error fetching templates:", error);
            // Fallback to random data if API fails
            setTemplateUsage({});
            setThemeUsage({});
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const endpoint = activeTab === "resume"
                ? '/api/admin/templates/resume'
                : '/api/admin/templates/portfolio';

            const method = editingTemplate ? 'PUT' : 'POST';
            const url = editingTemplate ? `${endpoint}/${editingTemplate._id}` : endpoint;

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (data.success) {
                if (activeTab === "resume") {
                    if (editingTemplate) {
                        setResumeTemplates(resumeTemplates.map(t =>
                            t._id === editingTemplate._id ? data.template : t
                        ));
                    } else {
                        setResumeTemplates([...resumeTemplates, data.template]);
                    }
                } else {
                    if (editingTemplate) {
                        setPortfolioThemes(portfolioThemes.map(t =>
                            t._id === editingTemplate._id ? data.theme : t
                        ));
                    } else {
                        setPortfolioThemes([...portfolioThemes, data.theme]);
                    }
                }
                resetForm();
                alert(data.message);
                fetchTemplatesAndUsage(); // Refresh the list
            }
        } catch (error) {
            console.error("Error saving template:", error);
            alert("Failed to save template");
        }
    };

    const handleEdit = (template) => {
        setEditingTemplate(template);
        setFormData({
            name: template.name,
            category: template.category || "professional",
            description: template.description || "",
            thumbnail: template.thumbnail || "",
            isActive: template.isActive !== undefined ? template.isActive : true,
            colors: template.colors || {
                primary: "#0d6efd",
                secondary: "#6c757d",
                background: "#ffffff",
                text: "#212529"
            }
        });
        setShowAddModal(true);
    };

    const handleDelete = async (id, name) => {
        if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
            return;
        }

        try {
            const endpoint = activeTab === "resume"
                ? `/api/admin/templates/resume/${id}`
                : `/api/admin/templates/portfolio/${id}`;

            const response = await fetch(endpoint, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (data.success) {
                if (activeTab === "resume") {
                    setResumeTemplates(resumeTemplates.filter(t => t._id !== id));
                } else {
                    setPortfolioThemes(portfolioThemes.filter(t => t._id !== id));
                }
                alert(data.message);
            }
        } catch (error) {
            console.error("Error deleting template:", error);
            alert("Failed to delete template");
        }
    };

    const toggleActiveStatus = async (id, currentStatus) => {
        try {
            const endpoint = activeTab === "resume"
                ? `/api/admin/templates/resume/${id}/status`
                : `/api/admin/templates/portfolio/${id}/status`;

            const response = await fetch(endpoint, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isActive: !currentStatus })
            });

            const data = await response.json();

            if (data.success) {
                if (activeTab === "resume") {
                    setResumeTemplates(resumeTemplates.map(t =>
                        t._id === id ? { ...t, isActive: !currentStatus } : t
                    ));
                } else {
                    setPortfolioThemes(portfolioThemes.map(t =>
                        t._id === id ? { ...t, isActive: !currentStatus } : t
                    ));
                }
                alert(data.message);
            }
        } catch (error) {
            console.error("Error updating status:", error);
            alert("Failed to update status");
        }
    };

    const resetForm = () => {
        setFormData({
            name: "",
            category: "professional",
            description: "",
            thumbnail: "",
            isActive: true,
            colors: {
                primary: "#0d6efd",
                secondary: "#6c757d",
                background: "#ffffff",
                text: "#212529"
            }
        });
        setEditingTemplate(null);
        setShowAddModal(false);
    };

    // Get REAL usage count from database
    const getUsageCount = (templateId) => {
        if (activeTab === "resume") {
            return templateUsage[templateId] || 0;
        } else {
            return themeUsage[templateId] || 0;
        }
    };

    // Calculate total REAL usage
    const getTotalUsage = () => {
        if (activeTab === "resume") {
            return Object.values(templateUsage).reduce((sum, count) => sum + count, 0);
        } else {
            return Object.values(themeUsage).reduce((sum, count) => sum + count, 0);
        }
    };

    // Get most popular template based on REAL usage
    const getMostPopularTemplate = () => {
        const currentTemplates = activeTab === "resume" ? resumeTemplates : portfolioThemes;
        const currentUsage = activeTab === "resume" ? templateUsage : themeUsage;

        if (currentTemplates.length === 0 || Object.keys(currentUsage).length === 0) {
            return "N/A";
        }

        let mostPopularId = "";
        let highestCount = 0;

        Object.entries(currentUsage).forEach(([id, count]) => {
            if (count > highestCount) {
                highestCount = count;
                mostPopularId = id;
            }
        });

        const mostPopularTemplate = currentTemplates.find(t => t._id === mostPopularId);
        return mostPopularTemplate ? mostPopularTemplate.name : "N/A";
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

    const currentTemplates = activeTab === "resume" ? resumeTemplates : portfolioThemes;

    return (
        <div className="container-fluid">

            {/* Tab Navigation */}
            <div className="row mb-4">
                <div className="col-12">
                    <div className="card">
                        <div className="card-body">
                            <ul className="nav nav-tabs nav-fill">
                                <li className="nav-item">
                                    <button
                                        className={`nav-link ${activeTab === "resume" ? "active" : ""}`}
                                        onClick={() => setActiveTab("resume")}
                                    >
                                        <span className="me-2">📄</span>
                                        Resume Templates ({resumeTemplates.length})
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button
                                        className={`nav-link ${activeTab === "portfolio" ? "active" : ""}`}
                                        onClick={() => setActiveTab("portfolio")}
                                    >
                                        <span className="me-2">🎨</span>
                                        Portfolio Themes ({portfolioThemes.length})
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Overview - NOW WITH REAL DATA */}
            <div className="row mb-4">
                <div className="col-md-3">
                    <div className="card bg-primary text-white">
                        <div className="card-body">
                            <h6 className="text-white-50">Active {activeTab === "resume" ? "Templates" : "Themes"}</h6>
                            <h3>{currentTemplates.filter(t => t.isActive).length}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card bg-success text-white">
                        <div className="card-body">
                            <h6 className="text-white-50">Total Usage</h6>
                            <h3>{getTotalUsage().toLocaleString()}</h3>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card bg-info text-white">
                        <div className="card-body">
                            <h6 className="text-white-50">Most Popular</h6>
                            <h5>{getMostPopularTemplate()}</h5>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card bg-warning text-white">
                        <div className="card-body">
                            <h6 className="text-white-50">Last Updated</h6>
                            <h5>
                                {currentTemplates.length > 0
                                    ? new Date(Math.max(...currentTemplates.map(t => new Date(t.updatedAt || t.createdAt)))).toLocaleDateString()
                                    : "Never"
                                }
                            </h5>
                        </div>
                    </div>
                </div>
            </div>

            {/* Templates Grid */}
            <div className="row">
                {currentTemplates.length === 0 ? (
                    <div className="col-12">
                        <div className="card text-center py-5">
                            <h4 className="text-muted">No {activeTab === "resume" ? "resume templates" : "portfolio themes"} found</h4>
                            <p className="text-muted">Create your first one to get started</p>
                            <button
                                className="btn btn-primary"
                                onClick={() => setShowAddModal(true)}
                            >
                                Create Template
                            </button>
                        </div>
                    </div>
                ) : (
                    currentTemplates.map(template => (
                        <div key={template._id} className="col-md-4 mb-4">
                            <div className="card h-100 shadow-sm">
                                <div
                                    className="card-img-top p-4 d-flex align-items-center justify-content-center"
                                    style={{
                                        backgroundColor: template.colors?.background || "#ffffff",
                                        height: "200px",
                                        borderBottom: `1px solid ${template.colors?.secondary || "#e9ecef"}`
                                    }}
                                >
                                    {activeTab === "resume" ? (
                                        // Resume Template Preview
                                        <div
                                            className="rounded p-3 shadow"
                                            style={{
                                                backgroundColor: template.colors?.primary || "#0d6efd",
                                                color: "white",
                                                width: "80%",
                                                height: "80%",
                                                display: "flex",
                                                flexDirection: "column",
                                                justifyContent: "space-between"
                                            }}
                                        >
                                            <div>
                                                <div className="d-flex justify-content-between align-items-start">
                                                    <div>
                                                        <div className="fw-bold">John Doe</div>
                                                        <small>Software Engineer</small>
                                                    </div>
                                                    <div className="text-end">
                                                        <small>Template Preview</small>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="mt-3">
                                                <div className="bg-white bg-opacity-25 rounded p-2 mb-2">
                                                    <small>Experience</small>
                                                </div>
                                                <div className="bg-white bg-opacity-25 rounded p-2">
                                                    <small>Skills</small>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        // Portfolio Theme Preview
                                        <>
                                            <div className="d-flex justify-content-between align-items-start mb-3 w-100">
                                                <div
                                                    className="rounded"
                                                    style={{
                                                        width: "60%",
                                                        height: "20px",
                                                        backgroundColor: template.colors?.primary || "#0d6efd"
                                                    }}
                                                ></div>
                                                <div className="d-flex gap-1">
                                                    {[1, 2, 3].map(i => (
                                                        <div
                                                            key={i}
                                                            className="rounded-circle"
                                                            style={{
                                                                width: "8px",
                                                                height: "8px",
                                                                backgroundColor: template.colors?.secondary || "#6c757d"
                                                            }}
                                                        ></div>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="row w-100">
                                                <div className="col-3">
                                                    <div
                                                        className="rounded-circle mx-auto"
                                                        style={{
                                                            width: "50px",
                                                            height: "50px",
                                                            backgroundColor: template.colors?.primary || "#0d6efd"
                                                        }}
                                                    ></div>
                                                </div>
                                                <div className="col-9">
                                                    <div
                                                        className="rounded mb-2"
                                                        style={{
                                                            width: "80%",
                                                            height: "10px",
                                                            backgroundColor: template.colors?.text || "#212529"
                                                        }}
                                                    ></div>
                                                    <div
                                                        className="rounded mb-2"
                                                        style={{
                                                            width: "60%",
                                                            height: "10px",
                                                            backgroundColor: template.colors?.text + "80" || "#21252980"
                                                        }}
                                                    ></div>
                                                    <div
                                                        className="rounded"
                                                        style={{
                                                            width: "90%",
                                                            height: "30px",
                                                            backgroundColor: template.colors?.primary + "20" || "#0d6efd20"
                                                        }}
                                                    ></div>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="card-body">
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                        <div>
                                            <h5 className="card-title mb-1">{template.name}</h5>
                                            <span className={`badge ${template.isActive ? "bg-success" : "bg-secondary"}`}>
                                                {template.isActive ? "Active" : "Inactive"}
                                            </span>
                                            <span className="badge bg-info ms-1">{template.category}</span>
                                        </div>
                                        <div className="dropdown">
                                            <button
                                                className="btn btn-sm btn-outline-secondary dropdown-toggle"
                                                type="button"
                                                data-bs-toggle="dropdown"
                                            >
                                                Actions
                                            </button>
                                            <ul className="dropdown-menu">
                                                <li>
                                                    <button
                                                        className="dropdown-item"
                                                        onClick={() => handleEdit(template)}
                                                    >
                                                        Edit Template
                                                    </button>
                                                </li>
                                                <li>
                                                    <button
                                                        className="dropdown-item"
                                                        onClick={() => toggleActiveStatus(template._id, template.isActive)}
                                                    >
                                                        {template.isActive ? "Deactivate" : "Activate"}
                                                    </button>
                                                </li>
                                                <li><hr className="dropdown-divider" /></li>
                                                <li>
                                                    <button
                                                        className="dropdown-item text-danger"
                                                        onClick={() => handleDelete(template._id, template.name)}
                                                    >
                                                        Delete
                                                    </button>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>

                                    <p className="card-text small text-muted mb-3">
                                        {template.description || "No description provided."}
                                    </p>

                                    <div className="mb-3">
                                        <small className="text-muted d-block mb-1">Color Scheme:</small>
                                        <div className="d-flex flex-wrap gap-2">
                                            {Object.entries(template.colors || {}).map(([key, color]) => (
                                                <div key={key} className="d-flex align-items-center">
                                                    <div
                                                        className="rounded-circle me-1"
                                                        style={{
                                                            width: "15px",
                                                            height: "15px",
                                                            backgroundColor: color,
                                                            border: "1px solid #dee2e6"
                                                        }}
                                                        title={`${key}: ${color}`}
                                                    ></div>
                                                    <small className="text-muted">{key}</small>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="d-flex justify-content-between align-items-center">
                                        <small className="text-muted">
                                            Usage: {getUsageCount(template._id).toLocaleString()} times
                                        </small>
                                        <small className="text-muted">
                                            Updated: {new Date(template.updatedAt || template.createdAt).toLocaleDateString()}
                                        </small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Add/Edit Modal */}
            {showAddModal && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-centered">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">
                                    {editingTemplate ? "Edit Template" : "Add New Template"}
                                    <small className="text-muted ms-2">({activeTab === "resume" ? "Resume" : "Portfolio"})</small>
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={resetForm}
                                ></button>
                            </div>
                            <div className="modal-body">
                                <form onSubmit={handleSubmit}>
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Template Name *</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label">Category *</label>
                                            <select
                                                className="form-select"
                                                value={formData.category}
                                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                                required
                                            >
                                                <option value="professional">Professional</option>
                                                <option value="creative">Creative</option>
                                                <option value="minimal">Minimal</option>
                                                <option value="modern">Modern</option>
                                                <option value="classic">Classic</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Description</label>
                                        <textarea
                                            className="form-control"
                                            rows="3"
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            placeholder="Describe this template..."
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Thumbnail URL (optional)</label>
                                        <input
                                            type="url"
                                            className="form-control"
                                            value={formData.thumbnail}
                                            onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                                            placeholder="https://example.com/image.jpg"
                                        />
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label d-block">Color Scheme</label>
                                        <div className="row g-3">
                                            <div className="col-md-3">
                                                <label className="form-label small">Primary</label>
                                                <input
                                                    type="color"
                                                    className="form-control form-control-color"
                                                    value={formData.colors.primary}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        colors: { ...formData.colors, primary: e.target.value }
                                                    })}
                                                />
                                            </div>
                                            <div className="col-md-3">
                                                <label className="form-label small">Secondary</label>
                                                <input
                                                    type="color"
                                                    className="form-control form-control-color"
                                                    value={formData.colors.secondary}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        colors: { ...formData.colors, secondary: e.target.value }
                                                    })}
                                                />
                                            </div>
                                            <div className="col-md-3">
                                                <label className="form-label small">Background</label>
                                                <input
                                                    type="color"
                                                    className="form-control form-control-color"
                                                    value={formData.colors.background}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        colors: { ...formData.colors, background: e.target.value }
                                                    })}
                                                />
                                            </div>
                                            <div className="col-md-3">
                                                <label className="form-label small">Text</label>
                                                <input
                                                    type="color"
                                                    className="form-control form-control-color"
                                                    value={formData.colors.text}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        colors: { ...formData.colors, text: e.target.value }
                                                    })}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="form-check mb-4">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            checked={formData.isActive}
                                            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                        />
                                        <label className="form-check-label">
                                            Set as active template (users can select it)
                                        </label>
                                    </div>

                                    <div className="d-flex justify-content-end gap-2">
                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            onClick={resetForm}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                        >
                                            {editingTemplate ? "Update Template" : "Create Template"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}