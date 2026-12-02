#!/usr/bin/env python3
from pathlib import Path
import re,json,base64,subprocess,shlex
p=Path(__file__).resolve().parents[3];pl=p/'plugins/nala-wishlist';v=json.loads((pl/'package.json').read_text())['version'];out=p/f'artifacts/commerce-plugins/wishlist-{v}';out.mkdir(parents=True,exist_ok=True)
gemfile=re.sub(r"^gem 'spree_(?:nala_review|openpromoter)'[^\n]*\n?",'',(p/'server/Gemfile').read_text(),flags=re.M).replace("ruby file: '.ruby-version'","ruby file: '/rails/.ruby-version'")
runner='''raise 'Wrong DB' unless Rails.env.test? && ActiveRecord::Base.connection_db_config.database == 'nala_wishlist_test'
raise 'Sibling loaded' if %w[spree_nala_review spree_openpromoter spree_nala_loyalty spree_nala_uppromote].any? { |n| Gem.loaded_specs.key?(n) }
Rails.application.eager_load!
raise 'Missing scopes' unless Spree.permissions.key?('read_wishlist') && Spree.permissions.key?('write_wishlist')
raise 'Tables missing' unless [Spree::Wishlist,Spree::WishlistItem,Spree::WishlistPlugin::GuestItem,Spree::WishlistPlugin::Share,Spree::WishlistPlugin::Setting,Spree::WishlistPlugin::ProductDisplay,Spree::WishlistPlugin::ViewerSession].all?(&:table_exists?)
raise 'OpenAPI missing' unless Spree::Api::AdminDocument.document.dig('paths','/api/v3/admin/wishlist/rankings','get')
require 'rails/generators'
require 'generators/spree_nala_wishlist/install/install_generator'
require 'tmpdir'
Dir.mktmpdir('wishlist-generator-') do |root|
  2.times { SpreeNalaWishlist::Generators::InstallGenerator.start([], destination_root: root) }
  raise 'Repeated migrations' unless Dir[File.join(root,'db/migrate/*.rb')].length == 4
end
routes=Spree::Core::Engine.routes.routes.map { |r| r.path.spec.to_s }
raise 'Routes missing' unless routes.any? { |r| r.include?('/wishlist/items') } && routes.any? { |r| r.include?('/wishlist/rankings') }
spec=Gem.loaded_specs.fetch('spree_nala_wishlist')
require 'digest'
require 'rubygems/package'
unpacked=File.join('/tmp','wishlist-gem-unpacked')
FileUtils.mkdir_p(unpacked)
Gem::Package.new('/rails/vendor/cache/spree_nala_wishlist-0.2.0.gem').extract_files(unpacked)
files=Dir[File.join(unpacked,'**/*')].select { |f| File.file?(f) }
files.each do |file|
 relative=file.delete_prefix(unpacked+'/')
 raise "Installed gem mismatch: #{relative}" unless Digest::SHA256.file(file).hexdigest == Digest::SHA256.file(File.join(spec.full_gem_path,relative)).hexdigest
end
puts "PASS independent Wishlist gem: no sibling plugins loaded; eager boot, native reuse, scopes, routes, OpenAPI, repeatable 4 migrations and #{files.length} installed payload files verified."
'''
def enc(s):return shlex.quote(base64.b64encode(s.encode()).decode())
script=f'''set -eu
mkdir -p /tmp/nala-wishlist-independent
printf %s {enc(gemfile)} | base64 -d > /tmp/nala-wishlist-independent/Gemfile
printf %s {enc(runner)} | base64 -d > /tmp/nala-wishlist-independent/verify.rb
BUNDLE_GEMFILE=/tmp/nala-wishlist-independent/Gemfile bundle lock --local
RAILS_ENV=test DATABASE_NAME_TEST=nala_wishlist_test BUNDLE_GEMFILE=/tmp/nala-wishlist-independent/Gemfile bundle exec rails runner /tmp/nala-wishlist-independent/verify.rb
'''
r=subprocess.run(['npx','spree','exec','sh','-c',script],cwd=p,capture_output=True,text=True);(out/'independent-backend.log').write_text(r.stdout+r.stderr);print((r.stdout+r.stderr)[-2500:]);raise SystemExit(r.returncode)
