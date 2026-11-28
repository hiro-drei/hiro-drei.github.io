using FINANCIAL_TRACKER.SERVICES;
using Microsoft.AspNetCore.Mvc;

namespace BudgetPH.WebApi.Controllers
{
    public class LoginRequest
    {
        public string? Email { get; set; }
        public string? Username { get; set; }
        public string Password { get; set; } = string.Empty;
    }

    public class RegisterRequest
    {
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public decimal InitialSavings { get; set; } = 0;
    }

    public class ForgotPasswordRequest
    {
        public string Email { get; set; } = string.Empty;
    }

    public class ResetPasswordRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
        public string NewPassword { get; set; } = string.Empty;
    }

    public class VerifyRequest
    {
        public int AccountId { get; set; }
        public string Code { get; set; } = string.Empty;
    }

    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AuthServices _authServices;

        public AuthController(AuthServices authServices)
        {
            _authServices = authServices;
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginRequest? request)
        {
            string? identifier = !string.IsNullOrWhiteSpace(request?.Email)
                ? request.Email
                : request?.Username;

            if (request == null || string.IsNullOrWhiteSpace(identifier) || string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new { message = "Username/email and password are required." });
            }

            try
            {
                var account = _authServices.Login(identifier, request.Password);
                if (account == null)
                {
                    return Unauthorized(new { message = "Invalid username/email or password." });
                }

                return Ok(new
                {
                    token = $"user-{account.AccountId}",
                    user = new
                    {
                        id = account.AccountId,
                        name = account.Username,
                        email = account.Email
                    }
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error during login", error = ex.Message });
            }
        }

        [HttpPost("register")]
        public IActionResult Register([FromBody] RegisterRequest? request)
        {
            if (request == null
                || string.IsNullOrWhiteSpace(request.Name)
                || string.IsNullOrWhiteSpace(request.Email)
                || string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new { message = "All registration fields are required." });
            }

            try
            {
                var account = _authServices.Register(
                    request.Name,
                    request.Email,
                    request.Password,
                    request.InitialSavings);

                return Ok(new
                {
                    token = $"user-{account.AccountId}",
                    user = new
                    {
                        id = account.AccountId,
                        name = account.Username,
                        email = account.Email
                    }
                });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error creating account", error = ex.Message });
            }
        }

        [HttpPost("forgot-password")]
        public IActionResult ForgotPassword([FromBody] ForgotPasswordRequest? request)
        {
            if (request == null || string.IsNullOrWhiteSpace(request.Email))
            {
                return BadRequest(new { message = "Email is required." });
            }

            try
            {
                var account = _authServices.GetByEmail(request.Email);
                if (account == null)
                {
                    return NotFound(new { message = "No account found with that email." });
                }

                bool sent = _authServices.SendLoginCode(account);
                if (!sent)
                {
                    return StatusCode(429, new { message = "Please wait 60 seconds before requesting another code." });
                }

                return Ok(new { sent = true, message = "Verification code sent to your email." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error sending recovery code", error = ex.Message });
            }
        }

        [HttpPost("reset-password")]
        public IActionResult ResetPassword([FromBody] ResetPasswordRequest? request)
        {
            if (request == null
                || string.IsNullOrWhiteSpace(request.Email)
                || string.IsNullOrWhiteSpace(request.Code)
                || string.IsNullOrWhiteSpace(request.NewPassword))
            {
                return BadRequest(new { message = "Email, code, and new password are required." });
            }

            try
            {
                bool ok = _authServices.ResetPassword(request.Email, request.Code, request.NewPassword);
                return ok
                    ? Ok(new { reset = true, message = "Password updated successfully." })
                    : Unauthorized(new { message = "Invalid or expired verification code." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error resetting password", error = ex.Message });
            }
        }

        [HttpPost("verify")]
        public IActionResult Verify([FromBody] VerifyRequest? request)
        {
            if (request == null || request.AccountId <= 0 || string.IsNullOrWhiteSpace(request.Code))
            {
                return BadRequest(new { message = "Invalid verification payload." });
            }

            try
            {
                bool ok = _authServices.VerifyCode(request.AccountId, request.Code);
                return ok
                    ? Ok(new { message = "Verification successful" })
                    : Unauthorized(new { message = "Invalid or expired code" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error during verification", error = ex.Message });
            }
        }
    }
}