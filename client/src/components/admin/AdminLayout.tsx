import { ReactNode, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import {
  BarChart3,
  BookOpen,
  FileText,
  Inbox,
  Library,
  LogOut,
  MessageCircle,
  Settings,
  User
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

interface AdminLayoutProps {
  children: ReactNode;
  title: string;
}

type NavItem = {
  label: string;
  icon: React.ReactNode;
  href: string;
  admin?: boolean;
};

const AdminLayout = ({ children, title }: AdminLayoutProps) => {
  const [location, navigate] = useLocation();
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
    retry: false,        // Don't retry 401s — they're not transient
    staleTime: 30_000,   // Reuse the cached user for 30s to avoid redundant fetches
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
  
  // Navigation items
  const navItems: NavItem[] = [
    { label: "Dashboard", icon: <BarChart3 className="h-5 w-5" />, href: "/admin/dashboard" },
    { label: "Messages", icon: <Inbox className="h-5 w-5" />, href: "/admin/messages" },
    { label: "Content", icon: <FileText className="h-5 w-5" />, href: "/admin/content" },
    { label: "Blog Posts", icon: <BookOpen className="h-5 w-5" />, href: "/admin/blog-posts" },
    { label: "Resources", icon: <Library className="h-5 w-5" />, href: "/admin/resources" },
    { label: "Chat", icon: <MessageCircle className="h-5 w-5" />, href: "/admin/chat" },
    { label: "Settings", icon: <Settings className="h-5 w-5" />, href: "/admin/settings" },
  ];
  
  // Handle logout
  const handleLogout = async () => {
    try {
      // Broadcast user's offline status in chat before logging out
      if (window.chatSocket && window.chatSocket.readyState === WebSocket.OPEN) {
        try {
          // Close socket cleanly
          window.chatSocket.close(1000, "User logged out");
        } catch (socketError) {
          console.error("Error closing chat socket:", socketError);
        }
      }
      
      // Log out from server (clear session)
      const response = await apiRequest("POST", "/api/logout");
      
      if (!response.ok) {
        throw new Error("Logout request failed");
      }
      
      // Clear any client-side auth state and invalidate queries
      import("@/lib/queryClient").then(({ queryClient }) => {
        queryClient.invalidateQueries({ queryKey: ['/api/user'] });
        queryClient.setQueryData(['/api/user'], null);
      });
      
      // Show success message
      toast({
        title: "Logged out",
        description: "You have been successfully logged out",
      });
      
      // Redirect to login page
      navigate("/admin/login");
    } catch (error) {
      console.error("Logout error:", error);
      toast({
        title: "Logout failed",
        description: "An error occurred during logout. Try refreshing the page.",
        variant: "destructive",
      });
    }
  };
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <div className="flex flex-1">
          <aside className="w-64 border-r bg-secondary/10 hidden md:block">
            <div className="p-4">
              <Skeleton className="h-10 w-full" />
            </div>
            <Separator />
            <div className="p-4 space-y-2">
              {Array(5).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          </aside>
          <main className="flex-1">
            <div className="flex justify-between items-center p-4 border-b">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-8 w-24" />
            </div>
            <div className="p-6">
              <Skeleton className="h-8 w-72 mb-6" />
              <div className="grid gap-4">
                {Array(3).fill(0).map((_, i) => (
                  <Skeleton key={i} className="h-32 w-full" />
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }
  
  // If there's an error, the useEffect will handle the redirect
  if (error || !user) return null;
  
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-64 border-r bg-secondary/10 hidden md:block">
          <div className="p-4">
            <h2 className="text-xl font-bold">Admin Console</h2>
          </div>
          <Separator />
          <nav className="p-2">
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Button
                    variant={location === item.href ? "default" : "ghost"}
                    className={`w-full justify-start ${location === item.href ? "" : "hover:bg-secondary/20"}`}
                    onClick={() => navigate(item.href)}
                  >
                    {item.icon}
                    <span className="ml-2">{item.label}</span>
                  </Button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="absolute bottom-4 left-4 right-4">
            <Separator className="my-4" />
            <div className="flex items-center p-2">
              <div className="flex items-center space-x-2 flex-1">
                <div className="bg-primary text-primary-foreground rounded-full p-1">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium">{user.username}</p>
                  <p className="text-xs text-muted-foreground">{user.role}</p>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleLogout}
                title="Logout"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </aside>
        
        {/* Main content */}
        <main className="flex-1">
          <div className="flex justify-between items-center p-4 border-b">
            <h1 className="text-xl font-bold">{title}</h1>
            <div className="flex items-center gap-2">
              {/* User info */}
              <div className="hidden md:flex items-center mr-4">
                <div className="bg-primary text-primary-foreground rounded-full p-1 mr-2">
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium">{user.name || user.username}</p>
                </div>
              </div>
              
              {/* Logout button, visible on all screen sizes */}
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleLogout}
                className="flex items-center"
              >
                <LogOut className="h-4 w-4 mr-2" />
                <span>Logout</span>
              </Button>
            </div>
          </div>
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;