class AddRatingToGoals < ActiveRecord::Migration[8.0]
  def change
    add_column :goals, :rating, :integer, null: false, default: 0
    add_check_constraint :goals, 'rating >= 0 AND rating <= 5', name: 'goals_rating_0_5'
    
  end
end
