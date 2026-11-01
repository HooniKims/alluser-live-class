import { museumResponse } from './museum';
import { demoLength, value, isSyncedScene } from '../public/block-data.js';
import lecture from '../content/lecture.md';
import { DurableObject } from 'cloudflare:workers';
import { splitSlides, stripNotes } from '../public/markdown.js';
import { sampleMetadata, sampleResponse } from './samples';
import { cookieToken, issueToken, passwordMatches, verifyToken } from './auth';

export interface Env {
  ASSETS: Fetcher;
  CLASSROOMS: DurableObjectNamespace<Classroom>;
  HOST_PASSWORD?: string;
}
const slides = splitSlides(lecture);
const CODE = /^[A-HJ-NP-Z2-9]{6}$/;
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_MESSAGE = 4096, MAX_STUDENTS = 300, LIFETIME = 24*60*60*1000;
const securityHeaders = {
  'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'no-referrer',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' https:; connect-src 'self' ws: wss:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
};
function json(data: unknown, status=200, headers: Record<string,string>={}) {
  return Response.json(data,{status,headers:{...securityHeaders,'Cache-Control':'no-store',...headers}});
}
function fail(message: string, status=400) { return json({error:message},status); }
async function readJSON(request: Request): Promise<Record<string,unknown>> {
  if (!request.headers.get('content-type')?.includes('application/json')) throw new Error('JSON 요청이 필요합니다.');
  const reader = request.body?.getReader();
  if (!reader) throw new Error('입력값이 없습니다.');
  const chunks: Uint8Array[]=[]; let length=0;
  while(true) {
    const {value,done}=await reader.read(); if(done) break;
    length+=value.byteLength;
    if(length>MAX_MESSAGE) { await reader.cancel(); throw new Error('요청이 너무 큽니다.'); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(length); let offset=0;
  for(const c of chunks) {bytes.set(c,offset);offset+=c.length;}
  const data=JSON.parse(new TextDecoder().decode(bytes));
  if(!data || typeof data!=='object' || Array.isArray(data)) throw new Error('올바르지 않은 요청입니다.');
  return data;
}
function makeCode() { return [...crypto.getRandomValues(new Uint8Array(6))].map(n=>ALPHABET[n%32]).join(''); }

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url=new URL(request.url), path=url.pathname;
    try {
      if(path.startsWith('/api/')) {
        const mutating=request.method!=='GET' || request.headers.get('Upgrade')?.toLowerCase()==='websocket';
        if(mutating && request.headers.get('Origin')!==url.origin) return fail('같은 사이트에서 요청해 주세요.',403);
        if(path==='/api/login' && request.method==='POST') {
          if(!env.HOST_PASSWORD || env.HOST_PASSWORD.length<8) return fail('강사 비밀번호가 설정되지 않았습니다. 운영자에게 문의해 주세요.',503);
          const {password}=await readJSON(request);
          if(typeof password!=='string' || password.length>256 || !await passwordMatches(password,env.HOST_PASSWORD)) return fail('비밀번호를 확인해 주세요.',401);
          const token=await issueToken(env.HOST_PASSWORD);
          return json({ok:true},200,{'Set-Cookie':`host_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200${url.protocol==='https:'?'; Secure':''}`});
        }
        if(path==='/api/logout' && request.method==='POST') return json({ok:true},200,{'Set-Cookie':'host_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'});
        if(path==='/api/session' && request.method==='GET') return json({authenticated:await verifyToken(cookieToken(request),env.HOST_PASSWORD)});
        if(path==='/api/content' && request.method==='GET') {
          const host=url.searchParams.get('role')==='host' && await verifyToken(cookieToken(request),env.HOST_PASSWORD);
          return json({markdown:host?lecture:stripNotes(lecture),samples:sampleMetadata(host)});
        }
        if(path==='/api/rooms' && request.method==='POST') {
          if(!await verifyToken(cookieToken(request),env.HOST_PASSWORD)) return fail('강사 로그인이 필요합니다.',401);
          for(let attempt=0;attempt<5;attempt++) {
            const code=makeCode();
            const response=await env.CLASSROOMS.getByName(code).fetch(new Request(`${url.origin}/internal/create`,{method:'POST',headers:{'X-Class-Code':code}}));
            if(response.status!==409) return response;
          }
          return fail('코드를 만들지 못했습니다. 다시 시도해 주세요.',503);
        }
        const match=path.match(/^\/api\/rooms\/([^/]+)(\/ws)?$/);
        if(match) {
          const code=match[1];
          if(!CODE.test(code)) return fail('올바른 6자리 수업 코드를 입력해 주세요.');
          return env.CLASSROOMS.getByName(code).fetch(request);
        }
        return fail('찾을 수 없는 요청입니다.',404);
      }
      if(request.method!=='GET' && request.method!=='HEAD') return fail('지원하지 않는 요청입니다.',405);
      if(path==='/museum' || path.startsWith('/museum/'))return museumResponse(path,securityHeaders,request.method);
      if(path==='/samples' || path.startsWith('/samples/')) return sampleResponse(path,await verifyToken(cookieToken(request),env.HOST_PASSWORD),securityHeaders,request.method);
      const isPage = path==='/' || path==='/host' || path==='/view' || /^\/(c|host)\/[A-HJ-NP-Z2-9]{6}$/.test(path);
      const assetURL = new URL(isPage?'/index.html':path,url.origin);
      const asset=await env.ASSETS.fetch(new Request(assetURL,request));
      const response=new Response(asset.body,asset);
      for(const [key,value] of Object.entries(securityHeaders)) response.headers.set(key,value);
      if(isPage) response.headers.set('Cache-Control','no-cache');
      return response;
    } catch(error) {
      // Do not log passwords, participant names, cookies, or request URLs.
      if(error instanceof SyntaxError) return fail('입력 형식을 확인해 주세요.');
      if(error instanceof Error && /요청|입력|JSON/.test(error.message)) return fail(error.message);
      return fail('일시적인 오류입니다. 잠시 후 다시 시도해 주세요.',500);
    }
  }
} satisfies ExportedHandler<Env>;

type Checkin = 'done'|'help';
type HelpReason = '자료'|'실행'|'파일'|'스킬';
interface Timer { endAt:number; duration:number; }
interface DemoState {id:string;position:number;playing:boolean;speed:number;at:number;}
interface DemoViewState {index:number;id:string;view:'wow'|'demo';revision:number;}
interface Room { revealEnabled?:boolean; demo?:DemoState|null; demoView?:DemoViewState; anatomy?:{expanded:boolean;selected:number}|null; ui?:{index:number;state:string;at:number}|null; code:string; index:number; reveal:number; maxVisited:number; expires:number; ended:boolean; pointer:{element:string;at:number}|null; timer?:Timer|null; slideStartedAt?:number; }
interface Person { name:string; checks:Record<string,Checkin>; reasons?:Record<string,HelpReason>; helpAt?:Record<string,number>; }
interface Session { role:'host'|'student'; id:string; name:string; token:string; active:boolean; window:number; messages:number; }

export class Classroom extends DurableObject<Env> {
  private room: Room|undefined;
  private people = new Map<string,Person>();
  constructor(private state: DurableObjectState, env: Env) {
    super(state, env);
    state.blockConcurrencyWhile(async()=> {
      this.room=await state.storage.get<Room>('room');
      this.people=await state.storage.list<Person>({prefix:'person:'});
    });
    state.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'));
  }
  private sessions() {return this.state.getWebSockets().filter(ws=>(ws.deserializeAttachment() as Session)?.active);}
  private participants() {
    return new Map(this.sessions().map(ws=>ws.deserializeAttachment() as Session).filter(s=>s.role==='student').map(s=>[s.id,s.name]));
  }
  private send(ws:WebSocket,value:unknown) {try{ws.send(JSON.stringify(value));}catch{/* Closed socket: the close handler updates presence. */}}
  private snapshot(session:Session) {
    const room=this.room!;
    const present=this.participants();
    const common={type:'state',code:room.code,index:room.index,reveal:room.reveal,revealEnabled:!!room.revealEnabled,maxVisited:room.maxVisited,pointer:room.pointer,connected:present.size,expires:room.expires,timer:room.timer || null,serverNow:Date.now(),slideStartedAt:room.slideStartedAt || null,demo:room.demo || null,demoView:room.demoView || null,anatomy:room.anatomy || null,ui:room.ui || null};
    if(session.role==='host') {
      const roster=[...this.people.entries()].map(([key,p])=>({id:key.slice(7),name:p.name,online:present.has(key.slice(7)),status:p.checks[String(room.index)] || null,reason:p.reasons?.[String(room.index)] || null}));
      const helpRequests=[...this.people.entries()].flatMap(([key,p])=>Object.entries(p.checks).filter(([,status])=>status==='help').map(([index])=>({id:key.slice(7),name:p.name,index:Number(index),reason:p.reasons?.[index] || '',at:p.helpAt?.[index] || 0})));
      return {...common,roster,helpRequests,counts:{done:roster.filter(p=>p.status==='done').length,help:roster.filter(p=>p.status==='help').length,total:this.people.size},helpNames:roster.filter(p=>p.status==='help').map(p=>p.name)};
    }
    const person=this.people.get(`person:${session.id}`);
    return {...common,checks:person?.checks || {},reasons:person?.reasons || {}};
  }
  private broadcast() {
    if(!this.room || this.room.ended) return;
    for(const ws of this.sessions()) this.send(ws,this.snapshot(ws.deserializeAttachment() as Session));
  }
  private async end() {
    if(this.room) {this.room.ended=true; await this.state.storage.put('room',this.room);}
    for(const ws of this.sessions()) {this.send(ws,{type:'ended'});ws.close(1000,'수업 종료');}
    this.people.clear();
    // Alarm performs final deletion, including all participant names and check-ins.
    await this.state.storage.setAlarm(Date.now()+1000);
  }
  async fetch(request:Request): Promise<Response> {
    return this.state.blockConcurrencyWhile(async()=> {
      const url=new URL(request.url);
      if(url.pathname==='/internal/create' && request.method==='POST') {
        if(this.room) return fail('이미 사용 중인 코드입니다.',409);
        const code=request.headers.get('X-Class-Code') || '';
        if(!CODE.test(code)) return fail('잘못된 코드입니다.');
        this.room={code,index:0,reveal:slides[0].steps,maxVisited:0,expires:Date.now()+LIFETIME,ended:false,pointer:null,timer:null,slideStartedAt:Date.now()};
        await this.state.storage.put('room',this.room);
        await this.state.storage.setAlarm(this.room.expires);
        return json({code},201);
      }
      if(!this.room) return fail('수업을 찾을 수 없습니다. 코드를 확인해 주세요.',404);
      if(this.room.ended || this.room.expires<=Date.now()) {
        if(!this.room.ended) await this.end();
        return fail('종료된 수업입니다.',410);
      }
      if(request.method!=='GET') return fail('지원하지 않는 요청입니다.',405);
      if(!url.pathname.endsWith('/ws')) {
        const participant=url.searchParams.get('participant');
        if(participant && !this.people.has(`person:${participant}`) && this.people.size>=MAX_STUDENTS) return fail('수업 정원(300명)이 찼습니다.',429);
        return json({code:this.room.code,expires:this.room.expires});
      }
      if(request.headers.get('Upgrade')?.toLowerCase()!=='websocket') return fail('WebSocket 연결이 필요합니다.',426);
      const role=url.searchParams.get('role');
      if(role!=='host' && role!=='student') return fail('역할을 확인해 주세요.');
      const token=cookieToken(request);
      if(role==='host' && !await verifyToken(token,this.env.HOST_PASSWORD)) return fail('강사 로그인이 필요합니다.',401);
      const id=role==='host'?crypto.randomUUID():url.searchParams.get('id') || '';
      const name=(url.searchParams.get('name') || '').normalize('NFC').trim();
      if(role==='student' && (!/^[a-f0-9-]{36}$/.test(id) || !name || [...name].length>20 || /[\u0000-\u001f\u007f]/.test(name))) return fail('이름은 1~20자로 입력해 주세요.');
      const existing=this.people.get(`person:${id}`);
      if(role==='student' && !existing && this.people.size>=MAX_STUDENTS) return fail('수업 정원(300명)이 찼습니다.',429);
      const active=this.sessions();
      const duplicate=active.find(ws=>{const s=ws.deserializeAttachment() as Session;return role==='student' && s.role==='student' && s.id===id;});
      if(active.length>=305 && !duplicate) return fail('접속자가 많습니다. 잠시 후 다시 시도해 주세요.',429);
      if(role==='host' && active.filter(ws=>(ws.deserializeAttachment() as Session).role==='host').length>=5) return fail('강사 창은 최대 5개까지 열 수 있습니다.',429);
      if(duplicate) {const old=duplicate.deserializeAttachment() as Session;old.active=false;duplicate.serializeAttachment(old);duplicate.close(4001,'다른 창에서 연결했습니다.');}
      if(role==='student') {
        const person={name,checks:existing?.checks || {},reasons:existing?.reasons || {},helpAt:existing?.helpAt || {}};
        this.people.set(`person:${id}`,person);await this.state.storage.put(`person:${id}`,person);
      }
      const [client,server]=Object.values(new WebSocketPair());
      this.state.acceptWebSocket(server);
      server.serializeAttachment({role,id,name,token:role==='host'?token:'',active:true,window:Date.now(),messages:0} satisfies Session);
      this.broadcast();
      return new Response(null,{status:101,webSocket:client});
    });
  }
  async webSocketMessage(ws:WebSocket,message:string|ArrayBuffer) {
    await this.state.blockConcurrencyWhile(async()=> {
      const session=ws.deserializeAttachment() as Session;
      if(!session?.active) return;
      if(typeof message!=='string' || new TextEncoder().encode(message).byteLength>MAX_MESSAGE) {ws.close(1009,'메시지가 너무 큽니다.');return;}
      if(!this.room || this.room.ended || this.room.expires<=Date.now()) {await this.end();return;}
      if(Date.now()-session.window>10000) {session.window=Date.now();session.messages=0;}
      session.messages++;ws.serializeAttachment(session);
      if(session.messages>60) {this.send(ws,{type:'error',message:'조작이 너무 빠릅니다. 잠시 후 다시 시도해 주세요.'});return;}
      let data:Record<string,unknown>;
      try{data=JSON.parse(message);if(!data || typeof data!=='object' || Array.isArray(data) || typeof data.type!=='string') throw new Error();}
      catch{this.send(ws,{type:'error',message:'올바르지 않은 메시지입니다.'});return;}
      const hostActions=['move','reveal','pointer','end','timer','demo','demoView','anatomy','ui','resolveHelp'];
      if(hostActions.includes(String(data.type))) {
        if(session.role!=='host' || !await verifyToken(session.token,this.env.HOST_PASSWORD)) {this.send(ws,{type:'error',message:'강사 권한이 필요합니다.'});return;}
        if(data.type==='end') {await this.end();return;}
        if(data.type==='resolveHelp') {
          if(typeof data.id!=='string' || !Number.isInteger(data.index))return;
          const person=this.people.get(`person:${data.id}`),key=String(data.index);
          if(!person || person.checks[key]!=='help' || (person.helpAt?.[key] || 0)!==data.at)return;
          delete person.checks[key];delete person.reasons?.[key];delete person.helpAt?.[key];
          await this.state.storage.put(`person:${data.id}`,person);this.broadcast();return;
        }
        if(data.type==='move') {
          if(!Number.isInteger(data.index) || Number(data.index)<0 || Number(data.index)>=slides.length) {this.send(ws,{type:'error',message:'슬라이드 범위를 확인해 주세요.'});return;}
          if(this.room.index!==Number(data.index)) {
            this.room.slideStartedAt=Date.now();
            const scenes=slides[Number(data.index)].scenes,demo=scenes.find((s:{kind:string})=>isSyncedScene(s.kind));
            const gated=demo?.kind==='demo'&&scenes.some((s:{kind:string})=>s.kind==='assembly'||s.kind==='reuse');
            this.room.demo=demo?{id:value(demo.data,'id'),position:0,playing:!gated,speed:1,at:Date.now()}:null;
            this.room.demoView={index:Number(data.index),id:gated?value(demo.data,'id'):'',view:'wow',revision:(this.room.demoView?.revision || 0)+1};
            this.room.anatomy={expanded:false,selected:0};
            this.room.ui=null;
          }
          this.room.revealEnabled=false;this.room.index=Number(data.index);this.room.reveal=slides[this.room.index].steps;
          this.room.maxVisited=Math.max(this.room.maxVisited,this.room.index);this.room.pointer=null;
        }
        if(data.type==='demoView') {
          const scenes=slides[this.room.index].scenes,demo=scenes.find((s:{kind:string})=>s.kind==='demo');
          if(!Number.isInteger(data.index) || data.index!==this.room.index || !demo || data.id!==value(demo.data,'id') || !scenes.some((s:{kind:string})=>s.kind==='assembly'||s.kind==='reuse') || (data.view!=='wow'&&data.view!=='demo'))return;
          const id=value(demo.data,'id'),now=Date.now(),current=this.room.demo?.id===id?this.room.demo:null;
          const position=Math.min(demoLength(demo.data),Math.max(0,(current?.position || 0)+(current?.playing?Math.max(0,now-current.at)/1000*current.speed:0)));
          this.room.demoView={index:this.room.index,id,view:data.view,revision:(this.room.demoView?.revision || 0)+1};
          // One persisted update opens and restarts, or closes and pauses, for every viewer.
          this.room.demo={id,position:data.view==='demo'?0:position,playing:data.view==='demo',speed:data.view==='demo'?1:current?.speed || 1,at:now};
        }
        if(data.type==='demo') {
          const demo=slides[this.room.index].scenes.find((s:{kind:string})=>isSyncedScene(s.kind));
          if(!demo || data.id!==value(demo.data,'id') || typeof data.position!=='number' || !Number.isFinite(data.position) || data.position<0 || data.position>demoLength(demo.data) || typeof data.playing!=='boolean' || ![.75,1,2].includes(Number(data.speed)) || typeof data.speed!=='number') return;
          // A delayed playback message must not restart a demo after its surface was closed.
          if(data.playing && slides[this.room.index].scenes.some((s:{kind:string})=>s.kind==='assembly'||s.kind==='reuse') && this.room.demoView?.view!=='demo')return;
          this.room.demo={id:String(data.id),position:data.position,playing:data.playing,speed:data.speed,at:Date.now()};
        }
        if(data.type==='anatomy') {
          if(!slides[this.room.index].scenes.some((s:{kind:string})=>s.kind==='anatomy') || typeof data.expanded!=='boolean' || !Number.isInteger(data.selected) || Number(data.selected)<0 || Number(data.selected)>=6)return;
          this.room.anatomy={expanded:data.expanded,selected:Number(data.selected)};
        }
        if(data.type==='ui') {
          // Host-side opens, tabs, flips and levels inside the current slide, mirrored to followers.
          if(data.index!==this.room.index || typeof data.state!=='string' || !/^[0-9a-z.]{0,300}$/.test(data.state))return;
          this.room.ui={index:this.room.index,state:data.state,at:Date.now()};
        }
        if(data.type==='reveal') {
          if(!Number.isInteger(data.reveal) || Number(data.reveal)<0 || Number(data.reveal)>slides[this.room.index].steps) return;
          this.room.reveal=Number(data.reveal);
          this.room.revealEnabled=slides[this.room.index].steps>1 && (typeof data.enabled==='boolean'?data.enabled:data.reveal!==slides[this.room.index].steps);
          if(!this.room.revealEnabled)this.room.reveal=slides[this.room.index].steps;
        }
        if(data.type==='pointer') {
          if(typeof data.element!=='string' || !/^(title|e\d+)$/.test(data.element)) return;
          if(data.element!=='title' && Number(data.element.slice(1))>this.room.reveal) return;
          this.room.pointer={element:data.element,at:Date.now()};
        }
        if(data.type==='timer') {
          if(data.action==='start') {
            if(!Number.isInteger(data.seconds) || Number(data.seconds)<1 || Number(data.seconds)>3600) {this.send(ws,{type:'error',message:'타이머는 1초~60분으로 설정해 주세요.'});return;}
            this.room.timer={endAt:Date.now()+Number(data.seconds)*1000,duration:Number(data.seconds)*1000};
          }else if(data.action==='stop')this.room.timer=null;
          else if(data.action==='extend' && this.room.timer) {
            const remaining=Math.max(0,this.room.timer.endAt-Date.now());
            if(remaining+60000>3600000)return;
            this.room.timer={endAt:Date.now()+remaining+60000,duration:Math.max(this.room.timer.duration,remaining+60000)};
          }else return;
        }
        await this.state.storage.put('room',this.room);this.broadcast();return;
      }
      if(data.type==='checkin' && session.role==='student') {
        if(!Number.isInteger(data.index) || Number(data.index)<0 || Number(data.index)>this.room.maxVisited || !['done','help',null].includes(data.status as Checkin|null)) return;
        const person=this.people.get(`person:${session.id}`)!;
        const key=String(data.index);
        if(data.status==='help' && !['자료','실행','파일','스킬'].includes(String(data.reason))) {this.send(ws,{type:'error',message:'도움이 필요한 이유를 골라 주세요.'});return;}
        person.reasons ||= {};person.helpAt ||= {};
        if(data.status==='help')person.helpAt[key] ||= Date.now();else delete person.helpAt[key];
        if(data.status==='help')person.reasons[key]=data.reason as HelpReason;else delete person.reasons[key];
        // Set the desired status rather than toggling server-side: retries are idempotent.
        if(data.status===null) delete person.checks[key]; else person.checks[key]=data.status as Checkin;
        await this.state.storage.put(`person:${session.id}`,person);this.broadcast();return;
      }
      this.send(ws,{type:'error',message:'지원하지 않는 조작입니다.'});
    });
  }
  async webSocketClose(ws:WebSocket,code:number,reason:string) {
    const session=ws.deserializeAttachment() as Session;
    if(session){session.active=false;ws.serializeAttachment(session);}
    try{ws.close(code===1005?1000:code,reason);}catch{/* Already closed. */}
    this.broadcast();
  }
  async webSocketError(ws:WebSocket) {await this.webSocketClose(ws,1011,'연결 오류');}
  async alarm() {
    await this.state.blockConcurrencyWhile(async()=> {
      for(const ws of this.sessions()) {this.send(ws,{type:'ended'});ws.close(1000,'수업 종료');}
      this.people.clear();this.room=undefined;
      await this.state.storage.deleteAll();
    });
  }
}
