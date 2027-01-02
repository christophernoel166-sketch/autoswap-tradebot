
const API_BASE = (
  import.meta.env.VITE_WALLET_INTELLIGENCE_API ||
  "http://localhost:5000"
).replace(/\/$/, "");

/**
 * Retrieve an existing saved wallet intelligence report.
 * Does not trigger a new analysis.
 */
export async function getWalletIntelligence(walletAddress) {
  if (!walletAddress) {
    throw new Error("Wallet address is required.");
  }

  const response = await fetch(
    `${API_BASE}/api/wallet-intelligence/${encodeURIComponent(walletAddress)}`
  );

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || "Failed to retrieve wallet intelligence."
    );
  }

  return data;
}

/**
 * Retrieve paginated wallet transaction history.
 */
export async function getWalletTransactions(
  walletAddress,
  page = 1,
  limit = 20
) {
  if (!walletAddress) {
    throw new Error("Wallet address is required.");
  }

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const response = await fetch(
    `${API_BASE}/api/wallet-intelligence/${encodeURIComponent(walletAddress)}/transactions?${params}`
  );

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || "Failed to retrieve wallet transactions."
    );
  }

  return data;
}
