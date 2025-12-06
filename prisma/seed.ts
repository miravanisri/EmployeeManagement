import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN'
    }
  });

  // Create test user
  const userPassword = await bcrypt.hash('user123', 10);
  
  await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      password: userPassword,
      name: 'Test User',
      role: 'USER'
    }
  });

  // Clear existing employees to avoid duplicate errors
  await prisma.salaryLog.deleteMany({});
  await prisma.employee.deleteMany({});

  // Create employees with diverse data for testing all queries
  const employees = [
    // 2024 Employees with various ages (for Query 1 & 3)
    {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      age: 28,      // Within 25-30 range (for Query 1)
      salary: 50000, // Within 40k-60k range
      joiningDate: new Date('2024-01-15')
    },
    {
      firstName: 'Alice',
      lastName: 'Williams',
      email: 'alice.williams@example.com',
      age: 29,      // Within 25-30 range
      salary: 60000, // Within 40k-60k range
      joiningDate: new Date('2024-02-05')
    },
    {
      firstName: 'Charlie',
      lastName: 'Brown',
      email: 'charlie.brown@example.com',
      age: 24,      // Outside 25-30, but within 20-35 (for Query 3)
      salary: 40000, // Minimum for testing
      joiningDate: new Date('2024-04-15')
    },
    {
      firstName: 'Emma',
      lastName: 'Wilson',
      email: 'emma.wilson@example.com',
      age: 22,      // Within 20-35 range
      salary: 42000,
      joiningDate: new Date('2024-07-10')
    },
    // Edge cases - 2024 but outside age ranges
    {
      firstName: 'Senior',
      lastName: 'Manager',
      email: 'senior.manager@example.com',
      age: 36,      // OUTSIDE both ranges (25-30 and 20-35)
      salary: 90000,
      joiningDate: new Date('2024-03-01')
    },
    {
      firstName: 'Young',
      lastName: 'Intern',
      email: 'young.intern@example.com',
      age: 19,      // OUTSIDE both ranges
      salary: 30000,
      joiningDate: new Date('2024-06-01')
    },
    // Boundary age cases
    {
      firstName: 'Exact20',
      lastName: 'Employee',
      email: 'exact20@example.com',
      age: 20,      // EXACT minimum for Query 3
      salary: 45000,
      joiningDate: new Date('2024-08-01')
    },
    {
      firstName: 'Exact25',
      lastName: 'Employee',
      email: 'exact25@example.com',
      age: 25,      // EXACT minimum for Query 1
      salary: 52000,
      joiningDate: new Date('2024-05-10')
    },
    {
      firstName: 'Exact30',
      lastName: 'Employee',
      email: 'exact30@example.com',
      age: 30,      // EXACT maximum for Query 1
      salary: 58000,
      joiningDate: new Date('2024-06-15')
    },
    {
      firstName: 'Exact35',
      lastName: 'Employee',
      email: 'exact35@example.com',
      age: 35,      // EXACT maximum for Query 3
      salary: 55000,
      joiningDate: new Date('2024-09-01')
    },
    // 2023 Employees for comparison and year filtering
    {
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@example.com',
      age: 32,      // Within 20-35 but not 25-30
      salary: 75000, // Outside 40k-60k
      joiningDate: new Date('2023-11-20')
    },
    {
      firstName: 'Robert',
      lastName: 'Johnson',
      email: 'robert.johnson@example.com',
      age: 27,      // Within both age ranges
      salary: 55000, // Within 40k-60k
      joiningDate: new Date('2023-06-10')
    },
    // 2022 Employees for year filtering
    {
      firstName: 'Michael',
      lastName: 'Brown',
      email: 'michael.brown@example.com',
      age: 31,      // Within 20-35
      salary: 80000,
      joiningDate: new Date('2022-03-15')
    },
    {
      firstName: 'Sarah',
      lastName: 'Davis',
      email: 'sarah.davis@example.com',
      age: 25,      // Within both ranges
      salary: 48000, // Within 40k-60k
      joiningDate: new Date('2022-08-22')
    },
    // Additional employees for salary range testing
    {
      firstName: 'David',
      lastName: 'Miller',
      email: 'david.miller@example.com',
      age: 26,      // Within 25-30
      salary: 35000, // Below 40k (for edge testing)
      joiningDate: new Date('2024-03-20')
    },
    {
      firstName: 'Lisa',
      lastName: 'Anderson',
      email: 'lisa.anderson@example.com',
      age: 29,      // Within 25-30
      salary: 65000, // Above 60k (for edge testing)
      joiningDate: new Date('2024-10-05')
    }
  ];

  // Create all employees
  for (const employee of employees) {
    await prisma.employee.create({
      data: employee
    });
  }

  // Create salary logs for unpaid salary testing (Query 2)
  const allEmployees = await prisma.employee.findMany();
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1; // 1-12

  for (const employee of allEmployees) {
    // Create salary logs for current year
    
    // January - Paid
    await prisma.salaryLog.create({
      data: {
        employeeId: employee.id,
        month: 1,
        year: currentYear,
        amount: employee.salary,
        paid: true,
        paidDate: new Date(`${currentYear}-01-28`)
      }
    });

    // February - Paid
    await prisma.salaryLog.create({
      data: {
        employeeId: employee.id,
        month: 2,
        year: currentYear,
        amount: employee.salary,
        paid: true,
        paidDate: new Date(`${currentYear}-02-28`)
      }
    });

    // March - Some paid, some unpaid (for testing)
    await prisma.salaryLog.create({
      data: {
        employeeId: employee.id,
        month: 3,
        year: currentYear,
        amount: employee.salary,
        paid: employee.email.includes('doe') || employee.email.includes('smith'), // John Doe and Jane Smith are paid
        paidDate: employee.email.includes('doe') || employee.email.includes('smith') 
          ? new Date(`${currentYear}-03-28`) 
          : null
      }
    });

    // April - Most unpaid (for testing Query 2)
    await prisma.salaryLog.create({
      data: {
        employeeId: employee.id,
        month: 4,
        year: currentYear,
        amount: employee.salary,
        paid: employee.email.includes('johnson'), // Only Robert Johnson is paid
        paidDate: employee.email.includes('johnson') 
          ? new Date(`${currentYear}-04-28`) 
          : null
      }
    });

    // May - All paid
    await prisma.salaryLog.create({
      data: {
        employeeId: employee.id,
        month: 5,
        year: currentYear,
        amount: employee.salary,
        paid: true,
        paidDate: new Date(`${currentYear}-05-28`)
      }
    });

    // Current month - Mix of paid/unpaid
    if (currentMonth > 1) {
      await prisma.salaryLog.create({
        data: {
          employeeId: employee.id,
          month: currentMonth,
          year: currentYear,
          amount: employee.salary,
          paid: Math.random() > 0.5, // Random for current month
          paidDate: Math.random() > 0.5 ? new Date() : null
        }
      });
    }
  }

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });