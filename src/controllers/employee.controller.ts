import { Request, Response } from 'express';
import { EmployeeService } from '../services/employee.service';

const employeeService = new EmployeeService();

export const getAllEmployees = async (req: Request, res: Response) => {
  try {
    const employees = await employeeService.getAllEmployees();
    
    res.json({
      success: true,
      count: employees.length,
      data: employees
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

export const getEmployeesBySalaryRange = async (req: Request, res: Response) => {
  try {
    const { minSalary, maxSalary } = req.query;
    
    if (!minSalary || !maxSalary) {
      return res.status(400).json({
        success: false,
        error: 'minSalary and maxSalary are required'
      });
    }

    const employees = await employeeService.getEmployeesBySalaryRange(
      parseFloat(minSalary as string),
      parseFloat(maxSalary as string)
    );
    
    res.json({
      success: true,
      count: employees.length,
      data: employees
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

export const getEmployeesWithUnpaidSalary = async (req: Request, res: Response) => {
  try {
    const { month } = req.query;
    
    if (!month || isNaN(parseInt(month as string)) || parseInt(month as string) < 1 || parseInt(month as string) > 12) {
      return res.status(400).json({
        success: false,
        error: 'Valid month (1-12) is required'
      });
    }

    const employees = await employeeService.getEmployeesWithUnpaidSalary(
      parseInt(month as string)
    );
    
    res.json({
      success: true,
      count: employees.length,
      data: employees
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

export const getNewJoiners2024 = async (req: Request, res: Response) => {
  try {
    const { packageAmount } = req.query;
    
    if (!packageAmount) {
      return res.status(400).json({
        success: false,
        error: 'packageAmount is required'
      });
    }

    const employees = await employeeService.getNewJoiners2024(
      parseFloat(packageAmount as string)
    );
    
    res.json({
      success: true,
      count: employees.length,
      data: employees
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};