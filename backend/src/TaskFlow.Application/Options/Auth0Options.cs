namespace TaskFlow.Application.Options;

public class Auth0Options
{
    public const string SectionName = "Auth0";

    public string Domain { get; set; } = string.Empty;
    public string Audience { get; set; } = string.Empty;
    public string DatabaseClientId { get; set; } = string.Empty;
    public string DatabaseClientSecret { get; set; } = string.Empty;
    public string Connection { get; set; } = "Username-Password-Authentication";
}
