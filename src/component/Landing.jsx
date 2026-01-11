"use client";
import React from "react";
import Link from "next/link";
import "bootstrap/dist/css/bootstrap.min.css";

export default function LandingPage() {
  return (
    <section className="landing-page d-flex align-items-center text-light">
      <div className="container text-center">
        <h1 className="display-4 fw-bold mb-3">
          Resume Builder Pro
        </h1>

        <p className="lead mb-4">
          Create, customize, and download professional resumes and portfolios
          in minutes.
        </p>

        <div className="d-flex justify-content-center gap-3">
          <Link href="/user-signup">
            <button className="btn btn-warning btn-lg px-4">
              Sign Up
            </button>
          </Link>

          <Link href="/user-signin">
            <button className="btn btn-outline-light btn-lg px-4">
              Sign In
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
