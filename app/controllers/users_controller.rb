class UsersController < ApplicationController
  # POST /users
  # { "first_name": "Oleg", "last_name": "Latypov", "email": "o@example.com", "password": "secret1234" }
  def create
    user = User.new(user_params)
    if user.save
      render json: serialize(user), status: :created
    else
      render json: { error: user.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # GET /users/:id
  def show
    user = User.find(params[:id])
    render json: serialize(user)
  rescue ActiveRecord::RecordNotFound
    render json: { error: "Not Found" }, status: :not_found
  end

  # DELETE /users/:id
  def destroy
    user = User.find(params[:id])
    user.destroy
    render json: { message: "User has been deleted successfully" }
  rescue ActiveRecord::RecordNotFound
    render json: { error: "Not Found with id #{params[:id]}" }, status: :not_found
  end

  private

  def user_params
    params.permit(:first_name, :last_name, :email, :password)
  end

  def serialize(user)
    {
      id: user.id,
      first_name: user.first_name,
      last_name:  user.last_name,
      email:      user.email,
      full_name:  "#{user.first_name} #{user.last_name}",
      created_at: user.created_at
    }
  end
end
