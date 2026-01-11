"use client";

import React, { useState } from "react";

export default function LinksSection({ links, setUserData }) {
    const [isAdding, setIsAdding] = useState(false);
    const [formData, setFormData] = useState({
        platform: "",
        url: "",
    });

    const platformOptions = [
        "GitHub", "LinkedIn", "Portfolio", "Twitter",
        "Facebook", "Instagram", "YouTube", "Personal Website",
        "Behance", "Dribbble", "GitLab", "Stack Overflow"
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const newLink = {
            id: Date.now(),
            platform: formData.platform,
            url: formData.url.startsWith("http") ? formData.url : `https://${formData.url}`,
        };

        setUserData(prev => ({
            ...prev,
            links: [...links, newLink]
        }));

        setFormData({ platform: "", url: "" });
        setIsAdding(false);
    };

    const handleDelete = (id) => {
        const updatedLinks = links.filter(link => link.id !== id);
        setUserData(prev => ({ ...prev, links: updatedLinks }));
    };

    const getPlatformIcon = (platform) => {
        const icons = {
            "GitHub": "🐙",
            "LinkedIn": "💼",
            "Portfolio": "📁",
            "Twitter": "🐦",
            "Facebook": "👥",
            "Instagram": "📷",
            "YouTube": "📺",
            "Personal Website": "🌐",
            "Behance": "🎨",
            "Dribbble": "🏀",
            "GitLab": "🦊",
            "Stack Overflow": "❓"
        };
        return icons[platform] || "🔗";
    };

    return (
        <div className="card shadow-sm">
            <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Social & Professional Links</h5>
                <button
                    className="btn btn-primary"
                    onClick={() => setIsAdding(true)}
                >
                    + Add Link
                </button>
            </div>
            <div className="card-body">
                {isAdding ? (
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Platform</label>
                            <select
                                className="form-select"
                                name="platform"
                                value={formData.platform}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select a platform</option>
                                {platformOptions.map(platform => (
                                    <option key={platform} value={platform}>{platform}</option>
                                ))}
                            </select>
                        </div>
                        <div className="mb-3">
                            <label className="form-label">URL *</label>
                            <input
                                type="url"
                                className="form-control"
                                name="url"
                                value={formData.url}
                                onChange={handleChange}
                                placeholder="https://example.com/username"
                                required
                            />
                        </div>
                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-success">
                                Add Link
                            </button>
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => setIsAdding(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                ) : (
                    <>
                        {links.length === 0 ? (
                            <div className="text-center py-4">
                                <p className="text-muted">No links added yet.</p>
                                <button
                                    className="btn btn-primary"
                                    onClick={() => setIsAdding(true)}
                                >
                                    Add Your First Link
                                </button>
                            </div>
                        ) : (
                            <div className="list-group">
                                {links.map(link => (
                                    <div
                                        key={link.id}
                                        className="list-group-item d-flex justify-content-between align-items-center"
                                    >
                                        <div className="d-flex align-items-center gap-3">
                                            <span className="fs-5">{getPlatformIcon(link.platform)}</span>
                                            <div>
                                                <strong>{link.platform}</strong>
                                                <div className="small text-truncate" style={{ maxWidth: "300px" }}>
                                                    <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-decoration-none">
                                                        {link.url}
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            className="btn btn-sm btn-outline-danger"
                                            onClick={() => handleDelete(link.id)}
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                        <div className="mt-3">
                            <p className="text-muted small">
                                <strong>Tip:</strong> Adding professional links helps recruiters and clients learn more about your work.
                            </p>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}