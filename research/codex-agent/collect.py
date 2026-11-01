"""Reproduce discovery; raw third-party subtitles stay in /tmp, not in git."""
import subprocess,json,concurrent.futures,datetime,pathlib
ROOT=pathlib.Path(__file__).resolve().parent
QUERIES=['코덱스 에이전트 만들기','Codex 앱 비개발자','AGENTS.md 업무 자동화','Codex skills 만들기','Codex 교사','Codex desktop non developer workflow','Codex personal assistant agent','Codex skills document automation','Codex AGENTS.md tutorial','Codex app teacher lesson planning','Codex spreadsheet meeting notes automation','Codex skill creator tutorial']
def search(pair):
 i,q=pair
 r=subprocess.run(['yt-dlp','--flat-playlist','--dump-json','--no-warnings',f'ytsearch5:{q}'],capture_output=True,text=True,timeout=150)
 rows=[json.loads(s) for s in r.stdout.splitlines() if s.startswith('{')]
 out={'query_id':f'Q{i:02}','query':q,'searched_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'method':'yt-dlp ytsearch5 flat-playlist','returncode':r.returncode,'error':r.stderr[-1000:],'results':[{k:x.get(k) for k in ['id','title','channel','duration','view_count','url','description']} for x in rows]}
 (ROOT/'sources'/f'query-{i:02}.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
 print(i,q,len(rows),flush=True)
 return out
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as ex: results=list(ex.map(search,enumerate(QUERIES,1)))
 videos={}
 for r in results:
  for x in r['results']:
   if x['id'] not in videos: videos[x['id']]={**x,'query_ids':[],'published_date':None,'review_status':'candidate_only'}
   videos[x['id']]['query_ids'].append(r['query_id'])
 (ROOT/'videos.json').write_text(json.dumps({'collected_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'queries':[{k:v for k,v in x.items() if k!='results'} for x in results],'videos':list(videos.values())},ensure_ascii=False,indent=2))
 print('unique',len(videos),flush=True)
