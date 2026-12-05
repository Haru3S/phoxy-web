import importlib.util,json,pathlib,unittest
from unittest.mock import patch
import tempfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('manage',ROOT/'dev/manage.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class Foundation(unittest.TestCase):
 def test_lock_and_runtime(self):m.validate()
 def test_no_production_credentials_or_environment_import(self):
  c=json.loads((ROOT/'compose.json').read_text());f=c['services']['forum']
  self.assertEqual(set(c['services']),{'forum'});self.assertNotIn('env_file',f)
  self.assertEqual(f['environment']['RAILS_ENV'],'development');self.assertEqual(f['environment']['DISCOURSE_SMTP_ADDRESS'],'127.0.0.1')
  self.assertTrue(all(p.startswith('127.0.0.1:') for p in f['ports']))
  self.assertNotIn('DATABASE_URL',str(c));self.assertNotIn('neon.tech',str(c));self.assertNotIn('privileged',f)
 def test_persistent_isolated_storage(self):
  c=json.loads((ROOT/'compose.json').read_text());self.assertEqual(c['name'],'fox-space-dev');self.assertEqual(len(c['volumes']),4)
  self.assertIn('fs-postgres:/shared/postgres_data',c['services']['forum']['volumes'])
 def test_restrictions_precede_server(self):
  s=(ROOT/'dev/manage.py').read_text();self.assertIn('restrict.rb && exec taskset',s)
  policy=(ROOT/'dev/restrict.rb').read_text();self.assertIn('Rails.env.development?',policy);self.assertIn('allow_new_registrations = false',policy);self.assertIn('login_required = true',policy)
 def test_theme_and_plugin_boundaries(self):
  for theme in ['fox-space','fox-space-component']:self.assertIn('component',json.loads((ROOT/'themes'/theme/'about.json').read_text()))
  self.assertIn('fox-space-foundation',(ROOT/'plugins/fox-space-foundation/plugin.rb').read_text())
  self.assertNotIn('javascript',(ROOT/'themes/fox-space/common/common.scss').read_text())
 def test_remote_docker_refused(self):
  with patch.object(m.sys,'platform','linux'),patch.dict(m.os.environ,{},clear=True),patch.object(m.subprocess,'check_output',return_value='tcp://remote:2375'):
   with self.assertRaises(SystemExit):m.compose('up','-d')
 def test_website_credentials_not_inherited(self):
  with patch.dict(m.os.environ,{'PHXFDB_DATABASE_URL':'not-a-real-secret','STRIPE_SECRET_KEY':'fixture'},clear=True),patch.object(m.subprocess,'run') as call:
   m.run(['git','--version']);self.assertNotIn('PHXFDB_DATABASE_URL',call.call_args.kwargs['env']);self.assertNotIn('STRIPE_SECRET_KEY',call.call_args.kwargs['env'])
 def test_external_workspace_generates_resolved_mounts(self):
  with tempfile.TemporaryDirectory() as folder:
   workspace=pathlib.Path(folder)
   with patch.object(m,'WORKSPACE',workspace),patch.object(m,'UPSTREAM',workspace/'upstream'),patch.object(m.sys,'platform','linux'),patch.dict(m.os.environ,{},clear=True),patch.object(m.subprocess,'check_output',side_effect=['unix:///var/run/docker.sock',m.LOCK['revision']]),patch.object(m,'run'):
    m.compose('config','--quiet')
    config=json.loads((workspace/'compose.json').read_text());mounts=config['services']['forum']['volumes']
    self.assertEqual(mounts[0],str(workspace/'upstream')+':/src');self.assertTrue(any(v.endswith(':/fs-themes:ro') for v in mounts))
 def test_existing_plugin_edits_are_not_overwritten(self):
  with tempfile.TemporaryDirectory() as folder:
   upstream=pathlib.Path(folder);plugin=upstream/'plugins/fox-space-foundation';plugin.mkdir(parents=True);(plugin/'plugin.rb').write_text('owner edit')
   with patch.object(m,'UPSTREAM',upstream),patch.object(m.subprocess,'check_output',return_value=m.LOCK['revision']),patch.object(m,'run'):
    with self.assertRaises(SystemExit):m.checkout()
   self.assertEqual((plugin/'plugin.rb').read_text(),'owner edit')
if __name__=='__main__':unittest.main()
