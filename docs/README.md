# Chakra Open - Trusted Book Recommendations

A modern book recommendation platform that curates trusted recommendations from the world's most influential people. Built with Next.js, TypeScript, and PostgreSQL.

## 🌟 Features

- **Curated Recommendations**: Discover books recommended by influential authors, entrepreneurs, and thought leaders
- **Smart Search**: Find books and people with intelligent search functionality
- **Category Browsing**: Explore books by categories and topics
- **Person Profiles**: Learn about recommenders and their book selections
- **Mobile-First Design**: Responsive design optimized for all devices
- **Fast & Reliable**: Built with modern web technologies for optimal performance

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd co
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your database credentials
   ```

4. **Set up the database**
   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🛠 Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, Framer Motion
- **Database**: PostgreSQL, Drizzle ORM
- **Images**: Cloudinary
- **Testing**: Vitest (unit), Playwright (E2E)
- **Security**: Rate limiting, error handling, request tracking

## 📚 Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)
- [Database Schema](docs/DATABASE.md)
- [Security Features](docs/SECURITY.md)
- [Testing Strategy](docs/TESTING.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Configuration](docs/CONFIGURATION.md)
- [Monitoring & Logging](docs/MONITORING.md)
- [Error Handling](docs/ERROR_HANDLING.md)

## 🧪 Testing

```bash
# Run all tests
npm run test

# Unit tests only
npm run test:unit

# E2E tests only  
npm run test:e2e

# E2E tests with UI
npm run test:e2e:ui
```

## 📊 Project Status

- ✅ **87 Unit Tests** - Comprehensive coverage of utilities and API logic
- ✅ **37 E2E Tests** - Full user journey testing
- ✅ **Production Ready** - Error handling, security, monitoring
- ✅ **Type Safe** - Full TypeScript implementation

## 📄 License

This project is private and proprietary.

## 🆘 Support

For support and questions, please refer to the documentation or create an issue.
