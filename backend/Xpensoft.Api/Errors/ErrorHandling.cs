using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.Mvc;

namespace Xpensoft.Api.Errors;

public static class ErrorHandling
{
    public const string InvalidRequest = "request.invalid";
    public const string UnexpectedError = "server.unexpected_error";

    public static void AddErrorHandling(this IServiceCollection services)
    {
        // PostConfigure, because AddControllers sets its own response factory.
        services.PostConfigure<ApiBehaviorOptions>(options =>
        {
            options.InvalidModelStateResponseFactory = _ =>
                new BadRequestObjectResult(new ErrorResponse([InvalidRequest]));

            // Prevents a second error format, because controllers otherwise add their own body to empty error responses.
            options.SuppressMapClientErrors = true;
        });

        services.Configure<ExceptionHandlerOptions>(options =>
        {
            options.StatusCodeSelector = exception =>
                exception is BadHttpRequestException badRequest
                    ? badRequest.StatusCode
                    : StatusCodes.Status500InternalServerError;

            options.SuppressDiagnosticsCallback = context => context.Exception is BadHttpRequestException;

            options.ExceptionHandler = context =>
            {
                var exception = context.Features.GetRequiredFeature<IExceptionHandlerFeature>().Error;
                var code = exception is BadHttpRequestException ? InvalidRequest : UnexpectedError;

                return context.Response.WriteAsJsonAsync(new ErrorResponse([code]));
            };
        });
    }
}
