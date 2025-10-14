# Why this structure
# Single place to evaluate flags (easy to test).
# uid based bucketing gives sticky rollouts per user.
# Cache keeps reads cheap; invalidation is explicit.
# DB table allows admin UI or rake tasks to manage flags.


class FeatureFlags
  CACHE_TTL = 60 # seconds

  def self.enabled?(key, uid: nil)
    cfg = fetch_all[key.to_s]
    return false unless cfg

    return true  if cfg[:enabled] && cfg[:rollout] == 100
    return false unless cfg[:enabled]

    # Percentage rollout: sticky by uid if provided
    if uid
      bucket = Zlib.crc32("#{key}:#{uid}") % 100
      bucket < cfg[:rollout]
    else
      # No uid: treat as on for rollout% of anonymous traffic (simple non-sticky)
      rand(100) < cfg[:rollout]
    end
  end

  def self.fetch_all
    Rails.cache.fetch("feature_flags/all", expires_in: CACHE_TTL) do
      FeatureFlag.all.each_with_object({}) do |f, h|
        h[f.key] = { enabled: f.enabled, rollout: f.rollout }
      end
    end
  end

  def self.invalidate!
    Rails.cache.delete("feature_flags/all")
  end
end
