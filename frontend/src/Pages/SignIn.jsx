import { useState } from "react";

function SignIn({ onSignUp }) {
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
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
            placeholder="Enter your email"
            required
          />

          <label>Password</label>

          <div className="password-container">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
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

          <div className="options">

            <label className="remember">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>

            <button type="button" className="forgot">
              Forgot password?
            </button>

          </div>

          <button type="submit" className="main-button">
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
          <button onClick={onSignUp} className="link-button">
            Sign up
          </button>
        </p>

      </div>
    </div>
  );
}

export default SignIn;