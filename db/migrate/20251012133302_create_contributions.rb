class CreateContributions < ActiveRecord::Migration[8.0]
  def change
    create_table :contributions do |t|
      t.references :goal, null: false, foreign_key: true
      t.integer :amount_cents
      t.date :occurred_on

      t.timestamps
    end
  end
end
