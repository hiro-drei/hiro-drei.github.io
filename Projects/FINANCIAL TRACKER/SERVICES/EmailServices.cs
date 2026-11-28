using System;
using System.Net;
using System.Net.Mail;

namespace FINANCIAL_TRACKER.SERVICES
{
    public class EmailServices
    {
        private readonly string _from;
        private readonly string _appPassword;

        public EmailServices(string? from = null, string? appPassword = null)
        {
            _from = from ?? Environment.GetEnvironmentVariable("FINANCE_SMTP_EMAIL") ?? string.Empty;
            _appPassword = appPassword ?? Environment.GetEnvironmentVariable("FINANCE_SMTP_APP_PASSWORD") ?? string.Empty;
        }

        public void Send(string to, string subject, string body, string? attachmentPath = null)
        {
            if (string.IsNullOrEmpty(_from) || string.IsNullOrEmpty(_appPassword))
            {
                throw new InvalidOperationException(
                    "SMTP credentials are not configured. Set FINANCE_SMTP_EMAIL and FINANCE_SMTP_APP_PASSWORD.");
            }

            using var msg = new MailMessage(_from, to)
            {
                Subject = subject,
                Body = body
            };

            if (!string.IsNullOrEmpty(attachmentPath))
            {
                msg.Attachments.Add(new Attachment(attachmentPath));
            }

            using var smtp = new SmtpClient("smtp.gmail.com", 587)
            {
                EnableSsl = true,
                UseDefaultCredentials = false,
                Credentials = new NetworkCredential(_from, _appPassword),
                DeliveryMethod = SmtpDeliveryMethod.Network,
                TargetName = "STARTTLS/smtp.gmail.com"
            };

            smtp.Send(msg);
        }
    }
}