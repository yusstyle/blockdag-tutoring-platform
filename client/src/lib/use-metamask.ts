import { useState, useCallback, useEffect } from "react";

interface MetaMaskContextType {
  account: string | null;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  signMessage: (message: string) => Promise<string>;
  getBalance: () => Promise<string>;
}

export function useMetaMask(): MetaMaskContextType {
  const [account, setAccount] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if MetaMask is available
  const hasMetaMask = useCallback(() => {
    return typeof window !== "undefined" && window.ethereum !== undefined;
  }, []);

  // Connect wallet
  const connectWallet = useCallback(async () => {
    if (!hasMetaMask()) {
      setError("MetaMask not installed");
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      if (accounts && accounts.length > 0) {
        setAccount(accounts[0]);
        setIsConnected(true);
        localStorage.setItem("walletAddress", accounts[0]);
      }
    } catch (err: any) {
      setError(err.message || "Failed to connect wallet");
      setIsConnected(false);
    } finally {
      setIsLoading(false);
    }
  }, [hasMetaMask]);

  // Disconnect wallet
  const disconnectWallet = useCallback(() => {
    setAccount(null);
    setIsConnected(false);
    localStorage.removeItem("walletAddress");
  }, []);

  // Sign message for authentication
  const signMessage = useCallback(
    async (message: string): Promise<string> => {
      if (!account || !hasMetaMask()) {
        throw new Error("Wallet not connected");
      }

      try {
        const signature = await window.ethereum.request({
          method: "personal_sign",
          params: [message, account],
        });

        return signature;
      } catch (err: any) {
        throw new Error(err.message || "Failed to sign message");
      }
    },
    [account, hasMetaMask]
  );

  // Get wallet balance
  const getBalance = useCallback(async (): Promise<string> => {
    if (!account || !hasMetaMask()) {
      throw new Error("Wallet not connected");
    }

    try {
      const balance = await window.ethereum.request({
        method: "eth_getBalance",
        params: [account, "latest"],
      });

      return balance;
    } catch (err: any) {
      throw new Error(err.message || "Failed to get balance");
    }
  }, [account, hasMetaMask]);

  // Load saved wallet on mount
  useEffect(() => {
    if (!hasMetaMask()) return;

    const checkConnected = async () => {
      try {
        const accounts = await window.ethereum.request({
          method: "eth_accounts",
        });

        if (accounts && accounts.length > 0) {
          setAccount(accounts[0]);
          setIsConnected(true);
        }
      } catch (err: any) {
        console.error("Failed to check connection:", err);
      }
    };

    checkConnected();

    // Listen for account changes
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (accounts: string[]) => {
        if (accounts && accounts.length > 0) {
          setAccount(accounts[0]);
          setIsConnected(true);
        } else {
          disconnectWallet();
        }
      });
    }
  }, [hasMetaMask, disconnectWallet]);

  return {
    account,
    isConnected,
    isLoading,
    error,
    connectWallet,
    disconnectWallet,
    signMessage,
    getBalance,
  };
}

// Extend window type for Ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}
