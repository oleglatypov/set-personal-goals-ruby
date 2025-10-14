require "test_helper"
class UsersControllerTest < ActionDispatch::IntegrationTest
  test "should create user" do
    post "/users", params: { name: "John Doe", email: "john.doe@example.com" }
    assert_response :success
  end
  test "should delete user" do
    user = User.create!(first_name: "Jane", last_name: "Doe", email: "jane.doe@example.com")
    delete "/users/#{user.id}"
    assert_response :success
  end
end 