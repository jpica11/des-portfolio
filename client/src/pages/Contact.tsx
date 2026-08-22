import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactFormSchema, type ContactFormData } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import { Mail, Send } from "lucide-react";
import { SocialMediaLinks } from "@shared/schema";
import { getSocialIcon, sortSocialLinks } from "@/lib/socialIcons";

const Contact = () => {
  const { data: pageContent } = useQuery({
    queryKey: ["/api/page-content", "contact"],
    queryFn: async () => {
      const res = await fetch("/api/page-content/contact");
      if (!res.ok) throw new Error("Failed to fetch page content");
      return res.json();
    },
  });

  const { data: socialLinksData } = useQuery<{ key: string; value: string | null }>({
    queryKey: ["/api/site-settings/social_media_links"],
  });

  const socialLinks: SocialMediaLinks = socialLinksData?.value
    ? JSON.parse(socialLinksData.value)
    : {};

  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    try {
      await apiRequest("POST", "/api/contact", data);
      toast({
        title: "Message sent!",
        description: "Thanks for reaching out — I'll get back to you soon.",
      });
      form.reset();
    } catch {
      toast({
        title: "Something went wrong",
        description: "Please try again or email directly.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* ── Header ── */}
      <section className="hero-gradient py-20 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <p className="section-label text-primary mb-3">Let's Connect</p>
          <h1 className="text-4xl md:text-5xl font-bold font-serif text-white mb-4">
            {pageContent?.title || "Connect"}
          </h1>
          <p className="text-white/70 text-lg max-w-xl mx-auto">
            Whether it's a collaboration, a speaking inquiry, or just a kind word — I'd love to hear from you.
          </p>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
            {/* ── Form ── */}
            <div className="lg:col-span-3">
              <div className="card-base p-8">
                <h2 className="text-2xl font-serif font-bold text-secondary mb-6">
                  Send a Message
                </h2>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-semibold text-secondary">Name</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="Your name"
                                className="rounded-xl border-border focus:ring-primary/30"
                              />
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
                            <FormLabel className="text-sm font-semibold text-secondary">Email</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                type="email"
                                placeholder="your@email.com"
                                className="rounded-xl border-border focus:ring-primary/30"
                              />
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
                          <FormLabel className="text-sm font-semibold text-secondary">Subject</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="What's this about?"
                              className="rounded-xl border-border focus:ring-primary/30"
                            />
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
                          <FormLabel className="text-sm font-semibold text-secondary">Message</FormLabel>
                          <FormControl>
                            <Textarea
                              {...field}
                              rows={5}
                              placeholder="Tell me what's on your mind..."
                              className="rounded-xl border-border focus:ring-primary/30 resize-none"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-primary hover:bg-primary/90 text-white rounded-full py-3 font-semibold"
                    >
                      {isSubmitting ? (
                        "Sending..."
                      ) : (
                        <>
                          Send Message <Send className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </form>
                </Form>
              </div>
            </div>

            {/* ── Sidebar ── */}
            <div className="lg:col-span-2 space-y-6">
              {/* Contact info */}
              <div className="card-base p-7">
                <h3 className="font-serif font-bold text-secondary text-xl mb-5">
                  Contact Info
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-9 h-9 rounded-xl bg-orange-50 text-primary flex items-center justify-center shrink-0">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold tracking-widest uppercase text-muted-foreground mb-0.5">Email</p>
                      <a
                        href="mailto:hello@drdennyeddie.com"
                        className="text-secondary hover:text-primary transition-colors font-medium"
                      >
                        hello@drdennyeddie.com
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social */}
              <div className="card-base p-7">
                <h3 className="font-serif font-bold text-secondary text-xl mb-5">
                  Follow Along
                </h3>
                <div className="flex gap-3">
                  {sortSocialLinks(socialLinks || {}).map(([platform, url]) => (
                    <a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={platform}
                      className="w-10 h-10 rounded-full bg-muted hover:bg-primary hover:text-white flex items-center justify-center transition-colors text-muted-foreground"
                    >
                      {getSocialIcon(platform)}
                    </a>
                  ))}
                </div>
              </div>

              {/* Note */}
              <div className="rounded-2xl bg-orange-50 border border-orange-100 p-6">
                <p className="text-sm text-secondary/80 leading-relaxed">
                  <span className="font-semibold text-primary">Collaboration welcome.</span>{" "}
                  Whether you're a fellow author, educator, or someone who wants to share their story — reach out. Every message gets a personal reply.
                </p>
              </div>
            </div>
          </div>

          {/* Dynamic CMS content */}
          {pageContent?.content && (
            <div className="mt-16 pt-12 border-t border-border">
              <div className="prose prose-lg max-w-3xl mx-auto">
                <ReactMarkdown>{pageContent.content}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default Contact;
