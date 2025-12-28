// Mock contract module for development
console.log("🔧 Using mock smart contract (development mode)");

// Mock enums that routes.ts needs
export const UserRoleMap = {
  Student: 0,
  Tutor: 1,
  Admin: 2
};

export const SessionStatusMap = {
  Pending: 0,
  Active: 1, 
  Completed: 2,
  Cancelled: 3
};

export function getContractInstance() {
  console.warn("⚠️  Smart contract integration disabled in development");
  
  // Return a mock contract object
  return {
    // Mock functions
    tutorRegistered: () => Promise.resolve(false),
    registerTutor: () => Promise.resolve({ wait: () => Promise.resolve() }),
    createSession: () => Promise.resolve({ wait: () => Promise.resolve() }),
    completeSession: () => Promise.resolve({ wait: () => Promise.resolve() }),
    getTutorDetails: () => Promise.resolve({ 
      hourlyRate: 50, 
      rating: 0, 
      totalSessions: 0 
    }),
    getSessionDetails: () => Promise.resolve({
      tutor: "0x0000000000000000000000000000000000000000",
      student: "0x0000000000000000000000000000000000000000",
      amount: 0,
      status: 0,
      createdAt: 0
    })
  };
}

export function initializeBlockchain() {
  console.log("✅ Mock blockchain initialized (development mode)");
  return Promise.resolve(true);
}

export function isBlockchainEnabled() {
  return false; // Disabled in development
}

// Add any other exports that might be needed
export const CONTRACT_ABI = [];
export const CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000";
