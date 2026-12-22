import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parsePage} from '../src/tumblr.ts';
import {shareComicLink} from '../src/share.ts';

const comicMarkup=(id:string)=>`<article class="post postid-${id} photo"><figure class="photo-hires-item"><img src="https://64.media.tumblr.com/mock.jpg"></figure></article>`;

test('shares exactly the original permalink of the displayed French or English comic',async()=>{
  const calls:{message:string}[]=[];
  const share=async(content:{message:string})=>{calls.push(content);};
  await shareComicLink(null,share);
  await shareComicLink(parsePage(comicMarkup('796119750190284800'),60,'fr').comic,share);
  await shareComicLink(parsePage(comicMarkup('796119750190284801'),61,'en').comic,share);
  assert.deepEqual(calls,[{message:'https://assigneegarcon.tumblr.com/post/796119750190284800'},{message:'https://assignedmale.tumblr.com/post/796119750190284801'}]);
});
test('share errors can be handled independently of comic loading',async()=>{
  await assert.rejects(shareComicLink({link:'https://assignedmale.tumblr.com/post/796119750190284801'},async()=>{throw new Error('share failed');}),/share failed/);
});
