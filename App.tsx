import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator, Alert, Linking, Pressable, ScrollView, Share, StyleSheet, Text, View, useColorScheme, useWindowDimensions} from 'react-native';
import {Image} from 'expo-image';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import {readers,type Comic,type Language} from './src/tumblr';
import {shareComicLink} from './src/share.ts';

const palette={
  dark:{bg:'#15121C',card:'#211C2C',border:'#42354E',text:'#FFF2FA',muted:'#C2AFC4',primary:'#F5B6D7',ink:'#331C31',error:'#FFB1AC',soft:'#34293E'},
  light:{bg:'#FAF4F8',card:'#FFFFFF',border:'#EADBE5',text:'#2E2030',muted:'#79667A',primary:'#8B3978',ink:'#FFFFFF',error:'#AA2938',soft:'#F3E2EC'},
};
const words={
  fr:{title:'Assignée garçon',subtitle:'LECTEUR NON OFFICIEL',intro:'Redécouvre une planche de la BD, au fil du hasard.',page:'PLANCHE',older:'Planche plus ancienne',newer:'Planche plus récente',comic:'Planche',source:'Voir sur Tumblr ↗',loading:'On cherche une planche…',error:'Impossible de charger une planche.',retry:'Réessayer',random:'Au hasard',share:'Partager le lien',shareError:'Impossible d’ouvrir le menu de partage.',imageError:'Image indisponible. Voir la publication originale.'},
  en:{title:'Assigned Male',subtitle:'UNOFFICIAL READER',intro:'Rediscover a comic with a little randomness.',page:'COMIC',older:'Older comic',newer:'Newer comic',comic:'Comic',source:'View on Tumblr ↗',loading:'Finding a comic…',error:'Could not load a comic.',retry:'Try again',random:'Random comic',share:'Share link',shareError:'Could not open the share menu.',imageError:'Image unavailable. View the original post.'},
};
function ShuffleIcon({color}:{color:string}) {
  const segments = [
    [2, 4, 5, 4], [5, 4, 15, 16], [15, 16, 18, 16],
    [2, 16, 5, 16], [5, 16, 15, 4], [15, 4, 18, 4],
    [15, 1, 18, 4], [18, 4, 15, 7],
    [15, 13, 18, 16], [18, 16, 15, 19],
  ];
  return <View style={{width:22,height:20,flexShrink:0}} pointerEvents="none" accessible={false}>
    {segments.map(([x1,y1,x2,y2],i)=>{
      const length = Math.hypot(x2-x1,y2-y1);
      const angle = Math.atan2(y2-y1,x2-x1);
      return <View key={i} style={{position:'absolute',backgroundColor:color,borderRadius:1,
        width:length+1,height:2,left:1+(x1+x2-length-1)/2,top:(y1+y2)/2-1,
        transform:[{rotate:`${angle}rad`}]}}/>;
    })}
  </View>;
}

function ShareIcon({color}:{color:string}){
  return <View style={styles.shareIcon} accessible={false} pointerEvents="none">
    <View style={[styles.shareLine,{backgroundColor:color,top:7,transform:[{rotate:'-26.565deg'}]}]}/>
    <View style={[styles.shareLine,{backgroundColor:color,top:15,transform:[{rotate:'26.565deg'}]}]}/>
    <View style={[styles.shareDot,{backgroundColor:color,left:1,top:9}]}/>
    <View style={[styles.shareDot,{backgroundColor:color,left:17,top:1}]}/>
    <View style={[styles.shareDot,{backgroundColor:color,left:17,top:17}]}/>
  </View>;
}
function Reader(){
  const dark=useColorScheme()==='dark',c=dark?palette.dark:palette.light;
  const {width}=useWindowDimensions(),layoutWidth=Math.min(width-32,760);
  const [language,setLanguage]=useState<Language>('fr');
  const copy=words[language];
  const [comic,setComic]=useState<Comic|null>(null);
  const [busy,setBusy]=useState(true),[error,setError]=useState(false);
  const [ratios,setRatios]=useState<Record<string,number>>({});
  const [failed,setFailed]=useState<string[]>([]);
  const recent=useRef<Record<Language,string[]>>({fr:[],en:[]});
  const req=useRef<AbortController|null>(null);
  const scroll=useRef<React.ComponentRef<typeof ScrollView>>(null);
  async function load(page?:number){
    req.current?.abort();
    const controller=new AbortController();req.current=controller;
    setBusy(true);setError(false);setFailed([]);
    try{
      const next=await readers[language](recent.current[language],page,controller.signal);
      if(controller.signal.aborted)return;
      recent.current[language]=[next.id,...recent.current[language]].slice(0,16);
      setComic(next);setRatios({});scroll.current?.scrollTo({y:0,animated:false});
    }catch{if(!controller.signal.aborted)setError(true);}
    finally{if(!controller.signal.aborted)setBusy(false);}
  }
  useEffect(()=>{setComic(null);void load();return()=>req.current?.abort();},[language]);
  const openOriginal=()=>{if(comic)void Linking.openURL(comic.link).catch(()=>setError(true));};
  const shareComic=()=>{void shareComicLink(comic,content=>Share.share(content)).catch(()=>Alert.alert(copy.shareError));};
  return <SafeAreaView style={[styles.root,{backgroundColor:c.bg}]}>
    <StatusBar style={dark?'light':'dark'}/>
    <View style={[styles.header,{borderBottomColor:c.border}]}>
      <View style={[styles.mark,{backgroundColor:c.primary}]}><Text style={{color:c.ink,fontSize:23,fontWeight:'900'}}>▤</Text></View>
      <View style={{flex:1}}>
        <Text style={[styles.title,{color:c.text}]}>{copy.title}</Text>
        <Text style={[styles.eyebrow,{color:c.muted}]}>{copy.subtitle} · SOPHIE LABELLE</Text>
      </View>
      <View accessibilityRole="radiogroup" style={[styles.langGroup,{backgroundColor:c.soft}]}>
        {(['fr','en'] as const).map(lang=><Pressable key={lang} accessibilityRole="radio" accessibilityState={{checked:language===lang}} onPress={()=>setLanguage(lang)} style={[styles.lang,{backgroundColor:lang===language?c.primary:'transparent'}]}><Text style={{color:lang===language?c.ink:c.text,fontWeight:'700',fontSize:13}}>{lang.toUpperCase()}</Text></Pressable>)}
      </View>
    </View>
    <ScrollView ref={scroll} style={{flex:1}} contentContainerStyle={styles.scroll}>
      <View style={{width:layoutWidth,alignSelf:'center',gap:12}}>
        <Text style={[styles.intro,{color:c.muted}]}>{copy.intro}</Text>
        {comic&&<View style={[styles.card,{backgroundColor:c.card,borderColor:c.border}]}>
          <View style={styles.cardHead}>
            <View><Text style={[styles.date,{color:c.muted}]}>{copy.page}</Text><Text style={[styles.comicTitle,{color:c.text}]}>#{comic.page} <Text style={{fontSize:14,color:c.muted,fontWeight:'500'}}>/ {comic.lastPage}</Text></Text></View>
            <View style={{flexDirection:'row',gap:8}}>
              <Pressable disabled={busy||comic.page===comic.lastPage} accessibilityRole="button" accessibilityLabel={copy.older} onPress={()=>void load(comic.page+1)} style={[styles.small,{backgroundColor:c.soft,opacity:busy||(comic.page===comic.lastPage) ? .4 : 1}]}><Text style={{color:c.text,fontSize:20}}>‹</Text></Pressable>
              <Pressable disabled={busy||comic.page===1} accessibilityRole="button" accessibilityLabel={copy.newer} onPress={()=>void load(comic.page-1)} style={[styles.small,{backgroundColor:c.soft,opacity:busy||(comic.page===1) ? .4 : 1}]}><Text style={{color:c.text,fontSize:20}}>›</Text></Pressable>
            </View>
          </View>
          {comic.images.map(pic=><View key={pic.uri} style={{backgroundColor:'#fff',marginHorizontal:8,borderRadius:8,overflow:'hidden'}}>
            {failed.includes(pic.uri)?<Pressable onPress={openOriginal} style={{padding:24}} accessibilityRole="link"><Text style={{color:'#444',textAlign:'center'}}>{copy.imageError}</Text></Pressable>:
            <Image source={{uri:pic.uri}} recyclingKey={pic.uri} cachePolicy="memory" contentFit="contain"
              accessibilityLabel={copy.comic+' '+comic.page}
              style={{width:'100%',aspectRatio:ratios[pic.uri]??0.85}}
              onLoad={({source})=>{if(source.width>0&&source.height>0)setRatios(prev=>({...prev,[pic.uri]:source.width/source.height}));}}
              onError={()=>setFailed(prev=>[...prev,pic.uri])}/>}
          </View>)}
          <View style={styles.creditArea}>
            <Text style={{color:c.muted,fontSize:12}}>© Sophie Labelle · {copy.title}</Text>
            <Pressable accessibilityRole="link" onPress={openOriginal}><Text style={{color:c.primary,fontWeight:'700',fontSize:14,paddingVertical:8}}>{copy.source}</Text></Pressable>
          </View>
        </View>}
        {busy&&!comic&&<View style={[styles.placeholder,{backgroundColor:c.card,borderColor:c.border}]}><ActivityIndicator size="large" color={c.primary}/><Text style={{color:c.muted}}>{copy.loading}</Text></View>}
        {error&&<View accessibilityRole="alert" style={[styles.notice,{backgroundColor:c.card,borderColor:c.border}]}><Text style={{color:c.error,fontWeight:'600'}}>{copy.error}</Text><Pressable onPress={()=>void load()} accessibilityRole="button"><Text style={{color:c.primary,padding:12,fontWeight:'700'}}>{copy.retry}</Text></Pressable></View>}
      </View>
    </ScrollView>
    <View style={[styles.footer,{backgroundColor:c.bg,borderTopColor:c.border}]}>
      <View style={[styles.footerActions,{width:layoutWidth}]}>
        <Pressable disabled={busy} accessibilityRole="button" accessibilityState={{disabled:busy}} onPress={()=>void load()} style={({pressed})=>[styles.randomButton,{backgroundColor:c.primary,opacity:busy ? .65 : pressed ? .82 : 1}]}>
          {busy?<ActivityIndicator color={c.ink}/>:<ShuffleIcon color={c.ink}/>}
          <Text style={[styles.buttonText,{color:c.ink}]}>{busy?copy.loading:copy.random}</Text>
        </Pressable>
        <Pressable disabled={!comic} accessibilityRole="button" accessibilityLabel={copy.share} accessibilityState={{disabled:!comic}} onPress={shareComic} style={({pressed})=>[styles.shareButton,{backgroundColor:c.soft,opacity:!comic ? .4 : pressed ? .82 : 1}]}>
          <ShareIcon color={c.primary}/>
        </Pressable>
      </View>
    </View>
  </SafeAreaView>;
}
export default function App(){return <SafeAreaProvider><Reader/></SafeAreaProvider>}
const styles=StyleSheet.create({
 langGroup:{flexDirection:'row',borderRadius:22,padding:3},lang:{minWidth:40,paddingHorizontal:9,paddingVertical:9,borderRadius:18,alignItems:'center'},
 root:{flex:1},header:{minHeight:78,paddingHorizontal:18,paddingVertical:12,flexDirection:'row',alignItems:'center',gap:12,borderBottomWidth:StyleSheet.hairlineWidth},
 mark:{width:46,height:46,borderRadius:16,alignItems:'center',justifyContent:'center'},title:{fontSize:23,fontWeight:'800',letterSpacing:-.8},
 eyebrow:{fontSize:9,fontWeight:'700',letterSpacing:1,marginTop:3},scroll:{padding:16},intro:{fontSize:13,lineHeight:20,paddingHorizontal:2},
 card:{borderRadius:22,borderWidth:1,overflow:'hidden',gap:8},cardHead:{padding:17,paddingBottom:8,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 date:{fontSize:11,fontWeight:'700',letterSpacing:.6},comicTitle:{fontSize:23,fontWeight:'800',letterSpacing:-.5},
 small:{width:44,height:44,borderRadius:14,alignItems:'center',justifyContent:'center'},creditArea:{padding:15,paddingTop:7,alignItems:'center',gap:2},
 placeholder:{minHeight:340,borderRadius:22,borderWidth:1,justifyContent:'center',alignItems:'center',gap:16},notice:{borderRadius:16,padding:16,borderWidth:1,alignItems:'center'},
 footer:{padding:16,paddingTop:12,borderTopWidth:StyleSheet.hairlineWidth,alignItems:'center'},footerActions:{flexDirection:'row',gap:10,alignItems:'center'},randomButton:{flex:1,minHeight:59,borderRadius:20,justifyContent:'center',alignItems:'center',flexDirection:'row',gap:10,paddingHorizontal:16},buttonText:{fontSize:17,fontWeight:'800',includeFontPadding:false,flexShrink:1,textAlign:'center'},
 shareButton:{width:59,height:59,borderRadius:20,alignItems:'center',justifyContent:'center'},
 shareIcon:{width:24,height:24},shareLine:{position:'absolute',left:3,width:18,height:2,borderRadius:1},shareDot:{position:'absolute',width:6,height:6,borderRadius:3},
});
