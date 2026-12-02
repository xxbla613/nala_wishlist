Spree::Core::Engine.add_routes do
  namespace :api, defaults: { format: 'json' } do
    namespace :v3 do
      namespace :store do
        namespace :wishlist do
          resource :config, only: :show, controller: 'config'
          post 'activity', to: 'activity#create'
          resources :shares, only: [:create, :show], param: :token
          resources :items, only: [:index, :update, :destroy], param: :product_id do
            post :merge, on: :collection
          end
        end
      end
      namespace :admin do
        namespace :wishlist do
          resource :settings, only: [:show, :update]
          resources :rankings, only: :index
          get 'displays/:kind', to: 'displays#index'
          patch 'displays/:kind/settings', to: 'displays#settings'
          post 'displays/:kind/generate', to: 'displays#generate'
          patch 'displays/:kind/:product_id', to: 'displays#update'
        end
      end
    end
  end
end
