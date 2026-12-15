const STORAGE_KEY = "ledgr-admin-accounts";
const LEGACY_STORAGE_KEY = "ledgr-admin-account";

const DEFAULT_ADMINS = [
  {
    id: "admin-maker-001",
    name: "Administrator",
    username: "admin",
    password: "admin123",
    email: "",
    phone: "",
    role: "admin",
    adminRole: "maker",
  },
  {
    id: "admin-checker-001",
    name: "Senior Administrator",
    username: "senioradmin",
    password: "senior123",
    email: "",
    phone: "",
    role: "admin",
    adminRole: "checker",
  },
];

// READ STORED DATA

function readStorage(key) {
  try {
    return JSON.parse(
      localStorage.getItem(key) || "null",
    );
  } catch {
    return null;
  }
}

// SAVE ADMINISTRATOR ACCOUNTS

export function saveAdminAccounts(accounts) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(accounts),
  );
}

// LOAD ADMINISTRATOR ACCOUNTS

export function loadAdminAccounts() {
  const storedAccounts = readStorage(STORAGE_KEY);

  if (Array.isArray(storedAccounts)) {
    return DEFAULT_ADMINS.map((defaultAdmin) => {
      const storedAdmin = storedAccounts.find(
        (admin) => admin.id === defaultAdmin.id,
      );

      return {
        ...defaultAdmin,
        ...storedAdmin,
        id: defaultAdmin.id,
        role: defaultAdmin.role,
        adminRole: defaultAdmin.adminRole,
      };
    });
  }

  // MIGRATE EXISTING ADMINISTRATOR ACCOUNT

  const legacyAdmin = readStorage(LEGACY_STORAGE_KEY);

  const accounts = DEFAULT_ADMINS.map((admin) => {
    if (admin.adminRole === "maker" && legacyAdmin) {
      return {
        ...admin,
        ...legacyAdmin,
        id: admin.id,
        role: admin.role,
        adminRole: admin.adminRole,
      };
    }

    return { ...admin };
  });

  saveAdminAccounts(accounts);

  return accounts;
}

// GET ADMINISTRATOR BY ID

export function getAdminById(accounts, adminId) {
  return (
    accounts.find((admin) => admin.id === adminId) ||
    null
  );
}

// GET ADMINISTRATOR BY USERNAME

export function getAdminByUsername(accounts, username) {
  const normalizedUsername = String(username ?? "")
    .trim()
    .toLowerCase();

  return (
    accounts.find(
      (admin) =>
        admin.username.trim().toLowerCase() ===
        normalizedUsername,
    ) || null
  );
}

// CREATE ADMINISTRATOR SESSION

export function createAdminSession(admin) {
  return {
    id: admin.id,
    name: admin.name,
    username: admin.username,
    email: admin.email,
    phone: admin.phone,
    role: admin.role,
    adminRole: admin.adminRole,
  };
}