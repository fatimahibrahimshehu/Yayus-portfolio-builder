"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "bootstrap/dist/css/bootstrap.min.css";
import SystemOverview from "@/component/admincomponent/SystemOverview";
import UserList from "@/component/admincomponent/UserList";
import PortfolioMonitor from "@/component/admincomponent/PortfolioMonitor";
import ResumeMonitor from "@/component/admincomponent/ResumeMonitor";
import ManageTemplates from "@/component/admincomponent/ManageTemplates";


export default function AdminDashboard() {
  const router = useRouter();
  const [activeView, setActiveView] = useState("overview");
  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdminAuth = async () => {
      const admin = localStorage.getItem("admin");
      if (!admin) {
        router.replace("/admin-login");
        return;
      }

      try {
        // Fetch admin data
        const response = await fetch('/api/admin/stats', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${admin}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setAdminData(data);
        }
      } catch (error) {
        console.error("Error fetching admin data:", error);
      } finally {
        setLoading(false);
      }
    };

    checkAdminAuth();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("admin");
    localStorage.removeItem("adminToken");
    router.replace("/admin-login");
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="row min-vh-100">

        {/* SIDEBAR */}
        <aside className="col-md-3 col-lg-2 bg-dark text-white p-4">
          <div className="d-flex flex-column h-100">
            <div className="text-center mb-4">
              <div className="rounded-circle bg-primary d-inline-flex align-items-center justify-content-center mb-3"
                style={{ width: "80px", height: "80px" }}>
                <span className="text-white fs-3">A</span>
              </div>
              <h5 className="mb-1">Admin Dashboard</h5>
              <small className="text-light">Super Admin</small>
            </div>

            <nav className="flex-grow-1">
              <ul className="nav flex-column gap-2">
                <li className="nav-item">
                  <button
                    className={`nav-link text-white w-100 text-start ${activeView === "overview" ? "fw-bold bg-primary" : ""}`}
                    onClick={() => setActiveView("overview")}
                  >
                    📊 System Overview
                  </button>
                </li>

                <li className="nav-item">
                  <button
                    className={`nav-link text-white w-100 text-start ${activeView === "users" ? "fw-bold bg-primary" : ""}`}
                    onClick={() => setActiveView("users")}
                  >
                    👥 User Management
                  </button>
                </li>

                <li className="nav-item">
                  <button
                    className={`nav-link text-white w-100 text-start ${activeView === "portfolios" ? "fw-bold bg-primary" : ""}`}
                    onClick={() => setActiveView("portfolios")}
                  >
                    🎨 Portfolio Monitor
                  </button>
                </li>

                <li className="nav-item">
                  <button
                    className={`nav-link text-white w-100 text-start ${activeView === "resumes" ? "fw-bold bg-primary" : ""}`}
                    onClick={() => setActiveView("resumes")}
                  >
                    📄 Resume Monitor
                  </button>
                </li>

                <li className="nav-item">
                  <button
                    className={`nav-link text-white w-100 text-start ${activeView === "templates" ? "fw-bold bg-primary" : ""}`}
                    onClick={() => setActiveView("templates")}
                  >
                    🎭 Manage Templates
                  </button>
                </li>
              </ul>
            </nav>

            <div className="mt-auto pt-3 border-top">
              <button
                className="btn btn-outline-light w-100"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="col-md-9 col-lg-10 p-4 bg-light">
          <div className="mb-4">
            <h2 className="mb-1">
              {activeView === "overview" && "System Overview"}
              {activeView === "users" && "User Management"}
              {activeView === "portfolios" && "Portfolio Monitor"}
              {activeView === "resumes" && "Resume Monitor"}
              {activeView === "templates" && "Template Management"}
            </h2>
            <small className="text-muted">
              {activeView === "overview" && "Real-time system statistics and analytics"}
              {activeView === "users" && "Manage all registered users"}
              {activeView === "portfolios" && "Monitor and manage user portfolios"}
              {activeView === "resumes" && "Track resume generation and downloads"}
              {activeView === "templates" && "Customize templates and themes"}
            </small>
          </div>

          {activeView === "overview" && <SystemOverview />}
          {activeView === "users" && <UserList />}
          {activeView === "portfolios" && <PortfolioMonitor />}
          {activeView === "resumes" && <ResumeMonitor />}
          {activeView === "templates" && <ManageTemplates />}
        </main>
      </div>
    </div>
  );
}