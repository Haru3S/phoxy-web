#!/usr/bin/env python3
"""Execute real theme boot/navigation tests against the existing local Discourse runtime."""
import json
import manage

manage.validate()
state = json.loads((manage.UPSTREAM / 'tmp/fox-space/fixtures.json').read_text())
manage.compose('exec', '--user', 'discourse', 'forum', 'bin/qunit',
               '--theme-id', str(state['component_id']), '--qunit-path', '/theme-qunit',
               '--rails-env', 'development', '--filter', 'FoxSpace',
               '--browser-start-timeout', '30', '--browser-inactivity-timeout', '30')
