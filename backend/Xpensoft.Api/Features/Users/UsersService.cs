using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Xpensoft.Api.Errors;

namespace Xpensoft.Api.Features.Users;

public partial class UsersService(UserManager<User> userManager, TimeProvider timeProvider)
{
    public const int PasswordMinLength = 12;
    private const int PasswordMaxLength = 128;
    private const int EmailMaxLength = 254;

    public const string EmailInUse = "users.email_in_use";

    /// <summary>
    /// Creates a user with their settings.
    /// </summary>
    public async Task<Result> RegisterAsync(RegisterRequest request)
    {
        var firstName = request.FirstName.Trim();
        var email = request.Email.Trim();

        var errorCodes = Validate(firstName, email, request.Password);
        if (errorCodes.Count > 0)
        {
            return Result.Failure(errorCodes);
        }

        var now = timeProvider.GetUtcNow();
        var user = new User
        {
            UserName = email,
            Email = email,
            FirstName = firstName,
            CreatedAt = now,
            UpdatedAt = now,
            Settings = new UserSettings
            {
                Language = request.Language,
                Currency = Currency.EUR,
                UpdatedAt = now,
            },
        };

        IdentityResult result;
        try
        {
            result = await userManager.CreateAsync(user, request.Password);
        }
        catch (DbUpdateException exception) when (IsDuplicateUserName(exception))
        {
            // Another request registered the same email address after Identity checked that it was available.
            return Result.Failure(EmailInUse);
        }

        return result.Succeeded
            ? Result.Success()
            : Result.Failure([.. result.Errors.Select(ToErrorCode)]);
    }

    public async Task<bool> IsEmailInUseAsync(string email) =>
        await userManager.FindByNameAsync(email.Trim()) is not null;

    /// <summary>
    /// Checks what Identity does not check itself.
    /// </summary>
    private static List<string> Validate(string firstName, string email, string password)
    {
        var errorCodes = new List<string>();

        if (firstName.Length == 0)
        {
            errorCodes.Add("users.first_name_required");
        }
        else if (firstName.Length > User.FirstNameMaxLength)
        {
            errorCodes.Add("users.first_name_too_long");
        }

        if (email.Length > EmailMaxLength || !EmailPattern().IsMatch(email))
        {
            errorCodes.Add("users.email_invalid");
        }

        if (password.Length > PasswordMaxLength)
        {
            errorCodes.Add("users.password_too_long");
        }

        return errorCodes;
    }

    private static string ToErrorCode(IdentityError error) => error.Code switch
    {
        nameof(IdentityErrorDescriber.DuplicateUserName) => EmailInUse,
        nameof(IdentityErrorDescriber.PasswordTooShort) => "users.password_too_short",
        nameof(IdentityErrorDescriber.PasswordRequiresUpper) => "users.password_requires_uppercase",
        nameof(IdentityErrorDescriber.PasswordRequiresLower) => "users.password_requires_lowercase",
        nameof(IdentityErrorDescriber.PasswordRequiresDigit) => "users.password_requires_digit",
        nameof(IdentityErrorDescriber.PasswordRequiresNonAlphanumeric) => "users.password_requires_symbol",
        _ => throw new InvalidOperationException($"Unexpected Identity error '{error.Code}'."),
    };

    private static bool IsDuplicateUserName(DbUpdateException exception) =>
        exception.InnerException is PostgresException
        {
            SqlState: PostgresErrorCodes.UniqueViolation,
            ConstraintName: "UserNameIndex",
        };

    [GeneratedRegex(@"^[^\s@]+@[^\s@]+\.[^\s@]+$")]
    private static partial Regex EmailPattern();
}
