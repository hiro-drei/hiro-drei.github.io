using FINANCIAL_TRACKER.DATA;
using FINANCIAL_TRACKER.SERVICES;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

// Register Database & Services for Dependency Injection
builder.Services.AddScoped<DatabaseConnection>();
builder.Services.AddScoped<EmailServices>();
builder.Services.AddScoped<AuthServices>();
builder.Services.AddScoped<FinanceServices>();
builder.Services.AddScoped<ReceiptServices>();

var app = builder.Build();

// Required to serve index.html and static CSS/JS files from wwwroot
app.UseDefaultFiles();
app.UseStaticFiles();

app.UseAuthorization();

app.MapControllers();

app.Run();