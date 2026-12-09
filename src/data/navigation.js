import {
  LayoutDashboard,
  Users,
  ArrowLeftRight,
  ChartNoAxesCombined,
  UsersRound,
  Layers,
  Receipt,
  FileText,
  Settings,
} from "lucide-react";

// ADMIN NAVIGATION

const adminNavigation = [
  {
    label: "Overview",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Customers",
    path: "/admin/dashboard/customers",
    icon: Users,
  },
  {
    label: "Transactions",
    path: "/admin/dashboard/transactions",
    icon: ArrowLeftRight,
  },
  {
    label: "Analytics",
    path: "/admin/dashboard/analytics",
    icon: ChartNoAxesCombined,
  },
];

// SHARED CUSTOMER NAVIGATION

const customerNavigation = [
  {
    label: "Overview",
    path: "/dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Transactions",
    path: "/dashboard/transactions",
    icon: ArrowLeftRight,
  },
  {
    label: "Beneficiaries",
    path: "/dashboard/beneficiaries",
    icon: UsersRound,
  },
];

// BUSINESS-ONLY NAVIGATION

const businessNavigation = [
  {
    label: "Bulk Payments",
    path: "/dashboard/bulk-payments",
    icon: Layers,
  },
  {
    label: "Invoices",
    path: "/dashboard/invoices",
    icon: Receipt,
  },
  {
    label: "Analytics",
    path: "/dashboard/analytics",
    icon: ChartNoAxesCombined,
  },
];

// ADDITIONAL CUSTOMER NAVIGATION

const additionalNavigation = [
  {
    label: "Statements",
    path: "/dashboard/statements",
    icon: FileText,
  },
  {
    label: "Settings",
    path: "/dashboard/settings",
    icon: Settings,
  },
];

// GET NAVIGATION BASED ON USER ROLE

export function getNavigation(role) {
  switch (role) {
    case "admin":
      return adminNavigation;

    case "individual":
      return [
        ...customerNavigation,
        ...additionalNavigation,
      ];

    case "business":
      return [
        ...customerNavigation,
        ...businessNavigation,
        ...additionalNavigation,
      ];

    default:
      return [];
  }
}