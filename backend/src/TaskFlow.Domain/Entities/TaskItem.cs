using TaskStatusEnum = TaskFlow.Domain.Enums.TaskStatus;

namespace TaskFlow.Domain.Entities;

public class TaskItem
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public TaskStatusEnum Status { get; set; } = TaskStatusEnum.Pending;
    public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
    public int UserId { get; set; }

    public User User { get; set; } = null!;
}
