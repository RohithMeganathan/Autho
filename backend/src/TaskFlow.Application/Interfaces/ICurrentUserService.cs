using System.Security.Claims;

namespace TaskFlow.Application.Interfaces;

public interface ICurrentUserService
{
    ClaimsPrincipal? User { get; }
    string? Auth0UserId { get; }
    string? Email { get; }
    string? Name { get; }
    IReadOnlyList<string> Roles { get; }
    bool IsAdmin { get; }
}
