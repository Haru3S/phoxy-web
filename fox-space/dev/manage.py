#!/usr/bin/env python3
import argparse,json,os,pathlib,re,shutil,subprocess,sys
ROOT=pathlib.Path(__file__).resolve().parents[1]
LOCK=json.loads((ROOT/'upstream.lock.json').read_text())
UPSTREAM=ROOT/'.local/upstream'
def run(args,cwd=ROOT):
    env={k:v for k,v in os.environ.items() if k in {'PATH','HOME','USER','SYSTEMROOT','TEMP','TMP'}}
    subprocess.run(args,cwd=cwd,env=env,check=True)
def validate():
    if not re.fullmatch(r'[0-9a-f]{40}',LOCK['revision']):raise ValueError('Invalid source pin')
    if not re.fullmatch(r'discourse/discourse_dev@sha256:[0-9a-f]{64}',LOCK['image']):raise ValueError('Invalid image pin')
    if LOCK['repository']!='https://github.com/discourse/discourse.git':raise ValueError('Unexpected upstream repository')
    data=json.loads((ROOT/'compose.json').read_text());forum=data['services']['forum']
    if forum['image']!=LOCK['image'] or forum['restart']!='no':raise ValueError('Invalid runtime pin/policy')
    if not all(p.startswith('127.0.0.1:') for p in forum['ports']):raise ValueError('Non-local port')
    if any(k in forum for k in ['env_file','privileged','network_mode']):raise ValueError('Unsafe Compose option')
    if forum['environment']['RAILS_ENV']!='development':raise ValueError('Development only')
    for key,value in {'DISCOURSE_DB_HOST':'127.0.0.1','DISCOURSE_DB_NAME':'discourse_development','DISCOURSE_REDIS_HOST':'127.0.0.1'}.items():
        if forum['environment'].get(key)!=value:raise ValueError('Local database/Redis only')
    if not UPSTREAM.resolve().is_relative_to(ROOT.resolve()):raise ValueError('Checkout escapes Fox Space directory')
    print('Pinned source/image and loopback configuration validated')
def compose(*args):
    if sys.platform=='win32':raise SystemExit('Run Docker inside Linux/WSL; no host changes are automated')
    if os.environ.get('DOCKER_HOST') or os.environ.get('DOCKER_CONTEXT'):raise SystemExit('Use a verified local default Docker context')
    endpoint=subprocess.check_output(['docker','context','inspect','--format','{{.Endpoints.docker.Host}}'],text=True).strip()
    if not endpoint.startswith('unix://'):raise SystemExit('Refusing non-local Docker endpoint')
    if args[0] not in {'down','logs'}:
        actual=subprocess.check_output(['git','rev-parse','HEAD'],cwd=UPSTREAM,text=True).strip()
        if actual!=LOCK['revision']:raise SystemExit('Unexpected checkout revision')
        run(['git','diff','HEAD','--exit-code'],UPSTREAM)
    run(['docker','compose','--env-file',str(ROOT/'compose.defaults'),'-f',str(ROOT/'compose.json'),*args])
def checkout():
    if not UPSTREAM.exists():
        UPSTREAM.mkdir(parents=True)
        run(['git','init',str(UPSTREAM)])
        run(['git','fetch','--depth','1',LOCK['repository'],LOCK['revision']],UPSTREAM)
        run(['git','checkout','--detach',LOCK['revision']],UPSTREAM)
    actual=subprocess.check_output(['git','rev-parse','HEAD'],cwd=UPSTREAM,text=True).strip()
    if actual!=LOCK['revision']:raise SystemExit('Existing checkout differs; preserve and inspect manually')
    run(['git','diff','HEAD','--exit-code'],UPSTREAM)
    target=UPSTREAM/'plugins/fox-space-foundation'
    if target.exists():raise SystemExit('Plugin copy exists; update manually to preserve local changes')
    shutil.copytree(ROOT/'plugins/fox-space-foundation',target)
    print('Pinned checkout and plugin copy prepared')
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('command',choices=['validate','prepare','up','initialize','start','stop','logs','admin','test','worker'])
    command=parser.parse_args().command;validate()
    if command=='prepare':checkout()
    elif command=='up':
        if not UPSTREAM.exists():raise SystemExit('Run prepare first')
        compose('up','-d')
    elif command=='initialize':compose('exec','--user','discourse','forum','bash','-lc','bundle install && pnpm install --frozen-lockfile && bin/rails db:create db:migrate && bin/rails runner /fs-dev/restrict.rb')
    elif command=='start':compose('exec','--user','discourse','forum','bash','-lc','bin/rails runner /fs-dev/restrict.rb && bin/dev')
    elif command=='worker':compose('exec','--user','discourse','forum','bundle','exec','sidekiq')
    elif command=='admin':compose('exec','--user','discourse','forum','bin/rails','admin:create')
    elif command=='test':compose('exec','--user','discourse','forum','bin/rails','runner','/fs-dev/verify.rb')
    elif command=='logs':compose('logs','--tail','100')
    elif command=='stop':compose('down') # Keep named volumes.
