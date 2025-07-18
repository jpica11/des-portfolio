import { Route, Switch } from "wouter";

// Public Pages
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Blog from "@/pages/Blog";
import BlogPost from "@/pages/BlogPost";
import Resources from "@/pages/Resources";
import Contact from "@/pages/Contact";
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
import ProtectedRoute from "@/components/admin/ProtectedRoute";

function App() {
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
      
      {/* Public Site Routes */}
      <Route path="/">
        <Layout>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/blog" component={Blog} />
            <Route path="/blog/:id" component={BlogPost} />
            <Route path="/about" component={About} />
            <Route path="/resources" component={Resources} />
            <Route path="/contact" component={Contact} />
            <Route component={NotFound} />
          </Switch>
        </Layout>
      </Route>
    </Switch>
  );
}

export default App;
