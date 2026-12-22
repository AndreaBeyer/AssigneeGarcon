import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parsePage,createReader,discoverLast,SITE} from '../src/tumblr.ts';

const markup=(p:number,last=5,id=String(100+p),photo=true)=>'<article class="post postid-'+id+' photo"><figure class="photo-item" style="display:none"><img src="https://64.media.tumblr.com/mock_500.jpg"></figure><figure class="photo-hires-item">'+(photo?'<img src="https://64.media.tumblr.com/mock_1280.jpg">':'')+'</figure></article>'+(p<last?'<a class="previous-button" href="/page/'+(p+1)+'">older</a>':'')+'<img src="https://64.media.tumblr.com/avatar_foo.pnj">';
test('extracts one original high resolution strip only and preserves exact ID',()=>{
 const a=parsePage(markup(60,70,'796119750190284800'),60);
 assert.equal(a.exists,true);assert.equal(a.hasOlder,true);assert.equal(a.comic?.id,'796119750190284800');
 assert.equal(a.comic?.link,SITE+'/post/796119750190284800');
 assert.deepEqual(a.comic?.images,[{uri:'https://64.media.tumblr.com/mock_1280.jpg'}]);
});
test('rejects offsite content and ignores non-post images',()=>{
 assert.equal(parsePage('<img src="https://64.media.tumblr.com/avatar_test.pnj">',1).exists,false);
 assert.equal(parsePage('<article class="post postid-2 text"><img src="https://evil.example/a.jpg"></article>',1).comic,null);
});
test('handles modern Tumblr full figures',()=>{
 const r=parsePage('<article class="post postid-123 text"><figure class="tmblr-full"><img class="post_media_photo image" src="https://64.media.tumblr.com/test.jpg"></figure></article>',1);
 assert.equal(r.comic?.images.length,1);assert.equal(r.hasOlder,false);
});
test('finds updated page bounds and avoids immediate repetition',async()=>{
 const get=async(p:number)=>parsePage(p<=5?markup(p,5,String(p),p!==2):'<html></html>',p);
 assert.equal(await discoverLast(get,undefined,3),5);
 const reader=createReader(get,()=>0,5);
 assert.equal((await reader(['1'])).id,'3');
 assert.equal((await reader([],5)).id,'5');
});

test('English posts link only to their own original Tumblr',()=>{
 const result=parsePage(markup(60,70,'796119750190284801'),60,'en');
 assert.equal(result.comic?.link,'https://assignedmale.tumblr.com/post/796119750190284801');
});
