// components/ProtectedRoutes.js
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoutes = () => {
  const token = localStorage.getItem("token");
  return token ? <Outlet /> : <Navigate to="/auth/register" replace />;
};

export default ProtectedRoutes;