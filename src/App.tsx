import { useEffect, useMemo, useState } from "react";
import { cn } from "./utils/cn";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const decimalFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 4,
  maximumFractionDigits: 4,
});

const percentFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const defaults = {
  buyPrice: "130.00",
  investment: "500.00",
  sellPrice: "135.00",
  buyFee: "0.50",
  sellFeePct: "0.10",
};

function parsePositiveNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(parsed, 0) : 0;
}

type NumberFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  step: string;
  prefix?: string;
  suffix?: string;
};

function NumberField({
  label,
  value,
  onChange,
  step,
  prefix,
  suffix,
}: NumberFieldProps) {
  return (
    <label className="group block space-y-2">
      <span className="text-sm font-medium text-slate-300">{label}</span>
      <span className="relative block">
        {prefix ? (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-emerald-300">
            {prefix}
          </span>
        ) : null}
        <input
          type="number"
          min="0"
          step={step}
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          className={cn(
            "w-full rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-4 text-base font-semibold text-white outline-none transition duration-200 placeholder:text-slate-500 focus:border-emerald-300/60 focus:bg-white/[0.1] focus:ring-4 focus:ring-emerald-300/10",
            prefix && "pl-10",
            suffix && "pr-16",
          )}
          inputMode="decimal"
        />
        {suffix ? (
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
            {suffix}
          </span>
        ) : null}
      </span>
    </label>
  );
}

type MetricProps = {
  label: string;
  value: string;
  tone?: "default" | "profit" | "loss";
};

function Metric({ label, value, tone = "default" }: MetricProps) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-white/10 py-4 first:border-t-0">
      <span className="text-sm text-slate-400">{label}</span>
      <span
        className={cn(
          "text-right text-lg font-semibold tracking-tight text-white",
          tone === "profit" && "text-emerald-300",
          tone === "loss" && "text-rose-300",
        )}
      >
        {value}
      </span>
    </div>
  );
}

export default function App() {
  const [buyPrice, setBuyPrice] = useState(defaults.buyPrice);
  const [investment, setInvestment] = useState(defaults.investment);
  const [sellPrice, setSellPrice] = useState(defaults.sellPrice);
  const [buyFee, setBuyFee] = useState(defaults.buyFee);
  const [sellFeePct, setSellFeePct] = useState(defaults.sellFeePct);

  useEffect(() => {
    document.title = "Spot Scalping Calculator";
  }, []);

  const results = useMemo(() => {
    const buy = parsePositiveNumber(buyPrice);
    const invested = parsePositiveNumber(investment);
    const sell = parsePositiveNumber(sellPrice);
    const flatBuyFee = parsePositiveNumber(buyFee);
    const sellFeeRate = parsePositiveNumber(sellFeePct) / 100;
    const canCalculate = buy > 0;

    const quantity = canCalculate ? invested / buy : 0;
    const sellValue = canCalculate ? quantity * sell : 0;
    const actualSellFee = canCalculate ? sellValue * sellFeeRate : 0;
    const totalFees = canCalculate ? flatBuyFee + actualSellFee : 0;
    const grossProfit = canCalculate ? sellValue - invested : 0;
    const netProfit = canCalculate ? grossProfit - totalFees : 0;
    const returnPct = invested > 0 ? (netProfit / invested) * 100 : 0;

    return {
      actualSellFee,
      canCalculate,
      grossProfit,
      netProfit,
      quantity,
      returnPct,
      sellValue,
      totalFees,
    };
  }, [buyFee, buyPrice, investment, sellFeePct, sellPrice]);

  const isProfit = results.netProfit >= 0;
  const resetDefaults = () => {
    setBuyPrice(defaults.buyPrice);
    setInvestment(defaults.investment);
    setSellPrice(defaults.sellPrice);
    setBuyFee(defaults.buyFee);
    setSellFeePct(defaults.sellFeePct);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#07110f] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="ambient-orb absolute -left-36 top-10 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="ambient-orb ambient-orb-delayed absolute -right-32 bottom-8 h-96 w-96 rounded-full bg-cyan-300/15 blur-3xl" />
        <svg
          className="absolute inset-x-0 bottom-0 h-full w-full opacity-45"
          viewBox="0 0 1440 820"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="marketLine" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0" />
              <stop offset="30%" stopColor="#34d399" stopOpacity="0.75" />
              <stop offset="70%" stopColor="#22d3ee" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            className="market-line"
            d="M0 602 C120 560 177 618 288 544 C414 461 481 527 607 421 C711 334 790 392 892 300 C1006 197 1117 264 1229 174 C1318 103 1375 116 1440 68"
            fill="none"
            stroke="url(#marketLine)"
            strokeWidth="4"
          />
          <path
            d="M0 646 C130 608 215 646 338 580 C479 504 536 575 665 470 C763 390 820 448 932 360 C1044 272 1152 318 1265 230 C1350 164 1395 172 1440 134"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.08"
            strokeWidth="2"
          />
        </svg>
      </div>

      <section className="relative mx-auto flex min-h-screen w-full max-w-7xl items-center px-5 py-10 sm:px-8 lg:px-12">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          <div className="max-w-2xl space-y-7">
            <div className="inline-flex items-center gap-3 text-sm font-medium text-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_18px_rgba(110,231,183,0.9)]" />
              Live fee-aware trade math
            </div>

            <div className="space-y-5">
              <h1 className="max-w-3xl text-5xl font-semibold leading-[0.95] tracking-[-0.05em] text-white sm:text-6xl lg:text-7xl">
                Spot Scalping Calculator
              </h1>
              <p className="max-w-xl text-lg leading-8 text-slate-300 sm:text-xl">
                Calculate quantity, sell value, fees, and net profit instantly before
                you place a short-term spot trade.
              </p>
            </div>
          </div>

          <form
            className="calculator-shell relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-emerald-950/40 backdrop-blur-xl sm:p-6 lg:p-8"
            onSubmit={(event) => event.preventDefault()}
          >
            <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.22em] text-emerald-300/80">
                  Trade Inputs
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
                  Enter your spot setup
                </h2>
              </div>
              <button
                type="button"
                onClick={resetDefaults}
                className="w-fit rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-slate-300 transition duration-200 hover:border-emerald-300/50 hover:text-emerald-200 focus:outline-none focus:ring-4 focus:ring-emerald-300/10"
              >
                Reset defaults
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                label="Buy Price"
                value={buyPrice}
                onChange={setBuyPrice}
                step="0.01"
                prefix="$"
              />
              <NumberField
                label="Sell Price"
                value={sellPrice}
                onChange={setSellPrice}
                step="0.01"
                prefix="$"
              />
              <NumberField
                label="Investment"
                value={investment}
                onChange={setInvestment}
                step="1"
                prefix="$"
              />
              <NumberField
                label="Buy Fee"
                value={buyFee}
                onChange={setBuyFee}
                step="0.01"
                prefix="$"
              />
              <div className="sm:col-span-2">
                <NumberField
                  label="Sell Fee"
                  value={sellFeePct}
                  onChange={setSellFeePct}
                  step="0.01"
                  suffix="%"
                />
              </div>
            </div>

            {!results.canCalculate ? (
              <div className="mt-5 rounded-2xl border border-amber-300/20 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
                Enter a buy price greater than zero to calculate the trade outcome.
              </div>
            ) : null}

            <div className="mt-8 border-t border-white/10 pt-7">
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
                    Trade Results
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
                    {isProfit ? "Net profit projected" : "Net loss projected"}
                  </h2>
                </div>
                <div
                  className={cn(
                    "result-pulse text-left sm:text-right",
                    isProfit ? "result-pulse-profit" : "result-pulse-loss",
                  )}
                >
                  <p className="text-sm text-slate-400">Net Profit</p>
                  <p
                    className={cn(
                      "text-3xl font-semibold tracking-tight sm:text-4xl",
                      isProfit ? "text-emerald-300" : "text-rose-300",
                    )}
                  >
                    {currencyFormatter.format(results.netProfit)}
                  </p>
                  <p className={cn("text-sm", isProfit ? "text-emerald-200/80" : "text-rose-200/80")}>
                    {percentFormatter.format(results.returnPct)}% return
                  </p>
                </div>
              </div>

              <div>
                <Metric label="Quantity" value={decimalFormatter.format(results.quantity)} />
                <Metric label="Sell Value" value={currencyFormatter.format(results.sellValue)} />
                <Metric label="Sell Fee" value={currencyFormatter.format(results.actualSellFee)} />
                <Metric label="Total Fees" value={currencyFormatter.format(results.totalFees)} />
                <Metric
                  label="Gross Profit"
                  value={currencyFormatter.format(results.grossProfit)}
                  tone={results.grossProfit >= 0 ? "profit" : "loss"}
                />
              </div>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}