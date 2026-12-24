using Microsoft.EntityFrameworkCore;

namespace Xpensoft.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options);
