using FINANCIAL_TRACKER.DATA;
using FINANCIAL_TRACKER.MODELS;
using MySql.Data.MySqlClient;
using System;
using System.Security.Cryptography;
using System.Text;

namespace FINANCIAL_TRACKER.SERVICES
{
    public class AuthServices
    {
        private readonly DatabaseConnection _db;
        private readonly EmailServices _email;

        public AuthServices(DatabaseConnection db, EmailServices email)
        {
            _db = db;
            _email = email;
        }

        // Check email OR username + password, return account or null
        public Account? Login(string identifier, string password)
        {
            try
            {
                using var conn = _db.GetConnection();
                conn.Open();

                using var cmd = new MySqlCommand(
                    "SELECT account_id, username, email, password_hash, balance " +
                    "FROM accounts WHERE email = @id OR username = @id LIMIT 1", conn);
                cmd.Parameters.AddWithValue("@id", identifier.Trim());

                using var r = cmd.ExecuteReader();
                if (!r.Read()) return null;

                var acc = new Account
                {
                    AccountId = r.GetInt32("account_id"),
                    Username = r.GetString("username"),
                    Email = r.GetString("email"),
                    PasswordHash = r.GetString("password_hash"),
                    Balance = r.GetDecimal("balance")
                };

                return BCrypt.Net.BCrypt.Verify(password, acc.PasswordHash) ? acc : null;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"AuthServices.Login error: {ex.Message}");
                throw;
            }
        }

        // Create a new user account in MySQL
        public Account Register(string username, string email, string password, decimal initialSavings = 0)
        {
            using var conn = _db.GetConnection();
            conn.Open();

            // Check duplicate email or username
            using (var check = new MySqlCommand(
                "SELECT COUNT(*) FROM accounts WHERE email = @email OR username = @user", conn))
            {
                check.Parameters.AddWithValue("@email", email.Trim());
                check.Parameters.AddWithValue("@user", username.Trim());
                if (Convert.ToInt32(check.ExecuteScalar()) > 0)
                {
                    throw new InvalidOperationException("Username or email is already registered.");
                }
            }

            string passwordHash = BCrypt.Net.BCrypt.HashPassword(password);

            using var cmd = new MySqlCommand(
                "INSERT INTO accounts (username, email, password_hash, balance, is_verified) " +
                "VALUES (@user, @email, @hash, @bal, 1); SELECT LAST_INSERT_ID();", conn);
            cmd.Parameters.AddWithValue("@user", username.Trim());
            cmd.Parameters.AddWithValue("@email", email.Trim());
            cmd.Parameters.AddWithValue("@hash", passwordHash);
            cmd.Parameters.AddWithValue("@bal", initialSavings);

            int newId = Convert.ToInt32(cmd.ExecuteScalar());

            return new Account
            {
                AccountId = newId,
                Username = username.Trim(),
                Email = email.Trim(),
                Balance = initialSavings
            };
        }

        public Account? GetByEmail(string email)
        {
            using var conn = _db.GetConnection();
            conn.Open();

            using var cmd = new MySqlCommand(
                "SELECT account_id, username, email, balance FROM accounts WHERE email = @email LIMIT 1", conn);
            cmd.Parameters.AddWithValue("@email", email.Trim());

            using var r = cmd.ExecuteReader();
            if (!r.Read()) return null;

            return new Account
            {
                AccountId = r.GetInt32("account_id"),
                Username = r.GetString("username"),
                Email = r.GetString("email"),
                Balance = r.GetDecimal("balance")
            };
        }

        public bool SendLoginCode(Account acc)
        {
            using var conn = _db.GetConnection();
            conn.Open();

            DateTime now = DateTime.Now;

            using (var check = new MySqlCommand(
                "SELECT COUNT(*) FROM verification_codes " +
                "WHERE account_id=@id AND created_at > @cutoff", conn))
            {
                check.Parameters.AddWithValue("@id", acc.AccountId);
                check.Parameters.AddWithValue("@cutoff", now.AddSeconds(-60));
                if (Convert.ToInt32(check.ExecuteScalar()) > 0) return false;
            }

            using (var kill = new MySqlCommand(
                "UPDATE verification_codes SET is_used=1 " +
                "WHERE account_id=@id AND is_used=0", conn))
            {
                kill.Parameters.AddWithValue("@id", acc.AccountId);
                kill.ExecuteNonQuery();
            }

            string code = RandomNumberGenerator.GetInt32(0, 1000000).ToString("D6");

            using (var ins = new MySqlCommand(
                "INSERT INTO verification_codes " +
                "(account_id, code_hash, purpose, created_at, expires_at) " +
                "VALUES (@id, @hash, 'LOGIN', @now, @exp)", conn))
            {
                ins.Parameters.AddWithValue("@id", acc.AccountId);
                ins.Parameters.AddWithValue("@hash", Hash(code));
                ins.Parameters.AddWithValue("@now", now);
                ins.Parameters.AddWithValue("@exp", now.AddMinutes(5));
                ins.ExecuteNonQuery();
            }

            _email.Send(acc.Email, "Your BudgetPH verification code",
                $"Your verification code is {code}. It expires in 5 minutes.");
            return true;
        }

        public bool VerifyCode(int accountId, string input)
        {
            using var conn = _db.GetConnection();
            conn.Open();

            int codeId;
            string hash;
            int attempts;

            using (var cmd = new MySqlCommand(
                "SELECT code_id, code_hash, attempts FROM verification_codes " +
                "WHERE account_id=@id AND is_used=0 AND expires_at > @now " +
                "ORDER BY created_at DESC LIMIT 1", conn))
            {
                cmd.Parameters.AddWithValue("@id", accountId);
                cmd.Parameters.AddWithValue("@now", DateTime.Now);

                using var r = cmd.ExecuteReader();
                if (!r.Read()) return false;
                codeId = r.GetInt32("code_id");
                hash = r.GetString("code_hash");
                attempts = r.GetInt32("attempts");
            }

            if (attempts >= 5) return false;

            if (Hash(input.Trim()) != hash)
            {
                using var bump = new MySqlCommand(
                    "UPDATE verification_codes SET attempts = attempts + 1 " +
                    "WHERE code_id=@c", conn);
                bump.Parameters.AddWithValue("@c", codeId);
                bump.ExecuteNonQuery();
                return false;
            }

            using (var used = new MySqlCommand(
                "UPDATE verification_codes SET is_used=1 WHERE code_id=@c", conn))
            {
                used.Parameters.AddWithValue("@c", codeId);
                used.ExecuteNonQuery();
            }

            return true;
        }

        public bool ResetPassword(string email, string code, string newPassword)
        {
            var acc = GetByEmail(email);
            if (acc == null) return false;

            if (!VerifyCode(acc.AccountId, code)) return false;

            using var conn = _db.GetConnection();
            conn.Open();

            string newHash = BCrypt.Net.BCrypt.HashPassword(newPassword);
            using var cmd = new MySqlCommand(
                "UPDATE accounts SET password_hash = @hash WHERE account_id = @id", conn);
            cmd.Parameters.AddWithValue("@hash", newHash);
            cmd.Parameters.AddWithValue("@id", acc.AccountId);
            cmd.ExecuteNonQuery();

            return true;
        }

        private static string Hash(string s) =>
            Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(s)));
    }
}