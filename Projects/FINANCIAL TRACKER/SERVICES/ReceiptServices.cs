using FINANCIAL_TRACKER.DATA;
using MySql.Data.MySqlClient;

namespace FINANCIAL_TRACKER.SERVICES
{
    public class ReceiptServices
    {
        private readonly DatabaseConnection _db;
        private readonly EmailServices _email;
        private readonly string _folder = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),
            "FinanceTracker", "Receipts");

        public ReceiptServices(DatabaseConnection db, EmailServices email)
        {
            _db = db;
            _email = email;
            Directory.CreateDirectory(_folder);
        }

        // SAVE IMAGE FROM LOCAL FILE PATH (Desktop / WinForms compatible)
        public int SaveReceiptImage(int expenseId, string sourceFile)
        {
            string newName = $"{expenseId}_{DateTime.Now:yyyyMMddHHmmss}{Path.GetExtension(sourceFile)}";
            string dest = Path.Combine(_folder, newName);
            File.Copy(sourceFile, dest, overwrite: true);

            return InsertReceiptRecord(expenseId, dest);
        }

        // SAVE IMAGE FROM WEB UPLOAD STREAM (ASP.NET Core WebApi compatible)
        public async Task<int> SaveReceiptStreamAsync(int expenseId, Stream fileStream, string originalFileName)
        {
            string ext = Path.GetExtension(originalFileName);
            if (string.IsNullOrWhiteSpace(ext)) ext = ".jpg";

            string newName = $"{expenseId}_{DateTime.Now:yyyyMMddHHmmss}{ext}";
            string dest = Path.Combine(_folder, newName);

            using (var output = new FileStream(dest, FileMode.Create))
            {
                await fileStream.CopyToAsync(output);
            }

            return InsertReceiptRecord(expenseId, dest);
        }

        private int InsertReceiptRecord(int expenseId, string destPath)
        {
            using var conn = _db.GetConnection();
            conn.Open();
            using var cmd = new MySqlCommand(
                "INSERT INTO receipts (expense_id, image_path, created_at) " +
                "VALUES (@e, @p, @now); SELECT LAST_INSERT_ID();", conn);
            cmd.Parameters.AddWithValue("@e", expenseId);
            cmd.Parameters.AddWithValue("@p", destPath);
            cmd.Parameters.AddWithValue("@now", DateTime.Now);
            return Convert.ToInt32(cmd.ExecuteScalar());
        }

        // EMAIL RECEIPT: send it, then mark emailed_at
        public void EmailReceipt(int receiptId, string toEmail)
        {
            using var conn = _db.GetConnection();
            conn.Open();
            using var get = new MySqlCommand(
                "SELECT image_path FROM receipts WHERE receipt_id=@id", conn);
            get.Parameters.AddWithValue("@id", receiptId);
            string? path = get.ExecuteScalar()?.ToString();
            if (string.IsNullOrEmpty(path)) throw new Exception("Receipt not found.");

            _email.Send(toEmail, "Your expense receipt", "Receipt attached.", path);

            using var mark = new MySqlCommand(
                "UPDATE receipts SET emailed_at=@now WHERE receipt_id=@id", conn);
            mark.Parameters.AddWithValue("@now", DateTime.Now);
            mark.Parameters.AddWithValue("@id", receiptId);
            mark.ExecuteNonQuery();
        }
    }
}