import React from "react";
import { useLocation, Link } from "react-router-dom";
import "../../styles/car-item.css";
import { Row, Col } from "reactstrap";

const AvailableVehicles = () => {
  const location = useLocation();
  const { availableVehicles, vehicleType, priceRange } = location.state || { availableVehicles: [] };

  // Fetch logged-in user data from localStorage
  const loggedInUser = {
    name: localStorage.getItem("loggedInUserName"),
    email: localStorage.getItem("loggedInUserEmail"),
    phone: localStorage.getItem("loggedInUserPhone"),
  };

  return (
    <div>
      <h2 className="text-center mt-4">
        Available {vehicleType?.toUpperCase()}s in price range {priceRange}
      </h2>

      {availableVehicles.length === 0 ? (
        <p className="text-center" style={{color: "red"}}>No vehicles found.</p>
      ) : (
        <Row className="car-list">
          {availableVehicles.map((vehicle) => (
            <Col lg="4" md="6" sm="12" className="mb-5" key={vehicle._id}>
              <div className="car__item">
                <div className="car__img">
                  <img src={vehicle.imageUrl} alt={vehicle.name} className="w-100" />
                </div>

                <div className="car__item-content mt-4">
                  <h4 className="section__title text-center">{vehicle.name}</h4>
                  <h6 className="rent__price text-center">
                    Rs {vehicle.rent}.00 <span>/ Hour</span>
                  </h6>

                  <div className="car__item-info d-flex align-items-center justify-content-between mt-3 mb-4">
                    <span className="d-flex align-items-center gap-1">
                      <i className="ri-car-line"></i> {vehicle.status}
                    </span>
                    <span className="d-flex align-items-center gap-1">
                      <i className="ri-settings-2-line"></i> {vehicle.capacity}
                    </span>
                  </div>

                  <button className="w-100 car__item-btn car__btn-rent">
                    <Link
                      to="/booking"
                      state={{ user: loggedInUser, vehicle }}
                    >
                      Rent Now
                    </Link>
                  </button>
                </div>
              </div>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
};

export default AvailableVehicles;
