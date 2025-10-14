class CreateFeatureFlags < ActiveRecord::Migration[8.0]
  def change
    create_table :feature_flags do |t|
      t.string  :key,        null: false
      t.boolean :enabled,    null: false, default: false
      t.integer :rollout,    null: false, default: 100  # percentage 0..100
      t.string  :description
      t.timestamps
    end
    add_index :feature_flags, :key, unique: true
    add_check_constraint :feature_flags, "rollout BETWEEN 0 AND 100", name: "feature_flags_rollout_0_100"
  end
end
