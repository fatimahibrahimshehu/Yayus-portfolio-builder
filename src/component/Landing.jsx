import React from "react";

export default function LandingPage() {
  return (
    <section
      id="mainPage"
      className="mainPage min-hv-100 d-flex align-items-center"
    >
      <div className="container">
        <div className="row uper">
          <div className="col-lg-6 d-flex flex-column justify-content-center text-start  order-2 order-lg-1 ">
            <h1 data-aos="fade-up">Yayus</h1>
             <h1 data-aos="fade-up" classNameName="text-warning">Business Empire.</h1>
            <h2 data-aos="fade-up" data-aos-delay="400">
              "At Yayus Business Empire,Our missionn is to deliver innovative
             products and services that empower businesses and individuals
             to succeed in today's fast-paced world".
              
      
              
            </h2>
            <div data-aos="fade-up" data-aos-delay="600">
              <div className="text-center text-lg-start mt-3">
                <a
                  href="/contact"
                  className=" btn btn-lg btn-warning align-items-center justify-content-center align-self-center"
                >
                  <span>GET IN TOUCH</span>
                  <i className="bi bi-arrow-down"></i>
                </a>
              </div>
            </div>
          </div>
          <div
            className="col-lg-6 hero-img order-lg-1 order-1 "
            data-aos="zoom-out"
            data-aos-delay="200"
          >
            <h4 classNameName=" d-lg-none img-head">BAGS</h4>
            <img
              src="/yayus.png"
              className="img-fluid shadow"
              alt="imgd hhfj"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
