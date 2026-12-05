# Preserve stale generated build metadata after container PID reuse.
abort "Development only" unless ENV["RAILS_ENV"] == "development"
commands = ["/src/bin/dev", "/src/bin/pitchfork", "./rolldown.mjs", "/src/frontend/discourse/rolldown.mjs"]
active = Dir.glob("/proc/[0-9]*/cmdline").any? do |path|
  begin
    File.binread(path).split("\0").any? { |argument| commands.include?(argument) }
  rescue Errno::ENOENT, Errno::EACCES
    false
  end
end
abort "Development processes already running; stop them before starting again" if active
manifest = "/src/frontend/discourse/dist/manifest/build.json"
if File.exist?(manifest)
  File.rename(manifest, "#{manifest}.previous-#{Process.clock_gettime(Process::CLOCK_REALTIME, :nanosecond)}")
  puts "Preserved previous generated build status before startup"
end
