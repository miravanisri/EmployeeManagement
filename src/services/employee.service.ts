import prisma from '../config/database';

export class EmployeeService {
  async getAllEmployees() {
    return await prisma.employee.findMany({
      include: {
        salaryLogs: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  async getEmployeesBySalaryRange(minSalary: number, maxSalary: number) {
    return await prisma.employee.findMany({
      where: {
        salary: {
          gte: minSalary,
          lte: maxSalary
        },
        age: {
          gte: 25,
          lte: 30
        }
      },
      orderBy: {
        salary: 'asc'
      }
    });
  }

  async getEmployeesWithUnpaidSalary(month: number) {
    const currentYear = new Date().getFullYear();
    
    return await prisma.employee.findMany({
      where: {
        salaryLogs: {
          some: {
            month: month,
            year: currentYear,
            paid: false
          }
        }
      },
      include: {
        salaryLogs: {
          where: {
            month: month,
            year: currentYear
          }
        }
      }
    });
  }

  

  async createEmployee(data: {
    firstName: string;
    lastName: string;
    email: string;
    age: number;
    salary: number;
    joiningDate: Date;
  }) {
    return await prisma.employee.create({
      data
    });
  }

  async createSalaryLog(employeeId: number, month: number, year: number, amount: number) {
    return await prisma.salaryLog.create({
      data: {
        employeeId,
        month,
        year,
        amount,
        paid: false
      }
    });
  }

  async markSalaryPaid(employeeId: number, month: number, year: number) {
    return await prisma.salaryLog.updateMany({
      where: {
        employeeId,
        month,
        year
      },
      data: {
        paid: true,
        paidDate: new Date()
      }
    });
  }
    async getNewJoiners(year: number, packageAmount: number) {
    const startDate = new Date(`${year}-01-01`);
    const endDate = new Date(`${year + 1}-01-01`);
    
    return await prisma.employee.findMany({
      where: {
        joiningDate: {
          gte: startDate,
          lt: endDate
        },
        salary: {
          gte: packageAmount
        },
        AND: [
          {
            age: {
              gte: 20  // Minimum age 20
            }
          },
          {
            age: {
              lte: 35  // Maximum age 35
            }
          }
        ]
      },
      include: {
        salaryLogs: true
      },
      orderBy: {
        joiningDate: 'desc'
      }
    });
  }

  // Backward compatibility method
  async getNewJoiners2024(packageAmount: number) {
    return this.getNewJoiners(2024, packageAmount);
  }
}