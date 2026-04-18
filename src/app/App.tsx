import { Suspense } from "react";
import { BrowserRouter } from "react-router-dom";
import { AppProviders } from "@/app/providers";
import { AppRoutes } from "@/app/routes";
import { AuthProvider } from "@/features/auth";
import { ChunkErrorBoundary } from "@/shared/components/ChunkErrorBoundary";
import { PageSkeleton } from "@/app/PageSkeleton";
import { BottomTabBar } from "@/layout/BottomTabBar";
import { AIAssistant } from "@/features/voice";

const App = () => (
  <AppProviders>
    <BrowserRouter>
      <AuthProvider>
        <ChunkErrorBoundary>
          <Suspense fallback={<PageSkeleton />}>
            <AppRoutes />
          </Suspense>
        </ChunkErrorBoundary>
        <BottomTabBar />
        <AIAssistant />
      </AuthProvider>
    </BrowserRouter>
  </AppProviders>
);

export default App;
