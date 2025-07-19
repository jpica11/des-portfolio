# Personal Academic Website - Dr. Dennis Szymanski

## Overview

This is a professional academic portfolio website for Dr. Dennis Szymanski, a Material Science researcher specializing in semiconductor development and nanoscience. The application features a modern React frontend with an Express backend, using PostgreSQL for data storage and Drizzle ORM for database operations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **UI Components**: Radix UI primitives with shadcn/ui components
- **Styling**: Tailwind CSS with custom design tokens
- **State Management**: TanStack Query for server state management
- **Forms**: React Hook Form with Zod validation
- **Build Tool**: Vite with TypeScript support

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL (configured for Neon serverless)
- **ORM**: Drizzle ORM with migrations
- **Authentication**: Passport.js with local strategy and express-session
- **File Uploads**: Multer for image handling
- **WebSockets**: Native WebSocket support for real-time chat

## Key Components

### Public Website Features
- **Home Page**: Professional introduction with profile picture
- **About Page**: Detailed biography and credentials
- **Blog System**: Dynamic blog posts with categories and search
- **Publications**: Academic publication listings with filtering
- **Resources**: Curated academic and research tools
- **Contact Form**: Secure contact form with validation

### Admin Dashboard
- **Authentication**: Role-based access control (admin/user roles)
- **Page Content Management**: Dynamic content editing for all website pages (Home, About, Blog, Resources, Contact)
- **Message Management**: Contact form submissions handling and status tracking
- **Real-time Chat**: WebSocket-based admin communication
- **Site Settings**: Dynamic configuration including profile picture and banner image uploads
- **File Management**: Image upload and storage system with automatic cleanup
- **Page Editor**: Rich text editor with Markdown support for content management

### Database Schema
- **Users**: Authentication and profile management
- **Publications**: Academic papers and research outputs
- **Achievements**: Awards and recognitions
- **Blog Posts**: Content management with categories and metadata
- **Contact Form**: User inquiries and messages
- **Chat Messages**: Real-time communication logs
- **Site Settings**: Dynamic configuration storage

## Data Flow

1. **Public Routes**: Serve static content and dynamic data from database
2. **Authentication Flow**: Session-based authentication with secure password hashing
3. **Admin Routes**: Protected routes requiring admin role verification
4. **File Uploads**: Multer handles image uploads to local filesystem
5. **Real-time Communication**: WebSocket connections for admin chat functionality
6. **Database Operations**: Drizzle ORM manages all database interactions

## External Dependencies

### Core Dependencies
- **Database**: Neon PostgreSQL serverless database
- **Session Storage**: PostgreSQL session store for authentication
- **UI Components**: Radix UI primitives for accessible components
- **Validation**: Zod for schema validation across client and server
- **WebSocket**: Native WebSocket implementation for real-time features

### Development Tools
- **TypeScript**: Full type safety across the application
- **ESBuild**: Fast bundling for production builds
- **Drizzle Kit**: Database migration and schema management
- **Vite**: Development server and build tool

## Deployment Strategy

### Build Process
1. **Frontend**: Vite builds React application to `dist/public`
2. **Backend**: ESBuild bundles Express server to `dist/index.js`
3. **Database**: Drizzle migrations apply schema changes to PostgreSQL

### Environment Configuration
- **Database**: Requires `DATABASE_URL` environment variable
- **Session**: Uses `SESSION_SECRET` for secure session management
- **File Storage**: Local filesystem for uploaded images

### Production Considerations
- **Database Storage**: Now using PostgreSQL for persistent content across deployments
- **Session Store**: PostgreSQL session store for authentication persistence
- **File Storage**: Local filesystem for uploaded images
- **WebSocket**: Server runs on same port as HTTP server
- **Built**: For Node.js environment with ES modules

### Recent Changes (January 2025)
- **Header Enhancement**: Added dual-header design with sticky main header and social media top bar
- **Database Persistence**: Switched from MemStorage to DatabaseStorage for production deployment persistence
- **Social Media Integration**: Admin panel for customizable social media links in header
- **Banner Background**: Fixed banner image placement as background behind profile section

The application follows a monorepo structure with shared schemas and types, enabling type-safe communication between frontend and backend components.