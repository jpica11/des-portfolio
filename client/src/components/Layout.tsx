import { PropsWithChildren, useEffect } from "react";
import { useLocation } from "wouter";
import Navigation from "./Navigation";
import Footer from "./Footer";

console.log("[DEBUG] Layout module loaded");

const Layout = ({ children }: PropsWithChildren) => {
  console.log("[DEBUG] Layout rendering...");
  const [location] = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return (
    <div className="flex flex-col min-h-screen">
      <Navigation />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
