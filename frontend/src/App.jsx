import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Medicaments from "./pages/Medicaments";
import Ventes from "./pages/Ventes";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      <Route path="/connexion" element={<Login />} />
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/medicaments" element={<ProtectedRoute><Medicaments /></ProtectedRoute>} />
      <Route path="/ventes" element={<ProtectedRoute><Ventes /></ProtectedRoute>} />
    </Routes>
  );
}
