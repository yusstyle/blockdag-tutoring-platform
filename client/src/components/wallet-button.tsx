import { useMetaMask } from "@/lib/use-metamask";
import { Button } from "@/components/ui/button";
import { formatAddress } from "@/lib/web3-utils";

export function WalletButton() {
  const { account, isConnected, isLoading, connectWallet, disconnectWallet } = useMetaMask();

  if (!isConnected) {
    return (
      <Button
        onClick={connectWallet}
        disabled={isLoading}
        variant="default"
        size="sm"
        data-testid="button-connect-wallet"
      >
        {isLoading ? "Connecting..." : "Connect Wallet"}
      </Button>
    );
  }

  return (
    <Button
      onClick={disconnectWallet}
      variant="outline"
      size="sm"
      data-testid="button-disconnect-wallet"
    >
      {formatAddress(account || "")}
    </Button>
  );
}
