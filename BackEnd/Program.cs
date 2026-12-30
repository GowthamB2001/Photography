using System.Security.Cryptography;
using System.Text.Json;
using System.Text.RegularExpressions;
using GowthamCandy.Api.Models;

var builder = WebApplication.CreateBuilder(args);

// Respect PORT env var injected by Render / cloud hosts
var port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrWhiteSpace(port))
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
}

// Configure CORS
var corsOrigin = Environment.GetEnvironmentVariable("CORS_ORIGIN") ?? "*";
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        if (corsOrigin == "*")
        {
            policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
        }
        else
        {
            var origins = corsOrigin.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
            policy.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod();
        }
    });
});

var app = builder.Build();
app.UseCors();

// Persistent JSON storage (thread-safe via SemaphoreSlim)
var dataDir = Path.Combine(app.Environment.ContentRootPath, "Data");
var dataFile = Path.Combine(dataDir, "inquiries.json");
Directory.CreateDirectory(dataDir);
if (!File.Exists(dataFile))
{
    File.WriteAllText(dataFile, "[]");
}

var fileLock = new SemaphoreSlim(1, 1);
var jsonOptions = new JsonSerializerOptions { WriteIndented = true, PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
var emailRegex = new Regex(@"^[^\s@]+@[^\s@]+\.[^\s@]+$", RegexOptions.Compiled);
var adminToken = Environment.GetEnvironmentVariable("ADMIN_TOKEN") ?? string.Empty;

// Health Check
app.MapGet("/api/health", () => Results.Ok(new
{
    ok = true,
    service = "Gowtham Candy Photography (.NET Core 9 API)",
    timestamp = DateTime.UtcNow.ToString("O")
}));

// Submit Booking Inquiry
app.MapPost("/api/inquiries", async (InquiryRequest request) =>
{
    var name = (request.Name ?? string.Empty).Trim();
    var email = (request.Email ?? string.Empty).Trim();
    var type = string.IsNullOrWhiteSpace(request.Type) ? "Editorial Portrait" : request.Type.Trim();
    var date = (request.Date ?? string.Empty).Trim();
    var notes = (request.Notes ?? string.Empty).Trim();

    if (name.Length < 2)
    {
        return Results.BadRequest(new { error = "Please enter your name." });
    }
    if (!emailRegex.IsMatch(email))
    {
        return Results.BadRequest(new { error = "Please enter a valid email address." });
    }

    var refId = $"GCP-{Convert.ToHexString(RandomNumberGenerator.GetBytes(3))}";
    var record = new InquiryRecord(
        Id: refId,
        Name: name.Length > 120 ? name[..120] : name,
        Email: email.Length > 160 ? email[..160] : email,
        Type: type.Length > 80 ? type[..80] : type,
        Date: date.Length > 40 ? date[..40] : date,
        Notes: notes.Length > 2000 ? notes[..2000] : notes,
        CreatedAt: DateTime.UtcNow.ToString("O")
    );

    await fileLock.WaitAsync();
    try
    {
        var raw = await File.ReadAllTextAsync(dataFile);
        var list = JsonSerializer.Deserialize<List<InquiryRecord>>(raw, jsonOptions) ?? [];
        list.Insert(0, record);
        await File.WriteAllTextAsync(dataFile, JsonSerializer.Serialize(list, jsonOptions));
    }
    finally
    {
        fileLock.Release();
    }

    app.Logger.LogInformation("[NEW INQUIRY] {RefId} — {Name} ({Type})", record.Id, record.Name, record.Type);

    return Results.Created($"/api/inquiries/{record.Id}", new
    {
        ok = true,
        id = record.Id,
        message = "Inquiry received successfully.",
        inquiry = record
    });
});

// List Inquiries (protected by x-admin-token header when ADMIN_TOKEN is configured)
app.MapGet("/api/inquiries", async (HttpContext ctx) =>
{
    if (!string.IsNullOrEmpty(adminToken))
    {
        var provided = ctx.Request.Headers["x-admin-token"].FirstOrDefault()
                       ?? ctx.Request.Query["token"].FirstOrDefault();
        if (provided != adminToken)
        {
            return Results.Json(new { error = "Unauthorized. Provide valid x-admin-token header." }, statusCode: 401);
        }
    }

    await fileLock.WaitAsync();
    try
    {
        var raw = await File.ReadAllTextAsync(dataFile);
        var list = JsonSerializer.Deserialize<List<InquiryRecord>>(raw, jsonOptions) ?? [];
        return Results.Ok(new { ok = true, count = list.Count, inquiries = list });
    }
    finally
    {
        fileLock.Release();
    }
});

// Serve React SPA build from wwwroot (used in Docker / production single-service deployment)
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapFallbackToFile("index.html");

app.Run();
