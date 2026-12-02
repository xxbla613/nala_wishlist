require_relative '../../swagger_helper'
RSpec.describe 'Wishlist product displays', type: :request, openapi_spec:'openapi/admin.yaml' do
  path '/api/v3/admin/wishlist/displays/{kind}' do
    parameter name: :kind,in: :path,required:true,schema:{type: :string,enum:%w[sales viewers]}
    let(:kind){'sales'}
    get 'Read per-product virtual and actual counts' do
      tags 'Wishlist';operationId 'wishlist_displays';admin_operation :read,:wishlist
      parameter name: :page,in: :query,required:false,schema:{type: :integer,minimum:1}
      parameter name: :search,in: :query,required:false,schema:{type: :string,maxLength:200}
      parameter name: :channel_id,in: :query,required:false,schema:{type: :string}
      response('200','Paginated active products, display switches and channel statistics'){run_test!}
    end
  end
  path '/api/v3/admin/wishlist/displays/{kind}/settings' do
    parameter name: :kind,in: :path,required:true,schema:{type: :string,enum:%w[sales viewers]}
    let(:kind){'sales'}
    patch 'Toggle the global storefront display' do
      tags 'Wishlist';operationId 'wishlist_display_settings';admin_operation :update,:wishlist
      consumes 'application/json'
      parameter name: :body,in: :body,required:true,schema:{type: :object,required:['enabled'],properties:{enabled:{type: :boolean}}}
      let(:body){{enabled:true}}
      response('200','Saved global switch'){run_test!}
    end
  end
  path '/api/v3/admin/wishlist/displays/{kind}/generate' do
    parameter name: :kind,in: :path,required:true,schema:{type: :string,enum:%w[sales viewers]}
    let(:kind){'sales'}
    post 'Generate saved random virtual bases for active products' do
      tags 'Wishlist';operationId 'wishlist_generate_displays';admin_operation :create,:wishlist
      consumes 'application/json'
      parameter name: :body,in: :body,required:true,schema:{type: :object,required:%w[target minimum maximum],properties:{
        target:{type: :string,enum:%w[selected filtered all]},minimum:{type: :integer,minimum:0,maximum:1000000},maximum:{type: :integer,minimum:0,maximum:1000000},product_ids:{type: :array,maxItems:1000,items:{type: :string}},search:{type: :string,maxLength:200}}}
      let(:body){{target:'all',minimum:10,maximum:40}}
      response('200','Bases replaced; product switches preserved; limit 10000 products'){run_test!}
    end
  end
  path '/api/v3/admin/wishlist/displays/{kind}/{product_id}' do
    parameter name: :kind,in: :path,required:true,schema:{type: :string,enum:%w[sales viewers]}
    parameter name: :product_id,in: :path,required:true,schema:{type: :string}
    let(:kind){'sales'};let(:product_id){create(:product,store:store).prefixed_id}
    patch 'Save one product virtual base and display switch' do
      tags 'Wishlist';operationId 'wishlist_update_display';admin_operation :update,:wishlist
      consumes 'application/json'
      parameter name: :body,in: :body,required:true,schema:{type: :object,required:%w[virtual_quantity enabled],properties:{virtual_quantity:{type: :integer,minimum:0,maximum:1000000},enabled:{type: :boolean}}}
      let(:body){{virtual_quantity:37,enabled:true}}
      response('200','Saved product configuration'){run_test!}
    end
  end
end
