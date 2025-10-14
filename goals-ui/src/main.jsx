import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";
import { ToastProvider } from "./ToastContext";
import Profile from "./pages/Profile.jsx";
import { FlagsProvider } from "./flags/FlagsProvider.jsx";

const uid = localStorage.getItem("uid") || null;

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ToastProvider>
      <BrowserRouter>
        <FlagsProvider uid={uid}>
          <Routes>
            {/* default to /goals */}
            <Route path="/" element={<Navigate to="/goals" replace />} />
            <Route path="/goals" element={<App />} />
            <Route path="/profile/:id" element={<Profile />} />
            {/* Optional: detail and forecast as routes */}
            {/* <Route path="/goals/:id" element={<GoalDetail />} /> */}
            {/* <Route path="/goals/:id/forecast" element={<ForecastRouteDialog />} /> */}
            <Route
              path="*"
              element={<div className="container my-12">Not found</div>}
            />
          </Routes>
        </FlagsProvider>
      </BrowserRouter>
    </ToastProvider>
  </React.StrictMode>
);
