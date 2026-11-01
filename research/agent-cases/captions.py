import json,pathlib,urllib.request,datetime,hashlib,concurrent.futures,ssl
R=pathlib.Path(__file__).resolve().parent; C=pathlib.Path('/tmp/agent-cases-metadata'); O=pathlib.Path('/tmp/agent-cases-captions'); O.mkdir(exist_ok=True)
IDS=['KmcTu2EigTs','yEciwJHnWKU','zoBq-W46Fz8','SD4TsmM6N5g','-qNPPDEEExQ','-LMN51M4AOo','kPwolWHvxdc','k50ZVChTLo8','Uvmc39WKFd0','ZHoVFkKs4sI','zNqlVUUFwTk','Ou9X4yu0KG8','mHOLzwe4sMQ','8bAtx3WuRZw','cLUMay1wDgM','RHLD0XuqYXA','wtWwBDnR9ck','5eVurtxDNt0']
def run(id):
 rec={'video_id':id,'checked_at':datetime.datetime.now(datetime.timezone.utc).isoformat()}
 try:
  d=json.loads((C/(id+'.json')).read_text()); manual=d.get('subtitles',{}); auto=d.get('automatic_captions',{})
  lang=next((x for x in ['ko','en'] if x in manual),None); kind='manual'
  if lang: ls=manual[lang]
  else:
   lang=next((x for x in ['ko-orig','en-orig','en-US-orig','ko','en'] if x in auto),None); kind='auto';ls=auto.get(lang,[])
  u=next(x['url'] for x in ls if x['ext']=='json3')
  p=O/(id+'.json3')
  if not p.exists(): p.write_bytes(urllib.request.urlopen(u,timeout=35,context=ssl.create_default_context(cafile="/etc/ssl/cert.pem")).read())
  raw=p.read_bytes(); j=json.loads(raw); events=[]
  for e in j.get('events',[]):
   t=''.join(x.get('utf8','') for x in e.get('segs',[])).strip()
   if t: events.append({'seconds':round(e.get('tStartMs',0)/1000,2),'text':t})
  (O/(id+'.txt')).write_text('\n'.join(f"[{int(e['seconds'])//60:02}:{int(e['seconds'])%60:02}] {e['text']}" for e in events))
  rec.update(status='retrieved_not_yet_reviewed',language=lang,kind=kind,sha256=hashlib.sha256(raw).hexdigest(),event_count=len(events),last_caption_seconds=events[-1]['seconds'])
  print('OK',id,lang,len(events),flush=True)
 except Exception as e: rec.update(status='failed',error=str(e)); print('ERR',id,str(e),flush=True)
 (R/'sources'/('caption-'+id+'.json')).write_text(json.dumps(rec,ensure_ascii=False,indent=2))
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:list(ex.map(run,IDS))
