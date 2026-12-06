# frozen_string_literal: true
# Read-only runtime selection for the genuine browser runner; no account values exported.
abort "Development only" unless Rails.env.development?
state = JSON.parse(File.read(Rails.root.join("tmp/fox-space/fixtures.json")))
themes = Theme.where(user_selectable: true).select { |t| t.child_themes.exists?(id: state.fetch("component_id")) }
data = {
  default_theme_id: SiteSetting.default_theme_id,
  themes: themes.map { |t| {id: t.id, name: t.id == state.fetch("theme_id") ? "OLED Tangerine" : t.name.delete_prefix("Fox Space — ")} },
  categories: JSON.parse(File.read(File.join(__dir__, "categories.json"))).map do |entry|
    c = Category.find_by!(name: entry.fetch("name"))
    {id: c.id, name: c.name, url: c.url, description: entry.fetch("description"), about: c.topic.url}
  end,
  topic_url: Topic.find(state.fetch("topic_id")).url
}
File.write(Rails.root.join("tmp/fox-space/refinement-browser.json"), JSON.pretty_generate(data), perm: 0o600)
puts "Browser route/theme metadata recorded privately; no credentials exported."
