using TaskFlow.Application.DTOs;

namespace TaskFlow.Application.Interfaces;

public interface IAuth0LoginService
{
    Task<LoginResponseDto> LoginAsync(string email, string password, CancellationToken cancellationToken = default);
}
