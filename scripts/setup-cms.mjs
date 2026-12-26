// Run on your own computer with a Supabase management token in the environment.
// Only the public anon/publishable key is written to the website.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createClient} from '@supabase/supabase-js';
import {products} from '../src/catalogue.js';
import {defaultPages,defaultSettings} from '../src/site-defaults.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ref=process.env.SUPABASE_PROJECT_REF||'wywrnvtiayrebgftwkqk';
const token=process.env.SUPABASE_ACCESS_TOKEN;
const email=process.env.UV_ADMIN_EMAIL||'admin@uvconsortium.co.bw';
const password=process.env.UV_ADMIN_PASSWORD;
if(!token||!token.startsWith('sbp_'))throw Error('Set SUPABASE_ACCESS_TOKEN to a Supabase management access token.');
if(!password||password.length<8)throw Error('Set UV_ADMIN_PASSWORD before running setup. It will never be written to the website.');
async function management(route,options={}){const response=await fetch('https://api.supabase.com/v1/projects/'+ref+route,{...options,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json',...options.headers},signal:AbortSignal.timeout(60000)});const raw=await response.text();if(!response.ok)throw Error('Supabase management request failed (HTTP '+response.status+'). Check your project access.');return raw?JSON.parse(raw):null}
console.log('Checking project access…');
const project=await management('');if(project.status!=='ACTIVE_HEALTHY')throw Error('Project is not active and healthy. Resume it in Supabase, then run setup again.');
const keys=await management('/api-keys');
const publicKey=keys.find(k=>k.name==='anon')?.api_key;
const serviceKey=keys.find(k=>k.name==='service_role')?.api_key;
if(!publicKey||!serviceKey)throw Error('This setup requires the project anon and service_role API keys. No keys have been written.');
const migration=await fs.readFile(path.join(root,'supabase/migrations/20261226_uv_cms.sql'),'utf8');
await management('/database/query',{method:'POST',body:JSON.stringify({query:migration})});
console.log('Database tables, access policies and image bucket are ready.');
const admin=createClient(`https://${ref}.supabase.co`,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
const check=r=>{if(r.error)throw Error(r.error.message);return r.data};
const existing=check(await admin.from('uv_settings').select('id').limit(1));
if(!existing.length){
 check(await admin.from('uv_settings').insert({id:true,data:defaultSettings}));
 const names=[...new Set(products.map(p=>p.category))];
 const categories=check(await admin.from('uv_categories').upsert(names.map((name,i)=>({name,slug:name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),sort_order:i})),{onConflict:'name'}).select());
 check(await admin.from('uv_products').upsert(products.map((p,i)=>({slug:p.id,name:p.name,subtitle:p.subtitle,description:p.description,category_id:categories.find(c=>c.name===p.category).id,options:p.options,images:p.gallery.map(photo=>({url:photo.restoredSrc,alt:p.name})),featured:i<3,published:true,sort_order:i})),{onConflict:'slug'}));
 check(await admin.from('uv_pages').upsert(Object.entries(defaultPages).map(([slug,content],i)=>({slug,title:{home:'Home',about:'Our approach',products:'Products',contact:'Contact'}[slug],content,sort_order:i,nav_label:slug==='about'?'Our approach':slug[0].toUpperCase()+slug.slice(1),show_in_navigation:true})),{onConflict:'slug'}));
 console.log('Initial website content seeded.');
}else console.log('Existing content preserved; no product or page content was overwritten.');
let found=null;for(let page=1;page<=100;page++){const data=check(await admin.auth.admin.listUsers({page,perPage:100}));found=data.users.find(u=>u.email?.toLowerCase()===email.toLowerCase());if(found||data.users.length<100)break}
if(found){check(await admin.auth.admin.updateUserById(found.id,{app_metadata:{...found.app_metadata,cms_role:'admin'}}));console.log('Existing account granted CMS access. Its password was preserved.');}
else{check(await admin.auth.admin.createUser({email,password,email_confirm:true,app_metadata:{cms_role:'admin'}}));console.log('Administrator account created.');}
await fs.writeFile(path.join(root,'public/cms-config.json'),JSON.stringify({supabaseUrl:`https://${ref}.supabase.co`,supabasePublishableKey:publicKey},null,2)+'\n');
console.log('Public connection saved to public/cms-config.json. Build and publish the website to activate /#/admin.');
