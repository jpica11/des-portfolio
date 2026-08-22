console.log("[DEBUG] App.tsx loading...");
import { Route, Switch } from "wouter";

// Public Pages
import Layout from "@/components/Layout";
console.log("[DEBUG] Layout imported");
import Home from "@/pages/Home";
import About from "@/pages/About";
import Blog from "@/pages/Blog";
import BlogPost from "@/pages/BlogPost";
import Resources from "@/pages/Resources";
import Contact from "@/pages/Contact";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import NotFound from "@/pages/not-found";

// Admin Pages
import AdminLogin from "@/pages/admin/Login";
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminMessages from "@/pages/admin/Messages";
import AdminContent from "@/pages/admin/Content";
import AdminChat from "@/pages/admin/Chat";
import AdminSettings from "@/pages/admin/Settings";
import SiteSettings from "@/pages/admin/SiteSettings";
import PageEditor from "@/pages/admin/PageEditor";
import AdminBlogPosts from "@/pages/admin/BlogPosts";
import BlogPostEditor from "@/pages/admin/BlogPostEditor";
import AdminResources from "@/pages/admin/Resources";
import ProtectedRoute from "@/components/admin/ProtectedRoute";

function App() {
  console.log("[DEBUG] App component rendering...");
  return (
    <Switch>
      {/* Admin Routes */}
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/dashboard">
        <ProtectedRoute>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/messages">
        <ProtectedRoute>
          <AdminMessages />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/content">
        <ProtectedRoute>
          <AdminContent />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/chat">
        <ProtectedRoute>
          <AdminChat />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/settings">
        <ProtectedRoute>
          <SiteSettings />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/page-editor/:pageId">
        <ProtectedRoute>
          <PageEditor />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/blog-posts">
        <ProtectedRoute>
          <AdminBlogPosts />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/blog-posts/new">
        <ProtectedRoute>
          <BlogPostEditor />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/blog-posts/:id/edit">
        <ProtectedRoute>
          <BlogPostEditor />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/resources">
        <ProtectedRoute>
          <AdminResources />
        </ProtectedRoute>
      </Route>

      {/* Public Site Routes */}
      <Route path="/">
        <Layout><Home /></Layout>
      </Route>
      <Route path="/blog">
        <Layout><Blog /></Layout>
      </Route>
      <Route path="/blog/:id">
        {(params) => <Layout><BlogPost /></Layout>}
      </Route>
      <Route path="/about">
        <Layout><About /></Layout>
      </Route>
      <Route path="/resources">
        <Layout><Resources /></Layout>
      </Route>
      <Route path="/contact">
        <Layout><Contact /></Layout>
      </Route>
      <Route path="/privacy">
        <Layout><Privacy /></Layout>
      </Route>
      <Route path="/terms">
        <Layout><Terms /></Layout>
      </Route>
      <Route>
        <Layout><NotFound /></Layout>
      </Route>
    </Switch>
  );
}

export default App;
