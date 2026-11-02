import { useState } from "react";
import { Link } from "react-router-dom";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();

    console.log("Forgot Password Email:", email);

    setSubmitted(true);
  }

  return (
    <div className="page">
      <div className="card signin-card">

        <div className="logo">
          Civic<span>Maps</span>
        </div>

        {!submitted ? (
          <>
            <h1>Forgot password?</h1>

            <p className="subtitle">
              Enter your email address and we'll help you
              reset your password.
            </p>

            <form onSubmit={handleSubmit}>

              <label>Email</label>

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                required
              />

              <button
                type="submit"
                className="main-button"
              >
                Continue
              </button>

            </form>

            <div className="divider">
              <span></span>
              <p>or</p>
              <span></span>
            </div>

            <p className="bottom-text">
              Remember your password?

              <Link
                to="/signin"
                className="link-button"
              >
                Sign in
              </Link>
            </p>
          </>
        ) : (
          <>
            <h1>Check your email</h1>

            <p className="subtitle">
              If an account exists for{" "}
              <strong>{email}</strong>, you will receive
              instructions to reset your password.
            </p>

            <Link
              to="/signin"
              className="main-button"
            >
              Back to Sign in
            </Link>
          </>
        )}

      </div>
    </div>
  );
}

export default ForgotPassword;