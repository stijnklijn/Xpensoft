using System.Net.Http.Json;

namespace Xpensoft.Api.Tests.Integration.Users;

[Collection<IntegrationTests>]
public class IsEmailInUseTests(ApiFactory factory)
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task Registered_email_is_in_use_regardless_of_case()
    {
        var email = $"{Guid.NewGuid()}@example.com";
        Assert.False(await IsEmailInUse(email));

        var response = await _client.PostAsJsonAsync(
            "/api/users/register",
            new { firstName = "Sanne", email, password = "Correct-horse-1", language = "en" },
            TestContext.Current.CancellationToken);
        response.EnsureSuccessStatusCode();

        Assert.True(await IsEmailInUse($" {email.ToUpperInvariant()} "));
    }

    private async Task<bool> IsEmailInUse(string email)
    {
        var response = await _client.PostAsJsonAsync(
            "/api/users/is-email-in-use",
            new { email },
            TestContext.Current.CancellationToken);
        response.EnsureSuccessStatusCode();

        return await response.Content.ReadFromJsonAsync<bool>(TestContext.Current.CancellationToken);
    }
}
