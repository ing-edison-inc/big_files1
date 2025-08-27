# Orders CRUD MySQL API

A comprehensive JavaScript application that performs CRUD (Create, Read, Update, Delete) operations on two MySQL tables: `orders` and `orders_summary_full` in the `demo_ventas` database.

## 📋 Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Docker Setup (Recommended)](#-docker-setup-recommended)
- [Database Setup (Local MySQL)](#️-database-setup-local-mysql)
- [Configuration](#configuration)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### Orders Management
- ✅ Create new orders with validation
- ✅ Retrieve orders with pagination and filtering
- ✅ Update existing orders
- ✅ Delete orders
- ✅ Get order statistics
- ✅ Search by order ID or customer ID

### Orders Summary Management
- ✅ Create new summary records
- ✅ Retrieve summaries with filtering by year/month
- ✅ Update summary records
- ✅ Delete summary records
- ✅ Get yearly statistics
- ✅ Get top performing months
- ✅ Monthly summaries by year

### Technical Features
- 🚀 RESTful API with Express.js
- 🗄️ MySQL database with connection pooling
- ✅ Comprehensive input validation
- 🧪 Complete test suite (Jest + Supertest)
- 📝 Detailed error handling
- 🔧 Environment-based configuration
- 📊 Pagination and sorting
- 🛡️ SQL injection protection

## 📋 Prerequisites

Before running this application, choose one of these setup options:

### Option A: Local Setup
- **Node.js** (version 14 or higher)
- **MySQL Server** (version 8.0 or higher)
- **MySQL Workbench** (optional, for database management)
- **npm** or **yarn** package manager

### Option B: Docker Setup (Recommended)
- **Node.js** (version 14 or higher)
- **Docker** and **Docker Compose**
- **npm** or **yarn** package manager

> 💡 **Tip**: Docker setup is recommended as it provides a consistent MySQL environment without needing to install MySQL locally.

## 🚀 Installation

1. **Clone or download the project files**
   ```bash
   # If you have git
   git clone <repository-url>
   cd orders-crud-mysql
   
   # Or download and extract the files
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

## 🐳 Docker Setup (Recommended)

This project includes a Docker Compose configuration that sets up a MySQL 8.0 database container, making it easy to run the application without installing MySQL locally.

### Step 1: Start the MySQL Container

```bash
# Start the MySQL container in the background
docker-compose up -d

# Verify the container is running
docker-compose ps
```

The Docker setup will:
- Create a MySQL 8.0 container named `mysql_demo_ventas`
- Set up the `demo_ventas` database automatically
- Use port **3307** on your host machine (to avoid conflicts with local MySQL)
- Configure the following credentials:
  - **Root Password**: `edison1980`
  - **Database**: `demo_ventas`
  - **Port**: `3307` (host) → `3306` (container)

### Step 2: Configure Environment Variables for Docker

Create a `.env` file with the following Docker-specific configuration:

```env
# Database Configuration for Docker
DB_HOST=localhost
DB_PORT=3307
DB_USER=root
DB_PASSWORD=edison1980
DB_NAME=demo_ventas

# Server Configuration
PORT=3000
NODE_ENV=development
```

> ⚠️ **Important**: Note that `DB_PORT=3307` is used to connect to the Docker container.

### Step 3: Verify Docker Setup

```bash
# Check if the MySQL container is running
docker-compose logs db

# Test database connection (optional)
docker exec -it mysql_demo_ventas mysql -u root -p
# Enter password: edison1980
# Then run: SHOW DATABASES;
```

### Step 4: Start the Application

```bash
# The application will automatically create the required tables
npm run dev
```

### Docker Management Commands

```bash
# Stop the MySQL container
docker-compose down

# Stop and remove all data (⚠️ This will delete all database data)
docker-compose down -v

# View container logs
docker-compose logs -f db

# Access MySQL shell
docker exec -it mysql_demo_ventas mysql -u root -p

# Restart the container
docker-compose restart db
```

### Docker Troubleshooting

1. **Port 3307 already in use**:
   ```bash
   # Check what's using port 3307
   lsof -i :3307
   
   # Or change the port in docker-compose.yml
   ports:
     - "3308:3306"  # Use 3308 instead
   ```

2. **Container won't start**:
   ```bash
   # Check Docker logs
   docker-compose logs db
   
   # Remove existing container and start fresh
   docker-compose down -v
   docker-compose up -d
   ```

3. **Connection refused errors**:
   - Make sure Docker container is running: `docker-compose ps`
   - Verify `.env` file has `DB_PORT=3307`
   - Check firewall settings

### Loading Sample Data with Docker

If you want to load the CSV files into the Docker database:

```bash
# Copy CSV files to the container
docker cp orders_dataset.csv mysql_demo_ventas:/tmp/
docker cp orders_summary_full.csv mysql_demo_ventas:/tmp/

# Access MySQL shell
docker exec -it mysql_demo_ventas mysql -u root -p

# Load data (inside MySQL shell)
USE demo_ventas;

LOAD DATA INFILE '/tmp/orders_dataset.csv'
INTO TABLE orders
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(id, order_id, customer_id, total, fecha);

LOAD DATA INFILE '/tmp/orders_summary_full.csv'
INTO TABLE orders_summary_full
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(anio, mes, numero_ventas, maximo, minimo, media, desviacion_tipica);
```

## 🗄️ Database Setup (Local MySQL)

### Step 1: Create Database
Open MySQL Workbench and connect to your Local instance MySQL80, then run:

```sql
CREATE DATABASE IF NOT EXISTS demo_ventas;
USE demo_ventas;
```

### Step 2: Automatic Table Creation
The application will automatically create the required tables when you start it for the first time:

- `orders` table with fields: id, order_id, customer_id, total, fecha
- `orders_summary_full` table with fields: id, anio, mes, numero_ventas, maximo, minimo, media, desviacion_tipica

### Step 3: Optional - Load Sample Data
If you want to load data from the CSV files:

```sql
-- For orders table (adjust path as needed)
LOAD DATA INFILE 'path/to/orders_dataset.csv'
INTO TABLE orders
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(id, order_id, customer_id, total, fecha);

-- For orders_summary_full table
LOAD DATA INFILE 'path/to/orders_summary_full.csv'
INTO TABLE orders_summary_full
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(anio, mes, numero_ventas, maximo, minimo, media, desviacion_tipica);
```

## ⚙️ Configuration

1. **Copy and configure environment variables**
   ```bash
   cp .env.example .env
   ```

2. **Edit the `.env` file with your database credentials:**
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=demo_ventas

   # Server Configuration
   PORT=3000
   NODE_ENV=development
   ```

3. **Replace `your_mysql_password` with your actual MySQL root password**

## 🎯 Usage

### Quick Start with Docker (Recommended)

```bash
# 1. Start MySQL container
docker-compose up -d

# 2. Start the application
npm run dev
```

### Starting the Server

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

> 💡 **Note**: If using Docker, make sure the MySQL container is running first with `docker-compose up -d`

### Verify Installation

1. **Check server health:**
   ```bash
   curl http://localhost:3000/health
   ```

2. **View API documentation:**
   Open `http://localhost:3000` in your browser

## 📚 API Documentation

### Base URL
```
http://localhost:3000
```

### Orders API

#### Create Order
```http
POST /api/orders
Content-Type: application/json

{
  "order_id": "ORD123456",
  "customer_id": 12345,
  "total": 999.99,
  "fecha": "2023-12-01T10:00:00Z"
}
```

#### Get All Orders
```http
GET /api/orders?page=1&limit=10&sortBy=fecha&sortOrder=DESC&customer_id=12345&dateFrom=2023-01-01&dateTo=2023-12-31
```

#### Get Order by ID
```http
GET /api/orders/1
```

#### Get Order by Order ID
```http
GET /api/orders/order-id/ORD123456
```

#### Update Order
```http
PUT /api/orders/1
Content-Type: application/json

{
  "total": 1299.99
}
```

#### Delete Order
```http
DELETE /api/orders/1
```

#### Get Orders Statistics
```http
GET /api/orders/statistics
```

### Orders Summary API

#### Create Summary
```http
POST /api/orders-summary
Content-Type: application/json

{
  "anio": 2023,
  "mes": 12,
  "numero_ventas": 150,
  "maximo": 5000.00,
  "minimo": 50.00,
  "media": 1500.50,
  "desviacion_tipica": 750.25
}
```

#### Get All Summaries
```http
GET /api/orders-summary?page=1&limit=10&year=2023&month=12&sortBy=anio&sortOrder=DESC
```

#### Get Summary by ID
```http
GET /api/orders-summary/1
```

#### Get Summaries by Year and Month
```http
GET /api/orders-summary/year/2023/month/12
```

#### Get Monthly Summary for Year
```http
GET /api/orders-summary/year/2023
```

#### Update Summary
```http
PUT /api/orders-summary/1
Content-Type: application/json

{
  "numero_ventas": 200
}
```

#### Delete Summary
```http
DELETE /api/orders-summary/1
```

#### Get Yearly Statistics
```http
GET /api/orders-summary/statistics?year=2023
```

#### Get Top Performing Months
```http
GET /api/orders-summary/top-months?limit=10
```

### Response Format

All API responses follow this format:

**Success Response:**
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { /* response data */ }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message description"
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `404` - Not Found
- `500` - Internal Server Error

## 🧪 Testing

### Run All Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Run Tests with Coverage
```bash
npm run test:coverage
```

### Test Categories

1. **Model Tests** (`tests/models/`)
   - Orders CRUD operations
   - OrdersSummary CRUD operations
   - Data validation
   - Error handling

2. **Route Tests** (`tests/routes/`)
   - API endpoint testing
   - HTTP status codes
   - Request/response validation
   - Integration testing

### Test Database

Tests use the same database but with test-specific data that is cleaned up automatically.

## 📁 Project Structure

```
orders-crud-mysql/
├── src/
│   ├── config/
│   │   └── database.js          # Database connection and setup
│   ├── models/
│   │   ├── Orders.js            # Orders model with CRUD operations
│   │   └── OrdersSummary.js     # Orders summary model
│   ├── routes/
│   │   ├── orders.js            # Orders API routes
│   │   └── ordersSummary.js     # Orders summary API routes
│   └── utils/
│       └── validation.js        # Input validation schemas
├── tests/
│   ├── models/
│   │   ├── Orders.test.js       # Orders model tests
│   │   └── OrdersSummary.test.js # Orders summary tests
│   ├── routes/
│   │   ├── orders.test.js       # Orders API tests
│   │   └── ordersSummary.test.js # Orders summary API tests
│   └── setup.js                 # Test configuration
├── .env                         # Environment variables
├── .gitignore                   # Git ignore file
├── index.js                     # Main application file
├── package.json                 # Project dependencies and scripts
└── README.md                    # This file
```

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | MySQL host | localhost |
| `DB_PORT` | MySQL port | 3306 |
| `DB_USER` | MySQL username | root |
| `DB_PASSWORD` | MySQL password | (required) |
| `DB_NAME` | Database name | demo_ventas |
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment | development |

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   
   **For Docker Setup:**
   - Ensure Docker container is running: `docker-compose ps`
   - Check container logs: `docker-compose logs db`
   - Verify `.env` file has `DB_PORT=3307` (Docker port)
   - Restart container: `docker-compose restart db`
   
   **For Local MySQL Setup:**
   - Verify MySQL service is running
   - Check credentials in `.env` file
   - Ensure `demo_ventas` database exists

2. **Port Already in Use**
   
   **Application Port:**
   - Change `PORT` in `.env` file
   - Kill process using the port: `lsof -ti:3000 | xargs kill -9`
   
   **Docker MySQL Port (3307):**
   - Check what's using port: `lsof -i :3307`
   - Change port in `docker-compose.yml` and update `.env` accordingly

3. **Docker Container Issues**
   - Container won't start: `docker-compose down -v && docker-compose up -d`
   - Permission issues: Ensure Docker has proper permissions
   - Volume issues: `docker volume prune` (⚠️ This will delete data)

4. **Test Failures**
   - Ensure database is accessible
   - Check if tables exist
   - Verify test data cleanup
   - For Docker: Ensure container is running during tests

### Debug Mode

Set `NODE_ENV=development` in `.env` for detailed error messages.

### Docker-Specific Debugging

```bash
# Check if Docker is running
docker --version
docker-compose --version

# View all containers
docker ps -a

# Check container resource usage
docker stats mysql_demo_ventas

# Access container shell
docker exec -it mysql_demo_ventas /bin/bash
```

## 🚀 Deployment

### Production Setup

1. **Set environment to production:**
   ```env
   NODE_ENV=production
   ```

2. **Use production database:**
   ```env
   DB_HOST=your-production-host
   DB_USER=your-production-user
   DB_PASSWORD=your-production-password
   ```

3. **Start with PM2 (recommended):**
   ```bash
   npm install -g pm2
   pm2 start index.js --name "orders-api"
   ```

## 📈 Performance Considerations

- Database connection pooling is enabled (max 10 connections)
- Queries use prepared statements to prevent SQL injection
- Pagination limits maximum results per request (100 records)
- Input validation reduces invalid database queries

## 🔒 Security Features

- Input validation using Joi schema validation
- SQL injection protection via prepared statements
- Error message sanitization in production
- CORS enabled for cross-origin requests

## Hecho por:
Ing.Esp. EDISON SALINAS CAMACHO
Mail: ing.edison.inc@gmail.com
Github: ing-edison-inc

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make changes and add tests
4. Run tests: `npm test`
5. Commit changes: `git commit -am 'Add feature'`
6. Push to branch: `git push origin feature-name`
7. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the package.json file for details.

## 📞 Support

For questions or issues:
1. Check the troubleshooting section
2. Review the test files for usage examples
3. Open an issue in the repository

---

**Built with ❤️ for efficient order management and data analysis.**
