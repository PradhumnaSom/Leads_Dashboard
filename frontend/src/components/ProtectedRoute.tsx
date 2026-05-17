import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { UserRole } from "../types/auth";

interface ProtectedRouteProps {
  roles?: UserRole[];
}

const ProtectedRoute = ({ roles }: ProtectedRouteProps): JSX.Element => {
  const { token, user, isLoading } = useAuthStore();

  if (isLoading) {
    return <div className="grid min-h-screen place-items-center text-slate-500">Loading session...</div>;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
