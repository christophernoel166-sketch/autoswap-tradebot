
import { useState } from "react";

export default function TradingSettings({
  solPerTrade,
  solPriceUsd = 0,
  setSolPerTrade,
  stopLoss,
  setStopLoss,
  trailingTrigger,
  setTrailingTrigger,
  trailingDistance,
  setTrailingDistance,
  useInitialTrailingProtection = true,
  setUseInitialTrailingProtection,
  tp1,
  setTp1,
  tp1Sell,
  setTp1Sell,
  tp2,
  setTp2,
  tp2Sell,
  setTp2Sell,
  tp3,
  setTp3,
  tp3Sell,
  saveSettings,
}) {
  const [saving, setSaving] = useState(false);

  const solTradeUsd =
    Number(solPerTrade || 0) *
    Number(solPriceUsd || 0);

  async function handleSave() {
    setSaving(true);
    await saveSettings();

    setTimeout(() => {
      setSaving(false);
    }, 800);
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded shadow-sm">
      <h3 className="font-medium mb-3 text-gray-900 dark:text-gray-100">
        Trading Settings
      </h3>

      <label className="block text-sm mb-1 text-gray-700 dark:text-gray-300">
        Default SOL per trade
      </label>
      <input
        type="number"
        className="border dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-2 py-1 w-full mb-2 rounded"
        value={solPerTrade}
        onChange={(e) => setSolPerTrade(e.target.value)}
      />

      <div className="text-xs text-green-600 dark:text-green-400 mb-3">
        ≈ ${Number(solTradeUsd).toFixed(2)} USD
      </div>

      <label className="block text-sm mb-1 text-gray-700 dark:text-gray-300">
        Stop Loss (%)
      </label>
      <input
        type="number"
        className="border dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-2 py-1 w-full mb-3 rounded"
        value={stopLoss}
        onChange={(e) => setStopLoss(e.target.value)}
      />

      <label className="block text-sm mb-1 text-gray-700 dark:text-gray-300">
        Trailing Trigger (%)
      </label>
      <input
        type="number"
        className="border dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-2 py-1 w-full mb-3 rounded"
        value={trailingTrigger}
        onChange={(e) => setTrailingTrigger(e.target.value)}
      />

      {/* Optional initial trailing protection */}
      <div className="mb-3 p-3 rounded border dark:border-gray-600">
        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
          <input
            type="checkbox"
            checked={useInitialTrailingProtection}
            onChange={(e) =>
              setUseInitialTrailingProtection(e.target.checked)
            }
          />
          Enable initial 5% trailing protection
        </label>

        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          When enabled, the bot can activate initial protection at the
          configured trailing trigger (normally 5%). When disabled, it
          waits until the configured trailing distance milestone is reached.
        </p>
      </div>

      <label className="block text-sm mb-1 text-gray-700 dark:text-gray-300">
        Trailing Distance (%)
      </label>
      <input
        type="number"
        className="border dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-2 py-1 w-full mb-3 rounded"
        value={trailingDistance}
        onChange={(e) => setTrailingDistance(e.target.value)}
      />

      <h4 className="font-medium mt-4 mb-2 text-gray-900 dark:text-gray-100">
        Take Profit Levels
      </h4>

      <div className="grid grid-cols-2 gap-3">
        {[tp1, tp1Sell, tp2, tp2Sell, tp3, tp3Sell].map((val, i) => (
          <input
            key={i}
            type="number"
            className="border dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-2 py-1 rounded"
            value={val}
            onChange={(e) => {
              const setters = [
                setTp1,
                setTp1Sell,
                setTp2,
                setTp2Sell,
                setTp3,
                setTp3Sell,
              ];
              setters[i](e.target.value);
            }}
          />
        ))}
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className={`mt-4 w-full py-2 rounded text-white transition ${
          saving
            ? "bg-green-600"
            : "bg-indigo-600 hover:bg-indigo-700"
        }`}
      >
        {saving ? "Saved" : "Save Settings"}
      </button>
    </div>
  );
}
