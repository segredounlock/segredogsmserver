import { useLocation } from 'react-router-dom';
import { DashboardSkeleton } from '@/features/wallet/components/skeletons/DashboardSkeleton';
import { ServicesSkeleton } from '@/features/services/components/skeletons/ServicesSkeleton';
import { OrdersSkeleton } from '@/features/orders/components/skeletons/OrdersSkeleton';
import { AuthSkeleton } from '@/features/services/components/skeletons/AuthSkeleton';

export const PageSkeleton = () => {
  // Try to detect route for contextual skeleton
  try {
    const location = useLocation();
    const path = location.pathname;

    if (path === '/login' || path === '/signup' || path === '/forgot-password' || path === '/reset-password') {
      return <AuthSkeleton />;
    }
    if (path === '/services' || path === '/place-order') {
      return <ServicesSkeleton />;
    }
    if (path === '/orders') {
      return <OrdersSkeleton />;
    }
    // Dashboard and all other pages
    return <DashboardSkeleton />;
  } catch {
    // If useLocation fails (outside Router), use dashboard skeleton
    return <DashboardSkeleton />;
  }
};
