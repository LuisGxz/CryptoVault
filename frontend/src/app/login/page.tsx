"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Vault } from "lucide-react";
import { isAuthenticated, useAuth } from "@/store/auth";
import { hydrateLang, useI18n, useT } from "@/store/i18n";
import { reconnectStream } from "@/lib/ws";
import { ApiError } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const login = useAuth((s) => s.login);
  const i18n = useI18n();
  const t = useT();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    hydrateLang();
    if (isAuthenticated()) router.replace("/");
  }, [router]);

  const doLogin = async (e: string, p: string) => {
    if (loading || !e || !p) return;
    setLoading(true);
    setError(null);
    try {
      await login(e, p);
      reconnectStream();
      router.replace("/");
    } catch (err) {
      setLoading(false);
      if (err instanceof ApiError) setError(err.status === 401 ? t("error.credentials") : err.message);
      else setError(t("error.network"));
    }
  };

  const submit = (e?: React.FormEvent) => { e?.preventDefault(); void doLogin(email, password); };
  const useDemo = () => { setEmail("trader@cryptovault.app"); setPassword("Trade123!"); void doLogin("trader@cryptovault.app", "Trade123!"); };

  return (
    <div className="min-h-screen bg-void-950 flex flex-col">
      <header className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-neon-400 grid place-items-center"><Vault className="w-4 h-4 text-void-950" /></span>
          <span className="font-semibold text-white">CryptoVault</span>
        </div>
        <button onClick={() => i18n.toggle()} className="h-9 px-3 rounded-lg border border-void-700 text-xs font-semibold text-void-200 hover:border-void-500 transition-colors">
          {i18n.lang === "en" ? "EN" : "ES"}
        </button>
      </header>

      <main className="flex-1 grid place-items-center px-4 py-8">
        <div className="w-full max-w-sm">
          <div className="rounded-2xl border border-void-700 bg-void-900 p-7 shadow-xl">
            <p className="mono text-xs text-neon-400 uppercase tracking-widest mb-2">Markets desk</p>
            <h1 className="text-2xl font-semibold tracking-tight text-white">{t("auth.welcome")}</h1>
            <p className="text-sm text-void-300 mt-1 mb-7">{t("auth.subtitle")}</p>

            <form onSubmit={submit} className="space-y-3">
              <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading}
                placeholder={t("common.email")}
                className="w-full rounded-lg border border-void-700 bg-void-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-neon-400 transition-colors placeholder:text-void-400" />
              <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading}
                placeholder={t("common.password")}
                className="w-full rounded-lg border border-void-700 bg-void-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-neon-400 transition-colors placeholder:text-void-400" />

              {error && <p className="text-xs font-medium text-down-500 bg-down-900 rounded-lg px-3 py-2">{error}</p>}

              <button type="submit" disabled={loading || !email || !password}
                className="w-full rounded-lg bg-neon-400 hover:opacity-90 disabled:opacity-50 text-void-950 text-sm font-bold py-2.5 transition-opacity">
                {loading ? t("auth.signingIn") : t("auth.signIn")}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-void-700">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-void-300">{t("auth.demo")}</span>
                <span className="text-[10px] mono text-neon-400 flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-up-500" />{t("auth.demoHint")}</span>
              </div>
              <button onClick={useDemo} disabled={loading}
                className="w-full text-left rounded-lg border border-void-700 bg-void-800 px-3.5 py-2.5 hover:border-neon-400 transition-colors">
                <span className="block text-xs font-bold text-white">{t("auth.demo")}</span>
                <span className="block text-[11px] mono text-void-400">trader@cryptovault.app</span>
              </button>
            </div>
          </div>
          <p className="text-center text-[11px] text-void-400 mt-5 mono">CryptoVault · simulated markets · Luis Chiquito Vera</p>
        </div>
      </main>
    </div>
  );
}
