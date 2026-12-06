# frozen_string_literal: true
require "securerandom"
require "fileutils"
abort "Development only" unless Rails.env.development?
raise "Unsafe registration" if SiteSetting.allow_new_registrations
state_dir = Rails.root.join("tmp/fox-space")
FileUtils.mkdir_p(state_dir, mode: 0o700)
previous = state_dir.join("fixtures.json").exist? ? JSON.parse(File.read(state_dir.join("fixtures.json"))) : {}
admin = if previous["admin_id"]
  User.find(previous.fetch("admin_id"))
elsif previous["admin"]
  User.find_by!(username_lower: previous.fetch("admin").downcase)
else
  User.find_by(username: "fs_dev_admin")
end
unless admin
  password = SecureRandom.base64(36)
  admin = User.create!(username: "fs_dev_admin", email: "fs-admin@example.invalid", password: password, active: true, approved: true, admin: true)
  File.write(state_dir.join("admin-password"), password, mode: "w", perm: 0o600)
end
raise "Fixture user is not an admin" unless admin.admin?
key_path = state_dir.join("api-key")
unless key_path.exist?
  key = ApiKey.create!(user: admin, description: "Fox Space local runtime qualification")
  File.write(key_path, key.key, mode: "w", perm: 0o600)
end
category = Category.find_by(name: "FS qualification") || Category.create!(name: "FS qualification", user: admin, color: "444444", text_color: "FFFFFF")
post = Post.joins(:topic).find_by(topics: { title: "Fox Space runtime qualification topic", category_id: category.id })
unless post
  creator = PostCreator.new(admin, title: "Fox Space runtime qualification topic", raw: "Disposable local development qualification fixture for native topic creation.", category: category.id)
  post = creator.create
  raise creator.errors.full_messages.join(", ") if creator.errors.present?
end
unless post.topic.posts.where(post_number: 2).exists?
  creator = PostCreator.new(admin, topic_id: post.topic_id, raw: "Disposable native reply for the Fox Space runtime qualification.")
  creator.create
  raise creator.errors.full_messages.join(", ") if creator.errors.present?
end
main = previous["theme_id"] ? Theme.find(previous.fetch("theme_id")) : Theme.find_by(name: "fox-space development")
main = RemoteTheme.import_theme_from_directory("/fs-themes/fox-space", theme_id: main&.id)
component = Theme.find_by(name: "fox-space-component development")
component = RemoteTheme.import_theme_from_directory("/fs-themes/fox-space-component", theme_id: component&.id)
main.child_themes << component unless main.child_themes.include?(component)
main.set_default!
state = previous.merge({ "admin" => admin.username, "admin_id" => admin.id, "category_id" => category.id, "topic_id" => post.topic_id, "theme_id" => main.id, "component_id" => component.id })
File.write(state_dir.join("fixtures.json"), JSON.pretty_generate(state), mode: "w", perm: 0o600)
puts "Development admin, native category/topic/reply, theme and component prepared; credentials stored locally only"
