import { useState } from "react";

function SignUp({ onSignIn }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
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

          <div className="name-row">

            <div className="field">
              <label>First Name</label>
              <input
                type="text"
                placeholder="Enter your first name"
                required
              />
            </div>

            <div className="field">
              <label>Last Name</label>
              <input
                type="text"
                placeholder="Enter your last name"
                required
              />
            </div>

          </div>

          <label>Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            required
          />

          <label>Location</label>
          <input
            type="text"
            placeholder="Enter your location"
            required
          />

          <label>Password</label>

          <div className="password-container">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              required
            />

            <button
              type="button"
              className="show-button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <p className="password-note">
            At least 8 characters with one uppercase, one lowercase and one number.
          </p>

          <label>Confirm Password</label>

          <div className="password-container">
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm your password"
              required
            />

            <button
              type="button"
              className="show-button"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
            >
              {showConfirmPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button type="submit" className="main-button">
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
          <button onClick={onSignIn} className="link-button">
            Sign in
          </button>
        </p>

      </div>
    </div>
  );
}

export default SignUp;