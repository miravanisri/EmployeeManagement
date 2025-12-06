import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import {
  getAllEmployees,
  getEmployeesBySalaryRange,
  getEmployeesWithUnpaidSalary,
  getNewJoiners2024
} from '../controllers/employee.controller';

const router = Router();

// All employee routes require authentication
router.use(authenticate);

// Get all employees
router.get('/', getAllEmployees);

// Query 1: Employees with salary between x & y and age 25-30
router.get('/query/salary-range', getEmployeesBySalaryRange);

// Query 2: Employees who haven't received salary for x month
router.get('/query/unpaid-salary', getEmployeesWithUnpaidSalary);

// Query 3: Employees who joined in 2024 with package x and age 20-35
router.get('/query/new-joiners-2024', getNewJoiners2024);

export default router;