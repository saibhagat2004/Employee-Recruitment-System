import React, { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/auth/login";
import SignUpPage from "./pages/auth/SignUpPage";
import EmployeeApplicationForm from "./pages/EmployeeApplicationForm";
import ApplicationTrackingPage from "./pages/ApplicationTrackingPage";
import HrDashboardPage from "./pages/HR/HrDashboardPage";
import HrApplicationDetailsPage from "./pages/HR/HrApplicationDetailsPage";
import Navbar from "./components/NavBar";

function App() {
  const [authUser, setAuthUser] = useState(null);
  const isHrUser = authUser?.role === "HR";

  useEffect(() => {
    const fetchAuthUser = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (!res.ok) {
          setAuthUser(null);
          return;
        }

        const user = await res.json();
        setAuthUser(user);
      } catch (error) {
        console.error("Auth error:", error);
        setAuthUser(null);
      }
    };

    fetchAuthUser();
  }, []);

  return (
    <>
      <Navbar authUser={authUser} setAuthUser={setAuthUser} />
      <Routes>
        <Route path="/" element={authUser && isHrUser ? <Navigate to="/hr-dashboard" replace /> : <HomePage authUser={authUser} />} />
        <Route path="/login" element={authUser && isHrUser ? <Navigate to="/hr-dashboard" replace /> : <LoginPage setAuthUser={setAuthUser} />} />
        <Route path="/signup" element={authUser && isHrUser ? <Navigate to="/hr-dashboard" replace /> : <SignUpPage setAuthUser={setAuthUser} />} />
        <Route path="/apply" element={<EmployeeApplicationForm />} />
        <Route path="/track-application" element={<ApplicationTrackingPage />} />
        <Route
          path="/hr-dashboard"
          element={authUser && isHrUser ? <HrDashboardPage authUser={authUser} /> : authUser ? <Navigate to="/" replace /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/hr-dashboard/:applicationId"
          element={authUser && isHrUser ? <HrApplicationDetailsPage authUser={authUser} /> : authUser ? <Navigate to="/" replace /> : <Navigate to="/login" replace />}
        />
      </Routes>
      <Toaster />
    </>
  );
}

export default App;
