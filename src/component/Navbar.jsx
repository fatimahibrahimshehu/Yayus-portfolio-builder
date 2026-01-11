"use client";

import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="navbar navbar-expand-md shadow-sm py-2 bg-white">
      <div className="container">
        {/* Brand */}
        <Link href="/" className="navbar-brand d-flex align-items-center gap-2">
          <img
            src="/yayus.png"
            className="rounded-2"
            width={32}
            height={32}
            alt="Yayus Logo"
          />
          <span className="fw-bolder text-uppercase text-dark">
            Yayus Portfolio Builder
          </span>
        </Link>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler shadow-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#main-nav"
          aria-controls="main-nav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navigation */}
        <div
          className="collapse navbar-collapse justify-content-end"
          id="main-nav"
        >
          <ul className="navbar-nav align-items-md-center gap-md-2">
            <li className="nav-item">
              <Link href="/" className="nav-link fw-semibold">
                Home
              </Link>
            </li>
            
            <li className="nav-item">
              <Link href="/about" className="nav-link fw-semibold">
                About
              </Link>
            </li>

            <li className="nav-item">
              <Link href="/services" className="nav-link fw-semibold">
                Services
              </Link>
            </li>

            <li className="nav-item">
              <Link href="/contact" className="nav-link fw-semibold">
                Contact
              </Link>
            </li>

            {/* Divider */}
            <li className="nav-item d-none d-md-block">
              <span className="nav-link text-muted">|</span>
            </li>

            {/* User Access */}
            <li className="nav-item">
              <Link
                href="/user-signin"
                className="btn btn-outline-primary btn-sm px-3"
              >
                User Login
              </Link>
            </li>

            {/* Admin Access */}
            <li className="nav-item">
              <Link
                href="/admin-login"
                className="btn btn-dark btn-sm px-3 ms-md-2"
              >
                Admin
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
