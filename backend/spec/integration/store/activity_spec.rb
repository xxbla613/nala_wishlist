require_relative '../../swagger_helper'
RSpec.describe 'Wishlist product activity',type: :request,openapi_spec:'openapi/store.yaml' do
 include_context 'API v3 Store guest'
 let(:'x-spree-api-key'){api_key.plaintext_token}
 path '/api/v3/store/wishlist/activity' do
  post 'Read display counts and record one visible product heartbeat' do
   tags 'Wishlist';operationId 'wishlist_product_activity'
   security [{api_key:[]}];consumes 'application/json'
   parameter name:'x-spree-api-key',in: :header,type: :string,required:true
   parameter name:'X-Spree-Wishlist-Activity',in: :header,required:false,schema:{type: :string,pattern:'^[0-9a-f]{64}$'},description:'Opaque browser token required only when viewer display is enabled. Never a customer identity.'
   parameter name: :body,in: :body,required:true,schema:{type: :object,required:['product_id'],properties:{product_id:{type: :string}}}
   let(:body){{product_id:create(:product,store:store).prefixed_id}}
   response '200','Sales = saved base plus paid units in 24h; viewers = saved base plus unique browsers in 90s. Null when disabled.' do
    schema type: :object,required:['data'],properties:{data:{type: :object,required:%w[product_id sales viewers heartbeat_seconds],properties:{product_id:{type: :string},sales:{type: :integer,nullable:true},viewers:{type: :integer,nullable:true},heartbeat_seconds:{type: :integer}}}}
    run_test!
   end
  end
 end
end
