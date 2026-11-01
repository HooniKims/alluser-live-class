import pathlib,json,subprocess,concurrent.futures,datetime
R=pathlib.Path(__file__).resolve().parent
CACHE=pathlib.Path('/tmp/agent-cases-metadata'); CACHE.mkdir(exist_ok=True)
def run(v):
 p=CACHE/(v['id']+'.json')
 try:
  if p.exists(): d=json.loads(p.read_text())
  else:
   r=subprocess.run(['yt-dlp','--skip-download','--dump-single-json','--no-warnings',v['url']],capture_output=True,text=True,timeout=100)
   if not r.stdout.strip(): raise RuntimeError(r.stderr[-500:])
   d=json.loads(r.stdout); p.write_text(r.stdout)
  for k in ['title','channel','duration','view_count','upload_date','description','chapters','language']: v[k]=d.get(k)
  date=d.get('upload_date'); v['published_date']=f'{date[:4]}-{date[4:6]}-{date[6:]}' if date else None
  v['metadata_status']='youtube_extracted';v['metadata_checked_at']=datetime.datetime.now(datetime.timezone.utc).isoformat()
  v['subtitle_languages']=list(d.get('subtitles',{}));v['auto_caption_languages']=[x for x in d.get('automatic_captions',{}) if x in ['ko','en','en-orig','ko-orig']]
  print('OK',v['id'],v['published_date'],v['title'],flush=True)
 except Exception as e: v['metadata_status']='partial';v['metadata_error']=str(e); print('ERR',v['id'],str(e)[:100],flush=True)
 return v
if __name__=='__main__':
 d=json.loads((R/'videos.json').read_text())
 with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex: d['videos']=list(ex.map(run,d['videos']))
 (R/'videos.json').write_text(json.dumps(d,ensure_ascii=False,indent=2))
