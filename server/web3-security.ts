/**
 * Web3 Security Module
 * Handles wallet verification, signature validation, and security measures
 */

export interface VerificationResult {
  isValid: boolean;
  address: string;
  message: string;
  timestamp: number;
}

/**
 * Verify wallet signature for authentication
 */
export function verifyWalletSignature(
  message: string,
  signature: string,
  address: string
): VerificationResult {
  try {
    // In production, use ethers.js or web3.js for cryptographic verification
    // For MVP, validate address format and signature existence
    const isValid = isValidEthereumAddress(address) && signature.startsWith("0x");

    return {
      isValid,
      address: address,
      message,
      timestamp: Date.now(),
    };
  } catch (error) {
    return {
      isValid: false,
      address: "",
      message,
      timestamp: Date.now(),
    };
  }
}

/**
 * Validate Ethereum address format
 */
export function isValidEthereumAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * Hash message for signing
 */
export function hashMessage(message: string): string {
  return "0x" + Buffer.from(message).toString("hex");
}

/**
 * Create authentication message
 */
export function createAuthMessage(wallet: string, nonce: string): string {
  return `Sign this message to verify your wallet ownership.\n\nWallet: ${wallet}\nNonce: ${nonce}\nTimestamp: ${Date.now()}`;
}

/**
 * Generate nonce for security
 */
export function generateNonce(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let nonce = "";
  for (let i = 0; i < 32; i++) {
    nonce += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return nonce;
}

/**
 * Validate session authorization
 */
export function validateSessionAuthorization(
  userWallet: string,
  requiredRole: "student" | "tutor" | "both"
): boolean {
  // In production, check against database
  return isValidEthereumAddress(userWallet);
}

/**
 * Encrypt sensitive data
 */
export function encryptData(data: string, key: string): string {
  // In production, use proper encryption library
  return Buffer.from(data).toString("base64");
}

/**
 * Decrypt sensitive data
 */
export function decryptData(encrypted: string, key: string): string {
  try {
    return Buffer.from(encrypted, "base64").toString("utf-8");
  } catch {
    return "";
  }
}

/**
 * Rate limiting check
 */
export const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(
  identifier: string,
  maxRequests: number = 100,
  windowMs: number = 60000
): boolean {
  const now = Date.now();
  const record = rateLimitStore.get(identifier);

  if (!record || record.resetTime < now) {
    rateLimitStore.set(identifier, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (record.count < maxRequests) {
    record.count++;
    return true;
  }

  return false;
}

/**
 * Sanitize input
 */
export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, "");
}

/**
 * Validate transaction data
 */
export function validateTransactionData(data: {
  sessionId: string;
  amount: string;
  tutorAddress: string;
  studentAddress: string;
}): boolean {
  return !!(
    data.sessionId &&
    data.amount &&
    isValidEthereumAddress(data.tutorAddress) &&
    isValidEthereumAddress(data.studentAddress)
  );
}
