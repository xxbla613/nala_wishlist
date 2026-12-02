#!/usr/bin/env python3
from pathlib import Path
import subprocess,tarfile,tempfile,shutil,json
p=Path(__file__).resolve().parents[3]; pl=p/'plugins/nala-wishlist';v=json.loads((pl/'package.json').read_text())['version']
def run(*args):subprocess.run(['pnpm','spree',*args],cwd=p,check=True)
with tempfile.TemporaryDirectory(prefix='.wishlist-package-',dir=p/'server') as d:
 d=Path(d)
 with tarfile.open(d/'source.tgz','w:gz') as t:
  for f in (pl/'backend').iterdir():t.add(f,arcname=f.name)
 script=f'set -eu; mkdir /tmp/wishlist-build-{v}; tar -xzf /rails/{d.name}/source.tgz -C /tmp/wishlist-build-{v}; cd /tmp/wishlist-build-{v}; gem build spree_nala_wishlist.gemspec; cp spree_nala_wishlist-{v}.gem /rails/{d.name}/'
 # Rebuild only this plugin artifact in the development container.
 run('exec','sh','-c',script.replace(f'mkdir /tmp/wishlist-build-{v}',f'mkdir -p /tmp/wishlist-build-{v}'))
 artifact=d/f'spree_nala_wishlist-{v}.gem';shutil.copy2(artifact,pl/'dist'/artifact.name);shutil.copy2(artifact,p/'server/vendor/cache'/artifact.name)
f=p/'server/Gemfile';s=f.read_text();import re
s=re.sub(r"gem 'spree_nala_wishlist', '[^']+'",f"gem 'spree_nala_wishlist', '{v}'",s);f.write_text(s)
import hashlib
f=p/'server/Gemfile.lock';s=f.read_text();s=re.sub(rf'(  spree_nala_wishlist \({re.escape(v)}\) sha256=)[0-9a-f]+',lambda m:m[1]+hashlib.sha256((pl/'dist'/f'spree_nala_wishlist-{v}.gem').read_bytes()).hexdigest(),s);f.write_text(s)
run('exec','bundle','install','--local','--no-cache')
run('exec','sh','-c',f'wishlist_installed_path=$(bundle show spree_nala_wishlist); gem install /rails/vendor/cache/spree_nala_wishlist-{v}.gem --install-dir "${{wishlist_installed_path%/gems/*}}" --local --force --ignore-dependencies --no-document')
run('generate','spree_nala_wishlist:install')
run('migrate')
run('restart')
