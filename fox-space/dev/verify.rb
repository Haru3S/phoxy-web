abort "Development only" unless Rails.env.development?
raise "Registration enabled" if SiteSetting.allow_new_registrations
raise "Login not required" unless SiteSetting.login_required
raise "Invitations not required" unless SiteSetting.invite_only
raise "Approval not required" unless SiteSetting.must_approve_users
raise "Outbound email enabled" unless SiteSetting.disable_emails == "yes"
database = ActiveRecord::Base.connection_db_config.configuration_hash
address = ActiveRecord::Base.connection.select_value("SELECT inet_server_addr()::text")
raise "Unexpected database" unless database[:database] == "discourse_development" && [nil, "127.0.0.1", "::1"].include?(address)
raise "Unexpected SMTP" unless GlobalSetting.smtp_address == "127.0.0.1" && GlobalSetting.smtp_port.to_i == 1025
raise "Database unavailable" unless ActiveRecord::Base.connection.select_value("SELECT 1").to_i == 1
raise "Redis unavailable" unless Discourse.redis.ping == "PONG"
raise "Plugin not loaded" unless Discourse.plugins.any? { |plugin| plugin.name == "fox-space-foundation" }
raise "Expected one supervised worker" unless Sidekiq::ProcessSet.new.size == 1
puts "Local settings, database, Redis, plugin and worker checks passed"
puts "Database connection: #{address || 'local Unix socket'}"

stats = Sidekiq::Stats.new
raise "No background jobs processed" unless stats.processed.positive?
puts "Processed jobs: #{stats.processed}; failed jobs: #{stats.failed}"
