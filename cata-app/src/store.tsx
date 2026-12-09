import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Dealer, Product } from "./api";

export type QuoteLine = { product: Product; qty: number };

type State = {
  ready: boolean;
  token: string | null;
  dealer: Dealer | null;
  lines: QuoteLine[];
  setSession: (token: string, dealer: Dealer) => Promise<void>;
  clearSession: () => Promise<void>;
  addLine: (product: Product) => void;
  setQty: (code: string, qty: number) => void;
  clearLines: () => void;
};

const Ctx = createContext<State | null>(null);
const KEY = "cata-session-v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [dealer, setDealer] = useState<Dealer | null>(null);
  const [lines, setLines] = useState<QuoteLine[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as { token: string; dealer: Dealer };
        setToken(saved.token);
        setDealer(saved.dealer);
      })
      .finally(() => setReady(true));
  }, []);

  const value = useMemo<State>(() => ({
    ready,
    token,
    dealer,
    lines,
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
    addLine(product) {
      setLines((prev) => {
        const found = prev.find((l) => l.product.code === product.code);
        if (found) return prev.map((l) => (l.product.code === product.code ? { ...l, qty: l.qty + 1 } : l));
        return [...prev, { product, qty: 1 }];
      });
    },
    setQty(code, qty) {
      setLines((prev) => prev.flatMap((l) => (l.product.code === code ? (qty > 0 ? [{ ...l, qty }] : []) : [l])));
    },
    clearLines() {
      setLines([]);
    },
  }), [ready, token, dealer, lines]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("Store missing");
  return ctx;
}
