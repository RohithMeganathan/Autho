namespace TaskFlow.Application.Exceptions;

public class Auth0LoginException(string message, string? error = null, string? description = null)
    : UnauthorizedAccessException(message)
{
    public string? Auth0Error { get; } = error;
    public string? Auth0Description { get; } = description;
}
