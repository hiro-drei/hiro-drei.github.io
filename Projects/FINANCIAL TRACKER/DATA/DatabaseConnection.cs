using MySql.Data.MySqlClient;

namespace FINANCIAL_TRACKER.DATA
{
    public class DatabaseConnection
    {
        private readonly string _connectionString =
           "Server=localhost;Port=3306;Database=FinanceTrackerDB;Uid=root;Pwd=NewLocalDbPass123!;";

        public MySqlConnection GetConnection() => new MySqlConnection(_connectionString);
    }
}