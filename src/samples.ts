import S0 from '../content/samples/S0.md';
import S9 from '../content/samples/S9.md';
import S11 from '../content/samples/S11.md';

import overrides from '../content/samples.json';
import { escapeHTML, renderSlide, safeURL } from '../public/markdown.js';
const documents: Record<string,string> = {S0,S9,S11};
export function sampleMetadata(host=false) {
  return Object.fromEntries(Object.entries(documents).filter(([id])=>host || id!=='S9').map(([id,text])=>[id,{
    title:text.match(/^# (.+)/)?.[1] || id,
    version:text.match(/^버전: (.+)$/m)?.[1] || '1.0',
    updated:text.match(/^수정일: (.+)$/m)?.[1] || '',
    notion:(overrides as Record<string,{notion:string}>)[id]?.notion || ''
  }]));
}
export function sampleResponse(path:string, host:boolean, headers:Record<string,string>, method:string):Response {
  const match=path.match(/^\/samples(?:\/(S\d+)(\.txt)?)?\/?$/);
  const respond=(body:string,status:number,type:string,extra={})=>new Response(method==='HEAD'?null:body,{status,headers:{...headers,'Content-Type':type,'Cache-Control':'private, no-store',...extra}});
  const html=(title:string,body:string)=>`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${escapeHTML(title)} · 올유저 라이브 클래스</title><link rel="stylesheet" href="/styles.css"></head><body class="samples-page"><header class="site-header"><a class="brand" href="/">올유저 <span>라이브 클래스</span></a><a href="/samples">자료 목록</a></header><main class="sample-document">${body}</main></body></html>`;
  if(!match || (match[1] && !documents[match[1]]))return respond(html('자료 없음','<h1>자료를 찾을 수 없어요.</h1><a href="/samples">목록으로</a>'),404,'text/html; charset=utf-8');
  const id=match[1];
  if(id==='S9' && !host)return respond(html('강사 전용 자료','<h1>강사 로그인이 필요해요.</h1><p>이 자료는 비교 활동 뒤 강사와 함께 확인합니다.</p><a href="/host">강사 로그인</a>'),401,'text/html; charset=utf-8');
  if(!id) {
    const items=Object.entries(sampleMetadata(host)).map(([key,m])=>`<article class="sample-card"><span class="sample-id">${key} · v${escapeHTML(m.version)}</span><span class="sample-badge">연수용 가상 자료</span><h2>${escapeHTML(m.title)}</h2><small>${escapeHTML(m.updated)}</small><div class="sample-actions"><a href="/samples/${key}">열기 ↗</a><a href="/samples/${key}.txt" download>TXT 받기 ↓</a></div></article>`).join('');
    return respond(html('샘플 자료','<p class="eyebrow">PRACTICE LIBRARY</p><h1>오늘 쓸 자료,<br><strong>여기에 모았어요.</strong></h1><p>모두 연수용 창작 자료입니다. 링크를 읽지 못하면 TXT를 내려받아 앱에 첨부하세요.</p><div class="sample-library">'+items+'</div>'),200,'text/html; charset=utf-8');
  }
  const text=documents[id],meta=sampleMetadata(host)[id];
  if(match[2])return respond(text,200,'text/plain; charset=utf-8',{'Content-Disposition':`attachment; filename="${id}.txt"; filename*=UTF-8''${encodeURIComponent(meta.title+'.txt')}`});
  // The body is rendered on the server; there is no client JavaScript dependency.
  const rendered=renderSlide(text).html.replace(/<button class="copy-prompt"[^>]*>.*?<\/button>/g,'');
  const notion=/^https:\/\//.test(meta.notion)?safeURL(meta.notion):'';
  const body=`<div class="sample-document-meta"><span>${id}</span><span>v${escapeHTML(meta.version)}</span><span>수정 ${escapeHTML(meta.updated)}</span><b>연수용 가상 자료</b></div><nav class="sample-actions"><a href="/samples/${id}.txt" download>TXT 받기 ↓</a>${notion?`<a href="${notion}" rel="noopener noreferrer">노션에서 보기 ↗</a>`:''}</nav><article class="sample-body">${rendered}</article>`;
  return respond(html(meta.title,body),200,'text/html; charset=utf-8');
}
