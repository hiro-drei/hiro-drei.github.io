using FINANCIAL_TRACKER.DATA;
using FINANCIAL_TRACKER.MODELS;
using FINANCIAL_TRACKER.SERVICES;
using Microsoft.AspNetCore.Mvc;
using MySql.Data.MySqlClient;

namespace BudgetPH.WebApi.Controllers
{
    public class SavingsRequest
    {
        public decimal Amount { get; set; }
    }

    [Route("api/[controller]")]
    [ApiController]
    public class ExpensesController : ControllerBase
    {
        private readonly FinanceServices _financeServices;
        private readonly DatabaseConnection _db = new DatabaseConnection();

        public ExpensesController(FinanceServices financeServices)
        {
            _financeServices = financeServices;
        }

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

        private static string GetExpenseDescription(Expense e)
        {
            var prop = typeof(Expense).GetProperty("Description") ?? typeof(Expense).GetProperty("Note");
            return prop?.GetValue(e)?.ToString() ?? string.Empty;
        }

        private static string GetAccountUsername(MySqlConnection conn, int accountId)
        {
            using var userCmd = new MySqlCommand("SELECT username FROM accounts WHERE account_id = @id;", conn);
            userCmd.Parameters.AddWithValue("@id", accountId);
            var res = userCmd.ExecuteScalar();
            return (res != null && res != DBNull.Value) ? res.ToString()! : $"Account #{accountId}";
        }

        private List<object> GetReceiptHistory(MySqlConnection conn, int accountId)
        {
            var history = new List<object>();
            string userName = GetAccountUsername(conn, accountId);

            var receipts = new List<(int DbId, string Ref, decimal Total, decimal After, DateTime ConfirmedAt)>();
            const string recSql = @"
                SELECT confirmed_receipt_id, receipt_ref, total_expenses, savings_after, confirmed_at
                FROM confirmed_receipts
                WHERE account_id = @accountId
                ORDER BY confirmed_at DESC, confirmed_receipt_id DESC;";

            using (var cmd = new MySqlCommand(recSql, conn))
            {
                cmd.Parameters.AddWithValue("@accountId", accountId);
                using var r = cmd.ExecuteReader();
                while (r.Read())
                {
                    receipts.Add((
                        r.GetInt32("confirmed_receipt_id"),
                        r.GetString("receipt_ref"),
                        r.GetDecimal("total_expenses"),
                        r.GetDecimal("savings_after"),
                        r.GetDateTime("confirmed_at")
                    ));
                }
            }

            foreach (var rec in receipts)
            {
                var items = new List<object>();
                const string itemSql = @"
                    SELECT category, description, amount
                    FROM confirmed_receipt_items
                    WHERE confirmed_receipt_id = @recId
                    ORDER BY item_id ASC;";

                using var itemCmd = new MySqlCommand(itemSql, conn);
                itemCmd.Parameters.AddWithValue("@recId", rec.DbId);
                using var ir = itemCmd.ExecuteReader();
                while (ir.Read())
                {
                    items.Add(new
                    {
                        category = ir.GetString("category"),
                        description = ir.GetString("description"),
                        amount = ir.GetDecimal("amount")
                    });
                }

                history.Add(new
                {
                    id = rec.Ref,
                    date = rec.ConfirmedAt.ToString("MMM dd, yyyy, h:mm tt"),
                    userName,
                    totalExpenses = rec.Total,
                    savingsAfter = rec.After,
                    expensesSnapshot = items
                });
            }

            return history;
        }

        private object BuildWorkspacePayload(int accountId)
        {
            var expenses = _financeServices.GetExpenses(accountId);
            decimal balance = _financeServices.GetBalance(accountId);

            using var conn = _db.GetConnection();
            conn.Open();
            var wallets = WalletsController.GetWalletsForAccount(conn, accountId);
            var receiptHistory = GetReceiptHistory(conn, accountId);

            return new
            {
                currentSavings = balance,
                depositsToday = 0m,
                expenses,
                wallets,
                receiptHistory
            };
        }

        // GET: api/expenses/workspace
        [HttpGet("workspace")]
        public IActionResult GetWorkspace()
        {
            try
            {
                int accountId = GetCurrentAccountId();
                return Ok(BuildWorkspacePayload(accountId));
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error loading workspace", error = ex.Message });
            }
        }

        // GET: api/expenses
        [HttpGet]
        public IActionResult GetExpenses()
        {
            try
            {
                int accountId = GetCurrentAccountId();
                return Ok(_financeServices.GetExpenses(accountId));
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving expenses", error = ex.Message });
            }
        }

        // POST: api/expenses
        [HttpPost]
        public IActionResult AddExpense([FromBody] Expense? expense)
        {
            if (expense == null || string.IsNullOrWhiteSpace(expense.Category) || expense.Amount <= 0)
            {
                return BadRequest(new { message = "Invalid expense payload." });
            }

            try
            {
                int accountId = GetCurrentAccountId();
                expense.AccountId = accountId;
                _financeServices.AddExpense(expense);
                return Ok(BuildWorkspacePayload(accountId));
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error saving expense", error = ex.Message });
            }
        }

        // PUT: api/expenses/{id}
        [HttpPut("{id:int}")]
        public IActionResult UpdateExpense(int id, [FromBody] Expense? expense)
        {
            if (expense == null || string.IsNullOrWhiteSpace(expense.Category) || expense.Amount <= 0)
            {
                return BadRequest(new { message = "Invalid expense payload." });
            }

            try
            {
                int accountId = GetCurrentAccountId();
                _financeServices.UpdateExpense(id, expense);
                return Ok(BuildWorkspacePayload(accountId));
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error updating expense", error = ex.Message });
            }
        }

        // DELETE: api/expenses/{id}
        [HttpDelete("{id:int}")]
        public IActionResult DeleteExpense(int id)
        {
            try
            {
                int accountId = GetCurrentAccountId();
                _financeServices.DeleteExpense(id);
                return Ok(BuildWorkspacePayload(accountId));
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error deleting expense", error = ex.Message });
            }
        }

        // POST: api/expenses/savings
        [HttpPost("savings")]
        public IActionResult AddSavings([FromBody] SavingsRequest? request)
        {
            if (request == null || request.Amount <= 0)
            {
                return BadRequest(new { message = "Deposit amount must be greater than zero." });
            }

            try
            {
                int accountId = GetCurrentAccountId();
                _financeServices.AddSavings(accountId, request.Amount);
                return Ok(BuildWorkspacePayload(accountId));
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error adding savings", error = ex.Message });
            }
        }

        // POST: api/expenses/savings/reduce
        [HttpPost("savings/reduce")]
        public IActionResult ReduceSavings([FromBody] SavingsRequest? request)
        {
            if (request == null || request.Amount <= 0)
            {
                return BadRequest(new { message = "Reduction amount must be greater than zero." });
            }

            try
            {
                int accountId = GetCurrentAccountId();
                decimal current = _financeServices.GetBalance(accountId);
                decimal deduct = Math.Min(current, request.Amount);
                if (deduct > 0)
                {
                    _financeServices.AddSavings(accountId, -deduct);
                }
                return Ok(BuildWorkspacePayload(accountId));
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error reducing savings", error = ex.Message });
            }
        }

        // POST: api/expenses/confirm-receipt
        [HttpPost("confirm-receipt")]
        public IActionResult ConfirmReceipt()
        {
            try
            {
                int accountId = GetCurrentAccountId();
                var expenses = _financeServices.GetExpenses(accountId);
                decimal totalExp = expenses.Sum(e => e.Amount);
                decimal currentSavings = _financeServices.GetBalance(accountId);
                decimal savingsAfter = Math.Max(0m, currentSavings - totalExp);

                string receiptRef = $"REC-{DateTime.Now:yyyyMMdd}-{Random.Shared.Next(100, 999)}";
                DateTime now = DateTime.Now;
                string userName;

                using (var conn = _db.GetConnection())
                {
                    conn.Open();
                    userName = GetAccountUsername(conn, accountId);
                    using var tx = conn.BeginTransaction();

                    const string insertRecSql = @"
                        INSERT INTO confirmed_receipts (receipt_ref, account_id, total_expenses, savings_after, confirmed_at)
                        VALUES (@ref, @accountId, @total, @after, @confirmedAt);
                        SELECT LAST_INSERT_ID();";

                    int confirmedReceiptId;
                    using (var cmd = new MySqlCommand(insertRecSql, conn, tx))
                    {
                        cmd.Parameters.AddWithValue("@ref", receiptRef);
                        cmd.Parameters.AddWithValue("@accountId", accountId);
                        cmd.Parameters.AddWithValue("@total", totalExp);
                        cmd.Parameters.AddWithValue("@after", savingsAfter);
                        cmd.Parameters.AddWithValue("@confirmedAt", now);
                        confirmedReceiptId = Convert.ToInt32(cmd.ExecuteScalar());
                    }

                    const string insertItemSql = @"
                        INSERT INTO confirmed_receipt_items (confirmed_receipt_id, category, description, amount)
                        VALUES (@recId, @cat, @desc, @amt);";

                    foreach (var exp in expenses)
                    {
                        using var itemCmd = new MySqlCommand(insertItemSql, conn, tx);
                        itemCmd.Parameters.AddWithValue("@recId", confirmedReceiptId);
                        itemCmd.Parameters.AddWithValue("@cat", exp.Category);
                        itemCmd.Parameters.AddWithValue("@desc", GetExpenseDescription(exp));
                        itemCmd.Parameters.AddWithValue("@amt", exp.Amount);
                        itemCmd.ExecuteNonQuery();
                    }

                    tx.Commit();
                }

                // Deduct total expenses from balance and clear active batch
                if (totalExp > 0)
                {
                    _financeServices.AddSavings(accountId, -totalExp);
                }
                foreach (var exp in expenses)
                {
                    _financeServices.DeleteExpense(exp.ExpenseId);
                }

                var snapshot = expenses.Select(e => new
                {
                    category = e.Category,
                    description = GetExpenseDescription(e),
                    amount = e.Amount
                }).ToList();

                var record = new
                {
                    id = receiptRef,
                    date = now.ToString("MMM dd, yyyy, h:mm tt"),
                    userName,
                    totalExpenses = totalExp,
                    expensesSnapshot = snapshot,
                    savingsAfter
                };

                return Ok(new
                {
                    record,
                    db = BuildWorkspacePayload(accountId)
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error confirming receipt", error = ex.Message });
            }
        }
    }
}