require_relative 'rails_helper'
require 'rswag/specs'
require 'spree/api/testing_support/openapi'
RSpec.configure do |config|
  config.openapi_root = '/tmp/nala-wishlist-specs/openapi'
  config.openapi_specs = {
    'openapi/admin.yaml' => Spree::Api::TestingSupport::Openapi.admin_document('Nala Wishlist Admin API'),
    'openapi/store.yaml' => Spree::Api::TestingSupport::Openapi.store_document('Nala Wishlist Store API')
  }
end
