# 📋 Employee Management API Gateway

A comprehensive REST API gateway with JWT authentication and MySQL database, built with Node.js, Express, TypeScript, and Prisma ORM. This system manages employee data with advanced querying capabilities.

## 🚀 Features

- 🔐 **JWT Authentication** - Secure login/register with role-based access
- 👥 **Employee Management** - CRUD operations for employee records
- 🔍 **Advanced Queries** - Three specific business logic queries
- 🗄️ **MySQL Database** - Reliable data storage with Prisma ORM
- 📊 **Salary Tracking** - Monthly salary payment status tracking
- 🧪 **Complete Test Suite** - Ready-to-use Postman collection
- 🐳 **Docker Ready** - Containerized deployment option

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn package manager
- Postman (for API testing)

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd api-gateway
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:
```env
# Database Configuration
DATABASE_URL="mysql://username:password@localhost:3306/employee_db"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# Server Configuration
PORT=3000
NODE_ENV=development

# Optional: Docker database (if using Docker)
# MYSQL_ROOT_PASSWORD=rootpassword
# MYSQL_DATABASE=employee_db
```

**Note:** Replace `username`, `password`, and `JWT_SECRET` with your actual values.

### 4. Database Setup

#### Option A: Using Existing MySQL Database
1. Create a MySQL database:
```sql
CREATE DATABASE employee_db;
```

2. Run Prisma migrations:
```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Or push schema directly
npx prisma db push
```

#### Option B: Using Docker (Recommended for development)
```bash
# Start MySQL container
docker run --name mysql-employee \
  -e MYSQL_ROOT_PASSWORD=rootpassword \
  -e MYSQL_DATABASE=employee_db \
  -p 3306:3306 \
  -d mysql:8.0

# Update DATABASE_URL in .env
DATABASE_URL="mysql://root:rootpassword@localhost:3306/employee_db"
```

### 5. Seed the Database
```bash
npm run prisma:seed
```

This will create:
- Admin user: `admin@example.com` / `admin123`
- Test user: `user@example.com` / `user123`
- 15 sample employees with diverse data
- Salary logs for testing unpaid salary queries

### 6. Start the Server

#### Development Mode (with hot reload):
```bash
npm run dev
```

#### Production Mode:
```bash
npm run build
npm start
```

Server will start at: `http://localhost:3000`

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role ENUM('ADMIN', 'USER') DEFAULT 'USER',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Employees Table
```sql
CREATE TABLE employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  age INT NOT NULL,
  salary DECIMAL(10, 2) NOT NULL,
  joining_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Salary Logs Table
```sql
CREATE TABLE salary_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  month INT NOT NULL,
  year INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  paid BOOLEAN DEFAULT FALSE,
  paid_date TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  UNIQUE KEY unique_salary_month (employee_id, month, year)
);
```

## 🔗 API Endpoints

### Authentication
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | ❌ No |
| POST | `/api/auth/login` | Login user | ❌ No |

### Employee Management
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/employees` | Get all employees | ✅ Yes |
| GET | `/api/employees/query/salary-range` | Query 1: Salary range + age filter | ✅ Yes |
| GET | `/api/employees/query/unpaid-salary` | Query 2: Unpaid salary for month | ✅ Yes |
| GET | `/api/employees/query/new-joiners` | Query 3: Year joiners + package + age | ✅ Yes |

## 🔍 Query Details

### Query 1: Salary Range & Age Filter
```
GET /api/employees/query/salary-range?minSalary=X&maxSalary=Y
```
- Returns employees with salary between X and Y
- Age between 25-30 years
- **Example:** `?minSalary=40000&maxSalary=60000`

### Query 2: Unpaid Salary for Month
```
GET /api/employees/query/unpaid-salary?month=X
```
- Returns employees who haven't received salary for month X
- Month: 1-12 (January to December)
- **Example:** `?month=4` (April)

### Query 3: New Joiners with Package
```
GET /api/employees/query/new-joiners?year=Y&packageAmount=X
```
- Returns employees who joined in year Y
- With salary package ≥ X
- Age between 20-35 years
- **Example:** `?year=2024&packageAmount=40000`

## 🧪 Testing with Postman

### 1. Import Postman Collection
1. Open Postman
2. Click **Import** → Select the collection JSON file
3. Import the environment file (optional)

### 2. Run Tests

#### Quick Test Sequence:
```bash
# 1. Check server health
curl http://localhost:3000/health

# 2. Login to get token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'

# 3. Copy the token and use it in subsequent requests
```

#### Using Provided Scripts:
```bash
# Run complete test suite (Linux/Mac)
chmod +x test-api.sh
./test-api.sh

# Run complete test suite (Windows)
.\test-api.ps1
```

### 3. Manual Testing Examples

**Get all employees:**
```bash
curl -X GET http://localhost:3000/api/employees \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Test Query 1:**
```bash
curl -X GET "http://localhost:3000/api/employees/query/salary-range?minSalary=40000&maxSalary=60000" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Test Query 2:**
```bash
curl -X GET "http://localhost:3000/api/employees/query/unpaid-salary?month=4" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Test Query 3:**
```bash
curl -X GET "http://localhost:3000/api/employees/query/new-joiners?year=2024&packageAmount=40000" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📁 Project Structure

```
api-gateway/
├── prisma/                 # Database schema and migrations
│   ├── schema.prisma      # Prisma schema definition
│   └── seed.ts           # Database seeding script
├── src/
│   ├── config/           # Configuration files
│   │   └── database.ts  # Prisma client configuration
│   ├── middleware/       # Express middleware
│   │   └── auth.ts      # JWT authentication middleware
│   ├── controllers/      # Route controllers
│   │   ├── auth.controller.ts
│   │   └── employee.controller.ts
│   ├── routes/          # Route definitions
│   │   ├── auth.routes.ts
│   │   └── employee.routes.ts
│   ├── services/        # Business logic
│   │   ├── auth.service.ts
│   │   └── employee.service.ts
│   ├── utils/          # Utility functions
│   │   └── jwt.ts      # JWT helper functions
│   └── app.ts          # Main application file
├── .env                # Environment variables
├── .env.example        # Environment variables template
├── package.json        # Dependencies and scripts
├── tsconfig.json      # TypeScript configuration
├── Dockerfile         # Docker configuration
├── docker-compose.yml # Docker Compose setup
├── test-api.sh        # Bash test script
├── test-api.ps1       # PowerShell test script
└── README.md          # This file
```

## 📝 Available Scripts

```bash
# Development
npm run dev           # Start development server with hot reload

# Production
npm run build         # Build TypeScript to JavaScript
npm start            # Start production server

# Database
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run migrations
npm run prisma:seed      # Seed database with test data

# Testing
npm test             # Run tests (if configured)
```

## 🔒 Security Features

1. **JWT Authentication** - Secure token-based authentication
2. **Password Hashing** - bcryptjs for password security
3. **SQL Injection Prevention** - Prisma ORM with parameterized queries
4. **CORS Protection** - Configured CORS middleware
5. **Input Validation** - Request body and query parameter validation
6. **Role-based Access Control** - ADMIN/USER role differentiation

## 🎯 Sample Test Data

After seeding, you'll have:

### Default Users
- **Admin**: `admin@example.com` / `admin123` (ADMIN role)
- **User**: `user@example.com` / `user123` (USER role)

### Employees (15 total)
- Various ages (19-36) for testing age filters
- Different salary ranges (30k-90k)
- Multiple joining years (2022, 2023, 2024)
- Pre-configured salary logs for unpaid salary testing

### Expected Query Results
| Query | Expected Count | Description |
|-------|---------------|-------------|
| All Employees | 15 | All seeded employees |
| Query 1 (40k-60k, 25-30) | 4 | John, Alice, Exact25, Exact30 |
| Query 2 (Unpaid April) | 14 | All except Robert Johnson |
| Query 3 (2024, 40k+) | 8 | All 2024 joiners aged 20-35 |

## 🚨 Troubleshooting

### Common Issues

1. **"Cannot connect to database"**
   - Verify MySQL is running: `mysqladmin ping`
   - Check DATABASE_URL in `.env` file
   - Ensure correct credentials

2. **"JWT token invalid"**
   - Token might have expired (default 24h)
   - Re-login to get new token
   - Check JWT_SECRET matches

3. **"Prisma not found"**
   - Run `npx prisma generate`
   - Check node_modules exists

4. **"Port already in use"**
   - Change PORT in `.env` file
   - Kill process: `sudo lsof -ti:3000 | xargs kill -9`

5. **"Migration failed"**
   - Reset database: `npx prisma migrate reset`
   - Check MySQL user permissions

### Logs and Debugging
```bash
# View application logs
npm run dev 2>&1 | tee app.log

# Check database connection
npx prisma db pull

# Verify seeded data
npx prisma studio
```

## 📚 API Documentation

### Request Headers
```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Success Response Format
```json
{
  "success": true,
  "count": 0,
  "data": []
}
```

### Error Response Format
```json
{
  "success": false,
  "error": "Error message here"
}
```

## 🔄 Database Operations

### Reset Database
```bash
# Reset and reseed
npx prisma migrate reset
npm run prisma:seed

# Or use push (destructive)
npx prisma db push --force-reset
```

### View Database (Prisma Studio)
```bash
npx prisma studio
```
Open browser: `http://localhost:5555`

### Export/Import Data
```bash
# Export schema
npx prisma db pull

# Import from existing database
npx prisma db push
```


