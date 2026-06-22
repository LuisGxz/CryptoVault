import { COINS } from "@/lib/sim/coins";
import CoinDetail from "./CoinDetail";

// Static export needs the dynamic params known at build time (the 14 seed coins).
export function generateStaticParams() {
  return COINS.map((c) => ({ symbol: c.symbol }));
}

export default function Page() {
  return <CoinDetail />;
}
