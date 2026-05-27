using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using TaskFlow.Application.DTOs;
using TaskFlow.Application.Exceptions;
using TaskFlow.Application.Interfaces;
using TaskFlow.Application.Options;

namespace TaskFlow.Infrastructure.Auth;

public class Auth0LoginService(
    HttpClient httpClient,
    IOptions<Auth0Options> options,
    ILogger<Auth0LoginService> logger) : IAuth0LoginService
{
    public async Task<LoginResponseDto> LoginAsync(string email, string password, CancellationToken cancellationToken = default)
    {
        var settings = options.Value;
        if (string.IsNullOrWhiteSpace(settings.DatabaseClientId) ||
            string.IsNullOrWhiteSpace(settings.DatabaseClientSecret))
        {
            throw new InvalidOperationException(
                "Auth0 DatabaseClientId and DatabaseClientSecret are required for custom login.");
        }

        var payload = new Dictionary<string, string>
        {
            ["grant_type"] = "http://auth0.com/oauth/grant-type/password-realm",
            ["username"] = email.Trim(),
            ["password"] = password,
            ["audience"] = settings.Audience,
            ["client_id"] = settings.DatabaseClientId,
            ["client_secret"] = settings.DatabaseClientSecret,
            ["realm"] = settings.Connection,
            ["scope"] = "openid profile email"
        };

        using var content = new FormUrlEncodedContent(payload);
        var response = await httpClient.PostAsync(
            $"https://{settings.Domain}/oauth/token",
            content,
            cancellationToken);

        if (!response.IsSuccessStatusCode)
        {
            var body = await response.Content.ReadAsStringAsync(cancellationToken);
            var auth0Error = TryParseAuth0Error(body);
            logger.LogWarning(
                "Auth0 /oauth/token failed ({StatusCode}): {Error} — {Description}",
                (int)response.StatusCode,
                auth0Error?.Error,
                auth0Error?.Description);

            var message = auth0Error?.Description
                ?? auth0Error?.Error
                ?? $"Auth0 returned {(int)response.StatusCode}.";

            if (response.StatusCode == System.Net.HttpStatusCode.Forbidden)
            {
                message = $"{BuildForbiddenMessage(auth0Error)} Auth0: {message}";
            }

            throw new Auth0LoginException(message, auth0Error?.Error, auth0Error?.Description);
        }

        var token = await response.Content.ReadFromJsonAsync<Auth0TokenResponse>(cancellationToken: cancellationToken);
        if (token is null || string.IsNullOrWhiteSpace(token.AccessToken))
        {
            throw new UnauthorizedAccessException("Invalid email or password.");
        }

        return new LoginResponseDto(
            token.AccessToken,
            token.IdToken,
            token.TokenType ?? "Bearer",
            token.ExpiresIn);
    }

    private static string BuildForbiddenMessage(Auth0ErrorResponse? auth0Error)
    {
        if (auth0Error?.Error is "unauthorized_client" or "invalid_grant")
        {
            return "Auth0 rejected custom login. Use a Regular Web Application (not SPA) with Password grant enabled for DatabaseClientId/Secret in appsettings.json, or set VITE_USE_CUSTOM_LOGIN=false.";
        }

        return auth0Error?.Description
               ?? "Auth0 forbidden (403). Check DatabaseClientId is a Regular Web App with Password grant enabled.";
    }

    private static Auth0ErrorResponse? TryParseAuth0Error(string body)
    {
        try
        {
            return JsonSerializer.Deserialize<Auth0ErrorResponse>(body);
        }
        catch
        {
            return null;
        }
    }

    private sealed class Auth0ErrorResponse
    {
        [JsonPropertyName("error")]
        public string? Error { get; set; }

        [JsonPropertyName("error_description")]
        public string? Description { get; set; }
    }

    private sealed class Auth0TokenResponse
    {
        [JsonPropertyName("access_token")]
        public string AccessToken { get; set; } = string.Empty;

        [JsonPropertyName("id_token")]
        public string? IdToken { get; set; }

        [JsonPropertyName("token_type")]
        public string? TokenType { get; set; }

        [JsonPropertyName("expires_in")]
        public int ExpiresIn { get; set; }
    }
}
