using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Mvc.Formatters;
using Microsoft.EntityFrameworkCore;
using Xpensoft.Api.Data;
using Xpensoft.Api.Errors;
using Xpensoft.Api.Features.Users;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("Default")));

builder.Services.AddSingleton(TimeProvider.System);

builder.Services
    .AddIdentityCore<User>(options =>
    {
        // The email address is the username, and may contain any character.
        options.User.AllowedUserNameCharacters = "";

        options.Password.RequiredLength = UsersService.PasswordMinLength;
        options.Password.RequireUppercase = true;
        options.Password.RequireLowercase = true;
        options.Password.RequireDigit = true;
        options.Password.RequireNonAlphanumeric = true;
    })
    .AddEntityFrameworkStores<AppDbContext>();

builder.Services.AddScoped<UsersService>();

builder.Services.AddErrorHandling();

// Controllers read requests with their own JSON options. The OpenAPI document and typed results use the HTTP JSON options.
builder.Services
    .AddControllers(options =>
    {
        // Blank text is validated by the services, which return a specific error code.
        options.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true;

        // Each supported content type would generate an extra method in the frontend.
        var jsonFormatter = options.InputFormatters.OfType<SystemTextJsonInputFormatter>().Single();
        jsonFormatter.SupportedMediaTypes.Clear();
        jsonFormatter.SupportedMediaTypes.Add("application/json");
    })
    .AddJsonOptions(options => ConfigureJson(options.JsonSerializerOptions));
builder.Services.ConfigureHttpJsonOptions(options => ConfigureJson(options.SerializerOptions));

builder.Services.AddOpenApi(options => options.AddDocumentTransformer((document, _, _) =>
{
    // Without a server address, the generated client calls the API on the address of the frontend itself.
    document.Servers = null;
    return Task.CompletedTask;
}));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.Migrate();
}

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapControllers();

app.Run();

static void ConfigureJson(JsonSerializerOptions options)
{
    options.RespectNullableAnnotations = true;
    options.NumberHandling = JsonNumberHandling.Strict;
    options.Converters.Add(new JsonStringEnumConverter(allowIntegerValues: false));
}
