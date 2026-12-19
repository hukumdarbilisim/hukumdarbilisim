import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Dealer, Product } from "./api";

export type QuoteLine = { product: Product; qty: number };

type State = {
  ready: boolean;
  token: string | null;
  dealer: Dealer | null;
  lines: QuoteLine[];
  recent: string[];
  compare: Product[];
  setSession: (token: string, dealer: Dealer) => Promise<void>;
  clearSession: () => Promise<void>;
  addLine: (product: Product, qty?: number) => void;
  setQty: (code: string, qty: number) => void;
  clearLines: () => void;
  remember: (code: string) => void;
  toggleCompare: (product: Product) => void;
  clearCompare: () => void;
};

const Ctx = createContext<State | null>(null);
const KEY = "cata-session-v1";
const QUOTE_KEY = "cata-quote-v1";
const RECENT_KEY = "cata-recent-v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [dealer, setDealer] = useState<Dealer | null>(null);
  const [lines, setLines] = useState<QuoteLine[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [compare, setCompare] = useState<Product[]>([]);

  useEffect(() => {
    Promise.all([AsyncStorage.getItem(KEY), AsyncStorage.getItem(QUOTE_KEY), AsyncStorage.getItem(RECENT_KEY)])
      .then(([sessionRaw, quoteRaw, recentRaw]) => {
        if (sessionRaw) {
          const saved = JSON.parse(sessionRaw) as { token: string; dealer: Dealer };
          setToken(saved.token);
          setDealer(saved.dealer);
        }
        if (quoteRaw) setLines(JSON.parse(quoteRaw) as QuoteLine[]);
        if (recentRaw) setRecent(JSON.parse(recentRaw) as string[]);
      })
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(QUOTE_KEY, JSON.stringify(lines)).catch(() => undefined);
  }, [lines, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(RECENT_KEY, JSON.stringify(recent)).catch(() => undefined);
  }, [recent, ready]);

  const value = useMemo<State>(() => ({
    ready,
    token,
    dealer,
    lines,
    recent,
    compare,
    async setSession(nextToken, nextDealer) {
      setToken(nextToken);
      setDealer(nextDealer);
      await AsyncStorage.setItem(KEY, JSON.stringify({ token: nextToken, dealer: nextDealer }));
    },
    async clearSession() {
      setToken(null);
      setDealer(null);
      await AsyncStorage.removeItem(KEY);
    },
    addLine(product, qty = 1) {
      const add = Math.max(1, Math.floor(qty));
      setLines((prev) => {
        const found = prev.find((l) => l.product.code === product.code);
        if (found) return prev.map((l) => (l.product.code === product.code ? { ...l, qty: l.qty + add } : l));
        return [...prev, { product, qty: add }];
      });
    },
    setQty(code, qty) {
      setLines((prev) => prev.flatMap((l) => (l.product.code === code ? (qty > 0 ? [{ ...l, qty }] : []) : [l])));
    },
    clearLines() {
      setLines([]);
    },
    remember(code) {
      const next = code.trim().toUpperCase();
      if (!next) return;
      setRecent((prev) => [next, ...prev.filter((item) => item !== next)].slice(0, 12));
    },
    toggleCompare(product) {
      setCompare((prev) => {
        if (prev.some((item) => item.code === product.code)) return prev.filter((item) => item.code !== product.code);
        if (prev.length >= 2) return [prev[1], product];
        return [...prev, product];
      });
    },
    clearCompare() {
      setCompare([]);
    },
  }), [ready, token, dealer, lines, recent, compare]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("Store missing");
  return ctx;
}

export function lumenNumber(value: string) {
  const n = Number(String(value || "").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
}
