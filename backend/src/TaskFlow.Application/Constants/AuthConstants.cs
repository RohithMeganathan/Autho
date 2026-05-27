namespace TaskFlow.Application.Constants;

public static class AuthConstants
{
    /// <summary>Custom claim from Auth0 Action (optional).</summary>
    public const string LegacyRolesClaimType = "https://taskflowapp.com/roles";

    /// <summary>Auth0 RBAC claim: {audience}/roles (e.g. https://taskflow-api/roles).</summary>
    public static string GetRolesClaimType(string audience) => $"{audience.TrimEnd('/')}/roles";

    public const string AdminRole = "Admin";
    public const string UserRole = "User";
    public const string AdminOnlyPolicy = "AdminOnly";
    public const string UserOnlyPolicy = "UserOnly";
}
