import { ReactNode, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ProtectedRouteProps {
  children: ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  // Fetch current user
  const { data: user, isLoading, error, isError } = useQuery({
    queryKey: ['/api/user'],
    queryFn: async () => {
      try {
        const res = await apiRequest('GET', '/api/user');
        if (!res.ok) {
          throw new Error('Not authenticated');
        }
        return await res.json();
      } catch (error) {
        console.error("Authentication error:", error);
        throw new Error('Authentication failed');
      }
    },
    retry: 1, // Only retry once
    retryDelay: 500, // Wait 500ms between retries
  });
  
  // Handle unauthorized access - redirect to login page
  useEffect(() => {
    if (isError) {
      toast({
        title: "Authentication required",
        description: "Please log in to access the admin area",
        variant: "destructive",
      });
      navigate("/admin/login");
    }
  }, [isError, navigate, toast]);
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center">
          <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin mb-4"></div>
          <p>Loading administrator panel...</p>
        </div>
      </div>
    );
  }
  
  // If there's an error or no user, the useEffect will handle the redirect
  if (isError || !user) return null;
  
  // User is authenticated, render children
  return <>{children}</>;
};

export default ProtectedRoute;