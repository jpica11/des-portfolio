console.log("[DEBUG] main.tsx loading...");

import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import ErrorBoundary from "@/components/ErrorBoundary";

console.log("[DEBUG] All imports loaded, mounting React...");

const rootElement = document.getElementById("root");
console.log("[DEBUG] Root element:", rootElement);

if (!rootElement) {
  document.body.innerHTML = "<h1>ERROR: Root element not found!</h1>";
  throw new Error("Root element not found");
}

createRoot(rootElement).render(
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <App />
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);
