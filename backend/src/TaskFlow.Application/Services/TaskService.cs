using TaskFlow.Application.DTOs;
using TaskFlow.Application.Interfaces;
using TaskFlow.Domain.Entities;
using TaskStatusEnum = TaskFlow.Domain.Enums.TaskStatus;

namespace TaskFlow.Application.Services;

public class TaskService(
    ITaskRepository taskRepository,
    IUserService userService,
    ICurrentUserService currentUserService) : ITaskService
{
    public async Task<IReadOnlyList<TaskDto>> GetTasksAsync(CancellationToken cancellationToken = default)
    {
        var currentUser = await userService.GetOrCreateCurrentUserAsync(cancellationToken);

        if (currentUserService.IsAdmin)
        {
            var allTasks = await taskRepository.GetAllAsync(cancellationToken);
            return allTasks.Select(MapToDto).ToList();
        }

        var userTasks = await taskRepository.GetByUserIdAsync(currentUser.Id, cancellationToken);
        return userTasks.Select(MapToDto).ToList();
    }

    public async Task<TaskDto?> GetTaskByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var task = await taskRepository.GetByIdAsync(id, cancellationToken);
        if (task is null)
        {
            return null;
        }

        if (!await CanAccessTaskAsync(task, cancellationToken))
        {
            throw new UnauthorizedAccessException("You do not have permission to view this task.");
        }

        return MapToDto(task);
    }

    public async Task<TaskDto> CreateTaskAsync(CreateTaskDto dto, CancellationToken cancellationToken = default)
    {
        var currentUser = await userService.GetOrCreateCurrentUserAsync(cancellationToken);

        var task = new TaskItem
        {
            Title = dto.Title.Trim(),
            Description = dto.Description.Trim(),
            Status = ParseStatus(dto.Status),
            CreatedDate = DateTime.UtcNow,
            UserId = currentUser.Id
        };

        await taskRepository.AddAsync(task, cancellationToken);
        await taskRepository.SaveChangesAsync(cancellationToken);

        var created = await taskRepository.GetByIdAsync(task.Id, cancellationToken);
        return MapToDto(created!);
    }

    public async Task<TaskDto?> UpdateTaskAsync(int id, UpdateTaskDto dto, CancellationToken cancellationToken = default)
    {
        var task = await taskRepository.GetByIdAsync(id, cancellationToken);
        if (task is null)
        {
            return null;
        }

        if (!await CanModifyTaskAsync(task, cancellationToken))
        {
            throw new UnauthorizedAccessException("You do not have permission to update this task.");
        }

        task.Title = dto.Title.Trim();
        task.Description = dto.Description.Trim();
        task.Status = ParseStatus(dto.Status);

        await taskRepository.UpdateAsync(task, cancellationToken);
        await taskRepository.SaveChangesAsync(cancellationToken);

        var updated = await taskRepository.GetByIdAsync(id, cancellationToken);
        return updated is null ? null : MapToDto(updated);
    }

    public async Task<bool> DeleteTaskAsync(int id, CancellationToken cancellationToken = default)
    {
        var task = await taskRepository.GetByIdAsync(id, cancellationToken);
        if (task is null)
        {
            return false;
        }

        if (!await CanDeleteTaskAsync(task, cancellationToken))
        {
            throw new UnauthorizedAccessException("You do not have permission to delete this task.");
        }

        await taskRepository.DeleteAsync(task, cancellationToken);
        await taskRepository.SaveChangesAsync(cancellationToken);
        return true;
    }

    private async Task<bool> CanAccessTaskAsync(TaskItem task, CancellationToken cancellationToken)
    {
        if (currentUserService.IsAdmin)
        {
            return true;
        }

        var currentUser = await userService.GetOrCreateCurrentUserAsync(cancellationToken);
        return task.UserId == currentUser.Id;
    }

    private async Task<bool> CanModifyTaskAsync(TaskItem task, CancellationToken cancellationToken)
    {
        return await CanAccessTaskAsync(task, cancellationToken);
    }

    private async Task<bool> CanDeleteTaskAsync(TaskItem task, CancellationToken cancellationToken)
    {
        if (currentUserService.IsAdmin)
        {
            return true;
        }

        var currentUser = await userService.GetOrCreateCurrentUserAsync(cancellationToken);
        return task.UserId == currentUser.Id;
    }

    private static TaskStatusEnum ParseStatus(string status) =>
        Enum.TryParse<TaskStatusEnum>(status.Replace(" ", ""), true, out var parsed)
            ? parsed
            : TaskStatusEnum.Pending;

    private static TaskDto MapToDto(TaskItem task) =>
        new(
            task.Id,
            task.Title,
            task.Description,
            FormatStatus(task.Status),
            task.CreatedDate,
            task.UserId,
            task.User?.Name,
            task.User?.Email);

    private static string FormatStatus(TaskStatusEnum status) => status switch
    {
        TaskStatusEnum.InProgress => "In Progress",
        TaskStatusEnum.Completed => "Completed",
        _ => "Pending"
    };
}
