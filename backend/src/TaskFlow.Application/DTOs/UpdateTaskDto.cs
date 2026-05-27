namespace TaskFlow.Application.DTOs;

public record UpdateTaskDto(
    string Title,
    string Description,
    string Status);
