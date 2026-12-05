abort "Development environment required" unless Rails.env.development?
SiteSetting.login_required = true
SiteSetting.allow_new_registrations = false
SiteSetting.invite_only = true
SiteSetting.must_approve_users = true
SiteSetting.disable_emails = "yes"
puts "Local forum access restricted; registration and outbound email disabled"
