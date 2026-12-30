namespace Xpensoft.Api.Features.Users;

// Not a record, because a record's ToString() would include the password.
public class RegisterRequest
{
    public required string FirstName { get; init; }

    public required string Email { get; init; }

    public required string Password { get; init; }

    public required Language Language { get; init; }
}
