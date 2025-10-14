class CreateGoals < ActiveRecord::Migration[8.0]
  def change
    create_table :goals do |t|
      t.string :name
      t.integer :target_cents
      t.datetime :archived_at

      t.timestamps
    end
  end
end
