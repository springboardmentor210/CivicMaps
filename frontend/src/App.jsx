import { useState } from "react";
import SignIn from "./Pages/SignIn";
import SignUp from "./Pages/SignUp";
import "./App.css";

function App() {
  const [page, setPage] = useState("signin");

  if (page === "signup") {
    return <SignUp onSignIn={() => setPage("signin")} />;
  }

  return <SignIn onSignUp={() => setPage("signup")} />;
}

export default App;