"use client";

import React, { useState } from "react";

export default function ProjectsSection({ projects, setUserData, updateUserData }) {
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        title: "", 
        description: "",
        technologies: "", 
        link: "",
        year: new Date().getFullYear(),
        imageUrl: ""
    });
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isLoading) return;

        // Prepare technologies array
        const technologiesArray = formData.technologies.split(",")
            .map(t => t.trim())
            .filter(t => t !== "");

        let updatedProjects;

        if (editingId) {
            // Update existing project
            updatedProjects = projects.map(project =>
                project.id === editingId
                    ? {
                        ...project,
                        title: formData.title,
                        description: formData.description,
                        technologies: technologiesArray,
                        link: formData.link,
                        year: formData.year || new Date().getFullYear(),
                        imageUrl: formData.imageUrl
                    }
                    : project
            );
            setEditingId(null);
        } else {
            // Add new project
            const newProject = {
                id: Date.now(),
                title: formData.title,
                description: formData.description,
                technologies: technologiesArray,
                link: formData.link,
                year: formData.year || new Date().getFullYear(),
                imageUrl: formData.imageUrl
            };
            updatedProjects = [...projects, newProject];
        }

        // Update local state
        setUserData(prev => ({ 
            ...prev, 
            projects: updatedProjects 
        }));

        // Save to database via parent function
        if (updateUserData) {
            await updateUserData({ projects: updatedProjects });
        }

        // Reset form
        setFormData({
            title: "",
            description: "",
            technologies: "",
            link: "",
            year: new Date().getFullYear(),
            imageUrl: ""
        });
        setIsAdding(false);
    };

    const handleEdit = (project) => {
        setFormData({
            title: project.title || project.name || "",
            description: project.description || "",
            technologies: Array.isArray(project.technologies)
                ? project.technologies.join(", ")
                : (project.tech || ""),
            link: project.link || "",
            year: project.year || new Date().getFullYear(),
            imageUrl: project.imageUrl || ""
        });
        setEditingId(project.id);
        setIsAdding(true);
    };

    const handleDelete = async (id) => {
        if (isLoading) return;

        if (window.confirm("Are you sure you want to delete this project?")) {
            const updatedProjects = projects.filter(project => project.id !== id);
            
            // Update local state
            setUserData(prev => ({ 
                ...prev, 
                projects: updatedProjects 
            }));

            // Save to database via parent function
            if (updateUserData) {
                await updateUserData({ projects: updatedProjects });
            }
        }
    };

    const cancelForm = () => {
        setIsAdding(false);
        setEditingId(null);
        setFormData({
            title: "",
            description: "",
            technologies: "",
            link: "",
            year: new Date().getFullYear(),
            imageUrl: ""
        });
    };

    return (
        <div className="card shadow-sm">
            <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Projects Portfolio</h5>
                <div className="d-flex gap-2">
                    {isLoading && (
                        <div className="spinner-border spinner-border-sm text-primary" role="status">
                            <span className="visually-hidden">Saving...</span>
                        </div>
                    )}
                    <button
                        className="btn btn-primary"
                        onClick={() => setIsAdding(true)}
                        disabled={isLoading}
                    >
                        + Add Project
                    </button>
                </div>
            </div>
            <div className="card-body">
                {(isAdding || editingId) ? (
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Project Title *</label>
                            <input
                                type="text"
                                className="form-control"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                disabled={isLoading}
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Description *</label>
                            <textarea
                                className="form-control"
                                name="description"
                                rows="3"
                                value={formData.description}
                                onChange={handleChange}
                                required
                                disabled={isLoading}
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Technologies (comma separated)</label>
                            <input
                                type="text"
                                className="form-control"
                                name="technologies"
                                value={formData.technologies}
                                onChange={handleChange}
                                placeholder="e.g., React, Node.js, MongoDB"
                                disabled={isLoading}
                            />
                        </div>
                        <div className="row">
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Project Link (optional)</label>
                                <input
                                    type="url"
                                    className="form-control"
                                    name="link"
                                    value={formData.link}
                                    onChange={handleChange}
                                    placeholder="https://"
                                    disabled={isLoading}
                                />
                            </div>
                            <div className="col-md-6 mb-3">
                                <label className="form-label">Year</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    name="year"
                                    value={formData.year}
                                    onChange={handleChange}
                                    min="2000"
                                    max={new Date().getFullYear() + 5}
                                    disabled={isLoading}
                                />
                            </div>
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Image URL (optional)</label>
                            <input
                                type="url"
                                className="form-control"
                                name="imageUrl"
                                value={formData.imageUrl}
                                onChange={handleChange}
                                placeholder="https://example.com/image.jpg"
                                disabled={isLoading}
                            />
                        </div>
                        <div className="d-flex gap-2">
                            <button
                                type="submit"
                                className="btn btn-success"
                                disabled={isLoading}
                            >
                                {isLoading ? "Saving..." : (editingId ? "Update Project" : "Save Project")}
                            </button>
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={cancelForm}
                                disabled={isLoading}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                ) : (
                    <>
                        {projects.length === 0 ? (
                            <div className="text-center py-4">
                                <p className="text-muted">No projects added yet.</p>
                                <button
                                    className="btn btn-primary"
                                    onClick={() => setIsAdding(true)}
                                    disabled={isLoading}
                                >
                                    Add Your First Project
                                </button>
                            </div>
                        ) : (
                            <div className="row">
                                {projects.map(project => (
                                    <div key={project.id} className="col-md-6 mb-3">
                                        <div className="card h-100">
                                            <div className="card-body">
                                                <div className="d-flex justify-content-between align-items-start mb-2">
                                                    <h6 className="card-title mb-0">{project.title || project.name}</h6>
                                                    <div className="btn-group btn-group-sm">
                                                        <button
                                                            className="btn btn-outline-primary btn-sm"
                                                            onClick={() => handleEdit(project)}
                                                            disabled={isLoading}
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            className="btn btn-outline-danger btn-sm"
                                                            onClick={() => handleDelete(project.id)}
                                                            disabled={isLoading}
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>
                                                {project.year && (
                                                    <div className="mb-1">
                                                        <small className="text-muted">{project.year}</small>
                                                    </div>
                                                )}
                                                <p className="card-text small">{project.description}</p>
                                                <div className="d-flex flex-wrap gap-1 mb-2">
                                                    {(project.technologies || project.tech || []).map((tech, index) => (
                                                        <span key={index} className="badge bg-light text-dark border">
                                                            {tech}
                                                        </span>
                                                    ))}
                                                </div>
                                                {project.link && (
                                                    <a 
                                                        href={project.link} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer" 
                                                        className="small"
                                                    >
                                                        View Project →
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}