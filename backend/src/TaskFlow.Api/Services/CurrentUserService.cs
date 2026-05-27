using System.Security.Claims;
using TaskFlow.Application.Constants;
using TaskFlow.Application.Interfaces;

namespace TaskFlow.Api.Services;

public class CurrentUserService(
    IHttpContextAccessor httpContextAccessor,
    IConfiguration configuration) : ICurrentUserService
{
    private string RolesClaimType =>
        AuthConstants.GetRolesClaimType(configuration["Auth0:Audience"] ?? "https://taskflow-api");

    public ClaimsPrincipal? User => httpContextAccessor.HttpContext?.User;

    public string? Auth0UserId => User?.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User?.FindFirstValue("sub");

    public string? Email => User?.FindFirstValue(ClaimTypes.Email)
        ?? User?.FindFirstValue("email");

    public string? Name => User?.FindFirstValue("name")
        ?? User?.FindFirstValue(ClaimTypes.Name);

    public IReadOnlyList<string> Roles
    {
        get
        {
            if (User is null)
            {
                return Array.Empty<string>();
            }

            var roles = User.FindAll(RolesClaimType)
                .Concat(User.FindAll(AuthConstants.LegacyRolesClaimType))
                .Concat(User.FindAll(ClaimTypes.Role))
                .Select(c => c.Value)
                .Where(v => !string.IsNullOrWhiteSpace(v))
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();

            return roles;
        }
    }

    public bool IsAdmin => Roles.Contains(AuthConstants.AdminRole, StringComparer.OrdinalIgnoreCase);
}
