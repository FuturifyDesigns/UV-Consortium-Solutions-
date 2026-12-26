import React,{createContext,useContext,useEffect,useState,useCallback} from 'react';
import { products as bundledProducts } from './catalogue.js';
import { defaultPages,defaultSettings,mergeContent } from './site-defaults.js';
import { getCmsClient,assertResult,safeImageUrl } from './cms/client.js';

const SiteContext=createContext(null);
const normaliseProduct = row => {
  const images = (row.images || []).map(image=>({src:safeImageUrl(typeof image==='string'?image:image.url),alt:typeof image==='string'?row.name:image.alt || row.name})).filter(image=>image.src);
  const primary = images[0] || {src:`${import.meta.env.BASE_URL}images/terrace.png`,alt:row.name};
  return {...row,dbId:row.id,id:row.slug,name:row.name,category:row.category?.name || 'Uncategorised',options:row.options || [],prompt:row.name,image:primary.src,photo:{restoredSrc:primary.src},gallery:images.length?images.map(image=>({restoredSrc:image.src,alt:image.alt})):[{restoredSrc:primary.src}]};
};
export function SiteProvider({children}) {
  const [state,setState]=useState({products:bundledProducts.map((p,i)=>({...p,featured:i<3})),settings:defaultSettings,pages:defaultPages,customPages:[],connected:false,loaded:false,error:null});
  const refresh=useCallback(async()=>{
    try {
      const client=await getCmsClient();
      if(!client){setState(s=>({...s,loaded:true}));return;}
      const [products,pages,settings,categories]=await Promise.all([client.from('uv_products').select('*,category:uv_categories(name)').eq('published',true).order('sort_order'),client.from('uv_pages').select('*').order('sort_order'),client.from('uv_settings').select('data').eq('id',true).maybeSingle(),client.from('uv_categories').select('*').order('sort_order')]);
      const livePages=assertResult(pages);const settingsRow=assertResult(settings);
      const allPages={...defaultPages};
      for(const page of livePages) allPages[page.slug]=mergeContent(defaultPages[page.slug],page.content);
      setState({products:assertResult(products).map(normaliseProduct),settings:mergeContent(defaultSettings,settingsRow?.data),pages:allPages,customPages:livePages.filter(p=>!['home','about','contact','products'].includes(p.slug)),categories:assertResult(categories),connected:true,loaded:true,error:null});
    } catch(error){setState(s=>({...s,loaded:true,error:error.message}));}
  },[]);
  useEffect(()=>{
    refresh();
    const interval=setInterval(()=>{if(!document.hidden)refresh();},30000);
    const visible=()=>{if(!document.hidden)refresh();};
    window.addEventListener('uv-content-updated',refresh);window.addEventListener('focus',visible);document.addEventListener('visibilitychange',visible);
    return()=>{clearInterval(interval);window.removeEventListener('uv-content-updated',refresh);window.removeEventListener('focus',visible);document.removeEventListener('visibilitychange',visible);};
  },[refresh]);
  return <SiteContext.Provider value={{...state,refresh}}>{children}</SiteContext.Provider>;
}
export const useSite=()=>useContext(SiteContext);
