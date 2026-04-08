import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router";
import { AuthProvider } from "@/react-app/context/AuthContext";
import ProtectedRoute from "@/react-app/components/ProtectedRoute";
import Login from "@/react-app/pages/Login";
import AdminDashboard from "@/react-app/pages/AdminDashboard";
import ThreatDetection from "@/react-app/pages/ThreatDetection";
import RiskAnalysis from "@/react-app/pages/RiskAnalysis";
import SectorManagement from "@/react-app/pages/SectorManagement";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/threat-detection"
            element={
              <ProtectedRoute>
                <ThreatDetection />
              </ProtectedRoute>
            }
          />
          <Route
            path="/risk-analysis"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <RiskAnalysis />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sectors"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <SectorManagement />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
