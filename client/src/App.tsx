import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Inventory } from "@/pages/Inventory";
import { Reports } from "@/pages/Reports";
import { Button } from "@/components/ui/button";
import { Package, BarChart3 } from "lucide-react";

function Navigation() {
  const [location, navigate] = useLocation();
  
  return (
    <nav className="fixed left-4 top-4 flex flex-col gap-2 z-40">
      <Button
        variant={location === "/" ? "default" : "outline"}
        size="lg"
        className="rounded-xl shadow-md"
        onClick={() => navigate("/")}
        data-testid="button-nav-inventory"
      >
        <Package className="w-5 h-5 mr-2" />
        Товары
      </Button>
      <Button
        variant={location === "/reports" ? "default" : "outline"}
        size="lg"
        className="rounded-xl shadow-md"
        onClick={() => navigate("/reports")}
        data-testid="button-nav-reports"
      >
        <BarChart3 className="w-5 h-5 mr-2" />
        Отчеты
      </Button>
    </nav>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Inventory} />
      <Route path="/reports" component={Reports} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={300}>
        <Navigation />
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
