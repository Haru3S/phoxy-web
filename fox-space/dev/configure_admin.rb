# Private native account.json supplies username, email and name; never commit it.
require "io/console"
abort "Isolated development required" unless Rails.env.development? &&
  !SiteSetting.allow_new_registrations && SiteSetting.disable_emails == "yes" && SiteSetting.login_required
directory = Rails.root.join("tmp/fox-space")
state_path = directory.join("fixtures.json")
state = JSON.parse(File.read(state_path))
user = User.find(state.fetch("admin_id"))
abort "Existing administrator required" unless user.admin?
details = JSON.parse(File.read(directory.join("account.json")))
User.transaction do
  if user.username != details.fetch("username")
    raise "Username change rejected" unless UsernameChanger.new(user, details.fetch("username"), user).change(asynchronous: false)
  end
  raise "Profile change rejected" unless UserUpdater.new(user, user).update(name: details.fetch("name"))
  if user.email != details.fetch("email")
    EmailUpdater.new(guardian: user.guardian, user: user).update_user_email(user.email, details.fetch("email"))
  end
end
state["admin"] = user.reload.username
File.write(state_path, JSON.pretty_generate(state), mode: "w", perm: 0o600)
puts "Existing administrator details updated; identity preserved"
puts "Password policy: minimum #{SiteSetting.min_admin_password_length} characters, #{SiteSetting.password_unique_characters} unique characters; common-password blocking #{SiteSetting.block_common_passwords}"
unless ENV["FS_ACCOUNT_SKIP_PASSWORD"] == "true"
  abort "Use an interactive terminal for private password entry" unless IO.console
  password = IO.console.getpass("Replacement development password: ")
  confirmation = IO.console.getpass("Confirm replacement password: ")
  abort "Passwords differ; password unchanged" unless password == confirmation
  user.password = password
  unless user.save
    puts "Password rejected: #{user.errors.full_messages.join('; ')}"
    exit 1
  end
  File.write(directory.join("admin-password"), password, mode: "w", perm: 0o600)
  puts "Development password changed"
end
