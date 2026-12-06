# frozen_string_literal: true
abort "Development only" unless Rails.env.development?
state = JSON.parse(File.read(Rails.root.join("tmp/fox-space/fixtures.json")))
component = Theme.find(state.fetch("component_id"))
themes = Theme.where(user_selectable: true).select { |theme| theme.id == state.fetch("theme_id") || theme.name.start_with?("Fox Space — ") }
raise "Missing themes" unless themes.size == 9
themes.each do |theme|
  raise "Missing component" unless theme.child_themes.include?(component)
  raise "Automatic alternate scheme" unless theme.dark_color_scheme_id == theme.color_scheme_id
end
raise "Incorrect default" unless Theme.find(SiteSetting.default_theme_id).id == state.fetch("theme_id")
component.theme_fields.each do |field|
  field.ensure_baked!
  raise "Theme field #{field.name}: #{field.error}" if field.error.present?
end
raise "Sprite missing" unless component.theme_svg_sprite&.sprite&.include?("fs-magnifying-glass")
puts "Nine selectable themes, fixed dark/light schemes, default fallback, SVG sprite and compiled component fields verified"
puts "Compilation checks do not execute browser imports or application boot; run dev/visual_browser.py as a separate required check"
