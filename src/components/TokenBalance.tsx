type TokenBalanceProps = {
  balance: number;
};

export function TokenBalance({ balance }: TokenBalanceProps) {
  return (
    <div className="glass-badge">
      <span className="text-xs uppercase tracking-[0.2em] text-white/75">Credits</span>
      <span className="text-xl font-semibold text-white">{balance}</span>
    </div>
  );
}
