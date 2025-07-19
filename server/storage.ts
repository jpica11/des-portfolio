import { 
  User, 
  InsertUser, 
  Publication, 
  InsertPublication, 
  Achievement,
  InsertAchievement,
  BlogPost,
  InsertBlogPost,
  ContactFormEntry,
  InsertContactForm,
  ChatMessage,
  InsertChatMessage
} from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

// Define the storage interface with all required CRUD operations
export interface IStorage {
  // Session store for authentication
  sessionStore: session.Store;
  
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPassword?(id: number, newPassword: string): Promise<User | undefined>;
  updateUserLastLogin?(id: number): Promise<User | undefined>;
  
  // Publication operations
  getPublications(): Promise<Publication[]>;
  getPublication(id: number): Promise<Publication | undefined>;
  createPublication(publication: InsertPublication): Promise<Publication>;
  
  // Achievement operations
  getAchievements(): Promise<Achievement[]>;
  getAchievement(id: number): Promise<Achievement | undefined>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;
  
  // Blog post operations
  getBlogPosts(): Promise<BlogPost[]>;
  getBlogPost(id: number): Promise<BlogPost | undefined>;
  createBlogPost(blogPost: InsertBlogPost): Promise<BlogPost>;
  
  // Contact form operations
  getContactFormEntries(): Promise<ContactFormEntry[]>;
  getContactFormEntry(id: number): Promise<ContactFormEntry | undefined>;
  createContactFormEntry(contactForm: InsertContactForm): Promise<ContactFormEntry>;
  markContactFormEntryAsRead(id: number): Promise<ContactFormEntry | undefined>;
  
  // Chat operations
  getChatMessages?(): Promise<ChatMessage[]>;
  createChatMessage?(message: InsertChatMessage): Promise<ChatMessage>;
  
  // Admin operations
  seedAdminUsers?(): Promise<void>;
  
  // Site settings operations
  getSiteSetting(key: string): Promise<string | null>;
  setSiteSetting(key: string, value: string): Promise<void>;

  // Page content management
  getPageContent(pageId: string): Promise<any | null>;
  setPageContent(pageId: string, content: any): Promise<void>;
}

// In-memory storage implementation
export class MemStorage implements IStorage {
  sessionStore: session.Store;
  
  private users: Map<number, User>;
  private publications: Map<number, Publication>;
  private achievements: Map<number, Achievement>;
  private blogPosts: Map<number, BlogPost>;
  private contactFormEntries: Map<number, ContactFormEntry>;
  private pageContent: Map<string, any>;
  
  private userIdCounter: number;
  private publicationIdCounter: number;
  private achievementIdCounter: number;
  private blogPostIdCounter: number;
  private contactFormIdCounter: number;

  constructor() {
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // Clear expired sessions every day
    });
    
    this.users = new Map();
    this.publications = new Map();
    this.achievements = new Map();
    this.blogPosts = new Map();
    this.contactFormEntries = new Map();
    this.pageContent = new Map();
    
    this.userIdCounter = 1;
    this.publicationIdCounter = 1;
    this.achievementIdCounter = 1;
    this.blogPostIdCounter = 1;
    this.contactFormIdCounter = 1;
    
    // Initialize with sample data
    this.initSampleData();
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    
    // Ensure all required fields are present
    const user: User = { 
      ...insertUser, 
      id,
      role: insertUser.role || 'user',
      name: insertUser.name || null,
      email: insertUser.email || null,
      profile_picture_url: null,
      created_at: insertUser.created_at || new Date(),
      last_login: insertUser.last_login || null
    };
    
    this.users.set(id, user);
    return user;
  }
  
  // Publication operations
  async getPublications(): Promise<Publication[]> {
    return Array.from(this.publications.values());
  }
  
  async getPublication(id: number): Promise<Publication | undefined> {
    return this.publications.get(id);
  }
  
  async createPublication(insertPublication: InsertPublication): Promise<Publication> {
    const id = this.publicationIdCounter++;
    const publication: Publication = { 
      ...insertPublication, 
      id,
      pdfUrl: insertPublication.pdfUrl || null,
      citationUrl: insertPublication.citationUrl || null,
      doiUrl: insertPublication.doiUrl || null
    };
    this.publications.set(id, publication);
    return publication;
  }
  
  // Achievement operations
  async getAchievements(): Promise<Achievement[]> {
    return Array.from(this.achievements.values());
  }
  
  async getAchievement(id: number): Promise<Achievement | undefined> {
    return this.achievements.get(id);
  }
  
  async createAchievement(insertAchievement: InsertAchievement): Promise<Achievement> {
    const id = this.achievementIdCounter++;
    const achievement: Achievement = { ...insertAchievement, id };
    this.achievements.set(id, achievement);
    return achievement;
  }
  
  // Blog post operations
  async getBlogPosts(): Promise<BlogPost[]> {
    return Array.from(this.blogPosts.values());
  }
  
  async getBlogPost(id: number): Promise<BlogPost | undefined> {
    return this.blogPosts.get(id);
  }
  
  async createBlogPost(insertBlogPost: InsertBlogPost): Promise<BlogPost> {
    const id = this.blogPostIdCounter++;
    const blogPost: BlogPost = { ...insertBlogPost, id };
    this.blogPosts.set(id, blogPost);
    return blogPost;
  }
  
  // Contact form operations
  async getContactFormEntries(): Promise<ContactFormEntry[]> {
    return Array.from(this.contactFormEntries.values());
  }
  
  async getContactFormEntry(id: number): Promise<ContactFormEntry | undefined> {
    return this.contactFormEntries.get(id);
  }
  
  async createContactFormEntry(insertContactForm: InsertContactForm): Promise<ContactFormEntry> {
    const id = this.contactFormIdCounter++;
    const contactForm: ContactFormEntry = { 
      ...insertContactForm, 
      id, 
      date: new Date(), 
      hasBeenRead: false 
    };
    this.contactFormEntries.set(id, contactForm);
    return contactForm;
  }
  
  async markContactFormEntryAsRead(id: number): Promise<ContactFormEntry | undefined> {
    const entry = this.contactFormEntries.get(id);
    if (entry) {
      const updatedEntry = { ...entry, hasBeenRead: true };
      this.contactFormEntries.set(id, updatedEntry);
      return updatedEntry;
    }
    return undefined;
  }
  
  // User-specific operations required by auth.ts
  async updateUserLastLogin(id: number): Promise<User | undefined> {
    const user = this.users.get(id);
    if (user) {
      const updatedUser = { ...user, last_login: new Date() };
      this.users.set(id, updatedUser);
      return updatedUser;
    }
    return undefined;
  }
  
  async updateUserPassword(id: number, newPassword: string): Promise<User | undefined> {
    const user = this.users.get(id);
    if (user) {
      const updatedUser = { ...user, password: newPassword };
      this.users.set(id, updatedUser);
      return updatedUser;
    }
    return undefined;
  }
  
  // Chat operations
  private chatMessages: Map<number, ChatMessage> = new Map();
  private chatIdCounter: number = 1;
  private siteSettings: Map<string, string> = new Map();
  
  async getChatMessages(): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values()).sort((a, b) => 
      a.timestamp.getTime() - b.timestamp.getTime()
    );
  }
  
  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const id = this.chatIdCounter++;
    const chatMessage: ChatMessage = {
      id,
      userId: message.userId,
      username: message.username || 'Unknown',
      message: message.message,
      timestamp: new Date()
    };
    
    this.chatMessages.set(id, chatMessage);
    return chatMessage;
  }
  
  // Admin operations
  async seedAdminUsers(): Promise<void> {
    // Check if we already have at least one admin
    const hasAdmin = Array.from(this.users.values()).some(user => user.role === "admin");
    
    if (hasAdmin) {
      return; // Admins already exist
    }
    
    // Create admin users with hashed passwords (these should be hashed in a real implementation)
    // We'll use plain text just for demonstration purposes
    await this.createUser({
      username: "admin",
      password: "Admin123!",
      role: "admin",
      name: "System Administrator",
      email: "admin@example.com",
      created_at: new Date(),
      last_login: null
    });
    
    await this.createUser({
      username: "manager",
      password: "Manager456!",
      role: "admin",
      name: "Content Manager",
      email: "manager@example.com",
      created_at: new Date(),
      last_login: null
    });
  }

  // Site settings operations
  async getSiteSetting(key: string): Promise<string | null> {
    return this.siteSettings.get(key) || null;
  }

  async setSiteSetting(key: string, value: string): Promise<void> {
    this.siteSettings.set(key, value);
  }

  // Initialize with sample data
  private initSampleData() {
    // Seed admin users
    this.seedAdminUsers().catch(console.error);
    
    // Sample publications
    this.createPublication({
      title: "Quantum Dot Integration for Next-Generation Computing Architecture",
      abstract: "The paper explores novel methods for integrating quantum dot technology into traditional computing architectures, demonstrating a 40% improvement in energy efficiency without compromising processing power.",
      journal: "Advanced Materials Science",
      volume: "45(3)",
      pages: "287-301",
      year: 2023,
      authors: "Szymanski D., Johnson R., Patel A., Zhang L.",
      tags: ["Quantum Computing", "Energy Efficiency", "Computer Architecture"],
      pdfUrl: "#",
      citationUrl: "#",
      doiUrl: "#"
    });
    
    this.createPublication({
      title: "Novel Fabrication Methods for Thin-Film Semiconductors with Enhanced Flexibility",
      abstract: "This research presents innovative fabrication techniques for creating highly flexible thin-film semiconductors while maintaining excellent electrical properties, enabling applications in wearable technology.",
      journal: "Flexible Electronics",
      volume: "18(2)",
      pages: "152-168",
      year: 2022,
      authors: "Szymanski D., Chen H., Williams T.",
      tags: ["Flexible Electronics", "Fabrication Methods", "Thin-Film Technology"],
      pdfUrl: "#",
      citationUrl: "#",
      doiUrl: "#"
    });
    
    this.createPublication({
      title: "Bio-Based Composite Materials as Sustainable Alternatives in Semiconductor Manufacturing",
      abstract: "The study investigates the potential of bio-based composite materials to replace traditional semiconductor components, reducing environmental impact while maintaining performance standards.",
      journal: "Sustainable Materials Research",
      volume: "12(4)",
      pages: "412-428",
      year: 2021,
      authors: "Szymanski D., Green M., Tanaka S., Patel A.",
      tags: ["Sustainable Materials", "Bio-composites", "Green Technology"],
      pdfUrl: "#",
      citationUrl: "#",
      doiUrl: "#"
    });
    
    // Sample achievements
    this.createAchievement({
      title: "Research Excellence Award",
      description: "Recognized for pioneering work in quantum dot semiconductor applications by the International Materials Research Society.",
      year: 2022,
      imageUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
      highlight: "Top honor in the field of semiconductor research",
      iconClass: "fas fa-trophy"
    });
    
    this.createAchievement({
      title: "NSF Research Grant",
      description: "Awarded a $2.5 million grant from the National Science Foundation for research on sustainable semiconductor materials.",
      year: 2021,
      imageUrl: "https://images.unsplash.com/photo-1529119513315-c7c361862fc7?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
      highlight: "Competitive grant with 5-year funding period",
      iconClass: "fas fa-medal"
    });
    
    this.createAchievement({
      title: "Breakthrough Patent",
      description: "Patented novel thin-film fabrication technique that has been licensed to leading technology manufacturers.",
      year: 2020,
      imageUrl: "https://images.unsplash.com/photo-1569482025533-56ce2fc89c58?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
      highlight: "US Patent #10,823,579",
      iconClass: "fas fa-lightbulb"
    });
    
    this.createAchievement({
      title: "Visiting Professor",
      description: "Invited as a visiting professor at the Massachusetts Institute of Technology's Department of Materials Science and Engineering.",
      year: 2019,
      imageUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
      highlight: "Semester-long research and teaching position",
      iconClass: "fas fa-university"
    });
    
    this.createAchievement({
      title: "Editorial Board Appointment",
      description: "Appointed to the editorial board of Advanced Materials Science, a leading journal in the field with an impact factor of 8.2.",
      year: 2018,
      imageUrl: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
      highlight: "Serving as Associate Editor for semiconductor research",
      iconClass: "fas fa-book-open"
    });
    
    this.createAchievement({
      title: "Keynote Speaker",
      description: "Delivered the keynote address at the International Conference on Material Science and Engineering in Tokyo, Japan.",
      year: 2017,
      imageUrl: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
      highlight: "Presented to an audience of 2,000+ international researchers",
      iconClass: "fas fa-microphone-alt"
    });
    
    // Sample blog posts
    this.createBlogPost({
      title: "The Future of Semiconductor Technology: Trends and Predictions",
      content: `# The Future of Semiconductor Technology: Trends and Predictions

## Introduction

Semiconductor technology has been the driving force behind the digital revolution, enabling everything from smartphones to artificial intelligence. As we look to the future, several key trends are emerging that will shape the next decade of semiconductor development.

## Quantum Computing Integration

One of the most exciting frontiers is the integration of quantum computing principles with traditional semiconductor technology. Recent breakthroughs in stabilizing qubits at room temperature have opened new possibilities for hybrid quantum-classical computing architectures.

Our lab has been working on quantum dot applications that could serve as the bridge between these two computing paradigms. By manipulating semiconductor nanocrystals at the quantum level, we've demonstrated significant improvements in both processing capabilities and energy efficiency.

## Sustainable Materials

The environmental impact of semiconductor manufacturing can no longer be ignored. The industry is increasingly focused on developing eco-friendly alternatives to traditional materials and processes.

Our research into bio-based composite materials has shown promising results, with some compounds achieving 85% of the performance of traditional semiconductors while reducing carbon footprint by 60%. These materials are particularly suited for IoT devices and other applications where ultimate performance can be traded for sustainability.

## Miniaturization Challenges

As we approach the physical limits of silicon-based transistors, new approaches to miniaturization are emerging. 3D stacking, new transistor architectures, and alternative materials are all being explored to continue Moore's Law beyond its conventional limits.

The challenges here are not just technical but also economic—as manufacturing becomes more complex, the costs rise exponentially. Finding the right balance between performance improvements and manufacturing feasibility will be crucial.

## Conclusion

The semiconductor industry stands at a fascinating crossroads. The next decade will likely see a diversification of approaches rather than a single dominant technology. Companies and research institutions that can adapt to this changing landscape—incorporating quantum elements, sustainable materials, and novel architectures—will lead the next wave of innovation.

At our lab, we're committed to exploring these frontiers while maintaining a focus on practical applications that can transform theory into commercially viable technologies.`,
      excerpt: "An in-depth look at where semiconductor technology is heading in the next decade, including quantum computing integration, sustainable materials, and miniaturization challenges.",
      imageUrl: "https://images.unsplash.com/photo-1576086213369-97a306d36557?ixlib=rb-1.2.1&auto=format&fit=crop&w=700&q=80",
      date: new Date("2023-05-15T00:00:00Z"),
      categories: ["Semiconductor Technology", "Future Trends", "Quantum Computing"]
    });
    
    this.createBlogPost({
      title: "Sustainable Practices in Semiconductor Manufacturing",
      content: `# Sustainable Practices in Semiconductor Manufacturing

## The Environmental Challenge

Semiconductor manufacturing has long been associated with significant resource consumption and waste generation. A typical semiconductor fabrication facility uses thousands of gallons of ultra-pure water, various chemicals, and substantial energy. As the industry continues to grow, addressing these environmental concerns has become increasingly urgent.

## Water Conservation Initiatives

Our research team has been working with industry partners to develop water recycling systems that can reduce freshwater consumption by up to 70% in fabrication facilities. These systems employ advanced filtration technologies and real-time monitoring to ensure that recycled water meets the stringent purity requirements of semiconductor processing.

## Chemical Reduction and Alternatives

Traditional semiconductor processing relies on numerous hazardous chemicals, many of which have significant environmental and health impacts. We're exploring several approaches to mitigate these issues:

1. Developing alternative etching processes that use less toxic chemicals
2. Implementing closed-loop chemical recycling systems
3. Researching bio-based solvents and cleaning agents

Our lab has demonstrated that certain plant-derived compounds can effectively replace traditional solvents in specific manufacturing steps, reducing both environmental impact and worker exposure to hazardous substances.

## Energy Efficiency

The energy consumption of semiconductor fabrication facilities is another major concern. Our work with equipment manufacturers has focused on developing more energy-efficient tools and processes. Simple modifications, such as optimizing vacuum pump operations and implementing advanced heat recovery systems, have shown potential energy savings of 15-25%.

## The Business Case for Sustainability

Beyond the environmental benefits, there's a compelling business case for sustainable semiconductor manufacturing. Companies that have implemented comprehensive sustainability programs report:

- Reduced operating costs through resource efficiency
- Enhanced brand reputation and customer loyalty
- Better regulatory compliance and reduced liability
- Improved employee recruitment and retention

## Looking Forward

The transition to truly sustainable semiconductor manufacturing will require collaboration across the entire value chain—from materials suppliers to equipment manufacturers to end customers. Industry consortia are playing an increasingly important role in developing standards and best practices.

As researchers, our role is to continue pushing the boundaries of what's possible, developing innovative approaches that balance environmental considerations with the performance and economic requirements of this essential industry.`,
      excerpt: "Exploring how the semiconductor industry is adopting eco-friendly practices to reduce environmental impact while maintaining production quality.",
      imageUrl: "https://images.unsplash.com/photo-1569597967185-cd6120712154?ixlib=rb-1.2.1&auto=format&fit=crop&w=700&q=80",
      date: new Date("2023-04-02T00:00:00Z"),
      categories: ["Sustainable Materials", "Manufacturing", "Green Technology"]
    });
    
    this.createBlogPost({
      title: "Nanomaterials Revolutionizing Modern Electronics",
      content: `# Nanomaterials Revolutionizing Modern Electronics

## The Nanoscale Revolution

At the nanoscale—typically defined as dimensions below 100 nanometers—materials often exhibit dramatically different properties than their bulk counterparts. These unique properties are driving a revolution in electronics, enabling devices that are smaller, faster, more flexible, and more energy-efficient than ever before.

## Graphene and 2D Materials

Since its isolation in 2004, graphene has been heralded as a wonder material for electronics. Its extraordinary electrical conductivity, mechanical strength, and flexibility make it ideal for next-generation devices. Our research has focused on addressing one of graphene's key limitations—its lack of a bandgap—through selective functionalization and hybrid structures.

Beyond graphene, other two-dimensional materials such as molybdenum disulfide (MoS2) and hexagonal boron nitride (h-BN) offer complementary properties, allowing for the creation of atomically thin electronic components with tailored characteristics.

## Quantum Dots in Display Technology

Quantum dots—semiconductor nanocrystals typically 2-10 nanometers in diameter—have already transformed display technology. Their size-dependent optical properties enable precise color tuning, leading to displays with wider color gamuts and improved energy efficiency.

Our lab's work on quantum dot synthesis has focused on reducing the use of heavy metals while maintaining optical performance. Recent breakthroughs in cadmium-free quantum dots have shown promising results, potentially addressing both performance needs and environmental concerns.

## Nanowires for Flexible Electronics

Semiconductor nanowires represent another exciting frontier. These one-dimensional structures can be incorporated into flexible substrates, enabling electronics that can bend, stretch, and conform to complex surfaces. Applications range from wearable devices to medical implants to structural health monitoring systems.

We've recently demonstrated a fabrication technique for silicon nanowire arrays that maintains excellent electrical properties even under significant mechanical deformation, opening new possibilities for flexible sensors and circuits.

## Challenges and Opportunities

Despite their promise, nanomaterials face significant challenges on the path to widespread commercial adoption:

1. Scalable, reproducible manufacturing processes
2. Long-term stability and reliability
3. Integration with existing semiconductor technologies
4. Environmental and safety considerations

Addressing these challenges requires interdisciplinary collaboration—bringing together materials scientists, electrical engineers, manufacturing experts, and sustainability specialists.

## Conclusion

Nanomaterials are not just incremental improvements to existing technologies; they represent fundamentally new building blocks for the future of electronics. As research continues to advance, we can expect these materials to enable electronic devices with capabilities that seem almost magical by today's standards—from truly flexible displays to ultrafast quantum computers to implantable bioelectronics that interface seamlessly with the human body.

The next decade will be crucial in translating laboratory discoveries into commercial products that can truly deliver on the tremendous promise of nanomaterials.`,
      excerpt: "How advances in nanomaterials are transforming the electronics industry, from flexible displays to ultra-efficient processors.",
      imageUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?ixlib=rb-1.2.1&auto=format&fit=crop&w=700&q=80",
      date: new Date("2023-03-18T00:00:00Z"),
      categories: ["Nanomaterials", "Electronics", "Quantum Dots"]
    });
  }

  // Page content management methods
  async getPageContent(pageId: string): Promise<any | null> {
    return this.pageContent.get(pageId) || null;
  }

  async setPageContent(pageId: string, content: any): Promise<void> {
    this.pageContent.set(pageId, content);
  }
}

// Switch to database storage for persistent content
import { DatabaseStorage } from "./dbStorage";

export const storage = new DatabaseStorage();
