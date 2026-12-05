#!/usr/bin/env python3
"""Create an additive development backup; never drops/restores or deletes data."""
import datetime,hashlib,json,os,subprocess
import manage
manage.validate()
manage.compose('config','--quiet')
container=subprocess.check_output(['docker','compose','--env-file',str(manage.ROOT/'compose.defaults'),'-f',str(manage.WORKSPACE/'compose.json'),'ps','-q','forum'],text=True).strip()
if not container or '\n' in container:raise SystemExit('Expected exactly one running development container')
folder=manage.WORKSPACE/'backups'/datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
folder.mkdir(parents=True,mode=0o700,exist_ok=False)
commands={'database.dump':['docker','exec','--user','discourse',container,'pg_dump','-Fc','-U','discourse','discourse_development'],'uploads.tar.gz':['docker','exec',container,'tar','-C','/src/public','-czf','-','uploads']}
for name,args in commands.items():
 with (folder/name).open('xb') as stream:
  os.chmod(folder/name,0o600);subprocess.run(args,stdout=stream,check=True)
def checksum(path):
 with path.open('rb') as stream:return hashlib.file_digest(stream,'sha256').hexdigest()
manifest={'upstream':manage.LOCK,'sha256':{name:checksum(folder/name) for name in commands}}
(folder/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('Development backup created:',folder)
