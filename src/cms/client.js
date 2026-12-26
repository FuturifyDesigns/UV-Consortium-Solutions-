import {sitePath,BASE_PATH} from '../routing.js';
import { createClient } from '@supabase/supabase-js';

let connecting;
export async function getCmsClient() {
  if (!connecting) connecting = (async () => {
    let runtime = {};
    try { const response = await fetch(`${import.meta.env.BASE_URL}cms-config.json`, {cache:'no-store'}); if(response.ok) runtime = await response.json(); } catch { /* The public site keeps its bundled content when offline. */ }
    const url = import.meta.env.VITE_SUPABASE_URL || runtime.supabaseUrl;
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || runtime.supabasePublishableKey;
    if (!url || !key) return null;
    if (key.startsWith('sbp_') || key.startsWith('sb_secret_')) throw new Error('CMS configuration requires a public publishable key. A management or secret key must not be used by the website.');
    try { if(key.startsWith('eyJ') && JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role !== 'anon') throw new Error('Only an anonymous/public key may be used by the website.'); } catch(error) { if(error.message.includes('Only an')) throw error; }
    if (!/^https:\/\/[a-z0-9.-]+\.supabase\.co\/?$/.test(url)) throw new Error('Invalid Supabase project URL.');
    return createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'uv-cms-session'}});
  })();
  return connecting;
}
export async function requireCmsClient() {
  const client = await getCmsClient();
  if(!client) throw new Error('The live CMS is not connected yet. Complete the Supabase setup first.');
  return client;
}
export function assertResult(result) {
  if(result.error) throw new Error(result.error.code === 'PGRST116' ? 'This item changed or was removed. Reload the list before saving again.' : result.error.message);
  return result.data;
}
export const isAdmin = user => user?.app_metadata?.cms_role === 'admin';
export function safeImageUrl(value) {
  if(typeof value !== 'string' || !value.trim()) return '';
  if(/^https?:\/\//i.test(value)) { try { const url = new URL(value); return url.username || url.password ? '' : url.href; } catch { return ''; } }
  const relative=value.replace(/^\.\//,'');
  if(/^images\/[a-zA-Z0-9_./-]+$/.test(relative)&&!relative.includes('..'))return sitePath(relative);
  return value.startsWith(BASE_PATH+'images/')&&/^[a-zA-Z0-9_./-]+$/.test(value)&&!value.includes('..')?value:'';
}
