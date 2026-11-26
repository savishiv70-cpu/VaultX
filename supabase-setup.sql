-- Run in Supabase SQL Editor. Bucket remains private.
insert into storage.buckets (id,name,public) values ('vault-files','vault-files',false) on conflict (id) do nothing;
create policy "VaultX select owner folder" on storage.objects for select to authenticated using (bucket_id='vault-files' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "VaultX insert owner folder" on storage.objects for insert to authenticated with check (bucket_id='vault-files' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "VaultX update owner folder" on storage.objects for update to authenticated using (bucket_id='vault-files' and (storage.foldername(name))[1]=auth.uid()::text) with check (bucket_id='vault-files' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "VaultX delete owner folder" on storage.objects for delete to authenticated using (bucket_id='vault-files' and (storage.foldername(name))[1]=auth.uid()::text);