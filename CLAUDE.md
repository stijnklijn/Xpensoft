# Xpensoft

Web application that gives consumers better insight into their financial transactions.

## Tech stack

- Database: PostgreSQL 19
- Backend: .NET 10 (ASP.NET Core)
- Frontend: Angular 22

## Project structure

```
Xpensoft/
├── compose.yaml                  # local PostgreSQL
├── backend/
│   ├── Xpensoft.slnx
│   ├── Xpensoft.Api/
│   │   ├── Features/             # one folder per feature
│   │   ├── Data/                 # DbContext and migrations
│   │   └── Program.cs
│   └── Xpensoft.Api.Tests/
└── frontend/
    └── src/app/
        ├── core/                 # layout, HTTP interceptors
        ├── shared/               # components reused by multiple features
        └── features/             # one folder per feature
```

- Organize code by feature, not by technical layer: keep a feature's endpoints, logic and DTOs together.
- Use the same feature names in backend and frontend.
- Give each backend feature one controller and one service, both named after the feature, such as `UsersController` and `UsersService`. The controller only handles HTTP; all logic belongs in the service. Do not add interfaces or repositories for them.
- Let service methods return expected errors as error codes in a `Result`, or a `Result<T>` when they also return data. The controller chooses the matching status code. Only throw exceptions for unexpected situations.
- Keep the backend in a single project; do not split it into Domain, Application and Infrastructure projects.
- Create folders only when they are needed.

## Rules

- Always write code and GitHub Issues in English.
- Never commit or push changes yourself.

## Money and dates

- Use `decimal` for monetary amounts, never `double` or `float`.
- Always store an amount together with its currency.
- Use `DateOnly` for booking dates, so time zones can never shift the day.

## API contract

- The backend is the source of truth: write C# DTOs and controllers by hand, and generate the OpenAPI document from them with `Microsoft.AspNetCore.OpenApi`.
- Generate the TypeScript types and services from that document with `ng-openapi-gen`, into `frontend/src/app/core/api/`.
- Never edit generated files by hand. Regenerate them after every API change and keep them in version control.
- Give every endpoint an explicit name, such as `[HttpPost("register", Name = "Register")]`; it determines the generated method name.
- Call the API with the generated services, which return Promises, and use `async`/`await`. Only use Observables, through the generated functions in `core/api/fn/`, when a call needs them, such as cancelling the previous request while the user types.
- Only write a custom frontend service when it adds something, such as state or caching, not to pass through a generated call.
- Use `JsonNumberHandling.Strict`, so numbers are generated as `number` instead of `number | string`.
- Do all calculations with monetary amounts in the backend; the frontend only displays them.

## Forms

- Build forms with Signal Forms (`@angular/forms/signals`), not with Reactive Forms or template-driven forms.

## Internationalization

- The user can choose the UI language: English or Dutch. English is the fallback.
- Use Transloco, with one JSON translation file per language (`en.json`, `nl.json`).
- Never hardcode user-facing text; use translation keys such as `transactions.filter.title`, and add every key to all languages.
- Default to the browser language, then remember the user's choice in `localStorage`.
- The backend does not translate: it returns error codes such as `import.invalid_file`, which the frontend maps to text.
- Format dates and amounts according to the chosen language: `en-GB` for English, `nl-NL` for Dutch. The currency belongs to the amount and never changes with the language.
- Do not translate user data. Create default categories once, in the user's chosen language; after that they are ordinary user data.

## Styling

- Build mobile first: write base styles for small screens, and use `min-width` media queries for larger ones.

## Testing

- Unit test logic that does not need a database, such as CSV parsing and categorization rules.
- Integration test everything that touches the database, through the HTTP endpoints with `WebApplicationFactory`.
- Run integration tests against a real PostgreSQL using Testcontainers, sharing one container per test run. Never use the EF Core in-memory provider or SQLite as a substitute.
- Mock external systems only.
- Use xUnit, and keep all tests in `Xpensoft.Api.Tests`: integration tests in `Integration/`, unit tests in `Unit/`, each with one folder per feature. Mark integration test classes with `[Collection<IntegrationTests>]`, so they share one database.
- Name test methods as a sentence with underscores, such as `Email_in_use_is_rejected_regardless_of_case`. Helper methods in tests keep the normal C# naming.
- In the frontend, only test components and services that contain real logic.
- Do not write end-to-end tests for now.
- Do not test simple DTOs, mappings, configuration or framework behavior, and do not add tests just to raise coverage.
- Start every bug fix with a test that reproduces the bug.

## GitHub Issues

Use this structure for every issue:

- **As** the role that benefits
- **We want** the desired functionality
- **So that** the value it delivers
- **Acceptance criteria** as a checklist of verifiable outcomes
- **Solution direction** as a brief outline of the intended technical approach

## Branches

Name branches `type/number-name`, for example `feature/12-filter-transactions`:

- `type`: `feature` or `bug`
- `number`: the GitHub issue number
- `name`: the issue title in lowercase, with hyphens between words
