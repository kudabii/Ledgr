import {
  House,
  Users,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Layers,
  Receipt,
  FileText,
  Settings,
  ShieldCheck,
  ClipboardList,
} from "lucide-react";

// ADMIN NAVIGATION

const adminNavigation = [
  {
    label: "Overview",
    path: "/admin/dashboard",
    icon: House,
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

// CHECKER-ONLY NAVIGATION

const checkerNavigation = [
  {
    label: "Approvals",
    path: "/admin/dashboard/approvals",
    icon: ShieldCheck,
  },
];

// SHARED ADMIN AUDIT NAVIGATION

const auditNavigation = [
  {
    label: "Audit Logs",
    path: "/admin/dashboard/audit-logs",
    icon: ClipboardList,
  },
];

// SHARED CUSTOMER NAVIGATION

const customerNavigation = [
  {
    label: "Overview",
    path: "/dashboard",
    icon: House,
    end: true,
  },
  {
    label: "Transactions",
    path: "/dashboard/transactions",
    icon: ArrowLeftRight,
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
    label: "Cash Flow",
    path: "/dashboard/cash-flow",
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

export function getNavigation(role, adminRole) {
  switch (role) {
    case "admin":
      return adminRole === "checker"
        ? [
            ...adminNavigation,
            ...checkerNavigation,
            ...auditNavigation,
          ]
        : [
            ...adminNavigation,
            ...auditNavigation,
          ];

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