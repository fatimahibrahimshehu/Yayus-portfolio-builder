"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import "bootstrap/dist/css/bootstrap.min.css";

export default function PortfolioPage() {
    const { slug } = useParams();
    const [portfolio, setPortfolio] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchPortfolio = async () => {
            try {
                setLoading(true);
                const response = await fetch(`/api/portfolio?url=${slug}`);

                if (!response.ok) {
                    throw new Error("Portfolio not found");
                }

                const data = await response.json();

                if (data.success) {
                    setPortfolio(data.portfolio);

                    // Increment view count
                    await fetch(`/api/portfolio/${data.portfolio._id}/view`, {
                        method: 'POST'
                    });
                } else {
                    setError(data.error || "Failed to load portfolio");
                }
            } catch (err) {
                console.error("Error fetching portfolio:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (slug) {
            fetchPortfolio();
        }
    }, [slug]);

    if (loading) {
        return (
            <div className="container my-5 text-center">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2">Loading portfolio...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container my-5">
                <div className="alert alert-danger">
                    <h4>Portfolio Not Found</h4>
                    <p>{error}</p>
                    <a href="/" className="btn btn-primary">Go Home</a>
                </div>
            </div>
        );
    }

    if (!portfolio) {
        return (
            <div className="container my-5">
                <div className="alert alert-warning">
                    <h4>No Portfolio Data</h4>
                    <p>The portfolio data is not available.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="portfolio-container" style={{
            backgroundColor: portfolio.theme === 'dark' ? '#212529' : '#ffffff',
            color: portfolio.theme === 'dark' ? '#ffffff' : '#212529',
            minHeight: '100vh'
        }}>
            {/* Header/Navigation */}
            <nav className="navbar navbar-expand-lg" style={{
                backgroundColor: portfolio.theme === 'dark' ? '#343a40' : '#f8f9fa',
                borderBottom: `1px solid ${portfolio.theme === 'dark' ? '#495057' : '#dee2e6'}`
            }}>
                <div className="container">
                    <a className="navbar-brand fw-bold" href="#">
                        {portfolio.title}
                    </a>
                    <div className="navbar-nav ms-auto">
                        <a className="nav-link" href="#about">About</a>
                        <a className="nav-link" href="#projects">Projects</a>
                        <a className="nav-link" href="#skills">Skills</a>
                        <a className="nav-link" href="#contact">Contact</a>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <header className="py-5" id="about">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-lg-8">
                            <h1 className="display-4 fw-bold">
                                {portfolio.contact?.name || portfolio.title}
                            </h1>
                            <p className="lead">{portfolio.bio}</p>
                            <div className="mt-4">
                                {portfolio.contact?.email && (
                                    <div className="mb-2">
                                        <i className="bi bi-envelope me-2"></i>
                                        {portfolio.contact.email}
                                    </div>
                                )}
                                {portfolio.contact?.phone && (
                                    <div className="mb-2">
                                        <i className="bi bi-phone me-2"></i>
                                        {portfolio.contact.phone}
                                    </div>
                                )}
                                {portfolio.contact?.location && (
                                    <div>
                                        <i className="bi bi-geo-alt me-2"></i>
                                        {portfolio.contact.location}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="col-lg-4 text-center">
                            <div
                                className="rounded-circle mx-auto overflow-hidden"
                                style={{
                                    width: "200px",
                                    height: "200px",
                                    border: `5px solid ${portfolio.theme === 'dark' ? '#495057' : '#dee2e6'}`
                                }}
                            >
                                {portfolio.profileImage ? (
                                    <img
                                        src={portfolio.profileImage}
                                        alt="Profile"
                                        className="w-100 h-100 object-fit-cover"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.style.display = 'none';
                                            const initials = portfolio.contact?.name
                                                ? portfolio.contact.name.split(' ').map(n => n[0]).join('')
                                                : 'P';
                                            e.target.parentElement.innerHTML = `
                                                <div class="w-100 h-100 d-flex align-items-center justify-content-center" 
                                                     style="background-color: #0d6efd; color: white; font-size: 3rem; font-weight: bold">
                                                    ${initials}
                                                </div>
                                            `;
                                        }}
                                    />
                                ) : (
                                    <div className="w-100 h-100 d-flex align-items-center justify-content-center"
                                        style={{ backgroundColor: '#0d6efd', color: 'white', fontSize: '3rem', fontWeight: 'bold' }}>
                                        {portfolio.contact?.name
                                            ? portfolio.contact.name.split(' ').map(n => n[0]).join('')
                                            : 'P'}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Skills Section */}
            {portfolio.skills && portfolio.skills.length > 0 && (
                <section className="py-5" id="skills" style={{
                    backgroundColor: portfolio.theme === 'dark' ? '#343a40' : '#f8f9fa'
                }}>
                    <div className="container">
                        <h2 className="text-center mb-4">Skills</h2>
                        <div className="row">
                            {portfolio.skills.map((skill, index) => (
                                <div key={index} className="col-md-3 mb-3">
                                    <div className="card h-100" style={{
                                        backgroundColor: portfolio.theme === 'dark' ? '#495057' : '#ffffff',
                                        borderColor: portfolio.theme === 'dark' ? '#6c757d' : '#dee2e6'
                                    }}>
                                        <div className="card-body text-center">
                                            <h5 className="card-title">{skill}</h5>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Projects Section */}
            {portfolio.projects && portfolio.projects.length > 0 && (
                <section className="py-5" id="projects">
                    <div className="container">
                        <h2 className="text-center mb-4">Projects</h2>
                        <div className="row">
                            {portfolio.projects.map((project, index) => (
                                <div key={index} className="col-lg-4 col-md-6 mb-4">
                                    <div className="card h-100" style={{
                                        backgroundColor: portfolio.theme === 'dark' ? '#495057' : '#ffffff',
                                        borderColor: portfolio.theme === 'dark' ? '#6c757d' : '#dee2e6'
                                    }}>
                                        <div className="card-body">
                                            <h5 className="card-title">{project.title}</h5>
                                            <p className="card-text">{project.description}</p>
                                            {project.technologies && project.technologies.length > 0 && (
                                                <div className="mb-3">
                                                    <small className="text-muted">Technologies:</small>
                                                    <div className="d-flex flex-wrap gap-1 mt-1">
                                                        {project.technologies.map((tech, techIndex) => (
                                                            <span key={techIndex} className="badge bg-primary">
                                                                {tech}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            {project.link && (
                                                <a href={project.link} target="_blank" rel="noopener noreferrer"
                                                    className="btn btn-sm btn-outline-primary">
                                                    View Project
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Contact/Links Section */}
            {portfolio.links && portfolio.links.length > 0 && (
                <section className="py-5" id="contact" style={{
                    backgroundColor: portfolio.theme === 'dark' ? '#343a40' : '#f8f9fa'
                }}>
                    <div className="container">
                        <h2 className="text-center mb-4">Connect</h2>
                        <div className="d-flex justify-content-center gap-3">
                            {portfolio.links.map((link, index) => (
                                <a key={index} href={link.url} target="_blank" rel="noopener noreferrer"
                                    className="btn btn-outline-primary">
                                    {link.platform}
                                </a>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Footer */}
            <footer className="py-4 text-center" style={{
                backgroundColor: portfolio.theme === 'dark' ? '#212529' : '#e9ecef',
                color: portfolio.theme === 'dark' ? '#adb5bd' : '#6c757d'
            }}>
                <div className="container">
                    <p className="mb-0">
                        &copy; {new Date().getFullYear()} {portfolio.title}. All rights reserved.
                        <br />
                        <small>Generated with Portfolio Builder Pro</small>
                    </p>
                </div>
            </footer>
        </div>
    );
}