#!/usr/bin/env python3
from pathlib import Path
import tarfile,tempfile,subprocess,fcntl,json,yaml
p=Path(__file__).resolve().parents[3];b=p/'plugins/nala-wishlist/backend';out=p/f"artifacts/commerce-plugins/wishlist-{json.loads((p/'plugins/nala-wishlist/package.json').read_text())['version']}";out.mkdir(parents=True,exist_ok=True)
lock=open('/tmp/nala-wishlist-tests.lock','a');fcntl.flock(lock,fcntl.LOCK_EX)
with tempfile.TemporaryDirectory(prefix='.wishlist-tests-',dir=p/'server') as d:
 f=Path(d)/'spec.tar.gz'
 with tarfile.open(f,'w:gz') as t:t.add(b/'spec',arcname='spec')
 script=f'''set -eu
mkdir -p /tmp/nala-wishlist-specs
rm -rf /tmp/nala-wishlist-specs/spec
tar -xzf /rails/{f.parent.name}/spec.tar.gz -C /tmp/nala-wishlist-specs
RAILS_ENV=test DATABASE_NAME_TEST=nala_wishlist_test bundle exec rails db:prepare
RAILS_ENV=test DATABASE_NAME_TEST=nala_wishlist_test OPENAPI=true bundle exec rspec --options /dev/null -I /tmp/nala-wishlist-specs/spec /tmp/nala-wishlist-specs/spec --format progress --format Rswag::Specs::SwaggerFormatter
cp /tmp/nala-wishlist-specs/openapi/openapi/admin.yaml /rails/{f.parent.name}/admin.yaml
cp /tmp/nala-wishlist-specs/openapi/openapi/store.yaml /rails/{f.parent.name}/store.yaml
'''
 with (out/'backend.log').open('w') as log:
  r=subprocess.run(['npx','spree','exec','sh','-c',script],cwd=p,stdout=log,stderr=subprocess.STDOUT)
 if r.returncode==0:
  for name in ['admin.yaml','store.yaml']:
   target=b/'openapi'/name
   generated=(Path(d)/name).read_bytes()
   # RSpec's randomized order must not churn equivalent published contracts.
   if not target.exists() or yaml.safe_load(target.read_bytes()) != yaml.safe_load(generated):
    target.parent.mkdir(exist_ok=True)
    target.write_bytes(generated)
 print((out/'backend.log').read_text()[-4500:]);raise SystemExit(r.returncode)
