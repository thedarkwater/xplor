# Changelog

## [1.0.0] - 2026-01-12

### Initial Release

#### Features
- ✅ TypeScript project with strict mode enabled
- ✅ Prisma ORM integration with MongoDB
- ✅ Action model with fields: websiteURL, actionName, actionURL, code
- ✅ Service layer architecture
- ✅ Comprehensive test suite (6 tests)
- ✅ Docker support with docker-compose
- ✅ Environment configuration management
- ✅ Development and production builds

#### Services
- `getWebsiteActions(websiteURL)`: Fetch available actions from generator API
- `findActionData(actionName, userArray, websiteURL)`: Find and save action data for multiple users
- `getActionByWebsiteAndName(websiteURL, actionName)`: Query specific action from database
- `getAllActionsByWebsite(websiteURL)`: Get all actions for a website

#### Infrastructure
- Node.js 20+ support
- TypeScript 5.7+
- Prisma 5.22+
- Vitest for testing
- Docker containerization
- MongoDB database

#### Documentation
- Complete README with setup instructions
- STRUCTURE.md explaining architecture
- Usage examples in src/examples/
- Setup script for easy initialization

#### Configuration
- ESM modules
- Prettier for code formatting
- Strict TypeScript configuration
- Optimized Docker builds
