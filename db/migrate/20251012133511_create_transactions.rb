class CreateTransactions < ActiveRecord::Migration[8.0]
  def change
    create_table :transactions do |t|
      t.string :external_id
      t.integer :amount_cents
      t.date :posted_on

      t.timestamps
    end
  end
end
