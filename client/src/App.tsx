import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import HomePage from "@/pages/home";
import DashboardPage from "@/pages/dashboard";
import WritersPage from "@/pages/writers";
import WriterProfilePage from "@/pages/writer-profile";
import NewsletterPage from "@/pages/newsletter";
import EditorPage from "@/pages/editor";
import SubscriptionsPage from "@/pages/subscriptions";
import ProfileEditPage from "@/pages/profile-edit";

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="space-y-4 text-center">
          <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/" component={user ? HomePage : LandingPage} />
      <Route path="/writers" component={WritersPage} />
      <Route path="/writer/:id" component={WriterProfilePage} />
      <Route path="/newsletter/:id" component={NewsletterPage} />
      <Route path="/dashboard" component={DashboardPage} />
      <Route path="/editor/:id" component={EditorPage} />
      <Route path="/subscriptions" component={SubscriptionsPage} />
      <Route path="/profile/edit" component={ProfileEditPage} />
      <Route path="/profile" component={ProfileEditPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="inkflow-theme">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
