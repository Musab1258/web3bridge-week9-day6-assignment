import { useWallet }        from "./hooks/useWallet";
import { useFaucetToken }   from "./hooks/useFaucetToken";
import { Header }           from "./components/Header";
import { TokenStatsPanel }  from "./components/TokenStats";
import { FaucetCard }       from "./components/FaucetCard";
import { MintCard }         from "./components/MintCard";
import { TransferCard }     from "./components/TransferCard";
import { Toast }            from "./components/Toast";
import { WalletPrompt }     from "./components/WalletPrompt";

export default function App() {
  const wallet = useWallet();

  const {
    stats, userInfo, txStatus, loading, statsLoading, isOwner,
    requestToken, mint, transfer, approve,
  } = useFaucetToken(wallet.provider, wallet.signer, wallet.account);

  return (
    <div className="app">
      <Header
        account={wallet.account}
        chainId={wallet.chainId}
        isConnecting={wallet.isConnecting}
        isWrongNetwork={wallet.isWrongNetwork}
        onConnect={wallet.connect}
        onDisconnect={wallet.disconnect}
      />

      <main className="main">
        {/* ── Token overview (always visible) ── */}
        <TokenStatsPanel
          stats={stats}
          userBalance={userInfo.balance}
          loading={statsLoading}
        />

        {/* ── Action cards ── */}
        {!wallet.account ? (
          <WalletPrompt
            onConnect={wallet.connect}
            isConnecting={wallet.isConnecting}
            error={wallet.error}
          />
        ) : wallet.isWrongNetwork ? (
          <div className="network-warning">
            <p>⚠️ Please switch to <strong>Sepolia</strong> (or a local Hardhat node) in your wallet.</p>
          </div>
        ) : (
          <div className="cards-grid">
            <FaucetCard
              symbol={stats.symbol}
              requestAmount={stats.requestAmount}
              nextRequestTime={userInfo.nextRequestTime}
              onRequest={requestToken}
              loading={loading === "requestToken"}
              connected={!!wallet.account}
            />

            <TransferCard
              symbol={stats.symbol}
              balance={userInfo.balance}
              onTransfer={transfer}
              onApprove={approve}
              loading={loading === "transfer" || loading === "approve"}
            />

            {isOwner && (
              <MintCard
                symbol={stats.symbol}
                remainingSupply={stats.remainingSupply}
                onMint={mint}
                loading={loading === "mint"}
              />
            )}
          </div>
        )}
      </main>

      {/* ── Global toast ── */}
      {txStatus && (
        <div className="toast-area">
          <Toast status={txStatus} onClose={() => {}} />
        </div>
      )}

      <footer className="footer">
        <p>FaucetToken (FCT) · ERC-20 · Sepolia Testnet</p>
        <a
          href={`https://sepolia.etherscan.io/address/${import.meta.env.VITE_CONTRACT_ADDRESS || ""}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          View on Etherscan ↗
        </a>
      </footer>
    </div>
  );
}
