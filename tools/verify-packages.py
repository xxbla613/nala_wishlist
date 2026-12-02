#!/usr/bin/env python3
"""Verify actual Wishlist artifacts in a fresh Dashboard consumer, without sibling plugins."""
from pathlib import Path
import json,subprocess,tempfile,shutil,tarfile,hashlib
p=Path(__file__).resolve().parents[3];pl=p/'plugins/nala-wishlist';version=json.loads((pl/'package.json').read_text())['version'];out=p/f'artifacts/commerce-plugins/wishlist-{version}';out.mkdir(parents=True,exist_ok=True)
def run(name,args,cwd):
 r=subprocess.run(['pnpm','--config.verify-deps-before-run=false','--config.store-dir='+str(Path.home()/'.local/share/pnpm/store/v11'),*args],cwd=cwd,capture_output=True,text=True);(out/name).write_text(r.stdout+r.stderr);print(name,r.returncode,(r.stdout+r.stderr)[-1200:] if r.returncode else '',flush=True);r.check_returncode()
host=Path(tempfile.mkdtemp(prefix='nala-wishlist-independent-'));m=json.loads((p/'apps/dashboard/package.json').read_text());m['name']='wishlist-independent-acceptance';m['dependencies']={k:v for k,v in m['dependencies'].items() if not k.startswith('nala-')}
for kind in ['dashboard','storefront']:m['dependencies'][f'nala-wishlist-{kind}']='file:'+str(pl/f'dist/nala-wishlist-{kind}-{version}.tgz')
sdk=(p/'apps/storefront/node_modules/@spree/sdk').resolve();art=out/'native-sdk.tgz'
with tarfile.open(art,'w:gz',dereference=True) as t:t.add(sdk,arcname='package')
m['devDependencies'].update({'jsdom':'28.1.0','@testing-library/react':'16.3.3'})
m['dependencies']['@spree/sdk']='file:'+str(art);m['dependencies']['next']='16.4.6';m['devDependencies']['@types/node']='^20.19.43'
(host/'package.json').write_text(json.dumps(m,indent=2)+'\n')
for n in ['pnpm-lock.yaml','pnpm-workspace.yaml','index.html','tsconfig.json','vite.config.ts']:shutil.copy2(p/'apps/dashboard'/n,host/n)
(host/'src').mkdir()
for n in ['main.tsx','styles.css']:shutil.copy2(p/'apps/dashboard/src'/n,host/'src'/n)
(host/'src/plugins.ts').write_text('// Wishlist package auto-discovery only.\n')
(host/'src/wishlist-contract.ts').write_text("import type { WishlistRuntime } from 'nala-wishlist-storefront/server'; import type { WishlistEntry } from 'nala-wishlist-storefront'; export type Contract = {runtime: WishlistRuntime; entry: WishlistEntry};\n")
for name in ['activity.test.tsx','activity-server.test.ts']:shutil.copy2(pl/'tools'/name,host/'src'/name)
shutil.copy2(pl/'packages/dashboard/src/schemas/displays.ts',host/'src/display-contract.ts')
(host/'src/server-only.ts').write_text('export {}\n')
(host/'vitest.config.ts').write_text("import {defineConfig} from 'vitest/config'; import react from '@vitejs/plugin-react'; export default defineConfig({plugins:[react()],resolve:{alias:{'server-only':new URL('./src/server-only.ts',import.meta.url).pathname}},test:{environment:'jsdom'}});\n")
run('isolated-install.log',['install','--ignore-scripts','--no-frozen-lockfile'],host)
run('activity-tests.log',['exec','vitest','run'],host)
run('isolated-build.log',['build'],host);run('isolated-typecheck.log',['typecheck'],host)
for kind in ['dashboard','storefront']:
 for f in (pl/f'packages/{kind}/src').rglob('*'):
  if f.is_file():assert f.read_bytes()==(host/f'node_modules/nala-wishlist-{kind}/src'/f.relative_to(pl/f'packages/{kind}/src')).read_bytes(),str(f)
route=(host/'src/routeTree.gen.ts').read_text();assert all(name in route for name in ['wishlist/settings','wishlist/sales','wishlist/viewers'])
for name in m['dependencies']:assert not name.startswith('nala-') or name.startswith('nala-wishlist-')
(out/'isolated-host.json').write_text(json.dumps({'path':str(host),'version':version,'siblings_installed':False,'routes_discovered':True,'source_matches_installed':True},indent=2)+'\n')
files={}
for f in (pl/'dist').glob('*'+version+'*'):files[f.name]=hashlib.sha256(f.read_bytes()).hexdigest()
(out/'sha256.json').write_text(json.dumps(files,indent=2)+'\n');print('PASS isolated consumer:',host,flush=True)
