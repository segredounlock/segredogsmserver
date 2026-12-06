import { lazy } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { PageTransition } from "@/shared/components/PageTransition";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";

// Lazy-loaded pages — agrupadas por feature
const Index = lazy(() => import("@/features/landing/pages/Index"));
const Login = lazy(() => import("@/features/auth/pages/Login"));
const Signup = lazy(() => import("@/features/auth/pages/Signup"));
const ForgotPassword = lazy(() => import("@/features/auth/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("@/features/auth/pages/ResetPassword"));
const Services = lazy(() => import("@/features/services/pages/Services"));
const Favorites = lazy(() => import("@/features/services/pages/Favorites"));
const Orders = lazy(() => import("@/features/orders/pages/Orders"));
const PlaceOrder = lazy(() => import("@/features/orders/pages/PlaceOrder"));
const Balance = lazy(() => import("@/features/wallet/pages/Balance"));
const Transactions = lazy(() => import("@/features/wallet/pages/Transactions"));
const Profile = lazy(() => import("@/features/account/pages/Profile"));
const Support = lazy(() => import("@/features/support/pages/Support"));
const Help = lazy(() => import("@/features/support/pages/Help"));
const Terms = lazy(() => import("@/features/support/pages/Terms"));
const Admin = lazy(() => import("@/features/admin/pages/Admin"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const Install = lazy(() => import("@/features/selfhost/pages/Install"));

export const AppRoutes = () => {
  const location = useLocation();
  return (
    <PageTransition key={location.pathname}>
      <Routes location={location}>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/termos" element={<Terms />} />
        <Route path="/install" element={<Install />} />

        {/* Protected — customer */}
        <Route path="/" element={<Index />} />
        <Route path="/services" element={<ProtectedRoute><Services /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
        <Route path="/place-order" element={<ProtectedRoute><PlaceOrder /></ProtectedRoute>} />
        <Route path="/balance" element={<ProtectedRoute><Balance /></ProtectedRoute>} />
        <Route path="/transactions" element={<ProtectedRoute><Transactions /></ProtectedRoute>} />
        <Route path="/favorites" element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
        <Route path="/support" element={<ProtectedRoute><Support /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/ajuda" element={<ProtectedRoute><Help /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin/*" element={<ProtectedRoute requireAdmin><Admin /></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </PageTransition>
  );
};
