import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error("Supabase URL or Service Role Key not set in environment variables");
}

const client = () => createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// Set a key-value pair
export const set = async (key: string, value: any) => {
  const supabase = client();
  const { error } = await supabase.from("kv_store_2aaac50d").upsert({ key, value });
  if (error) throw new Error(error.message);
};

// Get a value by key
export const get = async (key: string) => {
  const supabase = client();
  const { data, error } = await supabase.from("kv_store_2aaac50d").select("value").eq("key", key).maybeSingle();
  if (error) throw new Error(error.message);
  return data?.value;
};

// Delete a key
export const del = async (key: string) => {
  const supabase = client();
  const { error } = await supabase.from("kv_store_2aaac50d").delete().eq("key", key);
  if (error) throw new Error(error.message);
};

// Get all keys starting with prefix
export const getByPrefix = async (prefix: string) => {
  const supabase = client();
  const { data, error } = await supabase.from("kv_store_2aaac50d").select("key,value").like("key", `${prefix}%`);
  if (error) throw new Error(error.message);
  return data?.map(d => d.value) ?? [];
};
