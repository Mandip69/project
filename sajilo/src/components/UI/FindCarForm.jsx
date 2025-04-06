import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../../styles/find-car-form.css";
import { Form, FormGroup, Label, Input } from "reactstrap";

const FindCarForm = () => {
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);

    const vehicleType = event.target.vehicleType.value;
    const priceRange = event.target.priceRange.value;

    try {
      const response = await axios.post("http://localhost:8080/api/available-vehicles", {
        vehicleType,
        priceRange,
      });

      navigate("/AvailableVehicles", {
        state: {
          availableVehicles: response.data,
          vehicleType,
          priceRange,
        },
      });
    } catch (err) {
      console.error("Error fetching available vehicles:", err);
      setError("Error fetching available vehicles. Please try again.");
    }
  };

  return (
    <Form className="form" onSubmit={handleSubmit}>
      <div className="d-flex align-items-center justify-content-between flex-wrap">
        <FormGroup className="form__group">
          <Label>Vehicle Type</Label>
          <Input type="select" name="vehicleType" required>
            <option value="">Select Type</option>
            <option value="car">Car</option>
            <option value="SUV">SUV</option>
            <option value="bike">Bike</option>
           
          </Input>
        </FormGroup>
        <FormGroup className="form__group">
          <Label>Price Range</Label>
          <Input type="select" name="priceRange" required>
            <option value="">Select Price Range</option>
            <option value="150-200">150-200 per hour</option>
            <option value="250-300">250-300 per hour</option>
            <option value="350-500">350-500 per hour</option>
            <option value="500-1000">500-1000 per hour</option>
          </Input>
        </FormGroup>
        <FormGroup className="form__group">
          <button className="btn find__car-btn" type="submit">Find Vehicle</button>
        </FormGroup>
      </div>
      {error && <p className="error">{error}</p>}
    </Form>
  );
};

export default FindCarForm;
