## Run locally

Use Node.js 24 and the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm start
```

Set `MONGODB_URI` to the database connection string and `JWT_SECRET` to
a randomly generated secret of at least 32 bytes before starting the server.
Supply both through your deployment's secret store. Rotate credentials
previously checked into Git. Replacing the signing secret invalidates
tokens issued under the previous secret for services that validate them.

Authenticated profile updates apply to the caller's own account and
accept `name`, `surname`, and `email`. Password hashes are omitted from
serialized user records.
