using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Net.Mail;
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
var notifyEmail = Environment.GetEnvironmentVariable("NOTIFY_EMAIL") ?? "gowthambabu1080@gmail.com";
var resendApiKey = (Environment.GetEnvironmentVariable("RESEND_API_KEY") ?? string.Empty).Trim();
var smtpHost = Environment.GetEnvironmentVariable("SMTP_HOST") ?? "smtp.gmail.com";
var smtpPort = int.TryParse(Environment.GetEnvironmentVariable("SMTP_PORT"), out var parsedPort) ? parsedPort : 587;
var smtpUser = Environment.GetEnvironmentVariable("SMTP_USER") ?? notifyEmail;
var smtpPass = (Environment.GetEnvironmentVariable("SMTP_PASS") ?? string.Empty).Replace(" ", "").Trim();
var httpClient = new HttpClient { Timeout = TimeSpan.FromSeconds(8) };

async Task SendEmailViaResendAsync(InquiryRecord rec)
{
    var ownerText = $"""
        New booking enquiry received on Gowtham Candy Photography!

        Reference ID   : {rec.Id}
        Name           : {rec.Name}
        Email          : {rec.Email}
        Session Type   : {rec.Type}
        Preferred Date : {(string.IsNullOrWhiteSpace(rec.Date) ? "Not specified" : rec.Date)}

        Vision & Notes:
        {(string.IsNullOrWhiteSpace(rec.Notes) ? "None provided" : rec.Notes)}

        Submitted At   : {rec.CreatedAt}
        """;

    using var req = new HttpRequestMessage(HttpMethod.Post, "https://api.resend.com/emails");
    req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", resendApiKey);
    req.Content = JsonContent.Create(new
    {
        from = "Gowtham Candy Photography <onboarding@resend.dev>",
        to = new[] { notifyEmail },
        reply_to = rec.Email,
        subject = $"New Shoot Enquiry [{rec.Id}] — {rec.Name} ({rec.Type})",
        text = ownerText
    });

    var resp = await httpClient.SendAsync(req);
    if (!resp.IsSuccessStatusCode)
    {
        var errBody = await resp.Content.ReadAsStringAsync();
        app.Logger.LogWarning("[RESEND FAILED] {Status}: {Body}", (int)resp.StatusCode, errBody);
        return;
    }

    app.Logger.LogInformation("[RESEND SENT] Owner ({NotifyEmail}) notified for {RefId}.", notifyEmail, rec.Id);
}

async Task SendEmailNotificationsAsync(InquiryRecord rec)
{
    // 1) Preferred on Render Free Tier: HTTPS Resend API (port 443 is never blocked)
    if (!string.IsNullOrWhiteSpace(resendApiKey))
    {
        try
        {
            await SendEmailViaResendAsync(rec);
            return;
        }
        catch (Exception ex)
        {
            app.Logger.LogWarning(ex, "[RESEND ERROR] Failed sending via Resend for {RefId}.", rec.Id);
        }
    }

    // 2) Fallback: Gmail SMTP (works locally or on hosts allowing outbound port 587)
    if (string.IsNullOrWhiteSpace(smtpPass))
    {
        app.Logger.LogInformation("[EMAIL SKIPPED] Configure RESEND_API_KEY (recommended on Render Free) or SMTP_PASS.");
        return;
    }

    try
    {
        using var client = new SmtpClient(smtpHost, smtpPort)
        {
            EnableSsl = true,
            Credentials = new NetworkCredential(smtpUser, smtpPass),
            Timeout = 5000
        };

        using var ownerMsg = new MailMessage
        {
            From = new MailAddress(smtpUser, "Gowtham Candy Photography"),
            Subject = $"New Shoot Enquiry [{rec.Id}] — {rec.Name} ({rec.Type})",
            Body = $"""
                New booking enquiry received on Gowtham Candy Photography!

                Reference ID   : {rec.Id}
                Name           : {rec.Name}
                Email          : {rec.Email}
                Session Type   : {rec.Type}
                Preferred Date : {(string.IsNullOrWhiteSpace(rec.Date) ? "Not specified" : rec.Date)}

                Vision & Notes:
                {(string.IsNullOrWhiteSpace(rec.Notes) ? "None provided" : rec.Notes)}

                Submitted At   : {rec.CreatedAt}
                """,
            IsBodyHtml = false
        };
        ownerMsg.To.Add(notifyEmail);
        ownerMsg.ReplyToList.Add(new MailAddress(rec.Email, rec.Name));
        await client.SendMailAsync(ownerMsg);

        using var clientMsg = new MailMessage
        {
            From = new MailAddress(smtpUser, "Gowtham Candy Photography"),
            Subject = $"Enquiry Confirmed [{rec.Id}] — Gowtham Candy Photography",
            Body = $"""
                Hi {rec.Name},

                Thank you for reaching out to Gowtham Candy Photography!
                Your enquiry has been received with Reference ID: {rec.Id}.

                Summary:
                - Session Type: {rec.Type}
                - Preferred Date: {(string.IsNullOrWhiteSpace(rec.Date) ? "To be discussed" : rec.Date)}

                Gowtham will reply personally within 24 hours.
                WhatsApp: https://wa.me/916383554476
                Instagram: https://www.instagram.com/gc_clickz_/

                Warm regards,
                Gowtham Candy Photography
                {notifyEmail}
                """,
            IsBodyHtml = false
        };
        clientMsg.To.Add(rec.Email);
        await client.SendMailAsync(clientMsg);

        app.Logger.LogInformation("[SMTP SENT] Owner ({NotifyEmail}) & Customer ({CustomerEmail}) notified for {RefId}.", notifyEmail, rec.Email, rec.Id);
    }
    catch (Exception ex)
    {
        app.Logger.LogWarning(ex, "[SMTP FAILED] Note: Render Free Tier blocks outbound port 587 — set RESEND_API_KEY instead for {RefId}.", rec.Id);
    }
}

// Safe email configuration status check (never exposes secrets)
app.MapGet("/api/email-status", () => Results.Ok(new
{
    ok = true,
    notifyEmail,
    resendConfigured = !string.IsNullOrWhiteSpace(resendApiKey),
    smtpPassConfigured = !string.IsNullOrWhiteSpace(smtpPass)
}));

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

    // Fire email dispatch in background so the UI responds immediately (<100ms)
    _ = Task.Run(() => SendEmailNotificationsAsync(record));

    return Results.Created($"/api/inquiries/{record.Id}", new
    {
        ok = true,
        id = record.Id,
        notifyEmail,
        message = "Inquiry received! Confirmation is on its way.",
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
