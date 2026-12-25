using System.Text.Json.Serialization;

namespace Xpensoft.Api.Features.Users;

public enum Language
{
    [JsonStringEnumMemberName("en")]
    En,

    [JsonStringEnumMemberName("nl")]
    Nl,
}
