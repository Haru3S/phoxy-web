#!/usr/bin/env python3
"""Local HTTP/API smoke checks; never prints the development API key."""
import re,json,os,pathlib,urllib.request,urllib.error,urllib.parse,uuid,sys
workspace=pathlib.Path(os.environ.get('FOX_SPACE_WORKSPACE',pathlib.Path.home()/'.local/share/phoxy-web/fox-space'))
state_dir=workspace/'upstream/tmp/fox-space'
state=json.loads((state_dir/'fixtures.json').read_text())
key=(state_dir/'api-key').read_text().strip()
base='http://127.0.0.1:3000'

class LocalRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,req,fp,code,msg,headers,newurl):
  target=urllib.parse.urlsplit(newurl)
  if target.scheme!='http' or target.hostname not in {'localhost','127.0.0.1'} or target.port!=3000:raise ValueError('Refusing non-local redirect')
  return super().redirect_request(req,fp,code,msg,headers,newurl)
opener=urllib.request.build_opener(LocalRedirect())
def request(path,data=None,content_type=None,authenticated=True):
 parsed=urllib.parse.urlsplit(urllib.parse.urljoin(base,path))
 if parsed.scheme!='http' or parsed.hostname not in {'localhost','127.0.0.1'} or parsed.port!=3000:raise ValueError('Refusing non-local qualification URL')
 path=parsed.path+('?' + parsed.query if parsed.query else '')
 headers={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36'}
 if authenticated:headers.update({'Api-Key':key,'Api-Username':state['admin']})
 if content_type:headers['Content-Type']=content_type
 with opener.open(urllib.request.Request(base+path,data=data,headers=headers),timeout=120) as response:
  body=response.read();print(path,response.status);return body
html=request('/login',authenticated=False).decode()
assert '<html' in html and '<script' in html
assets=re.findall(r'<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"',html)
assets += re.findall(r'(/assets/[^"<>\s]+\.(?:mjs|js))',html)
selected=[v for v in assets if '.js' in v or '.mjs' in v][:3]+[v for v in assets if 'theme_' in v and '.css' in v][:2]+[v for v in assets if '.css' in v][:3]
for asset in dict.fromkeys(selected):request(asset,authenticated=False)
try:
 with opener.open(urllib.request.Request(base+'/categories.json',headers={'Accept':'application/json'}),timeout=30) as response:
  assert '/login' in response.url, 'Anonymous category data exposed'
except urllib.error.HTTPError as error:
 assert error.code in {401,403},error.code
categories=json.loads(request('/categories.json'));assert any(c['id']==state['category_id'] for c in categories['category_list']['categories'])
topic=json.loads(request('/t/'+str(state['topic_id'])+'.json'));assert len(topic['post_stream']['posts'])>=2
user=json.loads(request('/users/'+state['admin']+'.json'));assert user['user']['username']==state['admin']
request('/admin/site_settings.json')
if '--persisted' not in sys.argv:
 fixture=workspace/'upstream/spec/fixtures/images/logo.png'
 if not fixture.exists():fixture=next((workspace/'upstream/spec/fixtures/images').glob('*.png'))
 boundary='fs-'+uuid.uuid4().hex
 payload=(f'--{boundary}\r\nContent-Disposition: form-data; name="upload_type"\r\n\r\ncomposer\r\n--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="fs-qualification.png"\r\nContent-Type: image/png\r\n\r\n').encode()+fixture.read_bytes()+f'\r\n--{boundary}--\r\n'.encode()
 upload=json.loads(request('/uploads.json',payload,'multipart/form-data; boundary='+boundary))
 assert upload.get('id') and upload.get('url')
 state['upload_id']=upload['id'];state['upload_url']=upload['url'];(state_dir/'fixtures.json').write_text(json.dumps(state,indent=2))
else:
 upload={'id':state['upload_id'],'url':state['upload_url']}
request(upload['url'])
mail=json.load(urllib.request.urlopen('http://127.0.0.1:8025/api/v1/messages',timeout=10));assert mail['total']>0 or '--persisted' in sys.argv;print('Local mail capture messages:',mail['total'])
print('Native category/topic/reply/admin API, upload and mail checks passed')
