import { ReactNode, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ProtectedRouteProps {
  children: ReactNode;
}

/**
 * Guards admin routes using server-side session state.
 *
 * Authorization model:
 *   - Authentication: verified by GET /api/user returning a 200 with a user object.
 *   - Authorization: the user must have role === "admin".
 *
 * Any authenticated user without the admin role is redirected to /admin/login
 * with a clear "not authorized" message. This mirrors the isAdmin middleware
 * on the server so the client and server enforce the same rule.
 *
 * To grant a business user CMS access, set their role to "admin" in the database.
 * If finer-grained roles are needed later (e.g. "editor" vs "admin"), add a
 * separate role check here and a corresponding middleware on the server.
 */
const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const { data: user, isLoading, isError } = useQuery({
    queryKey: ["/api/user"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/user");
      if (!res.ok) throw new Error("Not authenticated");
      return res.json();
    },
    retry: false,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (isError) {
      toast({
        title: "Login required",
        description: "Please log in to access the admin area.",
        variant: "destructive",
      });
      navigate("/admin/login");
      return;
    }

    // User is loaded but doesn't have the admin role
    if (!isLoading && user && user.role !== "admin") {
      toast({
        title: "Access denied",
        description: "You don't have permission to access this area.",
        variant: "destructive",
      });
      navigate("/admin/login");
    }
  }, [isError, isLoading, user, navigate, toast]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground">Verifying access…</p>
        </div>
      </div>
    );
  }

  // Render nothing while the redirect is in flight
  if (isError || !user || user.role !== "admin") return null;

  return <>{children}</>;
};

export default ProtectedRoute;
