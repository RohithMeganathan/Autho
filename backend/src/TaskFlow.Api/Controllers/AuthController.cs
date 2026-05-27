using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskFlow.Application.DTOs;
using TaskFlow.Application.Exceptions;
using TaskFlow.Application.Interfaces;

namespace TaskFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(IAuth0LoginService auth0LoginService) : ControllerBase
{
    /// <summary>POST /api/auth/login — custom React login (email/password via Auth0).</summary>
    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest(new { message = "Email and password are required." });
        }

        try
        {
            var tokens = await auth0LoginService.LoginAsync(request.Email, request.Password, cancellationToken);
            return Ok(tokens);
        }
        catch (Auth0LoginException ex)
        {
            return Unauthorized(new
            {
                message = ex.Message,
                auth0Error = ex.Auth0Error,
                auth0Description = ex.Auth0Description
            });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return StatusCode(StatusCodes.Status500InternalServerError, new { message = ex.Message });
        }
    }
}
