import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { isSupabaseConfigured, supabaseEnv } from "./config";

/** So'rov kontekstidagi (foydalanuvchi sessiyasi bilan) Supabase klienti. RLS amal qiladi. */
export async function createClient() {
  if (!isSupabaseConfigured()) return null;
  const { url, anonKey } = supabaseEnv();
  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) cookieStore.set(name, value, options);
        } catch {
          // Server Component ichida cookie yozib bo'lmaydi — sessiyani proxy.ts yangilaydi.
        }
      },
    },
  });
}
