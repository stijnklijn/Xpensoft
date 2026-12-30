namespace Xpensoft.Api.Tests.Integration;

/// <summary>
/// The group of all integration tests. They share one <see cref="ApiFactory"/>, which only starts when one of them runs.
/// </summary>
[CollectionDefinition]
public class IntegrationTests : ICollectionFixture<ApiFactory>;
