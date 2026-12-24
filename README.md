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
