
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Landing from "./Pages/Landing";
import SignIn from "./Pages/SignIn";
import SignUp from "./Pages/SignUp";
import ForgotPassword from "./Pages/ForgotPassword";
import Home from "./Pages/Home";
import DashboardSection from "./Pages/DashboardSection";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/landing" element={<Landing />} />

        <Route path="/signin" element={<SignIn />} />

        <Route path="/signup" element={<SignUp />} />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route path="/home" element={<Home />} />

        <Route path="/reported-issues" element={<DashboardSection />} />
        <Route path="/my-reports" element={<DashboardSection />} />
        <Route path="/notifications" element={<DashboardSection />} />
        <Route path="/settings" element={<DashboardSection />} />
        <Route path="/help" element={<DashboardSection />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
