class Api::FlagsController < ApplicationController
  # TODO: add real auth (admin only) for update later; index can be public.

  # GET /api/flags?uid=123
  def index
    uid = params[:uid].presence
    data = FeatureFlags.fetch_all.transform_values do |cfg|
      {
        enabled: cfg[:enabled],
        rollout: cfg[:rollout],
        # Optionally the evaluated result for this uid:
        active_for_uid: uid ? (cfg[:enabled] && (Zlib.crc32("#{params[:key]}:#{uid}") % 100) < cfg[:rollout]) : nil
      }
    end
    render json: { flags: data }
  end

  # PATCH /api/flags/:key
  # body: { enabled: true, rollout: 50 }
  def update
    flag = FeatureFlag.find_by!(key: params[:id])
    permitted = params.permit(:enabled, :rollout, :description)
    flag.update!(permitted)
    FeatureFlags.invalidate!
    render json: { key: flag.key, enabled: flag.enabled, rollout: flag.rollout, description: flag.description }
  rescue ActiveRecord::RecordInvalid => e
    render json: { error: e.record.errors.full_messages }, status: :unprocessable_entity
  end
end
