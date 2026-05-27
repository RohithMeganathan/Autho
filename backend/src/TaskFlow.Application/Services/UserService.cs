using TaskFlow.Application.Constants;
using TaskFlow.Application.DTOs;
using TaskFlow.Application.Interfaces;
using TaskFlow.Domain.Entities;
using TaskFlow.Domain.Enums;

namespace TaskFlow.Application.Services;

public class UserService(
    IUserRepository userRepository,
    ICurrentUserService currentUserService) : IUserService
{
    public async Task<UserDto> GetOrCreateCurrentUserAsync(CancellationToken cancellationToken = default)
    {
        var auth0UserId = currentUserService.Auth0UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var email = currentUserService.Email ?? $"{auth0UserId}@auth0.local";
        var name = currentUserService.Name ?? email;
        var role = ResolveRole(currentUserService.Roles);

        var user = await userRepository.GetOrCreateAsync(
            new User
            {
                Auth0UserId = auth0UserId,
                Email = email,
                Name = name,
                Role = role
            },
            cancellationToken);

        return MapToDto(user);
    }

    public async Task<IReadOnlyList<UserDto>> GetAllUsersAsync(CancellationToken cancellationToken = default)
    {
        var users = await userRepository.GetAllAsync(cancellationToken);
        return users.Select(MapToDto).ToList();
    }

    private static UserRole ResolveRole(IReadOnlyList<string> roles)
    {
        if (roles.Contains(AuthConstants.AdminRole, StringComparer.OrdinalIgnoreCase))
        {
            return UserRole.Admin;
        }

        return UserRole.User;
    }

    private static UserDto MapToDto(User user) =>
        new(user.Id, user.Auth0UserId, user.Email, user.Name, user.Role.ToString());
}
