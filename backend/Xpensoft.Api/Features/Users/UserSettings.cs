namespace Xpensoft.Api.Features.Users;

public class UserSettings
{
    public Guid UserId { get; init; }

    public required Language Language { get; set; }

    public required Currency Currency { get; set; }

    public required DateTimeOffset UpdatedAt { get; set; }
}
