"""Private offline rehearsal server. Serve only public/ plus same-origin loopback tools."""
import json,secrets,sys
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlsplit
from pathlib import Path
BASE=Path(__file__).resolve().parents[1]
PORT=int(sys.argv[1]) if len(sys.argv)>1 else 3122
authority='127.0.0.1:'+str(PORT)
token=secrets.token_urlsafe(32)
class TestServer(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(BASE/'public'),**kwargs)
 def log_message(self,*a):pass
 def end_headers(self):
  self.send_header('Cache-Control','no-store')
  self.send_header('Cross-Origin-Resource-Policy','same-origin')
  super().end_headers()
 def reply(self,body,kind):
  data=body.encode()
  self.send_response(200);self.send_header('Content-Type',kind+'; charset=UTF-8');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
 def do_GET(self):
  if self.headers.get('Host')!=authority:return self.send_error(403)
  u=urlsplit(self.path)
  if u.path=='/_studio.js':return self.reply((BASE/'tools/studio.js').read_text(),'application/javascript')
  if u.path in ['/','/index.html'] and 'qa=1' in u.query:
   html=(BASE/'public/index.html').read_text().replace('<body>','<body><script src="/_studio.js"></script>')
   return self.reply(html,'text/html')
  super().do_GET()
 def do_POST(self):
  if self.headers.get('Host')!=authority or self.headers.get('Origin')!='http://'+authority or self.path!='/_rehearse':return self.send_error(403)
  try:
   data=json.loads(self.rfile.read(min(512,int(self.headers['Content-Length']))))
   if data.get('user','').strip().lower()=='saran' and data.get('password')=='saran':
    return self.reply(json.dumps({'key':token}),'application/json')
   key=data.get('key','');choice=data.get('choice');n=data.get('n',0)
   if secrets.compare_digest(key,token) and choice in ['A','B'] and type(n)==int and 1<=n<=85:
    bank=json.loads((BASE/'private/journey-questions.json').read_text())
    return self.reply(json.dumps(bank[choice][n-1]),'application/json')
  except Exception:pass
  self.send_error(403)
print('Private rehearsal at http://'+authority+'/?qa=1')
ThreadingHTTPServer(('127.0.0.1',PORT),TestServer).serve_forever()
