"use client";

export default function AboutUs() {
  return (
    <>
      {/* Page Header */}
      <div className="text-center mb-5">
        <h2 className="fw-bold text-warning">About Us</h2>
        <p className="text-muted mt-2">
          Building modern portfolios and professional resumes with ease
        </p>
      </div>

      <div className="row justify-content-center align-items-center g-5">
        {/* About Content */}
        <div className="col-lg-7">
          <p className="fs-5 text-light">
            <strong>Yayus Portfolio Builder</strong> is a modern digital platform
            designed to help individuals showcase their skills, experience,
            and creativity through professional portfolios and resumes.
            We focus on simplicity, quality, and impact — enabling users to
            present themselves confidently in today’s competitive world.
          </p>

          <p className="fs-5 text-light">
            Our platform empowers students, professionals, freelancers,
            and creatives to build structured profiles, manage projects,
            highlight skills, and generate polished resumes without
            technical complexity.
          </p>

          {/* Core Values */}
          <div className="mt-4">
            <h5 className="text-warning mb-3">What We Stand For</h5>

            <div className="d-flex align-items-start gap-3 mb-3">
              <i className="bi bi-lightning-charge fs-4 text-warning"></i>
              <div>
                <h6 className="mb-1 text-light">Simplicity</h6>
                <p className="text-muted mb-0">
                  Easy-to-use tools that eliminate unnecessary complexity.
                </p>
              </div>
            </div>

            <div className="d-flex align-items-start gap-3 mb-3">
              <i className="bi bi-award fs-4 text-warning"></i>
              <div>
                <h6 className="mb-1 text-light">Professional Quality</h6>
                <p className="text-muted mb-0">
                  Clean, modern designs suitable for recruiters and clients.
                </p>
              </div>
            </div>

            <div className="d-flex align-items-start gap-3 mb-3">
              <i className="bi bi-people fs-4 text-warning"></i>
              <div>
                <h6 className="mb-1 text-light">User-Focused</h6>
                <p className="text-muted mb-0">
                  Built around real user needs, growth, and career goals.
                </p>
              </div>
            </div>

            <div className="d-flex align-items-start gap-3 mb-3">
              <i className="bi bi-graph-up-arrow fs-4 text-warning"></i>
              <div>
                <h6 className="mb-1 text-light">Growth & Impact</h6>
                <p className="text-muted mb-0">
                  Helping users grow their visibility and opportunities.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Image */}
        <div className="col-lg-5 text-center">
          <img
            src="/yayus.png"
            alt="Yayus Portfolio Builder"
            className="img-fluid rounded shadow"
          />
        </div>

        {/* Vision Section */}
        <div className="col-lg-10 mt-4">
          <div className="card bg-dark border-0 shadow-sm">
            <div className="card-body p-4">
              <h5 className="text-warning mb-3">Our Vision</h5>
              <p className="fs-5 text-light mb-2">
                We envision a world where everyone has access to professional
                tools that help them present their best self online —
                regardless of background or technical skill.
              </p>
              <p className="fs-5 text-light mb-0">
                Yayus Portfolio Builder is committed to continuous improvement,
                innovation, and creating solutions that bridge the gap between
                talent and opportunity.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
