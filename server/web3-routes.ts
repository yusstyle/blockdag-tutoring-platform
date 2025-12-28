import type { Express } from "express";
import { storage } from "./storage";
import { verifyWalletSignature, isValidEthereumAddress, generateNonce, createAuthMessage } from "./web3-security";
import { z } from "zod";

export function registerWeb3Routes(app: Express) {
  // Connect wallet endpoint
  app.post("/api/web3/connect", async (req, res) => {
    try {
      const { walletAddress } = req.body;

      if (!isValidEthereumAddress(walletAddress)) {
        return res.status(400).json({ message: "Invalid wallet address" });
      }

      // For MVP, return connection info
      // In production, implement getUserByWallet in storage

      // Generate nonce for wallet signing
      const nonce = generateNonce();
      res.json({
        success: true,
        walletAddress,
        nonce,
        message: "Wallet connected. Sign the message to verify ownership.",
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to connect wallet" });
    }
  });

  // Verify signature endpoint
  app.post("/api/web3/verify-signature", async (req, res) => {
    try {
      const { message, signature, walletAddress } = req.body;

      if (!isValidEthereumAddress(walletAddress)) {
        return res.status(400).json({ message: "Invalid wallet address" });
      }

      // Verify signature
      const result = verifyWalletSignature(message, signature, walletAddress);

      if (!result.isValid) {
        return res.status(401).json({ message: "Invalid signature" });
      }

      // Update user wallet verification
      const user = await storage.getUser(walletAddress);
      if (user) {
        await storage.updateUser(user.id, { isWeb3Verified: true });
      }

      res.json({
        success: true,
        verified: true,
        walletAddress,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Verification failed" });
    }
  });

  // Get wallet info endpoint
  app.get("/api/web3/wallet/:address", async (req, res) => {
    try {
      const { address } = req.params;

      if (!isValidEthereumAddress(address)) {
        return res.status(400).json({ message: "Invalid wallet address" });
      }

      // Return wallet info (user lookup would be implemented in production)
      res.json({
        walletAddress: address,
        isConnected: true,
        verified: false,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch wallet info" });
    }
  });
}

// Add to storage.ts interface
export interface Web3StorageMethods {
  getUserByWallet?(walletAddress: string): Promise<any>;
}
