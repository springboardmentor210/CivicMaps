import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./Components/Auth/ProtectedRoute";
import AuthProvider from "./context/AuthProvider";
import ForgotPassword from "./Pages/ForgotPassword";
import Home from "./Pages/Home";
import Landing from "./Pages/Landing";
import DashboardSection from "./Pages/DashboardSection";
import SignIn from "./Pages/SignIn";
import SignUp from "./Pages/SignUp";
import "./App.css";

export default function App() {
  return <BrowserRouter><AuthProvider><Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/signin" element={<SignIn />} />
    <Route path="/signup" element={<SignUp />} />
    <Route path="/forgot-password" element={<ForgotPassword />} />
    <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
    <Route path="/dashboard/*" element={<ProtectedRoute><DashboardSection /></ProtectedRoute>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></AuthProvider></BrowserRouter>;
}
