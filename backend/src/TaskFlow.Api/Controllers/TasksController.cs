using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskFlow.Application.Constants;
using TaskFlow.Application.DTOs;
using TaskFlow.Application.Interfaces;

namespace TaskFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TasksController(ITaskService taskService) : ControllerBase
{
    /// <summary>GET /api/tasks — all tasks (Admin) or own tasks (User).</summary>
    [HttpGet]
    [Authorize(Policy = AuthConstants.UserOnlyPolicy)]
    public async Task<IActionResult> GetTasks(CancellationToken cancellationToken)
    {
        var tasks = await taskService.GetTasksAsync(cancellationToken);
        return Ok(tasks);
    }

    /// <summary>GET /api/tasks/{id}</summary>
    [HttpGet("{id:int}")]
    [Authorize(Policy = AuthConstants.UserOnlyPolicy)]
    public async Task<IActionResult> GetTask(int id, CancellationToken cancellationToken)
    {
        try
        {
            var task = await taskService.GetTaskByIdAsync(id, cancellationToken);
            return task is null ? NotFound() : Ok(task);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid(ex.Message);
        }
    }

    /// <summary>POST /api/tasks — create a task for the current user.</summary>
    [HttpPost]
    [Authorize(Policy = AuthConstants.UserOnlyPolicy)]
    public async Task<IActionResult> CreateTask([FromBody] CreateTaskDto dto, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(dto.Title))
        {
            return BadRequest(new { message = "Title is required." });
        }

        var task = await taskService.CreateTaskAsync(dto, cancellationToken);
        return CreatedAtAction(nameof(GetTask), new { id = task.Id }, task);
    }

    /// <summary>PUT /api/tasks/{id} — update own task or any task (Admin).</summary>
    [HttpPut("{id:int}")]
    [Authorize(Policy = AuthConstants.UserOnlyPolicy)]
    public async Task<IActionResult> UpdateTask(int id, [FromBody] UpdateTaskDto dto, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(dto.Title))
        {
            return BadRequest(new { message = "Title is required." });
        }

        try
        {
            var task = await taskService.UpdateTaskAsync(id, dto, cancellationToken);
            return task is null ? NotFound() : Ok(task);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid(ex.Message);
        }
    }

    /// <summary>DELETE /api/tasks/{id} — Admin: any task; User: own tasks only.</summary>
    [HttpDelete("{id:int}")]
    [Authorize(Policy = AuthConstants.UserOnlyPolicy)]
    public async Task<IActionResult> DeleteTask(int id, CancellationToken cancellationToken)
    {
        try
        {
            var deleted = await taskService.DeleteTaskAsync(id, cancellationToken);
            return deleted ? NoContent() : NotFound();
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid(ex.Message);
        }
    }
}
