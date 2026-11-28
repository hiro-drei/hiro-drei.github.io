// FINANCIAL TRACKER\MODELS\Expense.cs
using System.Text.Json.Serialization;

namespace FINANCIAL_TRACKER.MODELS
{
    public class Expense
    {
        [JsonPropertyName("id")]
        public int ExpenseId { get; set; }

        public int AccountId { get; set; }
        public string Category { get; set; } = string.Empty;

        [JsonPropertyName("description")]
        public string? Note { get; set; }

        public decimal Amount { get; set; }
        public DateTime ExpenseDate { get; set; }
    }
}