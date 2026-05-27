namespace TaskFlow.Application.DTOs;

public record TaskDto(
    int Id,
    string Title,
    string Description,
    string Status,
    DateTime CreatedDate,
    int UserId,
    string? UserName,
    string? UserEmail);
