using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using TaskFlow.Application.Interfaces;
using TaskFlow.Domain.Entities;
using TaskFlow.Infrastructure.Data;

namespace TaskFlow.Infrastructure.Repositories;

public class UserRepository(TaskFlowDbContext context) : IUserRepository
{
    public Task<User?> GetByAuth0IdAsync(string auth0UserId, CancellationToken cancellationToken = default) =>
        context.Users.FirstOrDefaultAsync(u => u.Auth0UserId == auth0UserId, cancellationToken);

    public Task<User?> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        context.Users.FirstOrDefaultAsync(u => u.Id == id, cancellationToken);

    public async Task<IReadOnlyList<User>> GetAllAsync(CancellationToken cancellationToken = default) =>
        await context.Users.OrderBy(u => u.Name).ToListAsync(cancellationToken);

    public async Task<User> AddAsync(User user, CancellationToken cancellationToken = default)
    {
        await context.Users.AddAsync(user, cancellationToken);
        return user;
    }

    public Task UpdateAsync(User user, CancellationToken cancellationToken = default)
    {
        if (context.Entry(user).State == EntityState.Detached)
        {
            context.Users.Update(user);
        }

        return Task.CompletedTask;
    }

    public Task SaveChangesAsync(CancellationToken cancellationToken = default) =>
        context.SaveChangesAsync(cancellationToken);

    public async Task<User> GetOrCreateAsync(User profile, CancellationToken cancellationToken = default)
    {
        var existing = await GetByAuth0IdAsync(profile.Auth0UserId, cancellationToken);
        if (existing is not null)
        {
            existing.Email = profile.Email;
            existing.Name = profile.Name;
            existing.Role = profile.Role;
            await SaveChangesAsync(cancellationToken);
            return existing;
        }

        await AddAsync(profile, cancellationToken);
        try
        {
            await SaveChangesAsync(cancellationToken);
            return profile;
        }
        catch (DbUpdateException ex) when (IsUniqueConstraintViolation(ex))
        {
            context.Entry(profile).State = EntityState.Detached;
            var user = await GetByAuth0IdAsync(profile.Auth0UserId, cancellationToken)
                ?? throw new InvalidOperationException("User could not be created or retrieved.");

            user.Email = profile.Email;
            user.Name = profile.Name;
            user.Role = profile.Role;
            await SaveChangesAsync(cancellationToken);
            return user;
        }
    }

    private static bool IsUniqueConstraintViolation(DbUpdateException ex)
    {
        for (Exception? inner = ex.InnerException; inner is not null; inner = inner.InnerException)
        {
            if (inner is SqlException sql && (sql.Number == 2601 || sql.Number == 2627))
            {
                return true;
            }
        }

        return false;
    }
}
