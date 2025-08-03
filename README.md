# ACME Accounting API

A robust Node.js API built with NestJS for managing accounting tickets and generating reports. This application follows enterprise-grade best practices for scalability, security, and maintainability.

## 🚀 Features

- **Ticket Management**: Create and manage different types of accounting tickets
- **Report Generation**: Async report processing with real-time status monitoring
- **Health Monitoring**: Comprehensive health checks for database, filesystem, and memory
- **API Documentation**: Interactive Swagger/OpenAPI documentation
- **Security**: Helmet, CORS, rate limiting, and input validation
- **Performance**: Compression, connection pooling, and optimized queries
- **Monitoring**: Structured logging and request tracing
- **Production Ready**: Docker support with multi-stage builds

## 🛠 Tech Stack

- **Framework**: NestJS with TypeScript
- **Database**: PostgreSQL with Sequelize ORM
- **Documentation**: Swagger/OpenAPI
- **Validation**: class-validator and class-transformer
- **Security**: Helmet, CORS, rate limiting
- **Testing**: Jest with coverage reporting
- **Containerization**: Docker with multi-stage builds
- **Process Management**: PM2 support

## 📋 Prerequisites

- Node.js >= 18.0.0
- npm >= 8.0.0
- PostgreSQL >= 12
- Docker (optional)

## 🔧 Installation

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd acme-accounting
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start PostgreSQL**
   ```bash
   docker-compose up postgres -d
   ```

5. **Run database migrations**
   ```bash
   npm run migrate
   ```

6. **Start the application**
   ```bash
   npm run start  # Development with watch mode
   npm run start:debug  # Debug mode
   npm run start:prod  # Production mode
   ```

### Docker Development

```bash
# Start all services (app + database)
docker-compose up

# Production deployment
npm run docker:prod:build
```

## 🌐 API Endpoints

### Base URL
- **Development**: `http://localhost:3000`
- **API Documentation**: `http://localhost:3000/api/docs`

### Core Endpoints

#### Tickets
- `GET /api/v1/tickets` - List all tickets
- `POST /api/v1/tickets` - Create a new ticket

#### Reports
- `GET /api/v1/reports` - Get report status and metrics
- `POST /api/v1/reports` - Start report generation

#### Health Check
- `GET /api/v1/healthcheck` - Application health status

## 📝 Environment Variables

Create a `.env` file based on `.env.example`:

```env
# Application
NODE_ENV=development
PORT=3000
LOG_LEVEL=info

# Database
DB_HOST=localhost
DB_PORT=5590
DB_USERNAME=user
DB_PASSWORD=password
DB_NAME=task-dev

# Security
CORS_ORIGINS=http://localhost:3000,http://localhost:3001

# Reports
REPORTS_TMP_DIR=tmp
REPORTS_OUTPUT_DIR=out
MAX_CONCURRENT_REPORTS=3
```

## 🧪 Testing

```bash
# Run tests
npm run test

# Run tests with coverage
npm run test:cov

# Run e2e tests
npm run test:e2e

# Watch mode
npm run test:watch
```

## 🛡 Security Features

- **Helmet**: Security headers protection
- **CORS**: Cross-origin resource sharing configuration
- **Rate Limiting**: Request throttling (100 requests per 15 minutes)
- **Input Validation**: Request payload validation and sanitization
- **Error Handling**: Secure error responses without sensitive data exposure
- **Docker Security**: Non-root user, minimal base image

## 📊 Performance Optimizations

- **Compression**: Response compression with gzip
- **Connection Pooling**: Database connection optimization
- **Async Processing**: Non-blocking report generation
- **Logging**: Structured logging with performance metrics
- **Memory Management**: Health monitoring and cleanup

## 🐳 Docker Deployment

### Development
```bash
docker-compose up
```

### Production
```bash
# Using production compose file
docker-compose -f docker-compose.prod.yml up --build

# Or using npm scripts
npm run docker:prod:build
```

### Docker Images
- **Multi-stage builds** for optimized production images
- **Non-root user** for security
- **Health checks** for container orchestration
- **Signal handling** with dumb-init

## 📈 Monitoring & Observability

### Health Checks
The application provides comprehensive health monitoring:
- Database connectivity and response time
- Filesystem accessibility
- Memory usage statistics
- Application uptime and version

### Logging
- Structured JSON logging in production
- Request/response logging with timing
- Error tracking with stack traces
- Security event logging

### Metrics
- Report generation metrics
- API response times
- Database performance
- Memory and CPU usage

## 🗄 Database

### Migrations
```bash
# Run migrations
npm run migrate

# Create new migration
npm run migrate:create

# Check migration status
npm run migrate:status

# Rollback migration
npm run migrate:undo
```

### Models
- **Company**: Organization entity
- **User**: User with roles (accountant, corporateSecretary, director)
- **Ticket**: Support tickets with status tracking

## 🔄 CI/CD

### Available Scripts
```bash
# Development
npm run start          # Start with watch mode
npm run start:debug    # Debug mode
npm run lint           # Lint and fix
npm run format         # Format code
npm run type-check     # TypeScript check

# Testing
npm run test           # Unit tests
npm run test:e2e       # End-to-end tests
npm run test:cov       # Coverage report

# Production
npm run build          # Build for production
npm run start:prod     # Start production build

# Docker
npm run docker:build   # Build Docker image
npm run docker:prod    # Run production stack

# Database
npm run migrate        # Run migrations
npm run db:reset       # Reset database

# Security
npm run audit:security # Security audit
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style
- Follow TypeScript best practices
- Use Prettier for formatting
- Follow ESLint rules
- Write tests for new features
- Update documentation

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔗 Additional Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [Sequelize Documentation](https://sequelize.org/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the API documentation at `/api/docs`