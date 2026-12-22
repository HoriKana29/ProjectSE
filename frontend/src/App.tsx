import { useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isLoggedIn
            ? <Navigate to="/dashboard" replace />
            : <LoginPage onLogin={() => setIsLoggedIn(true)} />
        }
      />

      <Route
        path="/dashboard"
        element={
          isLoggedIn
            ? <DashboardPage onLogout={() => setIsLoggedIn(false)} />
            : <Navigate to="/login" replace />
        }
      />

      <Route
        path="*"
        element={<Navigate to={isLoggedIn ? "/dashboard" : "/login"} replace />}
      />
    </Routes>
  );
}