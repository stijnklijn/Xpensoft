using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Xpensoft.Api.Errors;

namespace Xpensoft.Api.Features.Users;

[ApiController]
[Route("api/users")]
public class UsersController(UsersService usersService) : ControllerBase
{
    [HttpPost("register", Name = "Register")]
    public async Task<Results<Created, BadRequest<ErrorResponse>, Conflict<ErrorResponse>>> Register(
        RegisterRequest request)
    {
        var result = await usersService.RegisterAsync(request);
        if (result.Succeeded)
        {
            return TypedResults.Created();
        }

        var response = new ErrorResponse(result.ErrorCodes);

        return result.ErrorCodes.Contains(UsersService.EmailInUse)
            ? TypedResults.Conflict(response)
            : TypedResults.BadRequest(response);
    }

    // A POST request, because the address of a GET request often ends up in logs, including the email address.
    [HttpPost("is-email-in-use", Name = "IsEmailInUse")]
    public async Task<Ok<bool>> IsEmailInUse(IsEmailInUseRequest request) =>
        TypedResults.Ok(await usersService.IsEmailInUseAsync(request.Email));
}
