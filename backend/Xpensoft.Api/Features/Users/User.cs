using Microsoft.AspNetCore.Identity;

namespace Xpensoft.Api.Features.Users;

public class User : IdentityUser<Guid>
{
    public const int FirstNameMaxLength = 50;

    public required string FirstName { get; set; }

    public required DateTimeOffset CreatedAt { get; init; }

    /// <summary>
    /// Set this explicitly when the user's own data changes, because Identity also saves the user for its own purposes.
    /// </summary>
    public required DateTimeOffset UpdatedAt { get; set; }

    public required UserSettings Settings { get; init; }
}
