# Task API

A small REST API for managing a list of tasks, built with Node.js and Express and backed by a SQLite
database. It covers the full set of CRUD operations (create, read, update, delete) with proper status
codes and input validation. SQLite keeps everything in a single file, so there is no database server
to install or configure.

![Task API reference: endpoints and an example request and response](docs/api-reference.png)

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| GET | `/` | Overview of the available routes |
| GET | `/tasks` | List all tasks (newest first) |
| GET | `/tasks/:id` | Get a single task |
| POST | `/tasks` | Create a task — body: `{ "title": "..." }` |
| PUT | `/tasks/:id` | Update a task — body: `{ "title": "...", "done": true }` |
| DELETE | `/tasks/:id` | Delete a task |

A task looks like this:

```json
{
  "id": 1,
  "title": "Write the README",
  "done": false,
  "created_at": "2026-07-02T18:20:00.000Z"
}
```

## Installation

Requires Node.js 18 or newer.

```powershell
cd D:\Projects\task-api
npm install
```

## Running it

```powershell
npm start
```

The server starts on `http://localhost:3000`. Set a different port with the `PORT` environment
variable if you need to.

## Example requests

Create a task:

```bash
curl -X POST http://localhost:3000/tasks -H "Content-Type: application/json" -d "{\"title\": \"Buy groceries\"}"
```

List all tasks:

```bash
curl http://localhost:3000/tasks
```

Mark a task as done:

```bash
curl -X PUT http://localhost:3000/tasks/1 -H "Content-Type: application/json" -d "{\"done\": true}"
```

Delete a task:

```bash
curl -X DELETE http://localhost:3000/tasks/1
```

## Validation and status codes

The API returns sensible HTTP status codes so a client always knows what happened:

- `201 Created` when a task is created
- `200 OK` for successful reads and updates
- `204 No Content` when a task is deleted
- `400 Bad Request` when the input is missing or malformed (e.g. an empty title)
- `404 Not Found` when the requested task does not exist

## Layout

```
task-api/
  server.js         the Express app and all routes
  db.js             database setup (creates the SQLite file and table)
  package.json
  .gitignore
  README.md
  tasks.db          the SQLite database (created on first run)
```

## Notes

The database file is created automatically on first run and is excluded from the repository via
`.gitignore`. All input is validated before it touches the database, and every query uses parameter
binding, so the API is not vulnerable to SQL injection.
