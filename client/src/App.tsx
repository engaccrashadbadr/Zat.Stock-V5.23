import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Dashboard from "./pages/Dashboard";
import ItemsPage from "./pages/ItemsPage";
import DiscountTiersPage from "./pages/DiscountTiersPage";
import ExcelImportExportPage from "./pages/ExcelImportExportPage";
import CreateInvoicePage from "./pages/CreateInvoicePage";
import ReportsPage from "./pages/ReportsPage";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Dashboard} />
      <Route path={"/items"} component={ItemsPage} />
      <Route path={"/discounts"} component={DiscountTiersPage} />
      <Route path={"/import-export"} component={ExcelImportExportPage} />
      <Route path={"/create-invoice"} component={CreateInvoicePage} />
      <Route path={"/reports"} component={ReportsPage} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
