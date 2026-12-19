export const API_URL = "https://sitedurum.com.tr/cata/api.php";
export const LOGO_URL = "https://sitedurum.com.tr/cata/assets/cata_logo_trans.png";

export type Product = {
  id: number;
  code: string;
  barcode: string;
  name: string;
  category: string;
  list_price: number;
  currency: string;
  stock: number;
  watt: string;
  kelvin: string;
  lumen: string;
  ip_rating: string;
  box_qty: number;
  catalog_page: number;
  pdf_page: number;
  is_new: boolean;
  is_featured: boolean;
  image: string;
  updated_at: string;
};

export type Catalog = {
  id: number;
  title: string;
  version: string;
  pdf_url: string;
  cover_url: string;
  page_count: number;
  file_size_mb: number;
  downloads: number;
};

export type Dealer = {
  id: number;
  name: string;
  company: string;
  email: string;
  phone: string;
  discount_rate: number;
};

export type Notice = {
  id: string;
  title: string;
  body: string;
  created_at: string;
};

export type Bootstrap = {
  ok: boolean;
  total_products: number;
  active_catalog: Catalog | null;
  categories: { category: string; cnt: string }[];
  featured_products: Product[];
  notifications: Notice[];
  legal_urls: Record<string, string>;
};

async function call<T>(action: string, opts?: { query?: Record<string, string | number>; body?: unknown; token?: string | null }): Promise<T> {
  const url = new URL(API_URL);
  url.searchParams.set("action", action);
  for (const [k, v] of Object.entries(opts?.query ?? {})) url.searchParams.set(k, String(v));
  const headers: Record<string, string> = { Accept: "application/json" };
  if (opts?.body) headers["Content-Type"] = "application/json";
  if (opts?.token) headers.Authorization = `Bearer ${opts.token}`;
  const res = await fetch(url.toString(), {
    method: opts?.body ? "POST" : "GET",
    headers,
    body: opts?.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = (await res.json()) as T & { ok?: boolean; error?: string };
  if (!res.ok || data.ok === false) {
    throw new Error(data.error || "İstek tamamlanamadı.");
  }
  return data;
}

export const api = {
  bootstrap: () => call<Bootstrap>("bootstrap"),
  products: (query: Record<string, string | number>) => call<{ total: number; products: Product[] }>("products", { query }),
  scan: (code: string) => call<{ found: boolean; product: Product; alternatives: Product[] }>("scan", { query: { code } }),
  login: (email: string, password: string) => call<{ token: string; dealer: Dealer }>("dealer_login", { body: { email, password } }),
  register: (body: { name: string; company: string; email: string; phone: string; password: string }) =>
    call<{ token: string; dealer: Dealer }>("dealer_register", { body }),
  deleteAccount: (token: string) => call<{ message: string }>("delete_account", { body: {}, token }),
  submitQuote: (body: unknown, token: string | null) =>
    call<{ quote_id: number; total_list: number; total_net: number }>("submit_quote", { body, token }),
  catalogHit: (catalog_id: number) => call("catalog_download_hit", { body: { catalog_id } }),
};

export function money(value: number, currency = "TRY") {
  return new Intl.NumberFormat("tr-TR", { style: "currency", currency, maximumFractionDigits: 2 }).format(value);
}

export function netPrice(list: number, discount: number) {
  return Math.round(list * (1 - Math.max(0, Math.min(80, discount)) / 100) * 100) / 100;
}
