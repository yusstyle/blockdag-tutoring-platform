import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";
import { useMetaMask } from "@/lib/use-metamask";
import { Navbar } from "@/components/navbar";
import { GraduationCap, Wallet, AlertCircle, CheckCircle2 } from "lucide-react";

export function LoginPage() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const { account, isConnected, isLoading: walletLoading, connectWallet, error: walletError } = useMetaMask();
  const [isLoading, setIsLoading] = useState(false);

  const handleWalletLogin = async () => {
    if (!account || !isConnected) {
      await connectWallet();
      return;
    }

    setIsLoading(true);
    try {
      await login(account);
      toast({
        title: "Welcome back!",
        description: "You have successfully logged in.",
      });
      setLocation("/dashboard");
    } catch (error) {
      toast({
        title: "Login failed",
        description: error instanceof Error ? error.message : "Please check your wallet",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="flex items-center justify-center px-4 py-12 sm:py-20">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto h-12 w-12 rounded-lg bg-primary flex items-center justify-center mb-4">
              <GraduationCap className="h-6 w-6 text-primary-foreground" />
            </div>
            <CardTitle className="font-display text-2xl">Welcome Back</CardTitle>
            <CardDescription>
              Sign in with your MetaMask wallet
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="rounded-lg border-2 border-dashed border-primary/30 p-6">
              <Wallet className="h-8 w-8 mx-auto text-primary mb-3" />
              <h3 className="font-semibold text-center mb-2">Connect Your Wallet</h3>
              
              {walletError && (
                <div className="flex items-center gap-2 text-destructive text-sm mb-4 bg-destructive/10 p-3 rounded-md">
                  <AlertCircle className="h-4 w-4" />
                  {walletError}
                </div>
              )}

              {isConnected && account ? (
                <div className="flex items-center gap-2 text-green-600 text-sm mb-4 bg-green-50 dark:bg-green-950 p-3 rounded-md">
                  <CheckCircle2 className="h-4 w-4" />
                  Connected: {account.slice(0, 6)}...{account.slice(-4)}
                </div>
              ) : null}

              <Button
                onClick={handleWalletLogin}
                disabled={walletLoading || isLoading}
                size="lg"
                className="w-full"
                data-testid="button-login-wallet"
              >
                <Wallet className="h-5 w-5 mr-2" />
                {isLoading ? "Logging in..." : walletLoading ? "Connecting..." : isConnected ? "Login with MetaMask" : "Connect MetaMask"}
              </Button>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              Don't have MetaMask? <a href="https://metamask.io" target="_blank" rel="noreferrer" className="text-primary hover:underline">Download it here</a>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
