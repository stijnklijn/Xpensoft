namespace Xpensoft.Api.Errors;

/// <summary>
/// The outcome of a service method that can fail in an expected way.
/// </summary>
public class Result
{
    protected Result(IReadOnlyList<string> errorCodes) => ErrorCodes = errorCodes;

    public IReadOnlyList<string> ErrorCodes { get; }

    public bool Succeeded => ErrorCodes.Count == 0;

    public static Result Success() => new([]);

    public static Result Failure(params IReadOnlyList<string> errorCodes) => new(RequireAny(errorCodes));

    protected static IReadOnlyList<string> RequireAny(IReadOnlyList<string> errorCodes) =>
        errorCodes.Count > 0
            ? errorCodes
            : throw new ArgumentException("A failure needs at least one error code.", nameof(errorCodes));
}

/// <summary>
/// The outcome of a service method that returns a value, or fails in an expected way.
/// </summary>
public sealed class Result<T> : Result
{
    private readonly T? _value;

    private Result(T? value, IReadOnlyList<string> errorCodes)
        : base(errorCodes) => _value = value;

    /// <summary>
    /// Only available when <see cref="Result.Succeeded"/> is true.
    /// </summary>
    public T Value => Succeeded
        ? _value!
        : throw new InvalidOperationException("A failed result has no value.");

    public static Result<T> Success(T value) => new(value, []);

    public static new Result<T> Failure(params IReadOnlyList<string> errorCodes) =>
        new(default, RequireAny(errorCodes));
}
