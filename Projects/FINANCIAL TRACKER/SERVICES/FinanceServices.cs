using FINANCIAL_TRACKER.DATA;
using FINANCIAL_TRACKER.MODELS;
using MySql.Data.MySqlClient;

namespace FINANCIAL_TRACKER.SERVICES
{
    public class FinanceServices
    {
        private readonly DatabaseConnection _db;

        public FinanceServices(DatabaseConnection db)
        {
            _db = db;
        }

        public List<Expense> GetExpenses(int? accountId = null)
        {
            var list = new List<Expense>();
            using var conn = _db.GetConnection();
            conn.Open();

            string query = accountId.HasValue
                ? "SELECT expense_id, account_id, category, note, amount, expense_date FROM expenses WHERE account_id = @account_id ORDER BY expense_date DESC"
                : "SELECT expense_id, account_id, category, note, amount, expense_date FROM expenses ORDER BY expense_date DESC";

            using var cmd = new MySqlCommand(query, conn);
            if (accountId.HasValue)
                cmd.Parameters.AddWithValue("@account_id", accountId.Value);

            using var reader = cmd.ExecuteReader();
            while (reader.Read())
            {
                list.Add(new Expense
                {
                    ExpenseId = reader.GetInt32("expense_id"),
                    AccountId = reader.GetInt32("account_id"),
                    Category = reader.GetString("category"),
                    Note = reader.IsDBNull(reader.GetOrdinal("note"))
                        ? null
                        : reader.GetString("note"),
                    Amount = reader.GetDecimal("amount"),
                    ExpenseDate = reader.GetDateTime("expense_date")
                });
            }

            return list;
        }

        public void AddExpense(Expense expense)
        {
            using var conn = _db.GetConnection();
            conn.Open();

            const string query = @"
                INSERT INTO expenses (account_id, category, note, amount, expense_date) 
                VALUES (@account_id, @category, @note, @amount, @expense_date)";

            using var cmd = new MySqlCommand(query, conn);
            cmd.Parameters.AddWithValue("@account_id", expense.AccountId);
            cmd.Parameters.AddWithValue("@category", expense.Category);
            cmd.Parameters.AddWithValue("@note", (object?)expense.Note ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@amount", expense.Amount);
            cmd.Parameters.AddWithValue("@expense_date", expense.ExpenseDate == default ? DateTime.Now : expense.ExpenseDate);

            cmd.ExecuteNonQuery();
        }

        public void UpdateExpense(int expenseId, Expense expense)
        {
            using var conn = _db.GetConnection();
            conn.Open();

            const string query = @"
                UPDATE expenses 
                SET category = @category, note = @note, amount = @amount 
                WHERE expense_id = @expense_id";

            using var cmd = new MySqlCommand(query, conn);
            cmd.Parameters.AddWithValue("@category", expense.Category);
            cmd.Parameters.AddWithValue("@note", (object?)expense.Note ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@amount", expense.Amount);
            cmd.Parameters.AddWithValue("@expense_id", expenseId);

            cmd.ExecuteNonQuery();
        }

        public void DeleteExpense(int expenseId)
        {
            using var conn = _db.GetConnection();
            conn.Open();

            const string query = "DELETE FROM expenses WHERE expense_id = @expense_id";
            using var cmd = new MySqlCommand(query, conn);
            cmd.Parameters.AddWithValue("@expense_id", expenseId);
            cmd.ExecuteNonQuery();
        }

        public decimal GetBalance(int accountId)
        {
            using var conn = _db.GetConnection();
            conn.Open();

            const string query = "SELECT balance FROM accounts WHERE account_id = @account_id";
            using var cmd = new MySqlCommand(query, conn);
            cmd.Parameters.AddWithValue("@account_id", accountId);

            var result = cmd.ExecuteScalar();
            return result != null && result != DBNull.Value ? Convert.ToDecimal(result) : 0m;
        }

        public decimal AddSavings(int accountId, decimal amount)
        {
            using var conn = _db.GetConnection();
            conn.Open();

            const string updateQuery = "UPDATE accounts SET balance = balance + @amount WHERE account_id = @account_id";
            using var cmd = new MySqlCommand(updateQuery, conn);
            cmd.Parameters.AddWithValue("@amount", amount);
            cmd.Parameters.AddWithValue("@account_id", accountId);
            cmd.ExecuteNonQuery();

            return GetBalance(accountId);
        }
    }
}