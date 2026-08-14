import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const getDashboardSummary = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const role = req.user?.role || 'Admin';

    // Role-tailored metrics
    let metrics = [
      {
        title: 'Active Work Orders',
        value: 28,
        change: '+12.5%',
        isPositive: true,
        iconName: 'Wrench',
        description: 'Orders currently in progress or inspection',
      },
      {
        title: 'Monthly Revenue',
        value: '₹48,250',
        change: '+8.2%',
        isPositive: true,
        iconName: 'DollarSign',
        description: 'Total billed services this month',
      },
      {
        title: 'Bay Efficiency Rate',
        value: '94.2%',
        change: '+3.1%',
        isPositive: true,
        iconName: 'Activity',
        description: 'Service bay active utilization time',
      },
      {
        title: 'Parts Low Stock Alert',
        value: '5 Items',
        change: '-2 items',
        isPositive: false,
        iconName: 'AlertTriangle',
        description: 'Brake pads, Synthetic 5W-30 below threshold',
      },
    ];

    if (role === 'Customer') {
      metrics = [
        {
          title: 'My Vehicles On File',
          value: 2,
          change: 'BMW M3, Audi Q7',
          isPositive: true,
          iconName: 'Car',
          description: 'Registered fleet in garage',
        },
        {
          title: 'Active Service Order',
          value: 'WO-2026-8812',
          change: 'In Inspection',
          isPositive: true,
          iconName: 'Clock',
          description: 'Estimated pickup: Today 4:30 PM',
        },
        {
          title: 'Next Scheduled Maintenance',
          value: 'Aug 15, 2026',
          change: 'Oil & Brake Fluid',
          isPositive: true,
          iconName: 'Calendar',
          description: 'Scheduled at Main Workshop',
        },
        {
          title: 'Service Rewards Balance',
          value: '450 pts',
          change: '₹450 discount value',
          isPositive: true,
          iconName: 'ShieldCheck',
          description: 'AutoCare Loyalty Tier: Gold',
        },
      ];
    }

    const recentOrders = [
      {
        id: '1',
        orderNumber: 'WO-2026-8812',
        customerName: 'David Miller',
        vehicle: '2024 BMW M3 Competition',
        licensePlate: '7XYZ89',
        serviceType: 'Full Diagnostic & Brake Rotor Replacement',
        status: 'In Progress',
        priority: 'High',
        assignedMechanic: 'Marcus Brody',
        estimatedCost: 1250,
        createdAt: '2026-07-25T07:15:00Z',
      },
      {
        id: '2',
        orderNumber: 'WO-2026-8811',
        customerName: 'Sarah Jenkins',
        vehicle: '2023 Porsche Macan S',
        licensePlate: '9ABC12',
        serviceType: 'Synthetic Oil Change & 30k Inspection',
        status: 'Inspection Started',
        priority: 'Medium',
        assignedMechanic: 'Marcus Brody',
        estimatedCost: 420,
        createdAt: '2026-07-25T06:30:00Z',
      },
      {
        id: '3',
        orderNumber: 'WO-2026-8810',
        customerName: 'Robert Vance',
        vehicle: '2022 Mercedes-AMG C63',
        licensePlate: '3LMN45',
        serviceType: 'Transmission Fluid & Differential Flush',
        status: 'Pending',
        priority: 'Urgent',
        assignedMechanic: 'Unassigned',
        estimatedCost: 890,
        createdAt: '2026-07-25T05:45:00Z',
      },
      {
        id: '4',
        orderNumber: 'WO-2026-8809',
        customerName: 'Claire Redfield',
        vehicle: '2025 Audi RS6 Avant',
        licensePlate: '4PQR67',
        serviceType: 'Wheel Alignment & Performance Balancing',
        status: 'Completed',
        priority: 'Low',
        assignedMechanic: 'James Peterson',
        estimatedCost: 310,
        createdAt: '2026-07-24T16:20:00Z',
      },
      {
        id: '5',
        orderNumber: 'WO-2026-8808',
        customerName: 'Michael Chang',
        vehicle: '2021 Tesla Model S Plaid',
        licensePlate: '1EV999',
        serviceType: 'HV Battery Coolant Service & Cabin Filter',
        status: 'Delivered',
        priority: 'Medium',
        assignedMechanic: 'Elena Rostova',
        estimatedCost: 550,
        createdAt: '2026-07-24T14:10:00Z',
      },
    ];

    const revenueTrends = [
      { month: 'Jan', revenue: 38000, servicesCompleted: 110 },
      { month: 'Feb', revenue: 42000, servicesCompleted: 125 },
      { month: 'Mar', revenue: 41000, servicesCompleted: 118 },
      { month: 'Apr', revenue: 46000, servicesCompleted: 138 },
      { month: 'May', revenue: 44500, servicesCompleted: 132 },
      { month: 'Jun', revenue: 49000, servicesCompleted: 145 },
      { month: 'Jul', revenue: 48250, servicesCompleted: 140 },
    ];

    const statusDistribution = [
      { name: 'Pending Intake', count: 8, color: '#F59E0B' },
      { name: 'In Progress', count: 14, color: '#4F46E5' },
      { name: 'Inspection', count: 6, color: '#8B5CF6' },
      { name: 'Ready for Pickup', count: 9, color: '#10B981' },
    ];

    const mechanicUtilization = [
      { name: 'Marcus Brody', jobsActive: 3, capacity: 4 },
      { name: 'James Peterson', jobsActive: 2, capacity: 4 },
      { name: 'Elena Rostova', jobsActive: 4, capacity: 4 },
      { name: 'Viktor Krum', jobsActive: 1, capacity: 4 },
    ];

    return res.status(200).json({
      success: true,
      data: {
        metrics,
        recentOrders,
        revenueTrends,
        statusDistribution,
        mechanicUtilization,
      },
    });
  } catch (err) {
    next(err);
  }
};
