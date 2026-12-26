import { requireCmsClient, assertResult, isAdmin } from './client.js';

export const MEDIA_BUCKET = 'uv-consortium-media';
export const slugify = value => String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const table = name => `uv_${name}`;
export async function listItems(name) {
  const client = await requireCmsClient();
  let query = client.from(table(name)).select(name==='products' ? '*, category:uv_categories(name)' : '*');
  query = query.order(['products','categories','pages'].includes(name) ? 'sort_order' : 'created_at',{ascending:['products','categories','pages'].includes(name)});
  return assertResult(await query.limit(1000));
}
export async function saveItem(name, values, previous) {
  const client = await requireCmsClient();
  let query = previous?.id ? client.from(table(name)).update(values).eq('id',previous.id) : client.from(table(name)).insert(values);
  if(previous?.id && previous.updated_at) query = query.eq('updated_at',previous.updated_at);
  const result = assertResult(await query.select().single());
  window.dispatchEvent(new Event('uv-content-updated'));
  return result;
}
export async function deleteItem(name,id) {
  const client = await requireCmsClient();
  assertResult(await client.from(table(name)).delete().eq('id',id));
  window.dispatchEvent(new Event('uv-content-updated'));
}
export async function fetchDashboard() {
  const client = await requireCmsClient();
  const [products,enquiries,media,pages,activity] = await Promise.all([
    client.from('uv_products').select('id,published'),client.from('uv_enquiries').select('id,status,created_at').order('created_at',{ascending:false}),
    client.from('uv_media').select('id,size_bytes'),client.from('uv_pages').select('slug'),client.from('uv_audit_log').select('id,entity,action,entity_id,created_at').order('created_at',{ascending:false}).limit(12),
  ]);
  return {products:assertResult(products),enquiries:assertResult(enquiries),media:assertResult(media),pages:assertResult(pages),activity:assertResult(activity)};
}
export async function getPageDraft(slug) {
  const client = await requireCmsClient();
  const [draft,live] = await Promise.all([client.from('uv_page_drafts').select('*').eq('slug',slug).maybeSingle(),client.from('uv_pages').select('*').eq('slug',slug).maybeSingle()]);
  return {draft:assertResult(draft),live:assertResult(live)};
}
export async function savePageDraft(value) {
  const client = await requireCmsClient();
  const {updated_at,updated_by,created_at,...payload} = value;
  return assertResult(await client.from('uv_page_drafts').upsert(payload,{onConflict:'slug'}).select().single());
}
export async function publishPage(slug) {
  const client = await requireCmsClient();
  const result = assertResult(await client.rpc('uv_publish_page',{p_slug:slug}));
  window.dispatchEvent(new Event('uv-content-updated'));
  return result;
}
export async function removePage(slug) {
  if(['home','about','products','contact'].includes(slug)) throw new Error('Core website pages cannot be deleted. Edit their content or switch off optional sections instead.');
  const client = await requireCmsClient();
  assertResult(await client.from('uv_pages').delete().eq('slug',slug));
  assertResult(await client.from('uv_page_drafts').delete().eq('slug',slug));
  window.dispatchEvent(new Event('uv-content-updated'));
}
export async function loadSettings() {
  const client = await requireCmsClient();
  return assertResult(await client.from('uv_settings').select('*').eq('id',true).maybeSingle());
}
export async function saveSettings(data) {
  const client = await requireCmsClient();
  const result = assertResult(await client.from('uv_settings').upsert({id:true,data}).select().single());
  window.dispatchEvent(new Event('uv-content-updated'));
  return result;
}
export async function validateImage(file) {
  if(!file || file.size < 1 || file.size > 6*1024*1024) throw new Error('Choose an image smaller than 6 MB.');
  if(!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)) throw new Error('Use a JPG, PNG, WebP or GIF image.');
  const bytes = new Uint8Array(await file.slice(0,16).arrayBuffer());
  const text = String.fromCharCode(...bytes);
  const valid = file.type==='image/jpeg' ? bytes[0]===255 && bytes[1]===216 : file.type==='image/png' ? bytes[0]===137 && text.slice(1,4)==='PNG' : file.type==='image/gif' ? text.startsWith('GIF8') : text.startsWith('RIFF') && text.slice(8,12)==='WEBP';
  if(!valid) throw new Error('This file does not match its image format. Please choose another image.');
}
export async function uploadImage(file) {
  await validateImage(file);
  const client = await requireCmsClient();
  const {data:{user},error} = await client.auth.getUser();
  if(error || !isAdmin(user)) throw new Error('Sign in as an administrator to upload images.');
  const extension = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'}[file.type];
  const path = `${new Date().getUTCFullYear()}/${crypto.randomUUID()}.${extension}`;
  assertResult(await client.storage.from(MEDIA_BUCKET).upload(path,file,{contentType:file.type,cacheControl:'3600',upsert:false}));
  const url = client.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
  let dimensions = {};
  try { const bitmap = await createImageBitmap(file); dimensions={width:bitmap.width,height:bitmap.height}; bitmap.close(); } catch { /* Animated images still upload normally. */ }
  try {
    return assertResult(await client.from('uv_media').insert({storage_path:path,url,name:file.name,alt:file.name.replace(/\.[^.]+$/,''),mime_type:file.type,size_bytes:file.size,...dimensions}).select().single());
  } catch(error) { await client.storage.from(MEDIA_BUCKET).remove([path]); throw error; }
}
export async function removeMedia(media) {
  const client = await requireCmsClient();
  const [products,pages,drafts,settings] = await Promise.all([client.from('uv_products').select('name,images'),client.from('uv_pages').select('title,content'),client.from('uv_page_drafts').select('title,content'),client.from('uv_settings').select('data')]);
  for(const result of [products,pages,drafts,settings]) {
    const records = assertResult(result) || [];
    const used = records.find(row => JSON.stringify(row).includes(media.url));
    if(used) throw new Error(`This image is used by ${used.name || used.title || 'site settings'}. Replace it there before deleting it.`);
  }
  assertResult(await client.storage.from(MEDIA_BUCKET).remove([media.storage_path]));
  assertResult(await client.from('uv_media').delete().eq('id',media.id));
}
export async function submitEnquiry(fields) {
  const client = await requireCmsClient();
  assertResult(await client.from('uv_enquiries').insert(fields));
}
