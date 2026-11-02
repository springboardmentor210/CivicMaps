import { useState } from "react";
import { Link } from "react-router-dom";

function SignIn() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    console.log("Sign In Data:", formData);

    alert("Sign in button clicked!");
  }

  return (
    <div className="page">
      <div className="card signin-card">

        <div className="logo">
          Civic<span>Maps</span>
        </div>

        <h1>Sign in</h1>

        <p className="subtitle">
          Welcome back. Sign in to continue.
        </p>

        <form onSubmit={handleSubmit}>

          <label>Email</label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>

          <div className="password-container">

            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter your password"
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

          <div className="options">

            <label className="remember">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>

            <Link
              to="/forgot-password"
              className="forgot"
            >
              Forgot password?
            </Link>

          </div>

          <button
            type="submit"
            className="main-button"
          >
            Sign in
          </button>

        </form>

        <div className="divider">
          <span></span>
          <p>or</p>
          <span></span>
        </div>

        <p className="bottom-text">
          Don't have an account?

          <Link
            to="/signup"
            className="link-button"
          >
            Sign up
          </Link>
        </p>

      </div>
    </div>
  );
}

export default SignIn;
