import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

// Public pages
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import About from "./pages/About";
import Catering from "./pages/Catering";
import Subscribe from "./pages/Subscribe";
import Order from "./pages/Order";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";

// Authenticated user pages
import Dashboard from "./pages/Dashboard";
import BoxBuilder from "./pages/BoxBuilder";
import Profile from "./pages/Profile";
import Support from "./pages/Support";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminSubscriptions from "./pages/admin/AdminSubscriptions";
import AdminTickets from "./pages/admin/AdminTickets";

function Router() {
  return (
    <Switch>
      {/* Public */}
      <Route path="/" component={Home} />
      <Route path="/menu" component={Menu} />
      <Route path="/about" component={About} />
      <Route path="/catering" component={Catering} />
      <Route path="/subscribe" component={Subscribe} />
      <Route path="/order" component={Order} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />

      {/* Authenticated */}
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/dashboard/box-builder" component={BoxBuilder} />
      <Route path="/dashboard/profile" component={Profile} />
      <Route path="/dashboard/support" component={Support} />

      {/* Admin */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/products" component={AdminProducts} />
      <Route path="/admin/orders" component={AdminOrders} />
      <Route path="/admin/subscriptions" component={AdminSubscriptions} />
      <Route path="/admin/tickets" component={AdminTickets} />

      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
