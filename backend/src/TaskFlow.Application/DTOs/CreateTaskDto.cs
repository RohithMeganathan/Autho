namespace TaskFlow.Application.DTOs;

public record CreateTaskDto(
    string Title,
    string Description,
    string Status);
