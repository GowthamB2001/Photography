namespace GowthamCandy.Api.Models;

public sealed record InquiryRequest(
    string? Name,
    string? Email,
    string? Type,
    string? Date,
    string? Notes
);

public sealed record InquiryRecord(
    string Id,
    string Name,
    string Email,
    string Type,
    string Date,
    string Notes,
    string CreatedAt
);
