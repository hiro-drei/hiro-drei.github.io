using FINANCIAL_TRACKER.DATA;
using Microsoft.AspNetCore.Mvc;
using MySql.Data.MySqlClient;

namespace BudgetPH.WebApi.Controllers
{
    public class WalletRequest
    {
        public string Name { get; set; } = string.Empty;
        public string WalletType { get; set; } = "Cash";
        public string Currency { get; set; } = "PHP";
        public decimal Amount { get; set; }
    }

    [Route("api/[controller]")]
    [ApiController]
    public class WalletsController : ControllerBase
    {
        private readonly DatabaseConnection _db = new DatabaseConnection();

        private int GetCurrentAccountId()
        {
            string auth = Request.Headers.Authorization.ToString();
            if (auth.StartsWith("Bearer user-", StringComparison.OrdinalIgnoreCase)
                && int.TryParse(auth["Bearer user-".Length..], out int id))
            {
                return id;
            }
            return 1;
        }

        public static List<object> GetWalletsForAccount(MySqlConnection conn, int accountId)
        {
            var list = new List<object>();
            const string sql = @"
                SELECT wallet_id, name, wallet_type, currency, amount
                FROM wallets
                WHERE account_id = @accountId
                ORDER BY wallet_id ASC;";

            using var cmd = new MySqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@accountId", accountId);
            using var reader = cmd.ExecuteReader();
            while (reader.Read())
            {
                list.Add(new
                {
                    id = reader.GetInt32("wallet_id").ToString(),
                    name = reader.GetString("name"),
                    walletType = reader.GetString("wallet_type"),
                    currency = reader.GetString("currency"),
                    amount = reader.GetDecimal("amount")
                });
            }
            return list;
        }

        // POST: api/wallets
        [HttpPost]
        public IActionResult AddWallet([FromBody] WalletRequest? req)
        {
            if (req == null || string.IsNullOrWhiteSpace(req.Name))
                return BadRequest(new { message = "Wallet name is required." });

            try
            {
                int accountId = GetCurrentAccountId();
                using var conn = _db.GetConnection();
                conn.Open();

                const string sql = @"
                    INSERT INTO wallets (account_id, name, wallet_type, currency, amount)
                    VALUES (@accountId, @name, @walletType, @currency, @amount);";

                using var cmd = new MySqlCommand(sql, conn);
                cmd.Parameters.AddWithValue("@accountId", accountId);
                cmd.Parameters.AddWithValue("@name", req.Name.Trim());
                cmd.Parameters.AddWithValue("@walletType", string.IsNullOrWhiteSpace(req.WalletType) ? "Cash" : req.WalletType.Trim());
                cmd.Parameters.AddWithValue("@currency", string.IsNullOrWhiteSpace(req.Currency) ? "PHP" : req.Currency.Trim().ToUpper());
                cmd.Parameters.AddWithValue("@amount", req.Amount);
                cmd.ExecuteNonQuery();

                return Ok(new { wallets = GetWalletsForAccount(conn, accountId) });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error saving wallet", error = ex.Message });
            }
        }

        // PUT: api/wallets/{id}
        [HttpPut("{id:int}")]
        public IActionResult UpdateWallet(int id, [FromBody] WalletRequest? req)
        {
            if (req == null || string.IsNullOrWhiteSpace(req.Name))
                return BadRequest(new { message = "Wallet name is required." });

            try
            {
                int accountId = GetCurrentAccountId();
                using var conn = _db.GetConnection();
                conn.Open();

                const string sql = @"
                    UPDATE wallets
                    SET name = @name, wallet_type = @walletType, currency = @currency, amount = @amount
                    WHERE wallet_id = @id AND account_id = @accountId;";

                using var cmd = new MySqlCommand(sql, conn);
                cmd.Parameters.AddWithValue("@id", id);
                cmd.Parameters.AddWithValue("@accountId", accountId);
                cmd.Parameters.AddWithValue("@name", req.Name.Trim());
                cmd.Parameters.AddWithValue("@walletType", string.IsNullOrWhiteSpace(req.WalletType) ? "Cash" : req.WalletType.Trim());
                cmd.Parameters.AddWithValue("@currency", string.IsNullOrWhiteSpace(req.Currency) ? "PHP" : req.Currency.Trim().ToUpper());
                cmd.Parameters.AddWithValue("@amount", req.Amount);

                if (cmd.ExecuteNonQuery() == 0)
                    return NotFound(new { message = "Wallet not found." });

                return Ok(new { wallets = GetWalletsForAccount(conn, accountId) });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error updating wallet", error = ex.Message });
            }
        }

        // DELETE: api/wallets/{id}
        [HttpDelete("{id:int}")]
        public IActionResult DeleteWallet(int id)
        {
            try
            {
                int accountId = GetCurrentAccountId();
                using var conn = _db.GetConnection();
                conn.Open();

                const string sql = "DELETE FROM wallets WHERE wallet_id = @id AND account_id = @accountId;";
                using var cmd = new MySqlCommand(sql, conn);
                cmd.Parameters.AddWithValue("@id", id);
                cmd.Parameters.AddWithValue("@accountId", accountId);

                if (cmd.ExecuteNonQuery() == 0)
                    return NotFound(new { message = "Wallet not found." });

                return Ok(new { wallets = GetWalletsForAccount(conn, accountId) });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error deleting wallet", error = ex.Message });
            }
        }
    }
}