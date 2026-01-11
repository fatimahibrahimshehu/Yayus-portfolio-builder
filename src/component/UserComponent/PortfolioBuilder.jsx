"use client";

import React, { useState, useEffect } from "react";

export default function PortfolioBuilder({ userData, requirementsMet }) {
    const [selectedTheme, setSelectedTheme] = useState("light");
    const [portfolioData, setPortfolioData] = useState(userData?.portfolio || null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [portfolioUrl, setPortfolioUrl] = useState(null);
    const [isPublishing, setIsPublishing] = useState(false);
    const [themes, setThemes] = useState([]);
    const [loadingThemes, setLoadingThemes] = useState(true);

    // Fetch themes from database
    useEffect(() => {
        const fetchThemes = async () => {
            try {
                const response = await fetch('/api/admin/templates/portfolio');
                const data = await response.json();

                if (data.success && data.themes) {
                    // Filter only active themes
                    const activeThemes = data.themes.filter(theme => theme.isActive);
                    setThemes(activeThemes);

                    // Set default theme if available
                    if (activeThemes.length > 0 && !portfolioData) {
                        setSelectedTheme(activeThemes[0]._id);
                    }
                }
            } catch (error) {
                console.error("Error fetching themes:", error);
                // Fallback to default themes
                setThemes([
                    { _id: "light", name: "Light", description: "Clean, professional design" },
                    { _id: "dark", name: "Dark", description: "Dark mode for modern look" },
                    { _id: "blue", name: "Blue", description: "Blue theme for corporate style" },
                    { _id: "green", name: "Green", description: "Green theme for creative professionals" },
                    { _id: "purple", name: "Purple", description: "Purple theme for unique style" },
                ]);
            } finally {
                setLoadingThemes(false);
            }
        };

        fetchThemes();
    }, []);

    useEffect(() => {
        if (userData?.portfolio) {
            setPortfolioData(userData.portfolio);
            setSelectedTheme(userData.portfolio.theme || "light");
            if (userData.portfolio.isPublished) {
                setPortfolioUrl(`/portfolio/${userData.portfolio.customUrl}`);
            }
        }
    }, [userData]);

    const generatePortfolio = async () => {
        if (!requirementsMet) {
            alert("Please complete all portfolio requirements first");
            return;
        }

        // Get selected theme details
        const selectedThemeData = themes.find(theme => theme._id === selectedTheme);

        // Validate and clean projects data
        const cleanedProjects = (userData.projects || []).map(project => ({
            title: project.title?.trim() || project.name?.trim() || "Untitled Project",
            description: project.description?.trim() || "No description available",
            technologies: Array.isArray(project.technologies)
                ? project.technologies.filter(t => t && t.trim() !== "")
                : (project.tech || []),
            link: project.link || "",
            year: project.year || new Date().getFullYear(),
            imageUrl: project.imageUrl || ""
        }));

        setIsGenerating(true);

        try {
            const response = await fetch('/api/portfolio', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: userData.id,
                    title: `${userData.firstName} ${userData.surname}'s Portfolio`,
                    bio: userData.profile.bio,
                    skills: userData.skills || [],
                    projects: cleanedProjects,
                    links: userData.links || [],
                    contact: {
                        email: userData.email,
                        phone: userData.profile.phone || "",
                        location: userData.profile.location || ""
                    },
                    profileImage: userData.profile.profileImage || "", // Make sure this is included
                    theme: selectedTheme,
                    themeData: selectedThemeData
                })
            });

            const data = await response.json();

            if (data.success) {
                setPortfolioData(data.portfolio);
                setPortfolioUrl(`/portfolio/${data.portfolio.customUrl}`);

                // Update localStorage
                const user = localStorage.getItem("user");
                if (user) {
                    const parsedUser = JSON.parse(user);
                    parsedUser.portfolio = data.portfolio;
                    localStorage.setItem("user", JSON.stringify(parsedUser));
                }

                // Auto-open preview after generation
                setTimeout(() => {
                    alert("Portfolio created successfully! Opening preview...");
                    window.open(`/portfolio/${data.portfolio.customUrl}`, '_blank');
                }, 500);
            } else {
                alert(data.message || "Failed to create portfolio");
            }
        } catch (error) {
            console.error("Error generating portfolio:", error);
            alert("Failed to generate portfolio. Please try again.");
        } finally {
            setIsGenerating(false);
        }
    };

    const publishPortfolio = async () => {
        if (!portfolioData) {
            alert("No portfolio to publish. Please generate a portfolio first.");
            return;
        }

        setIsPublishing(true);

        try {
            const response = await fetch(`/api/users/portfolio/${portfolioData._id}/publish`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();

            if (data.success) {
                const updatedPortfolio = { ...portfolioData, isPublished: true };
                setPortfolioData(updatedPortfolio);
                setPortfolioUrl(`/portfolio/${portfolioData.customUrl}`);

                // Update localStorage
                const user = localStorage.getItem("user");
                if (user) {
                    const parsedUser = JSON.parse(user);
                    parsedUser.portfolio = updatedPortfolio;
                    localStorage.setItem("user", JSON.stringify(parsedUser));
                }

                // Auto-open after publishing
                setTimeout(() => {
                    alert("Portfolio published successfully! Opening your live portfolio...");
                    window.open(`/portfolio/${portfolioData.customUrl}`, '_blank');
                }, 1000);
            } else {
                alert(data.message || "Failed to publish portfolio");
            }
        } catch (error) {
            console.error("Error publishing portfolio:", error);
            alert("Failed to publish portfolio. Please try again.");
        } finally {
            setIsPublishing(false);
        }
    };

    const previewPortfolio = () => {
        if (portfolioData && portfolioData.customUrl) {
            const previewUrl = `/portfolio/${portfolioData.customUrl}`;
            window.open(previewUrl, '_blank');
        } else if (portfolioData) {
            alert("Portfolio URL is not available yet. Please generate or publish your portfolio first.");
        } else {
            alert("No portfolio generated yet. Please generate a portfolio first.");
        }
    };

    const sharePortfolio = () => {
        if (portfolioData?.isPublished && portfolioData?.customUrl) {
            const shareUrl = `${window.location.origin}/portfolio/${portfolioData.customUrl}`;
            navigator.clipboard.writeText(shareUrl)
                .then(() => alert("Portfolio link copied to clipboard!"))
                .catch(err => console.error("Failed to copy:", err));
        } else if (portfolioData && !portfolioData.isPublished) {
            alert("Please publish your portfolio first to get a shareable link.");
        } else {
            alert("No portfolio available to share.");
        }
    };

    const updatePortfolio = async () => {
        if (!portfolioData) {
            alert("No portfolio to update.");
            return;
        }

        setIsGenerating(true);

        try {
            const response = await fetch(`/api/users/portfolio/${portfolioData._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    bio: userData.profile.bio,
                    skills: userData.skills,
                    projects: userData.projects,
                    links: userData.links,
                    profileImage: userData.profile.profileImage || "", // Update with current profile image
                    theme: selectedTheme,
                    contact: {
                        email: userData.email,
                        phone: userData.profile.phone,
                        location: userData.profile.location
                    }
                })
            });

            const data = await response.json();

            if (data.success) {
                setPortfolioData(data.portfolio);

                // Update localStorage
                const user = localStorage.getItem("user");
                if (user) {
                    const parsedUser = JSON.parse(user);
                    parsedUser.portfolio = data.portfolio;
                    localStorage.setItem("user", JSON.stringify(parsedUser));
                }

                // Automatically open preview after update
                if (data.portfolio.isPublished) {
                    setTimeout(() => {
                        window.open(`/portfolio/${data.portfolio.customUrl}`, '_blank');
                    }, 1000);
                } else {
                    alert("Portfolio updated successfully! Preview will show the latest version.");
                }
            } else {
                alert(data.message || "Failed to update portfolio");
            }
        } catch (error) {
            console.error("Error updating portfolio:", error);
            alert("Failed to update portfolio. Please try again.");
        } finally {
            setIsGenerating(false);
        }
    };

    // Helper function to get theme color
    const getThemeColor = (themeId) => {
        const theme = themes.find(t => t._id === themeId);
        if (theme?.colors?.primary) {
            return theme.colors.primary;
        }

        // Fallback colors for default themes
        const fallbackColors = {
            'light': '#f8f9fa',
            'dark': '#212529',
            'blue': '#0d6efd',
            'green': '#198754',
            'purple': '#6f42c1'
        };
        return fallbackColors[themeId] || '#0d6efd';
    };

    return (
        <div className="card shadow-sm">
            <div className="card-body">
                {portfolioData && (
                    <div className={`alert ${portfolioData.isPublished ? 'alert-success' : 'alert-info'} mb-4`}>
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <strong>
                                    {portfolioData.isPublished ? '✅ Published Portfolio' : '📝 Draft Portfolio'}
                                </strong>
                                <p className="mb-0 small">
                                    Created: {new Date(portfolioData.createdAt).toLocaleDateString()}
                                    {portfolioData.updatedAt && ` | Last updated: ${new Date(portfolioData.updatedAt).toLocaleDateString()}`}
                                </p>
                            </div>
                            {portfolioData.isPublished && portfolioData.customUrl && (
                                <button
                                    className="btn btn-sm btn-success"
                                    onClick={sharePortfolio}
                                >
                                    Share Link
                                </button>
                            )}
                        </div>
                    </div>
                )}

                <div className="alert alert-info mb-4">
                    <h6>🎨 What is a Portfolio?</h6>
                    <p className="mb-2">
                        A portfolio is a creative website that showcases your work, projects, and skills.
                        Unlike a resume, it's visual, interactive, and designed to attract clients,
                        employers, or showcase your creative work.
                    </p>
                    <ul className="mb-0 small">
                        <li><strong>For:</strong> Freelancers, Designers, Developers, Creatives</li>
                        <li><strong>Format:</strong> Website with multiple pages/sections</li>
                        <li><strong>Style:</strong> Creative, visual, personal brand</li>
                    </ul>
                </div>

                <div className="mb-4">
                    <h6>Preview</h6>
                    <div className="border rounded p-4 bg-white">
                        <div className="row align-items-center">
                            <div className="col-md-8">
                                <h3>{userData?.firstName || "User"} {userData?.surname || ""}</h3>
                                <p className="text-muted mb-2">{userData?.profile?.jobTitle || "Professional"}</p>
                                <p className="small">{userData?.profile?.bio?.substring(0, 150) || "Your bio will appear here..."}...</p>
                            </div>
                            <div className="col-md-4 text-end">
                                <div
                                    className="rounded-circle d-flex align-items-center justify-content-center overflow-hidden"
                                    style={{
                                        width: "100px",
                                        height: "100px",
                                        backgroundColor: userData?.profile?.profileImage ? 'transparent' : getThemeColor(selectedTheme),
                                        border: `3px solid ${getThemeColor(selectedTheme)}`
                                    }}
                                >
                                    {userData?.profile?.profileImage ? (
                                        <img
                                            src={userData.profile.profileImage}
                                            alt={`${userData.firstName} ${userData.surname}`}
                                            className="w-100 h-100 object-fit-cover"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.style.display = 'none';
                                                e.target.parentElement.innerHTML = `
                                                    <span class="text-white fs-2 fw-bold">
                                                        ${userData?.firstName?.charAt(0) || "U"}${userData?.surname?.charAt(0) || "S"}
                                                    </span>
                                                `;
                                            }}
                                        />
                                    ) : (
                                        <span className="text-white fs-2 fw-bold">
                                            {userData?.firstName?.charAt(0) || "U"}{userData?.surname?.charAt(0) || "S"}
                                        </span>
                                    )}
                                </div>
                                {userData?.profile?.profileImage && (
                                    <small className="text-muted mt-2 d-block">
                                        Your profile photo will appear here
                                    </small>
                                )}
                            </div>
                        </div>

                        <div className="row mt-4">
                            <div className="col-md-4">
                                <div className="card border-0 bg-light">
                                    <div className="card-body text-center">
                                        <h5>{userData?.projects?.length || 0}</h5>
                                        <small>Projects</small>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="card border-0 bg-light">
                                    <div className="card-body text-center">
                                        <h5>{userData?.skills?.length || 0}</h5>
                                        <small>Skills</small>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="card border-0 bg-light">
                                    <div className="card-body text-center">
                                        <h5>{userData?.links?.length || 0}</h5>
                                        <small>Links</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mb-4">
                    <h6>Choose a Theme</h6>
                    {loadingThemes ? (
                        <div className="text-center p-4">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading themes...</span>
                            </div>
                        </div>
                    ) : themes.length === 0 ? (
                        <div className="alert alert-warning">
                            No themes available. Please contact administrator.
                        </div>
                    ) : (
                        <div className="row">
                            {themes.map(theme => (
                                <div key={theme._id} className="col-md-2 mb-3">
                                    <div
                                        className={`card ${selectedTheme === theme._id ? "border-primary border-2" : "border-light"}`}
                                        style={{ cursor: "pointer", opacity: requirementsMet ? 1 : 0.5 }}
                                        onClick={() => requirementsMet && setSelectedTheme(theme._id)}
                                    >
                                        <div className="card-body text-center">
                                            <div className="bg-light p-3 mb-2 rounded">
                                                <div className="bg-white border p-2 mx-auto" style={{ width: "60px", height: "40px" }}>
                                                    <div
                                                        className="w-100 h-100"
                                                        style={{
                                                            backgroundColor: theme.colors?.primary || getThemeColor(theme._id)
                                                        }}
                                                    ></div>
                                                </div>
                                            </div>
                                            <h6 className="mb-1">{theme.name}</h6>
                                            <p className="small text-muted mb-0">{theme.description}</p>
                                            <small className="text-muted">{theme.category}</small>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="d-flex flex-wrap gap-3">
                    {!portfolioData ? (
                        <button
                            className="btn btn-info btn-lg"
                            onClick={generatePortfolio}
                            disabled={isGenerating || !requirementsMet || themes.length === 0}
                        >
                            {isGenerating ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    Building Portfolio...
                                </>
                            ) : (
                                "Build Portfolio"
                            )}
                        </button>
                    ) : (
                        <>
                            <button
                                className="btn btn-primary btn-lg"
                                onClick={updatePortfolio}
                                disabled={isGenerating}
                            >
                                {isGenerating ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                        Updating...
                                    </>
                                ) : (
                                    "Update Portfolio"
                                )}
                            </button>

                            <button
                                className="btn btn-success btn-lg"
                                onClick={previewPortfolio}
                            >
                                👁️ Preview
                            </button>

                            {!portfolioData.isPublished && (
                                <button
                                    className="btn btn-warning btn-lg"
                                    onClick={publishPortfolio}
                                    disabled={isPublishing}
                                >
                                    {isPublishing ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                            Publishing...
                                        </>
                                    ) : (
                                        "🚀 Publish"
                                    )}
                                </button>
                            )}

                            {portfolioData.isPublished && (
                                <button
                                    className="btn btn-secondary btn-lg"
                                    onClick={sharePortfolio}
                                >
                                    🔗 Share
                                </button>
                            )}
                        </>
                    )}
                </div>

                <div className="mt-4">
                    <div className="alert alert-light border">
                        <h6>💡 Portfolio vs Resume:</h6>
                        <div className="row">
                            <div className="col-md-6">
                                <strong>Resume (📄)</strong>
                                <ul className="small mb-3">
                                    <li>For job applications</li>
                                    <li>1-2 pages max</li>
                                    <li>ATS-friendly format</li>
                                    <li>Professional & conservative</li>
                                    <li>PDF download</li>
                                </ul>
                            </div>
                            <div className="col-md-6">
                                <strong>Portfolio (🎨)</strong>
                                <ul className="small mb-0">
                                    <li>For showcasing work</li>
                                    <li>Multi-page website</li>
                                    <li>Visual & interactive</li>
                                    <li>Creative & personal brand</li>
                                    <li>Live website</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}