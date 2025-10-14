class CreateGoalCategorizations < ActiveRecord::Migration[8.0]
  def change
    create_table :goal_categorizations do |t|
      t.references :goal, null: false, foreign_key: true
      t.references :goal_category, null: false, foreign_key: true

      t.timestamps
    end
  end
end
