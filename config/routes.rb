Rails.application.routes.draw do
  resources :goals, only: [:index, :create, :update] do
    member do
      post :archive
      post :unarchive
      get  :forecast
    end
  end
  
    namespace :api do
    resources :flags, only: [:index, :update], controller: "flags"
  end

  post 'transactions/import', to: 'transactions#import'

  resources :users, only: [:create, :show, :destroy]
end
