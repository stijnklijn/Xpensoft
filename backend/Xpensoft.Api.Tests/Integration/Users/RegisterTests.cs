using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xpensoft.Api.Data;
using Xpensoft.Api.Errors;
using Xpensoft.Api.Features.Users;

namespace Xpensoft.Api.Tests.Integration.Users;

[Collection<IntegrationTests>]
public class RegisterTests(ApiFactory factory)
{
    private const string ValidPassword = "Correct-horse-1";

    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task Valid_request_creates_user_with_settings()
    {
        var email = $"o'brien+{Guid.NewGuid()}@example.com";

        var response = await Register(firstName: " Zoë ", email: $" {email} ", language: "nl");

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.Empty(await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));

        var user = Assert.Single(await FindUsers(email));
        Assert.Equal("Zoë", user.FirstName);
        Assert.Equal(email, user.Email);
        Assert.Equal(user.CreatedAt, user.UpdatedAt);
        Assert.Equal(Language.NL, user.Settings.Language);
        Assert.Equal(Currency.EUR, user.Settings.Currency);
        Assert.Equal(user.CreatedAt, user.Settings.UpdatedAt);
        Assert.Equal(
            PasswordVerificationResult.Success,
            new PasswordHasher<User>().VerifyHashedPassword(user, user.PasswordHash!, ValidPassword));
    }

    [Theory]
    [InlineData(" ", "users.first_name_required")]
    [InlineData("123456789012345678901234567890123456789012345678901", "users.first_name_too_long")]
    public async Task Invalid_first_name_is_rejected(string firstName, string errorCode)
    {
        await AssertError(await Register(firstName: firstName), HttpStatusCode.BadRequest, errorCode);
    }

    [Theory]
    [InlineData("")]
    [InlineData("example.com")]
    [InlineData("name@example")]
    [InlineData("first name@example.com")]
    [InlineData("name@@example.com")]
    public async Task Invalid_email_is_rejected(string email)
    {
        await AssertError(await Register(email: email), HttpStatusCode.BadRequest, "users.email_invalid");
    }

    [Theory]
    [InlineData("Aa1-5678901", "users.password_too_short")]
    [InlineData("correct-horse-1", "users.password_requires_uppercase")]
    [InlineData("CORRECT-HORSE-1", "users.password_requires_lowercase")]
    [InlineData("Correct-horse-x", "users.password_requires_digit")]
    [InlineData("Correcthorse1", "users.password_requires_symbol")]
    public async Task Invalid_password_is_rejected(string password, string errorCode)
    {
        await AssertError(await Register(password: password), HttpStatusCode.BadRequest, errorCode);
    }

    [Theory]
    [InlineData(12, HttpStatusCode.Created)]
    [InlineData(128, HttpStatusCode.Created)]
    [InlineData(129, HttpStatusCode.BadRequest)]
    public async Task Password_length_has_limits(int length, HttpStatusCode statusCode)
    {
        var response = await Register(password: "Aa1-".PadRight(length, 'x'));

        Assert.Equal(statusCode, response.StatusCode);
    }

    [Theory]
    [InlineData("de")]
    [InlineData(1)]
    [InlineData(null)]
    public async Task Unsupported_language_is_rejected(object? language)
    {
        var response = await Send(_client, "Sanne", NewEmail(), ValidPassword, language);

        await AssertError(response, HttpStatusCode.BadRequest, ErrorHandling.InvalidRequest);
    }

    [Fact]
    public async Task Email_in_use_is_rejected_regardless_of_case()
    {
        var email = NewEmail();
        await Register(email: email);

        var response = await Register(email: email.ToUpperInvariant());

        await AssertError(response, HttpStatusCode.Conflict, "users.email_in_use");
        Assert.Single(await FindUsers(email));
    }

    [Fact]
    public async Task Email_registered_by_a_simultaneous_request_is_rejected()
    {
        var email = NewEmail();
        var competingRequest = new CompetingRequest(() => Register(email: email));
        await using var competingFactory = factory.WithWebHostBuilder(builder => builder.ConfigureTestServices(
            services => services.AddSingleton<IUserValidator<User>>(competingRequest)));

        var response = await Send(competingFactory.CreateClient(), "Sanne", email, ValidPassword, "en");

        Assert.Equal(HttpStatusCode.Created, competingRequest.StatusCode);
        await AssertError(response, HttpStatusCode.Conflict, "users.email_in_use");
        Assert.Single(await FindUsers(email));
    }

    /// <summary>
    /// Runs after Identity has checked that the email address is available, and before the user is saved.
    /// </summary>
    private class CompetingRequest(Func<Task<HttpResponseMessage>> send) : IUserValidator<User>
    {
        public HttpStatusCode? StatusCode { get; private set; }

        public async Task<IdentityResult> ValidateAsync(UserManager<User> manager, User user)
        {
            StatusCode = (await send()).StatusCode;
            return IdentityResult.Success;
        }
    }

    private static string NewEmail() => $"{Guid.NewGuid()}@example.com";

    private Task<HttpResponseMessage> Register(
        string firstName = "Sanne",
        string? email = null,
        string password = ValidPassword,
        string language = "en") =>
        Send(_client, firstName, email ?? NewEmail(), password, language);

    private static Task<HttpResponseMessage> Send(
        HttpClient client,
        string firstName,
        string email,
        string password,
        object? language) =>
        client.PostAsJsonAsync(
            "/api/users/register",
            new { firstName, email, password, language },
            TestContext.Current.CancellationToken);

    private async Task<List<User>> FindUsers(string email)
    {
        using var scope = factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        return await db.Users
            .Include(u => u.Settings)
            .Where(u => u.NormalizedEmail == email.ToUpperInvariant())
            .ToListAsync(TestContext.Current.CancellationToken);
    }

    private static async Task AssertError(HttpResponseMessage response, HttpStatusCode statusCode, string errorCode)
    {
        Assert.Equal(statusCode, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<ErrorResponse>(TestContext.Current.CancellationToken);
        Assert.Equal([errorCode], error!.ErrorCodes);
    }
}
