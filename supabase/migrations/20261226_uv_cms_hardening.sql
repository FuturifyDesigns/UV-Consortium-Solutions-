-- Internal trigger helpers must not be API entry points.
revoke execute on function public.uv_record_audit() from public,anon,authenticated;
revoke execute on function public.rls_auto_enable() from public,anon,authenticated;
