"use client";

import React, { useState, useEffect } from "react";
import "../styles/rent.css";
import { GeoapifyGeocoderAutocomplete } from "@geoapify/react-geocoder-autocomplete";
import "@geoapify/geocoder-autocomplete/styles/minimal.css";

const services = [
  { id: "car", title: "Car/4person", icon: "🚗", rate: 350 },
  { id: "bike", title: "Bike/1person", icon: "🏍️", rate: 150 },
  { id: "suv", title: "SUV/6person", icon: "🚙", rate: 650 },
];

export default function RentPage() {
  const [selectedService, setSelectedService] = useState("car");
  const [pickUpDate, setPickUpDate] = useState("");
  const [dropDate, setDropDate] = useState("");
  const [pickUpLocation, setPickUpLocation] = useState("");
  const [dropOffLocation, setDropOffLocation] = useState("");
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [estimatedPrice, setEstimatedPrice] = useState(0);
  const [errors, setErrors] = useState("");

  useEffect(() => {
    setUserName(localStorage.getItem("loggedInUserName") || "");
    setUserEmail(localStorage.getItem("loggedInUserEmail") || "");
  }, []);

  const handlePickupSelect = (location) => {
    if (location?.properties) {
      setPickUpLocation(location.properties.formatted || location.properties.name);
    }
  };

  const handleDropoffSelect = (location) => {
    if (location?.properties) {
      setDropOffLocation(location.properties.formatted || location.properties.name);
    }
  };

  // Function to check if the selected time is between 5 AM - 10 PM
  const isValidTime = (dateTime) => {
    const date = new Date(dateTime);
    const hours = date.getHours();
    return hours >= 5 && hours < 22; // Allowed time: 5 AM - 10 PM
  };

  // Function to validate dates and calculate estimated price
  const validateAndCalculatePrice = () => {
    setErrors(""); // Clear previous errors

    if (!pickUpDate || !dropDate) return; // Wait for both dates to be selected

    const now = new Date();
    const startTime = new Date(pickUpDate);
    const endTime = new Date(dropDate);

    if (startTime < now) {
      setErrors("Pick-up date and time cannot be in the past!");
      return;
    }

    if (endTime <= startTime) {
      setErrors("Drop-off date must be after the pick-up date!");
      return;
    }

    if (!isValidTime(pickUpDate) || !isValidTime(dropDate)) {
      setErrors("Booking is only allowed between 5 AM and 10 PM!");
      return;
    }

    // Calculate estimated price
    const durationInHours = (endTime - startTime) / (1000 * 60 * 60);
    const selectedVehicle = services.find((service) => service.id === selectedService);
    setEstimatedPrice(Math.round(durationInHours * selectedVehicle.rate));
  };

  useEffect(() => {
    validateAndCalculatePrice();
  }, [pickUpDate, dropDate, selectedService]);

  // Validation before submitting form
  const handleFindVehicle = async () => {
    validateAndCalculatePrice(); // Ensure validation before submission

    if (errors) {
      alert(errors);
      return;
    }

    if (!pickUpLocation || !dropOffLocation || !pickUpDate || !dropDate) {
      alert("Please fill all fields before submitting!");
      return;
    }

    const formData = {
      service: selectedService,
      userName,
      userEmail,
      pickUpLocation,
      dropOffLocation,
      pickUpDate: new Date(pickUpDate).toISOString(),
      dropDate: new Date(dropDate).toISOString(),
      estimatedPrice,
    };

    console.log("Sending Data:", formData);

    try {
      const response = await fetch("http://localhost:8080/api/rentals/rent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      if (response.ok) {
        alert("Rental booked successfully! Wait for the Approval");
        console.log(result);
      } else {
        alert(`Error: ${result.error}`);
        console.error(result);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  return (
    <div className="rent__page">
      <div className="rent__container">
        <h1 className="rent__title">
          Looking for a <span>Car</span>? Rent a Car in just a Few Easy Steps.
        </h1>

        <div className="rent__form">
          <div className="form__group">
            <label className="form__label">Name</label>
            <input type="text" value={userName} readOnly className="form__input" />
          </div>

          <div className="form__group">
            <label className="form__label">Email</label>
            <input type="email" value={userEmail} readOnly className="form__input" />
          </div>

          <div className="service__selection">
            <label className="service__label">Vehicle Type</label>
            <div className="service__buttons">
              {services.map((service) => (
                <button
                  key={service.id}
                  onClick={() => setSelectedService(service.id)}
                  className={`service__button ${selectedService === service.id ? "active" : ""}`}
                >
                  <span className="service__icon">{service.icon}</span>
                  <span className="service__title">{service.title}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form__grid">
            <div className="form__group">
              <label className="form__label">Pick Up Location</label>
              <GeoapifyGeocoderAutocomplete
                placeholder="Enter pickup location"
                placeSelect={handlePickupSelect}
                filterByCountryCode={["np"]}
              />
            </div>

            <div className="form__group">
              <label className="form__label">Drop Off Location</label>
              <GeoapifyGeocoderAutocomplete
                placeholder="Enter drop-off location"
                placeSelect={handleDropoffSelect}
                filterByCountryCode={["np"]}
              />
            </div>

            <div className="form__group">
              <label className="form__label">Pick Up Date</label>
              <input
                type="datetime-local"
                value={pickUpDate}
                onChange={(e) => setPickUpDate(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                className="form__input"
              />
            </div>

            <div className="form__group">
              <label className="form__label">Drop Date</label>
              <input
                type="datetime-local"
                value={dropDate}
                onChange={(e) => setDropDate(e.target.value)}
                min={pickUpDate || new Date().toISOString().slice(0, 16)}
                className="form__input"
              />
            </div>
          </div>

          {errors && <p className="error__message">{errors}</p>}

          <div className="price__estimate">
            <h3>Estimated Price: NPR {estimatedPrice}</h3>
          </div>

          <div className="form__submit">
            <button onClick={handleFindVehicle} className="find__vehicle__btn">
              Find Vehicle
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
