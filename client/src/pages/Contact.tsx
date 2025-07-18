import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactFormSchema, type ContactFormData } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";

const Contact = () => {
  const { data: pageContent } = useQuery({
    queryKey: ["/api/admin/page-content", "contact"],
    queryFn: async () => {
      const res = await fetch("/api/admin/page-content/contact");
      if (!res.ok) {
        throw new Error("Failed to fetch page content");
      }
      return res.json();
    },
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: ""
    }
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    try {
      await apiRequest("POST", "/api/contact", data);
      toast({
        title: "Message Sent",
        description: "Thank you for your message. I'll get back to you soon.",
        variant: "default",
      });
      form.reset();
    } catch (error) {
      toast({
        title: "Error",
        description: "There was a problem sending your message. Please try again.",
        variant: "destructive",
      });
      console.error("Contact form error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-16 md:py-24 bg-primary text-white">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl font-bold font-serif mb-12 text-center">
          {pageContent?.title || "Contact Me"}
        </h2>
        
        <div className="flex flex-col lg:flex-row gap-12">
          <div className="lg:w-1/2">
            <div className="bg-white text-textColor rounded-lg shadow-lg p-8">
              <h3 className="text-2xl font-serif text-primary mb-6">Get in Touch</h3>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-secondary">Name</FormLabel>
                          <FormControl>
                            <Input {...field} className="w-full px-4 py-2" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-secondary">Email</FormLabel>
                          <FormControl>
                            <Input {...field} type="email" className="w-full px-4 py-2" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-secondary">Subject</FormLabel>
                        <FormControl>
                          <Input {...field} className="w-full px-4 py-2" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-secondary">Message</FormLabel>
                        <FormControl>
                          <Textarea {...field} rows={4} className="w-full px-4 py-2" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full bg-accent hover:bg-primary text-white font-semibold py-3"
                  >
                    {isSubmitting ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              </Form>
            </div>
          </div>
          
          <div className="lg:w-1/2">
            <div className="space-y-8">
              <div>
                <h3 className="text-2xl font-serif mb-6">Contact Information</h3>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mt-1">
                      <i className="fas fa-envelope text-accent"></i>
                    </div>
                    <div className="ml-4">
                      <p className="font-medium">Email</p>
                      <p>dennis.szymanski@example.edu</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mt-1">
                      <i className="fas fa-phone-alt text-accent"></i>
                    </div>
                    <div className="ml-4">
                      <p className="font-medium">Phone</p>
                      <p>+1 (555) 123-4567</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mt-1">
                      <i className="fas fa-map-marker-alt text-accent"></i>
                    </div>
                    <div className="ml-4">
                      <p className="font-medium">Office</p>
                      <p>Department of Material Science, Building 4, Room 301<br />
                      University Research Park<br />
                      Stanford, CA 94305</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-2xl font-serif mb-6">Research Opportunities</h3>
                <p className="mb-4">I am always interested in collaborating with fellow researchers and industry partners on projects related to semiconductor technology and sustainable materials.</p>
                <p>If you are a student interested in pursuing research in material science, please contact me with your research interests and background.</p>
              </div>
              
              <div>
                <h3 className="text-2xl font-serif mb-6">Connect</h3>
                <div className="flex space-x-6">
                  <a href="#" className="text-white hover:text-accent transition duration-300">
                    <i className="fab fa-linkedin text-2xl"></i>
                  </a>
                  <a href="#" className="text-white hover:text-accent transition duration-300">
                    <i className="fab fa-researchgate text-2xl"></i>
                  </a>
                  <a href="#" className="text-white hover:text-accent transition duration-300">
                    <i className="fab fa-google text-2xl"></i>
                  </a>
                  <a href="#" className="text-white hover:text-accent transition duration-300">
                    <i className="fab fa-twitter text-2xl"></i>
                  </a>
                  <a href="#" className="text-white hover:text-accent transition duration-300">
                    <i className="fas fa-globe text-2xl"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Dynamic Content Section */}
        {pageContent?.content && (
          <div className="mt-16 pt-16 border-t border-white/20">
            <div className="prose prose-lg max-w-none text-white">
              <ReactMarkdown>{pageContent.content}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Contact;
