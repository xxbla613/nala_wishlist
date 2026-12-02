require_relative 'lib/spree_nala_wishlist/version'
Gem::Specification.new do |s|
  s.name = 'spree_nala_wishlist'
  s.version = SpreeNalaWishlist::VERSION
  s.authors = ['Nalaura contributors']
  s.summary = 'Guest wishlist, native customer wishlist merge and read-only sharing for Spree'
  s.license = 'MIT'
  s.required_ruby_version = '>= 3.2'
  s.files = Dir.chdir(__dir__) { Dir['{app,config,db,lib,openapi}/**/*', 'README.md', 'LICENSE'].select { |p| File.file?(p) } }
  s.require_paths = ['lib']
  s.add_dependency 'spree_core', '>= 6.0.7', '< 6.1'
  s.add_dependency 'spree_api', '>= 6.0.7', '< 6.1'
end
