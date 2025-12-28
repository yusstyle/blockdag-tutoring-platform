// Dummy database module - bypasses database errors for now
console.warn("⚠️  Database functionality disabled - running in development mode");

// Create mock database objects
export const pool = {
  query: async () => ({ rows: [] }),
  connect: async () => ({ release: () => {} }),
  end: async () => {}
};

export const db = {
  // Mock drizzle functions
  select: () => ({ from: () => Promise.resolve([]) }),
  insert: () => ({ values: () => Promise.resolve({}) }),
  update: () => ({ set: () => ({ where: () => Promise.resolve({}) }) }),
  delete: () => ({ where: () => Promise.resolve({}) })
};

console.log("✅ Mock database initialized - server should start");
