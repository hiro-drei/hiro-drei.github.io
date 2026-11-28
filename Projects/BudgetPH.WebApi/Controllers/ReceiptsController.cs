using FINANCIAL_TRACKER.SERVICES;
using Microsoft.AspNetCore.Mvc;

namespace BudgetPH.WebApi.Controllers
{
    public class EmailReceiptRequest
    {
        public string ToEmail { get; set; } = string.Empty;
    }

    [Route("api/[controller]")]
    [ApiController]
    public class ReceiptsController : ControllerBase
    {
        private readonly ReceiptServices _receiptServices;

        public ReceiptsController(ReceiptServices receiptServices)
        {
            _receiptServices = receiptServices;
        }

        // POST: api/receipts/upload
        [HttpPost("upload")]
        public async Task<IActionResult> UploadReceipt([FromForm] int expenseId, [FromForm] IFormFile? file)
        {
            if (expenseId <= 0 || file == null || file.Length == 0)
            {
                return BadRequest(new { message = "Valid expenseId and receipt image file are required." });
            }

            try
            {
                using var stream = file.OpenReadStream();
                int receiptId = await _receiptServices.SaveReceiptStreamAsync(expenseId, stream, file.FileName);
                return Ok(new { message = "Receipt uploaded successfully", receiptId });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error uploading receipt", error = ex.Message });
            }
        }

        // POST: api/receipts/{id}/email
        [HttpPost("{id:int}/email")]
        public IActionResult EmailReceipt(int id, [FromBody] EmailReceiptRequest? request)
        {
            if (id <= 0 || request == null || string.IsNullOrWhiteSpace(request.ToEmail))
            {
                return BadRequest(new { message = "Valid receipt ID and recipient email are required." });
            }

            try
            {
                _receiptServices.EmailReceipt(id, request.ToEmail);
                return Ok(new { message = "Receipt emailed successfully" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error emailing receipt", error = ex.Message });
            }
        }
    }
}