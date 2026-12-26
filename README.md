# Xpensoft
Webapplication for managing financial transactions

## Local database

The local PostgreSQL 19 database runs in Docker, so make sure Docker is running.

### Configure

Create a `.env` file in the repository root with a password of your choice:

```
POSTGRES_PASSWORD=<your password>
```

This file is ignored by Git. The password is only applied when the database is first created; to change it later, reset the database.

### Start

```
docker compose up -d
```

Check that the database is `healthy`:

```
docker compose ps
```

The database is available on `localhost:5432`, with `xpensoft` as both the database name and the username.

### Stop

```
docker compose down
```

Your data is preserved.

### Reset

This permanently deletes all data in the local database:

```
docker compose down -v
```

Start the database again to create an empty one.

## Backend

The backend requires the .NET 10 SDK. Run all commands below in the `backend/` folder.

### Configure

Restore the local tools:

```
dotnet tool restore
```

Store the connection string in the .NET user secrets, using the password from your `.env` file:

```
dotnet user-secrets set "ConnectionStrings:Default" "Host=localhost;Database=xpensoft;Username=xpensoft;Password=<your password>" --project Xpensoft.Api
```

User secrets are stored outside the repository. If you change the database password, update this connection string as well.

### Start

Make sure the local database is running. The backend applies new migrations when it starts, and does not start if it cannot connect to the database.

```
dotnet run --project Xpensoft.Api
```

The API is available on `http://localhost:5001`, and the OpenAPI document on `http://localhost:5001/openapi/v1.json`.

### Test

The integration tests start their own temporary PostgreSQL database, so make sure Docker is running. They do not use the local database.

```
dotnet test
```

## Frontend

The frontend requires Node.js 26. If you use nvm, `nvm use` selects the right version. Run all commands below in the `frontend/` folder.

### Install

```
npm ci
```

### Start

```
npm start
```

The application is available on `http://localhost:4200`. It forwards all requests to `/api` to the backend on `http://localhost:5001`, so start the backend as well.

### Regenerate the API client

The code in `src/app/core/api/` is generated from the backend's OpenAPI document. Do not edit it by hand. After every change to the API, start the backend with the new code and run:

```
npm run generate-api
```

Commit the result together with the API change.

### Test

```
npm test
```

This keeps running and repeats the tests after every change. To run them once, use `npm test -- --watch=false`.
