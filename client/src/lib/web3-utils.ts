/**
 * Web3 Utility Functions
 * Handles encryption, signature verification, and blockchain interactions
 */

// Encrypt message for secure communication
export function encryptMessage(message: string, publicKey: string): string {
  // In production, use proper encryption like libsodium or TweetNaCl
  // For now, use base64 as placeholder
  return Buffer.from(message).toString("base64");
}

// Decrypt message
export function decryptMessage(encrypted: string, privateKey: string): string {
  try {
    return Buffer.from(encrypted, "base64").toString("utf-8");
  } catch {
    return encrypted;
  }
}

// Verify wallet signature
export function verifySignature(
  message: string,
  signature: string,
  address: string
): boolean {
  // In production, use ethers.js or web3.js for proper verification
  // ethers.verifyMessage(message, signature) === address
  return signature.startsWith("0x");
}

// Format Ethereum address
export function formatAddress(address: string): string {
  if (!address) return "";
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
}

// Check if valid Ethereum address
export function isValidEthereumAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

// Convert Wei to Ether
export function weiToEther(wei: string | number): string {
  const weiNum = typeof wei === "string" ? BigInt(wei) : BigInt(wei);
  const etherNum = Number(weiNum) / 1e18;
  return etherNum.toFixed(4);
}

// Convert Ether to Wei
export function etherToWei(ether: string | number): string {
  const etherNum = typeof ether === "string" ? parseFloat(ether) : ether;
  return (etherNum * 1e18).toFixed(0);
}

// Create transaction hash
export function createTransactionHash(
  sessionId: string,
  amount: string,
  timestamp: number
): string {
  const data = `${sessionId}${amount}${timestamp}`;
  // In production, use proper hashing
  return "0x" + Buffer.from(data).toString("hex").substring(0, 64);
}

// Validate BlockDAG network
export function isBlockDAGNetwork(chainId: number): boolean {
  // BlockDAG mainnet chainId and testnet chainIds
  const validChainIds = [1, 42, 80001]; // Add actual BlockDAG chain IDs
  return validChainIds.includes(chainId);
}

// Get network name
export function getNetworkName(chainId: number): string {
  const networks: { [key: number]: string } = {
    1: "BlockDAG Mainnet",
    42: "BlockDAG Testnet",
    80001: "BlockDAG Mumbai",
  };
  return networks[chainId] || "Unknown Network";
}

// Calculate gas fees
export function calculateGasFees(
  gasLimit: number,
  gasPrice: string
): {
  gasLimit: string;
  gasPrice: string;
  totalFee: string;
} {
  const gasPriceNum = BigInt(gasPrice);
  const totalFee = (BigInt(gasLimit) * gasPriceNum).toString();

  return {
    gasLimit: gasLimit.toString(),
    gasPrice: gasPrice,
    totalFee: totalFee,
  };
}
