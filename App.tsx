import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View, useColorScheme, useWindowDimensions} from 'react-native';
import {Image} from 'expo-image';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import {randomComic,type Comic} from './src/tumblr';

const palette={
  dark:{bg:'#15121C',card:'#211C2C',border:'#42354E',text:'#FFF2FA',muted:'#C2AFC4',primary:'#F5B6D7',ink:'#331C31',error:'#FFB1AC',soft:'#34293E'},
  light:{bg:'#FAF4F8',card:'#FFFFFF',border:'#EADBE5',text:'#2E2030',muted:'#79667A',primary:'#8B3978',ink:'#FFFFFF',error:'#AA2938',soft:'#F3E2EC'},
};
function Reader(){
  const dark=useColorScheme()==='dark',c=dark?palette.dark:palette.light;
  const {width}=useWindowDimensions(),layoutWidth=Math.min(width-32,760);
  const [comic,setComic]=useState<Comic|null>(null);
  const [busy,setBusy]=useState(true),[error,setError]=useState(false);
  const [ratios,setRatios]=useState<Record<string,number>>({});
  const [failed,setFailed]=useState<string[]>([]);
  const recent=useRef<string[]>([]);
  const req=useRef<AbortController|null>(null);
  const scroll=useRef<React.ComponentRef<typeof ScrollView>>(null);
  async function load(page?:number){
    req.current?.abort();
    const controller=new AbortController();req.current=controller;
    setBusy(true);setError(false);setFailed([]);
    try{
      const next=await randomComic(recent.current,page,controller.signal);
      if(controller.signal.aborted)return;
      recent.current=[next.id,...recent.current].slice(0,16);
      setComic(next);setRatios({});scroll.current?.scrollTo({y:0,animated:false});
    }catch{if(!controller.signal.aborted)setError(true);}
    finally{if(!controller.signal.aborted)setBusy(false);}
  }
  useEffect(()=>{void load();return()=>req.current?.abort();},[]);
  const openOriginal=()=>{if(comic)void Linking.openURL(comic.link).catch(()=>setError(true));};
  return <SafeAreaView style={[styles.root,{backgroundColor:c.bg}]}>
    <StatusBar style={dark?'light':'dark'}/>
    <View style={[styles.header,{borderBottomColor:c.border}]}>
      <View style={[styles.mark,{backgroundColor:c.primary}]}><Text style={{color:c.ink,fontSize:23,fontWeight:'900'}}>▤</Text></View>
      <View style={{flex:1}}>
        <Text style={[styles.title,{color:c.text}]}>Assignée garçon</Text>
        <Text style={[styles.eyebrow,{color:c.muted}]}>LECTEUR NON OFFICIEL · SOPHIE LABELLE</Text>
      </View>
    </View>
    <ScrollView ref={scroll} style={{flex:1}} contentContainerStyle={styles.scroll}>
      <View style={{width:layoutWidth,alignSelf:'center',gap:12}}>
        <Text style={[styles.intro,{color:c.muted}]}>Redécouvre une planche de la BD, au fil du hasard.</Text>
        {comic&&<View style={[styles.card,{backgroundColor:c.card,borderColor:c.border}]}>
          <View style={styles.cardHead}>
            <View><Text style={[styles.date,{color:c.muted}]}>PLANCHE</Text><Text style={[styles.comicTitle,{color:c.text}]}>#{comic.page} <Text style={{fontSize:14,color:c.muted,fontWeight:'500'}}>/ {comic.lastPage}</Text></Text></View>
            <View style={{flexDirection:'row',gap:8}}>
              <Pressable disabled={busy||comic.page===comic.lastPage} accessibilityRole="button" accessibilityLabel="Planche plus ancienne" onPress={()=>void load(comic.page+1)} style={[styles.small,{backgroundColor:c.soft,opacity:busy||(comic.page===comic.lastPage) ? .4 : 1}]}><Text style={{color:c.text,fontSize:20}}>‹</Text></Pressable>
              <Pressable disabled={busy||comic.page===1} accessibilityRole="button" accessibilityLabel="Planche plus récente" onPress={()=>void load(comic.page-1)} style={[styles.small,{backgroundColor:c.soft,opacity:busy||(comic.page===1) ? .4 : 1}]}><Text style={{color:c.text,fontSize:20}}>›</Text></Pressable>
            </View>
          </View>
          {comic.images.map(pic=><View key={pic.uri} style={{backgroundColor:'#fff',marginHorizontal:8,borderRadius:8,overflow:'hidden'}}>
            {failed.includes(pic.uri)?<Pressable onPress={openOriginal} style={{padding:24}} accessibilityRole="link"><Text style={{color:'#444',textAlign:'center'}}>Image indisponible. Voir la publication originale.</Text></Pressable>:
            <Image source={{uri:pic.uri}} recyclingKey={pic.uri} cachePolicy="memory" contentFit="contain"
              accessibilityLabel={'Planche '+comic.page}
              style={{width:'100%',aspectRatio:ratios[pic.uri]??0.85}}
              onLoad={({source})=>{if(source.width>0&&source.height>0)setRatios(prev=>({...prev,[pic.uri]:source.width/source.height}));}}
              onError={()=>setFailed(prev=>[...prev,pic.uri])}/>}
          </View>)}
          <View style={styles.creditArea}>
            <Text style={{color:c.muted,fontSize:12}}>© Sophie Labelle · Assignée garçon</Text>
            <Pressable accessibilityRole="link" onPress={openOriginal}><Text style={{color:c.primary,fontWeight:'700',fontSize:14,paddingVertical:8}}>Voir sur Tumblr ↗</Text></Pressable>
          </View>
        </View>}
        {busy&&!comic&&<View style={[styles.placeholder,{backgroundColor:c.card,borderColor:c.border}]}><ActivityIndicator size="large" color={c.primary}/><Text style={{color:c.muted}}>On cherche une planche…</Text></View>}
        {error&&<View accessibilityRole="alert" style={[styles.notice,{backgroundColor:c.card,borderColor:c.border}]}><Text style={{color:c.error,fontWeight:'600'}}>Impossible de charger une planche.</Text><Pressable onPress={()=>void load()} accessibilityRole="button"><Text style={{color:c.primary,padding:12,fontWeight:'700'}}>Réessayer</Text></Pressable></View>}
      </View>
    </ScrollView>
    <View style={[styles.footer,{backgroundColor:c.bg,borderTopColor:c.border}]}>
      <Pressable disabled={busy} accessibilityRole="button" accessibilityState={{disabled:busy}} onPress={()=>void load()} style={({pressed})=>[styles.randomButton,{width:layoutWidth,backgroundColor:c.primary,opacity:busy ? .65 : pressed ? .82 : 1}]}>
        {busy?<ActivityIndicator color={c.ink}/>:<Text style={{color:c.ink,fontSize:27,fontWeight:'700'}}>⤨</Text>}
        <Text style={[styles.buttonText,{color:c.ink}]}>{busy?'On cherche une planche…':'Au hasard'}</Text>
      </Pressable>
    </View>
  </SafeAreaView>;
}
export default function App(){return <SafeAreaProvider><Reader/></SafeAreaProvider>}
const styles=StyleSheet.create({
 root:{flex:1},header:{minHeight:78,paddingHorizontal:18,paddingVertical:12,flexDirection:'row',alignItems:'center',gap:12,borderBottomWidth:StyleSheet.hairlineWidth},
 mark:{width:46,height:46,borderRadius:16,alignItems:'center',justifyContent:'center'},title:{fontSize:23,fontWeight:'800',letterSpacing:-.8},
 eyebrow:{fontSize:9,fontWeight:'700',letterSpacing:1,marginTop:3},scroll:{padding:16},intro:{fontSize:13,lineHeight:20,paddingHorizontal:2},
 card:{borderRadius:22,borderWidth:1,overflow:'hidden',gap:8},cardHead:{padding:17,paddingBottom:8,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 date:{fontSize:11,fontWeight:'700',letterSpacing:.6},comicTitle:{fontSize:23,fontWeight:'800',letterSpacing:-.5},
 small:{width:44,height:44,borderRadius:14,alignItems:'center',justifyContent:'center'},creditArea:{padding:15,paddingTop:7,alignItems:'center',gap:2},
 placeholder:{minHeight:340,borderRadius:22,borderWidth:1,justifyContent:'center',alignItems:'center',gap:16},notice:{borderRadius:16,padding:16,borderWidth:1,alignItems:'center'},
 footer:{padding:16,paddingTop:12,borderTopWidth:StyleSheet.hairlineWidth,alignItems:'center'},randomButton:{minHeight:59,borderRadius:20,justifyContent:'center',alignItems:'center',flexDirection:'row',gap:10,paddingHorizontal:16},buttonText:{fontSize:17,fontWeight:'800'},
});
