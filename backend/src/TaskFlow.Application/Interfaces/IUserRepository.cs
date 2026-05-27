using TaskFlow.Domain.Entities;

namespace TaskFlow.Application.Interfaces;

public interface IUserRepository
{
    Task<User?> GetByAuth0IdAsync(string auth0UserId, CancellationToken cancellationToken = default);
    Task<User?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<User>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<User> AddAsync(User user, CancellationToken cancellationToken = default);
    Task UpdateAsync(User user, CancellationToken cancellationToken = default);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
    Task<User> GetOrCreateAsync(User profile, CancellationToken cancellationToken = default);
}
