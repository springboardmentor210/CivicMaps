import { useState } from "react";
import { Link } from "react-router-dom";

function SignUp() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    location: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [coordinates, setCoordinates] = useState(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    if (name === "password" || name === "confirmPassword") {
      setPasswordError("");
    }
  }

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationMessage(
        "Location is not supported by your browser."
      );
      return;
    }

    setLocationMessage("Getting your current location...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        setCoordinates({
          latitude: latitude,
          longitude: longitude,
        });

        setLocationMessage("Current location selected.");
      },
      () => {
        setLocationMessage(
          "Unable to get your location. Please allow location access or enter it manually."
        );
      }
    );
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    const signupData = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      location: formData.location,
      password: formData.password,
      latitude: coordinates ? coordinates.latitude : null,
      longitude: coordinates ? coordinates.longitude : null,
    };

    console.log("Sign Up Data:", signupData);

    alert("Account creation form submitted!");
  }

  return (
    <div className="page">
      <div className="card signup-card">

        <div className="logo">
          Civic<span>Maps</span>
        </div>

        <h1>Create an account</h1>

        <p className="subtitle">
          Join CivicMaps and start making a difference in your community.
        </p>

        <form onSubmit={handleSubmit}>

          {/* First Name + Last Name */}
          <div className="form-row">

            <div className="field">
              <label>First Name</label>

              <input
                type="text"
                name="firstName"
                placeholder="Enter your first name"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="field">
              <label>Last Name</label>

              <input
                type="text"
                name="lastName"
                placeholder="Enter your last name"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          {/* Email */}
          <label>Email</label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          {/* Location */}
          <div className="form-row location-row">

            <div className="field">
              <label>Location</label>

              <input
                type="text"
                name="location"
                placeholder="Enter address or place"
                value={formData.location}
                onChange={(event) => {
                  handleChange(event);
                  setCoordinates(null);
                  setLocationMessage("");
                }}
                required
              />
            </div>

            <div className="field location-field">
              <label>&nbsp;</label>

              <button
                type="button"
                className="location-button"
                onClick={getCurrentLocation}
              >
                📍 Use current location
              </button>
            </div>

          </div>

          {locationMessage && (
            <p className="location-message">
              {locationMessage}
            </p>
          )}

          {coordinates && (
            <div className="coordinates">
              <p>
                <strong>Latitude:</strong>{" "}
                {coordinates.latitude}
              </p>

              <p>
                <strong>Longitude:</strong>{" "}
                {coordinates.longitude}
              </p>
            </div>
          )}

          {/* Password + Confirm Password */}
          <div className="form-row">

            <div className="field">
              <label>Password</label>

              <div className="password-container">

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="show-button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>
            </div>

            <div className="field">
              <label>Confirm Password</label>

              <div className="password-container">

                <input
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  name="confirmPassword"
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="show-button"
                  onClick={() =>
                    setShowConfirmPassword(
                      !showConfirmPassword
                    )
                  }
                >
                  {showConfirmPassword
                    ? "Hide"
                    : "Show"}
                </button>

              </div>
            </div>

          </div>

          {passwordError && (
            <p className="password-error">
              {passwordError}
            </p>
          )}

          <p className="password-note">
            At least 8 characters with one uppercase,
            one lowercase and one number.
          </p>

          <button
            type="submit"
            className="main-button"
          >
            Sign up
          </button>

        </form>

        <div className="divider">
          <span></span>
          <p>or</p>
          <span></span>
        </div>

        <p className="bottom-text">
          Already have an account?

          <Link
            to="/signin"
            className="link-button"
          >
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
}

export default SignUp;