export type Language = 'fr'|'en';
export const SITES = {fr:'https://assigneegarcon.tumblr.com',en:'https://assignedmale.tumblr.com'} as const;
export const SITE = SITES.fr;
export const VERIFIED_LAST_PAGE = 1026; // Observed 22 December 2026; rechecked on first request.
export const VERIFIED_EN_LAST_PAGE = 1506;
const MAX_PAGE = 8192;
export type Comic = {id:string; page:number; lastPage:number; images:{uri:string}[]; link:string};
export type ArchivePage = {exists:boolean; hasOlder:boolean; comic:Omit<Comic,'lastPage'>|null};

function attribute(tag:string,key:string) {
  const match = new RegExp('(?:^|\\s)'+key+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))','i').exec(tag);
  return (match?.[1]??match?.[2]??match?.[3]??'').replace(/&amp;/g,'&');
}
function imageUrl(raw:string):string|null {
  try {
    const url=new URL(raw);
    if(url.protocol!=='https:'||url.username||url.password||url.port||!/^\d+\.media\.tumblr\.com$/.test(url.hostname))return null;
    // Do not mistake the blog avatar or a tracking pixel for a comic.
    if(!/\.(?:png|jpe?g|gif|webp|pnj)$/i.test(url.pathname)||/\/avatar_/i.test(url.pathname))return null;
    return url.href;
  }catch{return null;}
}

export function parsePage(html:string,page:number,language:Language='fr'):ArchivePage {
  const hasOlder = [...html.matchAll(/<a\b[^>]*>/gi)].some(([tag]) =>
    attribute(tag,'class').split(/\s+/).includes('previous-button') &&
    attribute(tag,'href')==='/page/'+(page+1));
  for (const [article] of html.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/gi)){
    const start=article.match(/^<article\b[^>]*>/i)?.[0]??'';
    const id=attribute(start,'class').match(/(?:^|\s)postid-(\d+)(?:\s|$)/)?.[1];
    if(!id)continue;
    const figures=[...article.matchAll(/<figure\b[^>]*>[\s\S]*?<\/figure>/gi)].map(m=>m[0]);
    const high=figures.filter(f=>attribute(f.match(/^<figure\b[^>]*>/i)?.[0]??'','class').split(/\s+/).includes('photo-hires-item'));
    const full=figures.filter(f=>attribute(f.match(/^<figure\b[^>]*>/i)?.[0]??'','class').split(/\s+/).includes('tmblr-full'));
    // Old photo posts provide hidden 500px duplicates alongside their visible high-resolution figures.
    const areas=high.length?high:full.length?full:[article];
    const images:{uri:string}[]=[];
    for(const area of areas)for(const [tag] of area.matchAll(/<img\b[^>]*>/gi)){
      const uri=imageUrl(attribute(tag,'src'));
      if(uri&&!images.some(i=>i.uri===uri))images.push({uri});
    }
    return {exists:true,hasOlder,comic:images.length?{id,page,images,link:SITES[language]+'/post/'+id}:null};
  }
  return {exists:false,hasOlder:false,comic:null};
}

type GetPage = (page:number,signal?:AbortSignal)=>Promise<ArchivePage>;

export async function fetchPage(page:number,signal?:AbortSignal,language:Language='fr'):Promise<ArchivePage>{
  if(!Number.isSafeInteger(page)||page<1||page>MAX_PAGE)throw new Error('Invalid page');
  const controller=new AbortController();
  const cancel=()=>controller.abort();
  if(signal?.aborted)cancel();
  signal?.addEventListener('abort',cancel,{once:true});
  const timer=setTimeout(cancel,12000);
  try{
    const site=SITES[language];
    const response=await fetch(page===1?site+'/':site+'/page/'+page,{signal:controller.signal});
    if(response.status===404)return {exists:false,hasOlder:false,comic:null};
    if(!response.ok)throw new Error('HTTP '+response.status);
    if(new URL(response.url||site).hostname!==new URL(site).hostname)throw new Error('Unexpected redirect');
    return parsePage(await response.text(),page,language);
  }finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);}
}

// The original theme exposes a previous-button link until its last page.
// Verify the known bound, adjusting via exponential/binary search only if it changes.
export async function discoverLast(get:GetPage,signal?:AbortSignal,seed=VERIFIED_LAST_PAGE){
  let low=1,high=seed;
  const first=await get(high,signal);
  if(first.exists&&!first.hasOlder)return high;
  if(first.exists){
    low=high;let step=16;
    while(high<MAX_PAGE){
      high=Math.min(MAX_PAGE,low+step);
      const probe=await get(high,signal);
      if(probe.exists&&!probe.hasOlder)return high;
      if(!probe.exists)break;
      low=high;step*=2;
    }
  }else if(high===1){throw new Error('Archive unavailable');}
  while(high-low>1){
    const mid=Math.floor((high+low)/2);
    const probe=await get(mid,signal);
    if(probe.exists){
      if(!probe.hasOlder)return mid;
      low=mid;
    }else high=mid;
  }
  return low;
}

export function createReader(get:GetPage=fetchPage,random:()=>number=Math.random,seed=VERIFIED_LAST_PAGE){
  let last:number|undefined;
  return async(recent:readonly string[]=[],requested?:number,signal?:AbortSignal):Promise<Comic>=>{
    if(last===undefined)last=await discoverLast(get,signal,seed);
    const tried=new Set<number>();
    for(let i=0;i<10;i++){
      if(signal?.aborted)throw new Error('Cancelled');
      let page=requested!==undefined&&i===0?Math.max(1,Math.min(last,requested)):1+Math.min(last-1,Math.max(0,Math.floor(random()*last)));
      for(let j=0;tried.has(page)&&j<last;j++)page=page%last+1;
      if(tried.has(page))break;
      tried.add(page);
      const result=await get(page,signal);
      if(result.comic&&(requested!==undefined&&i===0||!recent.slice(0,Math.max(1,last-1)).includes(result.comic.id)))return {...result.comic,lastPage:last};
    }
    throw new Error('Publication introuvable');
  };
}

export const readers = {
  fr:createReader((page,signal)=>fetchPage(page,signal,'fr'),Math.random,VERIFIED_LAST_PAGE),
  en:createReader((page,signal)=>fetchPage(page,signal,'en'),Math.random,VERIFIED_EN_LAST_PAGE),
};
