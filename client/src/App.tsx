import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { SocketProvider } from "./contexts/SocketContext";
import Home from "./pages/Home";
import ServiceListing from "./pages/ServiceListing";
import ServiceDetail from "./pages/ServiceDetail";
import JobListing from "./pages/JobListing";
import JobDetail from "./pages/JobDetail";
import CustomerDashboard from "./pages/CustomerDashboard";
import ProviderDashboard from "./pages/ProviderDashboard";
import Chat from "./pages/Chat";
import ProviderProfile from "./pages/ProviderProfile";
import Payment from "./pages/Payment";
import Auth from "./pages/Auth";
import AdminDashboard from "./pages/AdminDashboard";
import VerifyEmail from "./pages/VerifyEmail";
import ProfileSettings from "./pages/ProfileSettings"; // Import the new page

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/auth" component={Auth} />
      <Route path="/verify-email" component={VerifyEmail} />
      <Route path="/services" component={ServiceListing} />
      <Route path="/services/:id" component={ServiceDetail} />
      <Route path="/jobs" component={JobListing} />
      <Route path="/jobs/:id" component={JobDetail} />
      <Route path="/customer-dashboard" component={CustomerDashboard} />
      <Route path="/provider-dashboard" component={ProviderDashboard} />
      <Route path="/profile-settings" component={ProfileSettings} />{" "}
      {/* Add the new route here */}
      <Route path="/chat/:userId" component={Chat} />
      <Route path="/profile/:providerId" component={ProviderProfile} />
      <Route path="/payment" component={Payment} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/404" component={NotFound} />
      {/* Final fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable>
        <SocketProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </SocketProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
