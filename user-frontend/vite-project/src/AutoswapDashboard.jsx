// AutoswapDashboard.jsx (final — adds Elite Analytics, pro charts, risk metrics)
import React, { useEffect, useState, useMemo } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import "@solana/wallet-adapter-react-ui/styles.css";
import MobileHeader from "./layout/MobileHeader";
import MobileTabs from "./layout/MobileTabs";
import PerformanceSummary from "./analytics/PerformanceSummary";

import AddChannel from "./channels/AddChannel";
import Subscriptions from "./channels/Subscriptions";
import TradingSettings from "./settings/TradingSettings";
import ActivePositions from "./positions/ActivePositions";
import TradeHistory from "./history/TradeHistory";
import ManualTrade from "./pages/ManualTrade";
import Sidebar from "./layout/Sidebar";
import MainPanel from "./layout/MainPanel";
import DepositModal from "./wallet/DepositModal";
import WalletWithdrawModal from "./components/wallet/WalletWithdrawModal";
import WalletBalanceCard from "./WalletBalanceCard";
import Toggle from "./ui/Toggle";
import WithdrawStatusList from "./wallet/WithdrawStatusList";
import ExecutionSettings from "./settings/ExecutionSettings";
import WalletHistoryTable from "./wallet/WalletHistoryTable";
import AIDecisionCard from "./components/AIDecisionCard";
import LiveChartMonitorCard from "./components/LiveChartMonitorCard";
import AIThinkingCard from "./components/AIThinkingCard";
import { getSocket } from "./services/socket";
import {
    AICommandCenter,
    AIBootstrap,
} from "./components/ai";


const API_BASE = (import.meta.env?.VITE_API_BASE || "http://localhost:4000").replace(/\/$/, "");

export default function AutoswapDashboard() {
  const { publicKey, connected } = useWallet();

  const [walletAddress, setWalletAddress] = useState("");
const [positions, setPositions] = useState([]);
const [notifications, setNotifications] = useState([]);
const [history, setHistory] = useState([]);
const [showTradeHistory, setShowTradeHistory] = useState(false);
const [availableChannels, setAvailableChannels] = useState([]);
const [userChannels, setUserChannels] = useState([]);
const [message, setMessage] = useState(null);const [user, setUser] = useState(null);
const [showDepositModal, setShowDepositModal] = useState(false);
const [showWithdrawModal, setShowWithdrawModal] = useState(false);
const [maxSlippagePercent, setMaxSlippagePercent] = useState(2);
const [mevProtection, setMevProtection] = useState(true);
const [onChainBalance, setOnChainBalance] = useState(0);

const [onChainBalanceUsd, setOnChainBalanceUsd] =
  useState(0);
const [showTradingSettings, setShowTradingSettings] = useState(true);

const [withdrawLoading, setWithdrawLoading] = useState(false);
const [showWithdrawStatus, setShowWithdrawStatus] = useState(false);
const [walletHistory, setWalletHistory] = useState([]);
const [withdrawals, setWithdrawals] = useState([]);
const [withdrawalsLoading, setWithdrawalsLoading] = useState(false);
const [manualTokenMint, setManualTokenMint] = useState("");
const [scanLoading, setScanLoading] = useState(false);
const [scanResult, setScanResult] = useState(null);
const [scanError, setScanError] = useState("");
const [chartEntry, setChartEntry] = useState(null);
const [chartLoading, setChartLoading] = useState(false);
const [chartError, setChartError] = useState("");
// ===================================================
// LIVE CHART WATCHES
// ===================================================
// All active USER chart watches continue monitoring
// in the background.
//
// selectedChartWatchId controls which one is currently
// displayed in the Live Chart Monitor card.
// ===================================================

const [
  activeChartWatches,
  setActiveChartWatches,
] = useState([]);

const [
  selectedChartWatchId,
  setSelectedChartWatchId,
] = useState(null);

const liveChartWatch = useMemo(() => {
  if (!selectedChartWatchId) {
    return null;
  }

  return (
    activeChartWatches.find(
      (watch) =>
        String(watch.id) ===
        String(selectedChartWatchId)
    ) || null
  );
}, [
  activeChartWatches,
  selectedChartWatchId,
]);
// ===================================================
// SCAN / ACTIVE POSITION DISPLAY MODE
// ===================================================

const [aiDisplayMode, setAiDisplayMode] = useState("position");
// "position" | "scan"
const [showChartConfirm, setShowChartConfirm] = useState(false);
const [newTokens, setNewTokens] = useState([]);
const [loadingNewTokens, setLoadingNewTokens] = useState(false);
const [showAiPanel, setShowAiPanel] = useState(false);
// =====================================================
// AI DISPLAY MODE
// =====================================================

const [aiMode, setAiMode] =
  useState("command");

const positionsValueUsd =
  positions.reduce(
    (sum, p) =>
      sum +
      (
        Number(p.tokenAmount || 0) *
        Number(p.currentPrice || 0)
      ),
    0
  );

const totalPortfolioUsd =
  Number(onChainBalanceUsd || 0) +
  positionsValueUsd;

const solPriceUsd =
  onChainBalance > 0
    ? onChainBalanceUsd / onChainBalance
    : 0;

// ================================
// CUSTOM CONDITION MODE STATE
// ================================
const [customConditionMode, setCustomConditionMode] = useState(false);

const [tokenConditions, setTokenConditions] = useState({
  market: {
    minLiquidityUsd: "",
    minMarketCapUsd: "",
    maxMarketCapUsd: "",
    minBuys5m: "",
    maxSells5m: "",
    minAgeMinutes: "",
    maxAgeMinutes: "",
  },
  holderSafety: {
    maxLargestHolderPercent: "",
    maxTop10HoldingPercent: "",
  },
  socials: {
    requireWebsite: false,
    requireTelegram: false,
    requireTwitter: false,
  },
  marketIntegrity: {
    minBuySellRatio5m: "",
    minWalletParticipationScore: "",
    minVelocitySanityScore: "",
    maxBundleSuspicionScore: "",
    allowFakeMomentum: true,
    allowArtificialVolume: true,
  },
  walletIntelligence: {
    minSmartDegenCount: "",
    maxBotDegenCount: "",
    maxRatTraderCount: "",
    minAlphaCallerCount: "",
    maxSniperWalletCount: "",
  },
  riskStructure: {
    maxBundledWalletCount: "",
    maxFundingClusterScore: "",
    maxLargestFundingCluster: "",
  },
  rugRisk: {
    maxRugRiskScore: "",
  },
});



// ================================
// LINK TELEGRAM POPUP STATE
// ================================
const [linkCode, setLinkCode] = useState(null);
const [showLinkModal, setShowLinkModal] = useState(false);
const [linkLoading, setLinkLoading] = useState(false);
const [showLinkPopup, setShowLinkPopup] = useState(false);
// ================================
// MOBILE TABS (STEP 2)
// ================================
const [mobileTab, setMobileTab] = useState("dashboard");
// "dashboard" | "manual" | "channels" | "settings"

const isTelegramLinked = !!user?.telegram?.userId;


  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [solPerTrade, setSolPerTrade] = useState(0.01);
  const [stopLoss, setStopLoss] = useState(10);
  const [trailingTrigger, setTrailingTrigger] = useState(5);
  const [trailingDistance, setTrailingDistance] = useState(3);
// Controls whether the initial trailing protection is enabled
const [useInitialTrailingProtection, setUseInitialTrailingProtection] =
  useState(true);
  const [tp1, setTp1] = useState(10);
  const [tp1Sell, setTp1Sell] = useState(25);
  const [tp2, setTp2] = useState(20);
  const [tp2Sell, setTp2Sell] = useState(35);
  const [tp3, setTp3] = useState(30);
  const [tp3Sell, setTp3Sell] = useState(40);

  const [tokenFilter, setTokenFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  /* --- SYNC WALLET ADDRESS --- */
useEffect(() => {
  if (connected && publicKey) {
    setWalletAddress(publicKey.toString());
  } else {
    setWalletAddress("");
    setUser(null);
  }
}, [connected, publicKey]);


/* --- LOAD CHANNELS (ADMIN) --- */
useEffect(() => {
  fetch(`${API_BASE}/api/admin/channels`)
    .then(r => r.json())
    .then(data => setAvailableChannels(data.channels || []))
    .catch(() => {});
}, []);

async function ensureUserExists() {
  try {
    await fetch(`${API_BASE}/api/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        walletAddress,
      }),
    });
  } catch (err) {
    console.error("Failed to ensure user exists", err);
  }
}

// ===================================================
// 🔗 LINK TELEGRAM ACCOUNT (POPUP VERSION)
// ===================================================
async function linkTelegramAccount() {
  if (!walletAddress) {
    return setMessage({
      type: "error",
      text: "Connect wallet first",
    });
  }

  // 🔒 Already linked → do nothing
  if (isTelegramLinked) return;

  try {
    const r = await fetch(`${API_BASE}/api/users/link-code`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ walletAddress }),
    });

    const data = await r.json();

    if (!r.ok) {
      return setMessage({
        type: "error",
        text: data.error || "Failed to generate link code",
      });
    }

    // ✅ Store code + open popup
    setLinkCode(data.code);
    setShowLinkPopup(true);

    // 🔁 STEP 2 — REFRESH USER AFTER LINKING
    setTimeout(() => {
      refreshUser();
    }, 1500);

  } catch (err) {
    console.error("linkTelegramAccount error:", err);
    setMessage({
      type: "error",
      text: "Telegram linking failed",
    });
  }
}
// FETCH NEW TOKENS
async function fetchNewTokens() {
  try {
    setLoadingNewTokens(true);

    const API_BASE = import.meta.env.VITE_API_BASE || "";

    const res = await fetch(`${API_BASE}/api/tokens/discover-new`);
    const data = await res.json();

    if (!res.ok || !data.ok) {
      throw new Error(data?.error || "Failed to fetch new tokens");
    }

    setNewTokens(data.tokens || []);
  } catch (err) {
    console.error("fetchNewTokens error:", err);
  } finally {
    setLoadingNewTokens(false);
  }
}

async function refreshUser() {
  if (!walletAddress) return;

  try {
    const r = await fetch(
      `${API_BASE}/api/users?walletAddress=${encodeURIComponent(walletAddress)}`
    );
    if (!r.ok) return;

    const data = await r.json();
    setUser(data.user || null);
  } catch (err) {
    console.warn("refreshUser error:", err);
  }
}
// ===================================================
// 🔒 STEP 3 — AUTO-CLOSE LINK POPUP WHEN LINKED
// ===================================================
useEffect(() => {
  if (isTelegramLinked && showLinkPopup) {
    setShowLinkPopup(false);
    setLinkCode(null);

    setMessage({
      type: "success",
      text: "Telegram account linked successfully ✅",
    });
  }
}, [isTelegramLinked]);

// USER ONCHAIN BALANCE
useEffect(() => {
  async function fetchOnChainBalance() {
    try {
      if (!user?.tradingWalletPublicKey) {
        setOnChainBalance(0);
        setOnChainBalanceUsd(0);
        return;
      }

      const r = await fetch(
        `${API_BASE}/api/onchain-balance/${encodeURIComponent(user.tradingWalletPublicKey)}`
      );

      if (!r.ok) {
        throw new Error("failed_to_fetch_onchain_balance");
      }

      const data = await r.json();

setOnChainBalance(
  Number(data.sol || 0)
);

setOnChainBalanceUsd(
  Number(data.usdValue || 0)
);
    } catch (err) {
      console.warn("Failed to fetch on-chain balance", err);
      setOnChainBalance(0);
      setOnChainBalanceUsd(0);
    }
  }

  fetchOnChainBalance();

  const interval = setInterval(fetchOnChainBalance, 10000);
  return () => clearInterval(interval);
}, [user?.tradingWalletPublicKey]);


async function fetchActiveChartWatches() {
  if (!walletAddress) return;

  try {
    const r = await fetch(
      `${API_BASE}/api/chart-watch?wallet=${encodeURIComponent(
        walletAddress
      )}`
    );

    if (!r.ok) {
      throw new Error(
        `Failed to fetch active chart watches: ${r.status}`
      );
    }

    const data = await r.json();

    if (!data?.ok) {
      throw new Error(
        data?.error || "Failed to load active chart watches"
      );
    }

   const watches = Array.isArray(data.watches)
  ? data.watches.map((watch) => ({
      ...watch,
      active: watch.status === "ACTIVE",
    }))
  : [];

    setActiveChartWatches(watches);

    if (watches.length > 0) {
      setSelectedChartWatchId((currentId) => {
        const stillExists = watches.some(
          (watch) =>
            String(watch.id) === String(currentId)
        );

        return stillExists
          ? currentId
          : watches[0].id;
      });
    } else {
      setSelectedChartWatchId(null);
    }

  } catch (err) {
    console.warn(
      "fetchActiveChartWatches error:",
      err
    );

    setActiveChartWatches([]);
    setSelectedChartWatchId(null);
  }
}


/* --- LOAD USER DATA WHEN WALLET CHANGES --- */
useEffect(() => {
  if (!walletAddress) return;

  fetchUserSettings();
  refreshUser();
  fetchWalletHistory();
  ensureUserExists();
  fetchUserChannels();
  fetchPositions();
  fetchNotifications();
  fetchHistory();
  fetchActiveChartWatches();
}, [walletAddress]);


useEffect(() => {
  if (!user?.walletAddress) return;

  fetchNotifications();
}, [user?.walletAddress]);

/* --- AUTO-REFRESH CHANNEL STATUS --- */
useEffect(() => {
  if (!walletAddress) return;

  const interval = setInterval(() => {
    fetchUserChannels();
  }, 8000);

  return () => clearInterval(interval);
}, [walletAddress]);

// fetch on-chain balance

useEffect(() => {
  const timer = setInterval(
    fetchNotifications,
    5000
  );

  return () =>
    clearInterval(timer);
}, [user]);

// ===================================================
// LIVE SOCKET NOTIFICATIONS
// ===================================================

useEffect(() => {

  if (!walletAddress) {
    return;
  }

  const socket = getSocket();

  if (!socket) {
    return;
  }

  const onNotification = (notification) => {

    // Ignore notifications for other wallets
    if (
      notification.walletAddress !==
      walletAddress
    ) {
      return;
    }

    setNotifications((previous) => {

      // Prevent duplicates
      const exists = previous.some(
        (n) => n._id === notification._id
      );

      if (exists) {
        return previous;
      }

      return [
        notification,
        ...previous,
      ];

    });

  };

  socket.on(
    "notification",
    onNotification
  );

  return () => {

    socket.off(
      "notification",
      onNotification
    );

  };

}, [walletAddress]);

// ===================================================
// 📡 LIVE CHART WATCH UPDATES
// ===================================================
// Receives fresh chart analysis from the backend
// worker every time the active watch is re-evaluated.
// ===================================================

useEffect(() => {

  if (!walletAddress) {
    return;
  }

  const socket = getSocket();

  if (!socket) {
    return;
  }

const onChartWatchUpdate = (payload) => {

  if (!payload) {
    return;
  }

  // ================================================
  // BACKEND PAYLOAD STRUCTURE
  // ================================================

  const incomingWatch =
    payload.watch || null;

  const incomingWatchId =
    incomingWatch?.id ||
    incomingWatch?._id ||
    payload.watchId ||
    null;

  if (!incomingWatchId) {
    return;
  }

  const incomingWallet =
    incomingWatch?.walletAddress ||
    payload.walletAddress ||
    null;

  // ================================================
  // IGNORE OTHER WALLETS
  // ================================================

  if (
    incomingWallet &&
    incomingWallet !== walletAddress
  ) {
    return;
  }

  console.log(
    "📡 LIVE CHART WATCH UPDATE:",
    {
      watchId: incomingWatchId,
      symbol:
        incomingWatch?.symbol ||
        incomingWatch?.mintAddress,
      status:
        incomingWatch?.status ||
        payload.status ||
        null,
      currentAction:
        payload.currentAction ||
        incomingWatch?.currentAction ||
        null,
    }
  );

  // ================================================
  // DETERMINE WATCH STATUS
  // ================================================

  const incomingStatus =
    incomingWatch?.status ||
    payload.status ||
    "ACTIVE";

  // ================================================
  // BUILD UPDATED WATCH
  // ================================================

  const updatedWatch = {

    ...(incomingWatch || {}),

    // ==============================================
    // NORMALIZED WATCH ID
    // ==============================================

id:
  incomingWatchId,
// READ-ONLY VOLUME MONITOR DATA
  volumeSnapshot:
    payload.volumeSnapshot ??
    incomingWatch?.volumeSnapshot ??
    null,

    // ==============================================
    // LATEST CHART ANALYSIS
    // ==============================================

    chartEntry:
      payload.analysis ||
      incomingWatch?.chartEntry ||
      null,

    // ==============================================
    // ACTION STATE
    // ==============================================

    currentAction:
      payload.currentAction ||
      incomingWatch?.currentAction ||
      null,

    previousAction:
      payload.previousAction ||
      incomingWatch?.previousAction ||
      null,

    // ==============================================
    // EVENT
    // ==============================================

    event:
      payload.event ||
      null,

    // ==============================================
    // ACTION CHANGE FLAG
    // ==============================================

    changed:
      Boolean(
        payload.changed
      ),

    // ==============================================
    // WATCH STATUS
    // ==============================================

    status:
      incomingStatus,

    // ==============================================
    // ACTIVE STATE
    // ==============================================

    active:
      incomingStatus === "ACTIVE",

    // ==============================================
    // LAST UPDATE
    // ==============================================

    updatedAt:
      payload.updatedAt ||
      new Date(),
  };

  // ================================================
  // UPDATE ONLY THIS WATCH
  //
  // Other active watches remain untouched.
  // ================================================

  setActiveChartWatches(
    (previous) => {

      const index =
  previous.findIndex(
    (watch) =>
      String(watch.id) ===
      String(incomingWatchId)
  );
      // ----------------------------------------------
      // WATCH ALREADY EXISTS
      // ----------------------------------------------

      if (index !== -1) {

        // Watch is no longer active.
        // Remove it from active background watches.

        if (
          incomingStatus !== "ACTIVE"
        ) {
          return previous.filter(
            (_, i) => i !== index
          );
        }

        const updated =
          [...previous];

        updated[index] = {
          ...updated[index],
          ...updatedWatch,
        };

        return updated;
      }

      // ----------------------------------------------
      // NEW ACTIVE WATCH
      // ----------------------------------------------

      if (
        incomingStatus === "ACTIVE"
      ) {
        return [
          ...previous,
          updatedWatch,
        ];
      }

      return previous;
    }
  );
};

// ================================================
// LISTEN FOR BACKEND WATCH UPDATES
// ================================================

socket.on(
  "chart_watch_update",
  onChartWatchUpdate
);

// ================================================
// CLEANUP
// ================================================

return () => {

  socket.off(
    "chart_watch_update",
    onChartWatchUpdate
  );

};

}, [walletAddress]);


// FETCH NEW TOKENS

// FETCH NEW TOKENS
useEffect(() => {
  fetchNewTokens();

  const interval = setInterval(fetchNewTokens, 30000);

  return () => clearInterval(interval);
}, []);

useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const tokenFromUrl = params.get("token");
const scanMode = params.get("mode") || "default";

  if (
    tokenFromUrl &&
    connected &&
    publicKey &&
    walletAddress
  ) {
    setManualTokenMint(tokenFromUrl);

    setTimeout(async () => {
      try {
        setScanLoading(true);
        setScanError("");
        setScanResult(null);




        const API_BASE = import.meta.env.VITE_API_BASE || "";

        const endpoint =
  scanMode === "custom"
    ? `${API_BASE}/api/tokens/scan-custom-mode`
    : `${API_BASE}/api/tokens/scan`;

const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            tokenMint: tokenFromUrl,
            walletAddress,
          }),
        });

        const data = await response.json();

        if (!response.ok || !data.ok) {
          throw new Error(data?.error || "Scan failed");
        }

        setScanResult(data);
      } catch (err) {
        console.error(err);
        setScanError(err.message || "Failed to scan token");
      } finally {
        setScanLoading(false);
      }
    }, 300);
  }
}, [connected, publicKey, walletAddress]);


// ===================================================
// 🔄 SCAN RESULT → ACTIVE POSITION INTELLIGENCE
// ===================================================

useEffect(() => {
  if (!scanResult) return;

  // Keep scan result visible
  setAiDisplayMode("scan");

  // Give the user time to read the scan result
  const timer = setTimeout(() => {
    // If there is an active position,
    // return to Active Position Intelligence.
    if (positions.length > 0) {
      setAiDisplayMode("position");
    }

    // If there is NO active position,
    // remain on the scan result.
  }, 8000);

  return () => clearTimeout(timer);
}, [scanResult, chartEntry, positions.length]);

// ===================================================
// 🔄 STEP 4.1 — AUTO-REFRESH USER WHILE LINK POPUP OPEN
// ===================================================
useEffect(() => {
  if (!showLinkPopup || !walletAddress) return;

  const interval = setInterval(() => {
    refreshUser(); // checks if telegram.userId now exists
  }, 3000); // every 3 seconds

  return () => clearInterval(interval);
}, [showLinkPopup, walletAddress]);
// ===================================================
// ⏱️ STEP 4.3 — LINK TIMEOUT REMINDER
// ===================================================
useEffect(() => {
  if (!showLinkPopup) return;

  const timer = setTimeout(() => {
    setMessage({
      type: "info",
      text: "After sending the command in Telegram, return here to continue.",
    });
  }, 40000); // 50 seconds

  return () => clearTimeout(timer);
}, [showLinkPopup]);




// ===================================================
// 🔄 A6 — AUTO REFRESH (BALANCE, POSITIONS, HISTORY)
// ===================================================
useEffect(() => {
  if (!walletAddress) return;

  // initial sync
  refreshUser();
  fetchPositions();
  fetchHistory();

  const userInterval = setInterval(() => {
    refreshUser(); // balance, locked, tradingEnabled
  }, 5000);

  const positionsInterval = setInterval(() => {
    fetchPositions();
  }, 7000);

  const historyInterval = setInterval(() => {
    fetchHistory();
  }, 15000);

  return () => {
    clearInterval(userInterval);
    clearInterval(positionsInterval);
    clearInterval(historyInterval);
  };
}, [walletAddress]);


useEffect(() => {
  if (!walletAddress) return;

  fetchWithdrawals();

  const interval = setInterval(fetchWithdrawals, 7000);
  return () => clearInterval(interval);
}, [walletAddress]);



  /* --- FETCH SETTINGS --- */
async function fetchUserSettings() {
  try {
    const r = await fetch(
      `${API_BASE}/api/users?walletAddress=${encodeURIComponent(walletAddress)}`
    );
    if (!r.ok) return;

    const data = await r.json();
    const u = data.user || data;

    setSolPerTrade(u.solPerTrade ?? solPerTrade);
    setStopLoss(u.stopLoss ?? stopLoss);
    setTrailingTrigger(u.trailingTrigger ?? trailingTrigger);
    setTrailingDistance(u.trailingDistance ?? trailingDistance);
setUseInitialTrailingProtection(
  u.useInitialTrailingProtection ?? true
);
    setTp1(u.tp1 ?? tp1);
    setTp1Sell(u.tp1SellPercent ?? tp1Sell);
    setTp2(u.tp2 ?? tp2);
    setTp2Sell(u.tp2SellPercent ?? tp2Sell);
    setTp3(u.tp3 ?? tp3);
    setTp3Sell(u.tp3SellPercent ?? tp3Sell);
    setMaxSlippagePercent(u.maxSlippagePercent ?? 2);
    setMevProtection(u.mevProtection ?? true);

    // ✅ NEW
    setCustomConditionMode(Boolean(u.customConditionMode));

    setTokenConditions({
      market: {
        minLiquidityUsd: u.tokenConditions?.market?.minLiquidityUsd ?? "",
        minMarketCapUsd: u.tokenConditions?.market?.minMarketCapUsd ?? "",
        maxMarketCapUsd: u.tokenConditions?.market?.maxMarketCapUsd ?? "",
        minBuys5m: u.tokenConditions?.market?.minBuys5m ?? "",
        maxSells5m: u.tokenConditions?.market?.maxSells5m ?? "",
        minAgeMinutes: u.tokenConditions?.market?.minAgeMinutes ?? "",
        maxAgeMinutes: u.tokenConditions?.market?.maxAgeMinutes ?? "",
      },
      holderSafety: {
        maxLargestHolderPercent:
          u.tokenConditions?.holderSafety?.maxLargestHolderPercent ?? "",
        maxTop10HoldingPercent:
          u.tokenConditions?.holderSafety?.maxTop10HoldingPercent ?? "",
      },
      socials: {
        requireWebsite: Boolean(u.tokenConditions?.socials?.requireWebsite),
        requireTelegram: Boolean(u.tokenConditions?.socials?.requireTelegram),
        requireTwitter: Boolean(u.tokenConditions?.socials?.requireTwitter),
      },
      marketIntegrity: {
        minBuySellRatio5m:
          u.tokenConditions?.marketIntegrity?.minBuySellRatio5m ?? "",
        minWalletParticipationScore:
          u.tokenConditions?.marketIntegrity?.minWalletParticipationScore ?? "",
        minVelocitySanityScore:
          u.tokenConditions?.marketIntegrity?.minVelocitySanityScore ?? "",
        maxBundleSuspicionScore:
          u.tokenConditions?.marketIntegrity?.maxBundleSuspicionScore ?? "",
        allowFakeMomentum:
          u.tokenConditions?.marketIntegrity?.allowFakeMomentum ?? true,
        allowArtificialVolume:
          u.tokenConditions?.marketIntegrity?.allowArtificialVolume ?? true,
      },
      walletIntelligence: {
        minSmartDegenCount:
          u.tokenConditions?.walletIntelligence?.minSmartDegenCount ?? "",
        maxBotDegenCount:
          u.tokenConditions?.walletIntelligence?.maxBotDegenCount ?? "",
        maxRatTraderCount:
          u.tokenConditions?.walletIntelligence?.maxRatTraderCount ?? "",
        minAlphaCallerCount:
          u.tokenConditions?.walletIntelligence?.minAlphaCallerCount ?? "",
        maxSniperWalletCount:
          u.tokenConditions?.walletIntelligence?.maxSniperWalletCount ?? "",
      },
      riskStructure: {
        maxBundledWalletCount:
          u.tokenConditions?.riskStructure?.maxBundledWalletCount ?? "",
        maxFundingClusterScore:
          u.tokenConditions?.riskStructure?.maxFundingClusterScore ?? "",
        maxLargestFundingCluster:
          u.tokenConditions?.riskStructure?.maxLargestFundingCluster ?? "",
      },
      rugRisk: {
        maxRugRiskScore: u.tokenConditions?.rugRisk?.maxRugRiskScore ?? "",
      },
    });
  } catch (err) {
    console.warn("fetchUserSettings error:", err);
  }
}

async function scanManualToken() {
  try {

    // AI enters thinking mode immediately
    setAiMode("thinking");
setAiDisplayMode("scan");
    setScanLoading(true);
    setScanError("");
    setScanResult(null);
    setChartEntry(null);
    setChartError("");
    setChartLoading(false);

    if (!walletAddress) {
      throw new Error("Connect wallet first");
    }

    if (!manualTokenMint.trim()) {
      throw new Error("Token contract address is required");
    }

    const endpoint = customConditionMode
  ? `${API_BASE}/api/tokens/scan-custom-mode`
  : `${API_BASE}/api/tokens/scan`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        walletAddress,
        tokenMint: manualTokenMint.trim(),
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.ok) {
      throw new Error(data?.error || "Failed to scan token");
    }

    setScanResult(data);
if (data.ai) {

    setAiMode("decision");

} else {

    setAiMode("command");

}


  } catch (err) {
    setScanError(err.message || "Failed to scan token");
  } finally {
    setScanLoading(false);
  }
}

async function handleChartAnalysis() {
  try {
setAiMode("thinking");
    setChartLoading(true);
    setChartError("");
    setChartEntry(null);

    if (!walletAddress) {
      throw new Error("Connect wallet first");
    }

    if (!scanResult?.token?.mintAddress) {
      throw new Error("Scan a token first");
    }

    const res = await fetch(`${API_BASE}/api/tokens/chart-analysis`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
  walletAddress,
  tokenMint: scanResult.token.mintAddress,
  pairAddress: scanResult.pairAddress,
}),
    });

    const data = await res.json();

    if (!res.ok || !data.ok) {
  throw new Error(
    data?.message || data?.error || "Chart analysis failed"
  );
}

setChartEntry(data.chartEntry || null);

if (data.monitoring?.active) {

  const newWatch = {
    ...data.monitoring,
    chartEntry:
      data.chartEntry || null,
  };

  const newWatchId =
  newWatch.id ||
  newWatch._id;

if (newWatchId) {

  setActiveChartWatches(
    (previous) => {

      const index =
        previous.findIndex(
          (watch) =>
            String(watch.id) ===
            String(newWatchId)
        );

      // ==========================================
      // NEW WATCH
      // ==========================================

      if (index === -1) {

        return [
          ...previous,
          {
            ...newWatch,
            id: newWatchId,
          },
        ];
      }

      // ==========================================
      // EXISTING WATCH
      // ==========================================

      const updated =
        [...previous];

      updated[index] = {
        ...updated[index],
        ...newWatch,
        id: newWatchId,
      };

      return updated;
    }
  );

  // ==========================================
  // DISPLAY THE NEWLY ANALYZED WATCH
  // ==========================================

  setSelectedChartWatchId(
    newWatchId
  );
}

} else {

  // Do NOT clear existing background watches.
  //
  // Existing watches must continue monitoring
  // even if this analysis does not create a
  // new active watch.

}

if (data.chartEntry) {
  setAiMode("decision");

  // Show the temporary chart result for 40 seconds
  setTimeout(() => {
    setChartEntry(null);
  }, 40000);

} else {
  setAiMode("command");
}

  } catch (err) {
    setChartError(err.message || "Chart analysis failed");
  } finally {
    setChartLoading(false);
  }
}

async function fetchNotifications() {
  try {
console.log(
  "Fetching notifications for:",
  user?.walletAddress
);

    if (!user?.walletAddress) {
      return;
    }

    const r = await fetch(
      `${API_BASE}/api/notifications/${user.walletAddress}`
    );

    const data = await r.json();

    console.log(
      "NOTIFICATIONS RECEIVED",
      data.notifications
    );

    setNotifications(
      data.notifications || []
    );
  } catch (err) {
    console.error(
      "Failed to load notifications",
      err
    );
  }
}

/* --- FETCH USER CHANNEL SUBSCRIPTIONS (STEP 5.5) --- */
async function fetchUserChannels() {
  try {
    const r = await fetch(
      `${API_BASE}/api/users?walletAddress=${encodeURIComponent(walletAddress)}`
    );

    if (!r.ok) return;

    const data = await r.json();
    const u = data.user || data;

    // Normalize subscriptions (important for badges & buttons)
    const normalized = (u.subscribedChannels || []).map((c) => ({
      channelId: String(c.channelId),
      enabled: Boolean(c.enabled),
      status: c.status || "approved", // backward compatibility
      requestedAt: c.requestedAt,
      approvedAt: c.approvedAt,
    }));

    setUserChannels(normalized);
  } catch (err) {
    console.warn("fetchUserChannels error:", err);
  }
}



  /* --- FETCH POSITIONS --- */
  async function fetchPositions() {
    setLoading(true);
    try {
      const r = await fetch(`${API_BASE}/api/active-positions/${encodeURIComponent(walletAddress)}`);
      const data = await r.json();
      setPositions(data.positions || []);
    } catch (err) {
      console.warn("fetchPositions error:", err);
      setPositions([]);
    }
    setLoading(false);
  }

  /* --- FETCH HISTORY --- */
  async function fetchHistory() {
    setHistoryLoading(true);
    try {
      const r = await fetch(`${API_BASE}/api/trades/history/${encodeURIComponent(walletAddress)}`);
      const data = await r.json();
      setHistory(data.trades || data.records || (Array.isArray(data) ? data : []));
    } catch (err) {
      console.warn("fetchHistory error:", err);
      setHistory([]);
    }
    setHistoryLoading(false);
  }

/* --- CHANNEL TOGGLE (USER_TOGGLE) --- */
async function toggleChannel(channelId, enabled) {
  if (!walletAddress) {
    return setMessage({ type: "error", text: "Connect wallet first" });
  }

  try {
    await fetch(`${API_BASE}/api/channels/link`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        walletAddress,
        channelId,
        enabled,
      }),
    });

 await fetchUserChannels();
    setMessage({
      type: "success",
      text: enabled ? "Channel enabled" : "Channel disabled",
    });
  } catch (err) {
    console.warn("toggleChannel error:", err);
    setMessage({ type: "error", text: "Channel update failed" });
  }
}

function isChannelEnabled(channelId) {
  return userChannels.some(
    (c) => c.channelId === channelId && c.enabled === true
  );
}



// ================================
// CHANNEL STATUS HELPERS (STEP 5)
// ================================

// get full subscription object for a channel
function getChannelSub(channelId) {
  return userChannels.find(c => c.channelId === channelId);
}

// return status label + color
function getChannelStatusBadge(channelId) {
  const sub = getChannelSub(channelId);
  if (!sub) return { label: "Not subscribed", color: "gray" };

  if (sub.status === "pending") {
    return { label: "Pending approval", color: "yellow" };
  }
  if (sub.status === "rejected") {
    return { label: "Rejected", color: "red" };
  }
  if (sub.status === "approved") {
    return { label: "Approved", color: "green" };
  }

  return { label: "Unknown", color: "gray" };
}

// whether enable button should be disabled
function isEnableDisabled(channelId) {
  const sub = getChannelSub(channelId);
  if (!sub) return false;
  return sub.status !== "approved";
}
// whether user can re-request approval
function canReRequest(channelId) {
  const sub = getChannelSub(channelId);
  return sub && sub.status === "rejected";
}



async function toggleTrading(enabled) {
  if (!walletAddress) {
    return setMessage({
      type: "error",
      text: "Connect wallet first",
    });
  }

  try {
    const r = await fetch(`${API_BASE}/api/users/toggle-trading`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        walletAddress,
        enabled,
      }),
    });

    if (!r.ok) {
      throw new Error("toggle failed");
    }

    // refresh user so balance + tradingEnabled sync
    await refreshUser();

    setMessage({
      type: "success",
      text: enabled
        ? "Trading enabled"
        : "Trading disabled",
    });
  } catch (err) {
    console.warn("toggleTrading error:", err);
    setMessage({
      type: "error",
      text: "Failed to update trading status",
    });
  }
}


async function submitWithdraw(amountSol) {
  if (!walletAddress) return;

  try {
    setWithdrawLoading(true);

    const r = await fetch(`${API_BASE}/api/withdraw`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        walletAddress,
        amountSol,
      }),
    });

    const data = await r.json();

    if (!r.ok) {
      throw new Error(data?.error || "withdraw_failed");
    }

    setShowWithdrawModal(false);
    await refreshUser();

    setMessage({
      type: "success",
      text: "Withdrawal submitted successfully",
    });
  } catch (err) {
    setMessage({
      type: "error",
      text: err.message || "Withdrawal failed",
    });
  } finally {
    setWithdrawLoading(false);
  }
}

async function fetchWalletHistory() {
  if (!walletAddress) return;

  try {
    const r = await fetch(
      `${API_BASE}/api/wallet/history?walletAddress=${encodeURIComponent(walletAddress)}`
    );
    const data = await r.json();
    setWalletHistory(data.records || []);
  } catch (err) {
    console.warn("wallet history fetch failed", err);
  }
}

async function fetchWithdrawals() {
  if (!walletAddress) return;

  try {
    setWithdrawalsLoading(true);

    const r = await fetch(
      `${API_BASE}/api/user/withdrawals?walletAddress=${encodeURIComponent(walletAddress)}`
    );

    if (!r.ok) return;

    const data = await r.json();
    setWithdrawals(data.withdrawals || []);
  } catch (err) {
    console.warn("fetchWithdrawals error:", err);
  } finally {
    setWithdrawalsLoading(false);
  }
}


 /* --- SAVE SETTINGS --- */
async function saveSettings() {
  try {
    await fetch(`${API_BASE}/api/users/update-settings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        walletAddress,
        solPerTrade,
        stopLoss,
        trailingTrigger,
        trailingDistance,
       useInitialTrailingProtection,

        tp1,
        tp1SellPercent: tp1Sell,
        tp2,
        tp2SellPercent: tp2Sell,
        tp3,
        tp3SellPercent: tp3Sell,
        maxSlippagePercent,
        mevProtection,

        // ✅ NEW
        customConditionMode,
        tokenConditions,
      }),
    });

    setMessage({ type: "success", text: "Settings saved" });

setTimeout(() => {
  setMessage(null);
}, 2500);
    fetchUserSettings();
    refreshUser();
  } catch (err) {
    console.warn("saveSettings error:", err);
    setMessage({ type: "error", text: "Failed to save settings" });
  }
}

  /* --- Manual sells --- */
async function manualSell(mint, percent = 100) {
  if (!walletAddress || !mint) {
    return setMessage({
      type: "error",
      text: "Wallet or token missing",
    });
  }

  const label = percent === 100 ? "Sell ALL" : `Sell ${percent}%`;
  if (!confirm(`${label} of ${mint}?`)) return;

  try {
    const r = await fetch(`${API_BASE}/api/manual-sell`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        walletAddress,
        mint,
        percent,
      }),
    });

    const data = await r.json().catch(() => ({}));

    if (!r.ok) {
      throw new Error(data?.error || "Manual sell failed");
    }

    setMessage({
      type: "success",
      text:
        percent === 100
          ? "Sell all queued successfully"
          : `Sell ${percent}% queued successfully`,
    });
  } catch (err) {
    console.warn("manualSell error:", err);
    setMessage({
      type: "error",
      text: err.message || "Manual sell failed",
    });
  }

  fetchPositions();
  fetchHistory();
}

// ===================================================
// 🟢 AI / MANUAL BUY
// ===================================================
async function handleManualBuy() {
  try {
    if (!walletAddress || !scanResult?.token?.mintAddress) {
      alert("Wallet or token is missing");
      return;
    }

    const res = await fetch(`${API_BASE}/api/tokens/manual-buy`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        walletAddress,
        tokenMint: scanResult.token.mintAddress,
        source: "manual_dashboard",
        scanResult: {
          evaluation: scanResult.evaluation,
          expiresAt: scanResult.expiresAt,
          scannedAt: scanResult.scannedAt,
        },
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.ok) {
      throw new Error(
        data?.error || "Failed to queue manual buy"
      );
    }

    setMessage({
      type: "success",
      text: "Trade submitted successfully",
    });

  } catch (err) {
    console.error("handleManualBuy error:", err);

    setMessage({
      type: "error",
      text: err.message || "Manual buy failed",
    });
  }
}


async function manualSellAll() {
  if (!confirm("Sell ALL positions?")) return;

  try {
    await fetch(`${API_BASE}/api/manual-sell-all`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ walletAddress }),
    });

    setMessage({
      type: "success",
      text: "Sell all positions queued successfully",
    });
  } catch (err) {
    console.warn("manualSellAll error:", err);
    setMessage({
      type: "error",
      text: "Sell all positions failed",
    });
  }

  fetchPositions();
  fetchHistory();
}
  

  // ================================
// SUBSCRIBE CHANNEL (DB ONLY)
// ================================
async function subscribeChannel(ch) {
  if (!walletAddress) {
    return setMessage({ type: "error", text: "Connect wallet first" });
  }

  try {
    const r = await fetch(`${API_BASE}/api/users/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        walletAddress,
        channelId: ch,
      }),
    });

    if (!r.ok) {
      throw new Error("Subscribe failed");
    }

    await fetchUserChannels();

    setMessage({
      type: "success",
      text: "Request sent. Waiting for channel owner approval.",
    });
  } catch (err) {
    console.warn("subscribeChannel error:", err);
    setMessage({
      type: "error",
      text: "Failed to request channel access",
    });
  }
}

// ================================
// RE-REQUEST AFTER REJECTION
// ================================
async function reRequestChannel(channelId) {
  if (!walletAddress) {
    return setMessage({ type: "error", text: "Connect wallet first" });
  }

  try {
    const r = await fetch(`${API_BASE}/api/users/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        walletAddress,
        channelId,
      }),
    });

    if (!r.ok) {
      throw new Error("re-request failed");
    }

    await fetchUserChannels();

    setMessage({
      type: "success",
      text: "Re-request sent. Waiting for approval.",
    });
  } catch (err) {
    console.warn("reRequestChannel error:", err);
    setMessage({
      type: "error",
      text: "Failed to re-request channel",
    });
  }
}


  /* === ANALYTICS: filters, returns, metrics === */
  const filteredHistory = useMemo(() => {
    if (!Array.isArray(history)) return [];
    return history.filter(h => {
      const tokenOK = tokenFilter ? (h.tokenMint === tokenFilter || h.mint === tokenFilter) : true;
      const date = h.createdAt ? new Date(h.createdAt) : new Date();
      const fromOK = dateFrom ? date >= new Date(dateFrom) : true;
      const toOK = dateTo ? date <= new Date(dateTo) : true;
      return tokenOK && fromOK && toOK;
    });
  }, [history, tokenFilter, dateFrom, dateTo]);

 // ===================================================
// AUTHORITATIVE TRADE PNL
// ===================================================
// Use backend execution-based P/L.
// Do NOT reconstruct P/L from entry/exit prices.
//
// pnlSol = actual SOL received - actual SOL spent
// pnlPercent = execution-based percentage from backend
// ===================================================
const tradesWithPnl = useMemo(() => {
  return filteredHistory.map((t) => {
    const entry = Number(t.entryPrice || t.entry || 0);
    const exit = Number(t.exitPrice || t.exit || 0);

    const size = Number(
      t.amountSol ||
      t.solAmount ||
      t.amount ||
      0
    );

    // ✅ AUTHORITATIVE REALIZED SOL P/L
    const pnl = Number.isFinite(Number(t.pnlSol))
      ? Number(t.pnlSol)
      : 0;

    // ✅ AUTHORITATIVE RETURN %
    // Prefer backend pnlPercent.
    // Fall back to price return only for old records.
    const ret = Number.isFinite(Number(t.pnlPercent))
      ? Number(t.pnlPercent) / 100
      : entry > 0
        ? (exit - entry) / entry
        : 0;

    return {
      ...t,
      entry,
      exit,
      size,
      pnl,
      ret,
    };
  });
}, [filteredHistory]);

  // risk and performance metrics
  const metrics = useMemo(() => {
    const list = tradesWithPnl;
    if (!list.length) {
      return {
        totalPnl: 0,
        trades: 0,
        winRate: 0,
        avgWin: 0,
        avgLoss: 0,
        profitFactor: 0,
        expectancy: 0,
        sharpe: 0,
        sortino: 0,
        maxDrawdown: 0,
        avgDrawdown: 0,
        riskOfRuin: 0,
        pnlSeries: [],
      };
    }

    const pnlSeries = list.map(t => t.pnl);
    const returns = list.map(t => t.ret);
    const wins = pnlSeries.filter(x => x > 0);
    const losses = pnlSeries.filter(x => x < 0);
    const sumWins = wins.reduce((a, b) => a + b, 0);
    const sumLosses = losses.reduce((a, b) => a + b, 0); // negative
    const avgWin = wins.length ? sumWins / wins.length : 0;
    const avgLoss = losses.length ? sumLosses / losses.length : 0; // negative value
    const profitFactor = sumLosses === 0 ? (sumWins > 0 ? Infinity : 0) : Math.abs(sumWins / sumLosses);

    // expectancy: (W% * avgWin + L% * avgLoss) / |avgLoss|? We'll use: (W% * avgWin + L% * avgLoss) / avgRiskUnit
    const W = list.filter(t => t.pnl > 0).length / list.length;
    const L = list.filter(t => t.pnl <= 0).length / list.length;
    const expectancy = (W * avgWin + L * (avgLoss || 0));

    // sharpe (sample): mean(return)/std(return) * sqrt(N) (annualization not strict here)
    const meanRet = returns.reduce((a, b) => a + b, 0) / returns.length || 0;
    const stdRet = Math.sqrt(returns.reduce((a, b) => a + Math.pow(b - meanRet, 2), 0) / Math.max(1, returns.length - 1));
    const sharpe = stdRet === 0 ? 0 : (meanRet / stdRet) * Math.sqrt(252); // rough annualization

    // sortino: use downside std (returns < 0)
    const downside = returns.filter(r => r < 0);
    const meanDown = downside.length ? downside.reduce((a,b) => a + Math.pow(b,2), 0) / downside.length : 0;
    const sortino = meanDown === 0 ? 0 : (meanRet / Math.sqrt(meanDown)) * Math.sqrt(252);

    // drawdown calculations on cumulative pnl
    let running = 0;
    let peak = -Infinity;
    let maxDrawdown = 0;
    let drawdowns = [];
    let currentDrawdownStart = null;
    let currentPeak = 0;
    const cumulative = [];

    for (let i = 0; i < pnlSeries.length; i++) {
      running += pnlSeries[i];
      cumulative.push(running);
      if (running > peak) {
        peak = running;
        currentPeak = peak;
        if (currentDrawdownStart !== null) {
          // close previous drawdown
          const dd = currentPeak - running;
          drawdowns.push(dd);
          currentDrawdownStart = null;
        }
      } else {
        const dd = peak - running;
        if (dd > maxDrawdown) maxDrawdown = dd;
        if (currentDrawdownStart === null) currentDrawdownStart = i;
      }
    }
    // average drawdown
    const avgDrawdown = drawdowns.length ? drawdowns.reduce((a,b)=>a+b,0) / drawdowns.length : maxDrawdown;

    // Simple Risk of Ruin (approx): assuming fixed fractional sizing we don't have that.
    // We'll estimate a very rough RoR using Kelly-ish idea: if expectancy<=0, RoR=1 else small.
    // This is only a heuristic displayed to user.
    const riskOfRuin = expectancy <= 0 ? 1 : Math.exp(-expectancy * list.length / Math.max(1, Math.sqrt(returns.length)));

    return {
      totalPnl: pnlSeries.reduce((a,b)=>a+b,0),
      trades: list.length,
      winRate: (W * 100),
      avgWin,
      avgLoss,
      profitFactor,
      expectancy,
      sharpe,
      sortino,
      maxDrawdown,
      avgDrawdown,
      riskOfRuin,
      pnlSeries: cumulative,
      returns,
    };
  }, [tradesWithPnl]);

  const totalPnl = (metrics.totalPnl || 0).toFixed(6);

  /* === helper: scalable SVG path for cumulative line chart === */
  function renderCumulativePath(series, width = 760, height = 120, padding = 8) {
    if (!series || !series.length) return null;
    const max = Math.max(...series, 0);
    const min = Math.min(...series, 0);
    const range = max - min || 1;
    const stepX = (width - 2*padding) / Math.max(1, series.length - 1);
    const points = series.map((v, i) => {
      const x = padding + i * stepX;
      // invert y: larger values -> smaller y
      const y = padding + ( (max - v) / range ) * (height - 2*padding);
      return `${x},${y}`;
    });
    return points.join(" ");
  }

  /* === histogram helper for distribution of per-trade pnl (buckets) === */
  const distribution = useMemo(() => {
    const buckets = {};
    tradesWithPnl.forEach(t => {
      const key = (Math.round((t.pnl) * 100) / 100).toFixed(2);
      buckets[key] = (buckets[key] || 0) + 1;
    });
    // sort by numeric bucket key
    const arr = Object.entries(buckets).map(([k,v]) => ({ bucket: Number(k), count: v }))
      .sort((a,b) => a.bucket - b.bucket);
    return arr;
  }, [tradesWithPnl]);

  /* === small utility to format numbers safely === */
  const fmt = (n, d=6) => {
    if (!isFinite(n)) return String(n);
    return Number(n).toFixed(d);
  };

console.log(
  "Dashboard notifications state:",
  notifications
);

  /* === UI === */
  return (
    <div className="p-4 lg:px-4 lg:py-6 max-w-8xl mx-auto space-y-6
                bg-gray-50 dark:bg-gray-900 rounded-xl">

       

{/* MOBILE HEADER */}
<MobileHeader connected={connected} walletAddress={walletAddress} />



{/* MOBILE TAB BAR */}
<MobileTabs mobileTab={mobileTab} setMobileTab={setMobileTab} />


      {/* Header with wallet button kept — this was in multiple places earlier.
          If WalletMultiButton is provided elsewhere in App, it will render there too.
          Kept here intentionally for UX parity. */}
      
{message && (
  <div className="mb-4">
    {/* ERROR MESSAGE */}
    {message.type === "error" && (
      <div className="p-3 rounded bg-red-100 text-red-800 text-sm">
        ❌ {message.text}
      </div>
    )}

    {/* SUCCESS MESSAGE */}
    {message.type === "success" && (
      <div className="p-3 rounded bg-green-100 text-green-800 text-sm">
        ✅ {message.text}
      </div>
    )}
  </div>
)}

{/* ===================================================
     🔗 LINK TELEGRAM MODAL (POPUP)
=================================================== */}
{showLinkPopup && (
  <div
    className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
    onClick={() => {
      setShowLinkPopup(false);
      setLinkCode(null);
    }}
  >
    <div
      className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-sm text-center shadow-xl border border-gray-200 dark:border-gray-700 relative"
      onClick={(e) => e.stopPropagation()} // prevent closing when clicking inside
    >

      {/* ❌ CLOSE BUTTON */}
      <button
        onClick={() => {
          setShowLinkPopup(false);
          setLinkCode(null);
        }}
        className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        aria-label="Close"
      >
        ✕
      </button>

      <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">
        Link Telegram Account
      </h3>

      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
        Send this command to the Telegram bot:
      </p>

      <div className="bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 font-mono text-sm mb-4 text-gray-900 dark:text-gray-100">
        /link_wallet {linkCode}
      </div>

      <div className="flex gap-3 justify-center">
        <button
          onClick={() =>
            navigator.clipboard.writeText(`/link_wallet ${linkCode}`)
          }
          className="text-xs px-3 py-2 rounded bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100"
        >
          📋 Copy
        </button>

        <a
          href="https://t.me/AUTOSWAPPS_BOT"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs px-3 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white"
        >
          🚀 Open Telegram Bot
        </a>
      </div>

      <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
        You can close this window and link Telegram later.
      </p>
    </div>
  </div>
)}


<DepositModal
  open={showDepositModal}
  onClose={() => setShowDepositModal(false)}
  depositAddress={user?.tradingWalletPublicKey}
/>



<WalletWithdrawModal
  open={showWithdrawModal}
  onClose={() => setShowWithdrawModal(false)}
  availableSol={onChainBalance}
  onSubmit={submitWithdraw}
  loading={withdrawLoading}
/>



<div className="grid grid-cols-12 gap-6 w-full">




{/* LEFT SECTION – PERFORMANCE + ELITE CHARTS */}
<div
  className={`col-span-12 lg:col-span-8 ${
    mobileTab === "dashboard" ? "block" : "hidden"
  } lg:block`}
>
  <div className="space-y-6">

    {/* ===================================================
        INTELLIGENT MAIN DISPLAY
        AI SCAN RESULT ↔ ACTIVE POSITION INTELLIGENCE
        =================================================== */}
{aiDisplayMode === "scan" ? (

  scanResult?.ai ? (

    <>
      {/* ===================================================
          AI RECOMMENDATION
          =================================================== */}

      <AIDecisionCard
        ai={scanResult.ai}
        actions={
          <div className="w-full">

            {/* =====================================================
                TOKEN INPUT + SCAN
                ===================================================== */}

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

              {/* CONTRACT ADDRESS + SCAN */}

              <div className="flex min-w-0 flex-1 gap-2">

                <input
                  type="text"
                  value={manualTokenMint}
                  onChange={(e) =>
                    setManualTokenMint(e.target.value)
                  }
                  placeholder="Paste token contract address"
                  className="
                    min-w-0
                    flex-1
                    px-4 py-2
                    rounded-lg
                    border border-gray-700
                    bg-gray-900
                    text-sm
                    text-white
                    placeholder-gray-500
                    outline-none
                    focus:border-purple-500
                    transition
                  "
                />

                {/* SCAN TOKEN */}

                <button
                  type="button"
                  onClick={scanManualToken}
                  disabled={
                    scanLoading ||
                    !walletAddress ||
                    !manualTokenMint.trim()
                  }
                  className="
                    shrink-0
                    px-4 py-2
                    rounded-lg
                    text-sm
                    font-semibold
                    bg-purple-600
                    hover:bg-purple-700
                    text-white
                    disabled:opacity-50
                    disabled:cursor-not-allowed
                    transition
                  "
                >
                  {scanLoading
                    ? "Scanning..."
                    : "Scan Token"}
                </button>

              </div>

              {/* =====================================================
                  CHART ANALYSIS + BUY
                  ===================================================== */}

              <div className="flex shrink-0 items-center gap-2">

                {/* CHART ANALYSIS */}

                <button
                  type="button"
                  onClick={() =>
                    setShowChartConfirm(true)
                  }
                  disabled={
                    chartLoading ||
                    !walletAddress ||
                    !scanResult?.token?.mintAddress
                  }
                  className="
                    px-4 py-2
                    rounded-lg
                    text-sm
                    font-semibold
                    bg-purple-600
                    hover:bg-purple-700
                    text-white
                    disabled:opacity-50
                    disabled:cursor-not-allowed
                    transition
                  "
                >
                  {chartLoading
                    ? "Loading..."
                    : chartEntry
                    ? "✓ Chart Ready"
                    : "Chart Analysis"}
                </button>

                {/* BUY */}

                <button
                  type="button"
                  onClick={handleManualBuy}
                  disabled={
                    !scanResult?.evaluation?.showBuy ||
                    !walletAddress
                  }
                  className="
                    px-4 py-2
                    rounded-lg
                    text-sm
                    font-semibold
                    bg-green-600
                    hover:bg-green-700
                    text-white
                    disabled:opacity-50
                    disabled:cursor-not-allowed
                    transition
                  "
                >
                  {scanResult?.evaluation?.buyConfidence === "MEDIUM"
                    ? "Buy (Caution)"
                    : "Buy"}
                </button>

              </div>

            </div>

          </div>
        }
      />

      {/* ===================================================
          LIVE CHART MONITOR
          Immediately BELOW AI RECOMMENDATION
          =================================================== */}

      {/* ===================================================
    MONITORED CHARTS
    =================================================== */}

{activeChartWatches.length > 0 && (
  <div className="mt-4 bg-gray-800 rounded-xl p-4">

    <div className="flex items-center justify-between mb-3">

      <h3 className="text-sm font-semibold text-white">
        Monitored Charts
      </h3>

      <span className="text-xs text-gray-400">
        {activeChartWatches.length} active
      </span>

    </div>

    <div className="flex flex-wrap gap-2">

      {activeChartWatches.map((watch) => {

        const isSelected =
          String(watch.id) ===
          String(selectedChartWatchId);

        return (
          <button
            key={watch.id}
            type="button"
            onClick={() =>
              setSelectedChartWatchId(
                watch.id
              )
            }
            className={`
              px-3
              py-2
              rounded-lg
              text-sm
              font-medium
              transition
              border
              ${
                isSelected
                  ? "bg-purple-600 border-purple-500 text-white"
                  : "bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600"
              }
            `}
          >

            <div className="flex items-center gap-2">

              <span>
                {watch.symbol ||
                  watch.name ||
                  watch.mintAddress ||
                  "Unknown Token"}
              </span>

              <span
                className={`
                  w-2
                  h-2
                  rounded-full
                  ${
                    watch.active
                      ? "bg-green-400"
                      : "bg-gray-500"
                  }
                `}
              />

            </div>

          </button>
        );
      })}

    </div>

  </div>
)}

{/* ===================================================
    SELECTED LIVE CHART MONITOR
    =================================================== */}

{liveChartWatch?.active && (
  <div className="mt-4">
    <LiveChartMonitorCard
      watch={liveChartWatch}
    />
  </div>
)}

    </>

  ) : (

    <AIThinkingCard />

  )

) : (

  <>
    {/* ===================================================
        SCAN NEW TOKEN
        Available while Active Position Intelligence
        is being displayed.
        =================================================== */}



        <div className="bg-gray-800 rounded-xl p-4">

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

            {/* CONTRACT ADDRESS */}

            <div className="flex min-w-0 flex-1 gap-2">

              <input
                type="text"
                value={manualTokenMint}
                onChange={(e) =>
                  setManualTokenMint(e.target.value)
                }
                placeholder="Paste token contract address"
                className="
                  min-w-0
                  flex-1
                  px-4 py-2
                  rounded-lg
                  border border-gray-700
                  bg-gray-900
                  text-sm
                  text-white
                  placeholder-gray-500
                  outline-none
                  focus:border-purple-500
                  transition
                "
              />

              {/* SCAN TOKEN */}

              <button
                type="button"
                onClick={scanManualToken}
                disabled={
                  scanLoading ||
                  !walletAddress ||
                  !manualTokenMint.trim()
                }
                className="
                  shrink-0
                  px-4 py-2
                  rounded-lg
                  text-sm
                  font-semibold
                  bg-purple-600
                  hover:bg-purple-700
                  text-white
                  disabled:opacity-50
                  disabled:cursor-not-allowed
                  transition
                "
              >
                {scanLoading
                  ? "Scanning..."
                  : "Scan Token"}
              </button>

            </div>

          </div>

        </div>


        {/* ===================================================
            ACTIVE POSITION INTELLIGENCE
            =================================================== */}

        <ActivePositions
          positions={positions}
          loading={loading}
          fetchPositions={fetchPositions}
          manualSell={manualSell}
          manualSellAll={manualSellAll}
        />

      </>

    )}

    {/* ===================================================
        TOKEN SCANNER
        =================================================== */}

    <ManualTrade
      manualTokenMint={manualTokenMint}
      setManualTokenMint={setManualTokenMint}
      scanManualToken={scanManualToken}
      scanLoading={scanLoading}
      scanResult={scanResult}
      scanError={scanError}
      walletAddress={walletAddress}
      chartEntry={chartEntry}
      chartLoading={chartLoading}
      chartError={chartError}
      handleChartAnalysis={handleChartAnalysis}
      showChartConfirm={showChartConfirm}
      setShowChartConfirm={setShowChartConfirm}
      notifications={notifications}
    />

    {/* ===================================================
        TRADE HISTORY
        =================================================== */}

    <div className="bg-gray-800 rounded-xl p-4">
      <button
        type="button"
        onClick={() =>
          setShowTradeHistory((prev) => !prev)
        }
        className="w-full flex items-center justify-between text-left"
      >
        <h3 className="text-lg font-semibold text-white">
          Trade History ({filteredHistory.length})
        </h3>

        <span className="text-white text-xl">
          {showTradeHistory ? "▲" : "▼"}
        </span>
      </button>

      {showTradeHistory ? (
        <div className="mt-4">
          <TradeHistory
            filteredHistory={filteredHistory}
          />
        </div>
      ) : null}
    </div>

  </div>
</div>

  
    {/* RIGHT SIDEBAR — CHANNELS + SETTINGS */}
<div
  className={`col-span-12 lg:col-span-4 space-y-4
              bg-gray-100 dark:bg-gray-800
              rounded-xl p-4
              ${
                mobileTab === "dashboard" ? "block" : "hidden"
              } lg:block lg:sticky lg:top-4 self-start`}
>


  <AddChannel
    isTelegramLinked={isTelegramLinked}
    availableChannels={availableChannels}
    linkTelegramAccount={linkTelegramAccount}
    requestChannel={subscribeChannel}
  />

  <Subscriptions
    userChannels={userChannels}
    toggleChannel={toggleChannel}
    reRequestChannel={reRequestChannel}
    getChannelStatusBadge={getChannelStatusBadge}
  />

<WalletBalanceCard
  availableSol={onChainBalance}
  availableUsd={onChainBalanceUsd}
  positionsUsd={positionsValueUsd}
  portfolioUsd={totalPortfolioUsd}
  lockedSol={0}
  onDeposit={() => setShowDepositModal(true)}
  onWithdraw={() => setShowWithdrawModal(true)}
  withdrawDisabled={onChainBalance < 0.001}
/>

<div className="bg-gray-800 rounded-xl p-4">
  <h3 className="text-lg font-semibold text-white mb-3">
    Notifications ({notifications.length})
  </h3>

  <div className="space-y-2 max-h-64 overflow-y-auto">
    {notifications.length === 0 ? (
      <div className="text-sm text-gray-400">
        No notifications
      </div>
    ) : (
      notifications.map((n) => (
        <div
          key={n._id}
          className={`p-2 rounded text-sm ${
            n.type === "error"
              ? "bg-red-500/10 border border-red-500/20"
              : n.type === "success"
              ? "bg-green-500/10 border border-green-500/20"
              : "bg-blue-500/10 border border-blue-500/20"
          }`}
        >
          <div className="font-semibold text-white">
            {n.title}
          </div>

          <div className="text-gray-300">
            {n.message}
          </div>
        </div>
      ))
    )}
  </div>
</div>

<div className="bg-gray-800 rounded-xl p-4">
  <button
    type="button"
    onClick={() => setShowWithdrawStatus((prev) => !prev)}
    className="w-full flex items-center justify-between text-left"
  >
    <h3 className="text-lg font-semibold text-white">
      Withdraw Status ({withdrawals.length})
    </h3>
    <span className="text-white text-xl">
      {showWithdrawStatus ? "▲" : "▼"}
    </span>
  </button>

  {showWithdrawStatus ? (
    <div className="mt-4">
      <WithdrawStatusList
        withdrawals={withdrawals}
        loading={withdrawalsLoading}
      />
    </div>
  ) : null}
</div>

{/* 📜 WALLET HISTORY */}
<WalletHistoryTable records={walletHistory} />



<Toggle
  label="Enable Trading"
  checked={user?.tradingEnabled}
  onChange={toggleTrading}
/>

<ExecutionSettings
  maxSlippagePercent={maxSlippagePercent}
  setMaxSlippagePercent={setMaxSlippagePercent}
  mevProtection={mevProtection}
  setMevProtection={setMevProtection}
/>

  <div className="bg-gray-800 rounded-xl p-4">
  <button
    type="button"
    onClick={() => setShowTradingSettings((prev) => !prev)}
    className="w-full flex items-center justify-between text-left"
  >
    <h3 className="text-lg font-semibold text-white">
      Trading Settings
    </h3>
    <span className="text-white text-xl">
      {showTradingSettings ? "▲" : "▼"}
    </span>
  </button>

  {showTradingSettings ? (
    <div className="mt-4">
      <TradingSettings
        solPerTrade={solPerTrade}
        solPriceUsd={solPriceUsd}
        setSolPerTrade={setSolPerTrade}
        stopLoss={stopLoss}
        setStopLoss={setStopLoss}
        trailingTrigger={trailingTrigger}
        setTrailingTrigger={setTrailingTrigger}
        trailingDistance={trailingDistance}
        setTrailingDistance={setTrailingDistance}
useInitialTrailingProtection={useInitialTrailingProtection}
setUseInitialTrailingProtection={setUseInitialTrailingProtection}

        tp1={tp1}
        setTp1={setTp1}
        tp1Sell={tp1Sell}
        setTp1Sell={setTp1Sell}
        tp2={tp2}
        setTp2={setTp2}
        tp2Sell={tp2Sell}
        setTp2Sell={setTp2Sell}
        tp3={tp3}
        setTp3={setTp3}
        tp3Sell={tp3Sell}
        setTp3Sell={setTp3Sell}
        saveSettings={saveSettings}
      />
    </div>
  ) : null}
</div>



</div>
</div>
</div>     
);
}
     