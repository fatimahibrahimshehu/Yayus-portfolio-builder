"use client";
import React, { useState } from "react";
import jewelrys from "../data/jewelrys";

export default function Jewelry() {
  const [selectedProduct, setSelectedProduct] = useState(null);

  const openModal = (jewelry) => setSelectedProduct(jewelry);
  const closeModal = () => setSelectedProduct(null);

  return (
    <>
      <div className="d-flex flex-row text-warning mb-3">
        <h3>04.</h3>
        <h3 className="ms-2">Jewelry</h3>
      </div>

      <div className="row justify-content-center align-items-center text-light g-4 mb-4">
        {jewelrys.map((jewelry) => (
          <div key={jewelry.id} className="col-lg-3 col-12 mt-4 text-center">
            <div className="card h-100">
              <img
                src={jewelry.image}
                className="card-img-top rounded"
                alt={jewelry.name}
              />
              <div className="card-body">
                <h4 className="fs-4">{jewelry.name}</h4>
                <p>{jewelry.description.slice(0, 60)}...</p>
                <div className="d-flex flex-lg-row flex-column justify-content-center align-items-center">
                  <button
                    className="badge bg-warning text-dark fs-5 border-0"
                    onClick={() => openModal(jewelry)}
                  >
                    View Details
                  </button>
                  <h5 className="ms-4">Price: {jewelry.price}</h5>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {selectedProduct && (
        <div
          className="modal-overlay"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
          onClick={closeModal}
        >
          <div
            className="modal-content bg-dark text-light p-4 rounded"
            style={{ maxWidth: "500px", width: "90%", position: "relative" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closeModal}
              className="btn btn-danger"
              style={{
                position: "absolute",
                top: "10px",
                right: "10px",
              }}
            >
              ✖
            </button>
            <img
              src={selectedProduct.image}
              alt={selectedProduct.name}
              className="img-fluid rounded mb-3"
            />
            <h2>{selectedProduct.name}</h2>
            <p>
              <strong>Price:</strong> {selectedProduct.price}
            </p>
            <p>
              <strong>Description:</strong> {selectedProduct.description}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
