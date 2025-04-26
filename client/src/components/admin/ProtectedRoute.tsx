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
  const { data: user, isLoading, error } = useQuery({
    queryKey: ['/api/user'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/user');
      if (!res.ok) {
        throw new Error('Not authenticated');
      }
      return res.json();
    },
  });
  
  // Handle unauthorized access - redirect to login page
  useEffect(() => {
    if (error) {
      toast({
        title: "Authentication required",
        description: "Please log in to access the admin area",
        variant: "destructive",
      });
      navigate("/admin/login");
    }
  }, [error, navigate, toast]);
  
  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }
  
  // If there's an error, the useEffect will handle the redirect
  if (error || !user) return null;
  
  // User is authenticated, render children
  return <>{children}</>;
};

export default ProtectedRoute;