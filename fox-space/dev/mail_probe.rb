require "net/smtp"
abort "Development only" unless Rails.env.development?
Net::SMTP.start("127.0.0.1", 1025) do |smtp|
  smtp.send_message("From: fs@example.invalid\r\nTo: capture@example.invalid\r\nSubject: Fox Space local qualification\r\n\r\nDisposable local mail capture probe.\r\n", "fs@example.invalid", "capture@example.invalid")
end
puts "Local capture SMTP accepted qualification message"
