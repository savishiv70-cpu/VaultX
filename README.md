# VaultX
A personal cloud-drive frontend scaffold with email/password authentication and private user-scoped storage.

## Setup required before real use
1. Create a Supabase project and enable email/password authentication.
2. Run `supabase-setup.sql` in the SQL editor to create a private bucket and access policies.
3. Replace the two placeholder constants in `src.js` with the Supabase project URL and publishable (anon) key. Never place a service-role key in browser code.
4. Deploy as a Render static site with publish directory `.` and no build command.

Storage paths are scoped to each signed-in user's UUID folder. This scaffold has basic upload/download/trash/restore and search. It is not a production-audited service; verify access isolation and set appropriate bucket size limits before storing sensitive files.