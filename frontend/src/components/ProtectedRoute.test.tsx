import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import { useAuthStore } from "../store/authStore";

const renderWithRoutes = (): void => {
  render(
    <MemoryRouter initialEntries={["/private"]}>
      <Routes>
        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route path="/private" element={<p>Private Content</p>} />
        </Route>
        <Route path="/login" element={<p>Login Page</p>} />
        <Route path="/dashboard" element={<p>Dashboard Page</p>} />
      </Routes>
    </MemoryRouter>
  );
};

describe("ProtectedRoute", () => {
  it("shows loading state while session is hydrating", () => {
    useAuthStore.setState({ token: null, user: null, isLoading: true });
    renderWithRoutes();

    expect(screen.getByText("Loading session...")).toBeInTheDocument();
  });

  it("redirects unauthenticated users to login", () => {
    useAuthStore.setState({ token: null, user: null, isLoading: false });
    renderWithRoutes();

    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });

  it("allows users with required role", () => {
    useAuthStore.setState({
      token: "token",
      user: {
        _id: "u1",
        name: "Admin User",
        email: "admin@example.com",
        role: "admin",
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z"
      },
      isLoading: false
    });
    renderWithRoutes();

    expect(screen.getByText("Private Content")).toBeInTheDocument();
  });

  it("redirects authenticated users without role to dashboard", () => {
    useAuthStore.setState({
      token: "token",
      user: {
        _id: "u2",
        name: "Sales User",
        email: "sales@example.com",
        role: "sales",
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z"
      },
      isLoading: false
    });
    renderWithRoutes();

    expect(screen.getByText("Dashboard Page")).toBeInTheDocument();
  });
});
