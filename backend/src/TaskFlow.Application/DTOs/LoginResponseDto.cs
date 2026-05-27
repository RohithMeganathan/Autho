namespace TaskFlow.Application.DTOs;

public record LoginResponseDto(
    string AccessToken,
    string? IdToken,
    string TokenType,
    int ExpiresIn);
