import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Blog from "@/pages/Blog";

// Mock wouter
vi.mock("wouter", () => ({
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

// Mock use-toast hook
const mockToast = vi.fn();
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({
    toast: mockToast,
    toasts: [],
    dismiss: vi.fn(),
  }),
}));

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Sample blog post data
const mockBlogPosts = [
  {
    id: 1,
    title: "Test Blog Post 1",
    excerpt: "This is the first test blog post excerpt",
    content: "This is the full content of the first test blog post with enough words to calculate reading time properly.",
    date: "2024-01-15",
    imageUrl: "/test-image-1.jpg",
    categories: ["Technology", "Science"],
  },
  {
    id: 2,
    title: "Test Blog Post 2",
    excerpt: "This is the second test blog post excerpt",
    content: "Second post content",
    date: "2024-01-10",
    imageUrl: "/test-image-2.jpg",
    categories: ["Health"],
  },
];

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
        // Use the same default queryFn pattern as the app
        queryFn: async ({ queryKey }) => {
          const res = await fetch(queryKey[0] as string, {
            credentials: "include",
          });
          if (!res.ok) {
            throw new Error(`${res.status}: ${res.statusText}`);
          }
          return res.json();
        },
      },
      mutations: {
        retry: false,
      },
    },
  });
}

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = createTestQueryClient();
  return {
    ...render(
      <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
    ),
    queryClient,
  };
}

describe("Blog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("loading state", () => {
    it("shows loading spinner while fetching posts", async () => {
      // Keep the promise pending to show loading state
      mockFetch.mockImplementation(() => new Promise(() => {}));

      renderWithProviders(<Blog />);

      expect(screen.getByRole("heading", { name: /the blog/i })).toBeInTheDocument();
      // Loading spinner should be visible during fetch
      const spinner = document.querySelector(".animate-spin");
      expect(spinner).toBeInTheDocument();
    });
  });

  describe("empty state", () => {
    it("shows empty message when no posts exist", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      });

      renderWithProviders(<Blog />);

      await waitFor(() => {
        expect(screen.getByText(/no posts yet/i)).toBeInTheDocument();
      });
    });
  });

  describe("posts display", () => {
    it("renders blog posts when data is available", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBlogPosts,
      });

      renderWithProviders(<Blog />);

      await waitFor(() => {
        expect(screen.getByText("Test Blog Post 1")).toBeInTheDocument();
      });
      expect(screen.getByText("Test Blog Post 2")).toBeInTheDocument();
    });

    it("displays featured post first", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBlogPosts,
      });

      renderWithProviders(<Blog />);

      await waitFor(() => {
        expect(screen.getByText("Featured")).toBeInTheDocument();
      });
    });

    it("shows post categories", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBlogPosts,
      });

      renderWithProviders(<Blog />);

      await waitFor(() => {
        expect(screen.getByText("Technology")).toBeInTheDocument();
      });
    });
  });

  describe("category filtering", () => {
    it("renders category filter buttons", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBlogPosts,
      });

      renderWithProviders(<Blog />);

      await waitFor(() => {
        expect(screen.getByText("All Posts")).toBeInTheDocument();
      });
    });

    it("filters posts when category is selected", async () => {
      const user = userEvent.setup();
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBlogPosts,
      });

      renderWithProviders(<Blog />);

      await waitFor(() => {
        expect(screen.getByText("Test Blog Post 1")).toBeInTheDocument();
      });

      // Click on Health category
      await user.click(screen.getByRole("button", { name: /health/i }));

      // Should show only Health posts
      await waitFor(() => {
        expect(screen.queryByText("Test Blog Post 1")).not.toBeInTheDocument();
      });
      expect(screen.getByText("Test Blog Post 2")).toBeInTheDocument();
    });

    it("shows all posts when All Posts is selected", async () => {
      const user = userEvent.setup();
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBlogPosts,
      });

      renderWithProviders(<Blog />);

      await waitFor(() => {
        expect(screen.getByText("All Posts")).toBeInTheDocument();
      });

      // First filter by category
      await user.click(screen.getByRole("button", { name: /health/i }));

      // Then click All Posts
      await user.click(screen.getByRole("button", { name: /all posts/i }));

      await waitFor(() => {
        expect(screen.getByText("Test Blog Post 1")).toBeInTheDocument();
      });
    });
  });

  describe("subscribe form", () => {
    it("renders subscribe form", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBlogPosts,
      });

      renderWithProviders(<Blog />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/your@email.com/i)).toBeInTheDocument();
      });
      expect(screen.getByRole("button", { name: /subscribe/i })).toBeInTheDocument();
    });

    it("disables submit button when email is empty", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBlogPosts,
      });

      renderWithProviders(<Blog />);

      await waitFor(() => {
        const submitButton = screen.getByRole("button", { name: /subscribe/i });
        expect(submitButton).toBeDisabled();
      });
    });

    it("enables submit button when email is entered", async () => {
      const user = userEvent.setup();
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBlogPosts,
      });

      renderWithProviders(<Blog />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/your@email.com/i)).toBeInTheDocument();
      });

      await user.type(
        screen.getByPlaceholderText(/your@email.com/i),
        "test@example.com"
      );

      expect(screen.getByRole("button", { name: /subscribe/i })).not.toBeDisabled();
    });

    it("shows loading state when subscribing", async () => {
      const user = userEvent.setup();

      // First call for blog posts
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBlogPosts,
      });

      renderWithProviders(<Blog />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/your@email.com/i)).toBeInTheDocument();
      });

      // Mock slow subscribe response
      mockFetch.mockImplementationOnce(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  ok: true,
                  json: async () => ({ message: "Subscribed" }),
                }),
              100
            )
          )
      );

      await user.type(
        screen.getByPlaceholderText(/your@email.com/i),
        "test@example.com"
      );
      await user.click(screen.getByRole("button", { name: /subscribe/i }));

      await waitFor(() => {
        expect(screen.getByText(/subscribing/i)).toBeInTheDocument();
      });
    });

    it("calls toast on successful subscription", async () => {
      const user = userEvent.setup();

      // First call for blog posts
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBlogPosts,
      });

      renderWithProviders(<Blog />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/your@email.com/i)).toBeInTheDocument();
      });

      // Mock successful subscribe response
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: "Subscribed" }),
      });

      await user.type(
        screen.getByPlaceholderText(/your@email.com/i),
        "test@example.com"
      );
      await user.click(screen.getByRole("button", { name: /subscribe/i }));

      await waitFor(() => {
        expect(mockToast).toHaveBeenCalledWith({
          title: "Subscribed!",
          description: "Thanks for subscribing to the newsletter.",
        });
      });
    });

    it("clears email input on successful subscription", async () => {
      const user = userEvent.setup();

      // First call for blog posts
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBlogPosts,
      });

      renderWithProviders(<Blog />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/your@email.com/i)).toBeInTheDocument();
      });

      // Mock successful subscribe response
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: "Subscribed" }),
      });

      const emailInput = screen.getByPlaceholderText(/your@email.com/i);
      await user.type(emailInput, "test@example.com");
      await user.click(screen.getByRole("button", { name: /subscribe/i }));

      await waitFor(() => {
        expect(emailInput).toHaveValue("");
      });
    });

    it("shows error toast on subscription failure", async () => {
      const user = userEvent.setup();

      // First call for blog posts
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBlogPosts,
      });

      renderWithProviders(<Blog />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/your@email.com/i)).toBeInTheDocument();
      });

      // Mock failed subscribe response
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: "Email already subscribed" }),
      });

      await user.type(
        screen.getByPlaceholderText(/your@email.com/i),
        "test@example.com"
      );
      await user.click(screen.getByRole("button", { name: /subscribe/i }));

      await waitFor(() => {
        expect(mockToast).toHaveBeenCalledWith({
          title: "Subscription failed",
          description: "Email already subscribed",
          variant: "destructive",
        });
      });
    });

    it("shows generic error on network failure", async () => {
      const user = userEvent.setup();

      // First call for blog posts
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBlogPosts,
      });

      renderWithProviders(<Blog />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/your@email.com/i)).toBeInTheDocument();
      });

      // Mock network error
      mockFetch.mockRejectedValueOnce(new Error("Network error"));

      await user.type(
        screen.getByPlaceholderText(/your@email.com/i),
        "test@example.com"
      );
      await user.click(screen.getByRole("button", { name: /subscribe/i }));

      await waitFor(() => {
        expect(mockToast).toHaveBeenCalledWith({
          title: "Subscription failed",
          description: "Network error",
          variant: "destructive",
        });
      });
    });

    it("disables input and button while subscribing", async () => {
      const user = userEvent.setup();

      // First call for blog posts
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockBlogPosts,
      });

      renderWithProviders(<Blog />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/your@email.com/i)).toBeInTheDocument();
      });

      // Mock slow subscribe response
      let resolveSubscribe: (value: unknown) => void;
      mockFetch.mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveSubscribe = resolve;
          })
      );

      const emailInput = screen.getByPlaceholderText(/your@email.com/i);
      await user.type(emailInput, "test@example.com");
      await user.click(screen.getByRole("button", { name: /subscribe/i }));

      await waitFor(() => {
        expect(emailInput).toBeDisabled();
      });

      // Resolve the promise to clean up
      resolveSubscribe!({
        ok: true,
        json: async () => ({ message: "Subscribed" }),
      });
    });
  });

  describe("header section", () => {
    it("renders the page header", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      });

      renderWithProviders(<Blog />);

      expect(screen.getByText(/ideas worth sharing/i)).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: /the blog/i })).toBeInTheDocument();
    });
  });
});
