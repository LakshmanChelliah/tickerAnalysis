"use client";

type StockChartProps = {
  symbol: string;
};

export function StockChart({ symbol }: StockChartProps) {
  const trimmed = symbol.trim().toUpperCase();
  if (!trimmed) return null;

  const src = `https://s.tradingview.com/widgetembed/?symbol=${encodeURIComponent(
    trimmed,
  )}&interval=D&hidesidetoolbar=1&symboledit=1&saveimage=0&toolbarbg=transparent&studies=[]&theme=dark&style=1&timezone=Etc%2FUTC&withdateranges=1&hidelegend=1&hideideas=1&enabled_features=[]&disabled_features=[]&locale=en`;

  return (
    <div className="mt-6 h-64 overflow-hidden rounded-2xl border border-white/10 bg-black/30">
      <iframe
        src={src}
        className="h-full w-full"
        loading="lazy"
        title={`${trimmed} chart`}
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}

