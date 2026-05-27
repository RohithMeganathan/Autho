namespace TaskFlow.Application.DTOs;

public record UserDto(
    int Id,
    string Auth0UserId,
    string Email,
    string Name,
    string Role);
