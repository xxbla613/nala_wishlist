# frozen_string_literal: true
# Run through the project's Spree CLI with a dedicated test database.
abort 'Use the isolated nala_wishlist_test database' unless ENV['RAILS_ENV'] == 'test' && ENV['DATABASE_NAME_TEST'] == 'nala_wishlist_test'
require '/rails/config/environment'
abort 'Not test' unless Rails.env.test? && ActiveRecord::Base.connection_db_config.database == 'nala_wishlist_test'
require 'rspec/rails'
require 'spree_dev_tools/rspec/spec_helper'
require 'spree/api/testing_support/v3/base'
RSpec.configure do |config|
  config.include FactoryBot::Syntax::Methods
  config.use_transactional_fixtures = true
  config.filter_rails_from_backtrace!
  config.backtrace_exclusion_patterns << /gems\//
end

RSpec.configure { |config| config.include ActiveSupport::Testing::TimeHelpers }
