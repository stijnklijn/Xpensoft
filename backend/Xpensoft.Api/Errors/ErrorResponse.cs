namespace Xpensoft.Api.Errors;

/// <summary>
/// The body of every error response. The frontend maps the codes to translated text.
/// </summary>
public record ErrorResponse(IReadOnlyList<string> ErrorCodes);
