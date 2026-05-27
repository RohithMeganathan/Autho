using TaskFlow.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using TaskStatusEnum = TaskFlow.Domain.Enums.TaskStatus;
using TaskFlow.Domain.Enums;

namespace TaskFlow.Infrastructure.Data;

public static class SeedData
{
    public static async Task InitializeAsync(TaskFlowDbContext context)
    {
        await context.Database.MigrateAsync();

        if (context.Users.Any())
        {
            return;
        }

        var admin = new User
        {
            Auth0UserId = "auth0|seed-admin",
            Email = "admin@taskflow.local",
            Name = "Seed Admin",
            Role = UserRole.Admin
        };

        var regularUser = new User
        {
            Auth0UserId = "auth0|seed-user",
            Email = "user@taskflow.local",
            Name = "Seed User",
            Role = UserRole.User
        };

        context.Users.AddRange(admin, regularUser);
        await context.SaveChangesAsync();

        context.Tasks.AddRange(
            new TaskItem
            {
                Title = "Review quarterly reports",
                Description = "Compile and review Q1 financial reports for the team.",
                Status = TaskStatusEnum.InProgress,
                CreatedDate = DateTime.UtcNow.AddDays(-5),
                UserId = admin.Id
            },
            new TaskItem
            {
                Title = "Update project documentation",
                Description = "Refresh API docs and onboarding guide for new developers.",
                Status = TaskStatusEnum.Pending,
                CreatedDate = DateTime.UtcNow.AddDays(-3),
                UserId = admin.Id
            },
            new TaskItem
            {
                Title = "Prepare sprint backlog",
                Description = "Groom user stories and estimate tasks for the next sprint.",
                Status = TaskStatusEnum.Completed,
                CreatedDate = DateTime.UtcNow.AddDays(-10),
                UserId = regularUser.Id
            },
            new TaskItem
            {
                Title = "Fix login redirect bug",
                Description = "Investigate Auth0 callback URL mismatch on production.",
                Status = TaskStatusEnum.InProgress,
                CreatedDate = DateTime.UtcNow.AddDays(-1),
                UserId = regularUser.Id
            });

        await context.SaveChangesAsync();
    }
}
