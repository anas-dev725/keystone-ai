import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import SignUp from "./pages/SignUp";
import SignIn from "./pages/SignIn";
import NotFound from "./pages/NotFound";
import DashboardLayout from "./components/dashboard/DashboardLayout";
import Overview from "./pages/dashboard/Overview";
import Leads from "./pages/dashboard/Leads";
import CallCenter from "./pages/dashboard/CallCenter";
import AIInsights from "./pages/dashboard/AIInsights";
import Listings from "./pages/dashboard/Listings";
import CalendarView from "./pages/dashboard/CalendarView";
import { ProtectedRoute, GuestRoute } from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public landing page */}
          <Route path="/" element={<Index />} />

          {/* Guest-only routes — redirect logged-in users to /dashboard */}
          <Route element={<GuestRoute />}>
            <Route path="/signup" element={<SignUp />} />
            <Route path="/signin" element={<SignIn />} />
          </Route>

          {/* Protected routes — redirect unauthenticated users to /signin */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Overview />} />
              <Route path="leads" element={<Leads />} />
              <Route path="calls" element={<CallCenter />} />
              <Route path="insights" element={<AIInsights />} />
              <Route path="listings" element={<Listings />} />
              <Route path="calendar" element={<CalendarView />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  </ThemeProvider>
);

export default App;
