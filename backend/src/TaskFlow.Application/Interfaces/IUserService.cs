using TaskFlow.Application.DTOs;

namespace TaskFlow.Application.Interfaces;

public interface IUserService
{
    Task<UserDto> GetOrCreateCurrentUserAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<UserDto>> GetAllUsersAsync(CancellationToken cancellationToken = default);
}
