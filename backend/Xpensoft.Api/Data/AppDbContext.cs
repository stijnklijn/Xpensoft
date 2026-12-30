using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Xpensoft.Api.Features.Users;

namespace Xpensoft.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : IdentityUserContext<User, Guid>(options)
{
    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<User>(user =>
        {
            user.Property(u => u.FirstName).HasMaxLength(User.FirstNameMaxLength);
            user.HasOne(u => u.Settings).WithOne().HasForeignKey<UserSettings>(s => s.UserId);
        });

        builder.Entity<UserSettings>().HasKey(s => s.UserId);
    }

    protected override void ConfigureConventions(ModelConfigurationBuilder builder)
    {
        base.ConfigureConventions(builder);

        builder.Properties<Enum>().HaveConversion<string>();
    }
}
