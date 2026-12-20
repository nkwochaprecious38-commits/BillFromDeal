export function SetupNotice({ message, email }: { message: string; email: string }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-16">
      <p className="text-sm text-muted">Signed in as {email}</p>
      <h1 className="mt-3 text-4xl tracking-tight">One-time database setup needed</h1>
      <p className="mt-4 leading-relaxed text-body">Your sign-in works, but the BillFromDeal tables have not been created in this Supabase project yet. Open the Supabase dashboard → <strong>SQL Editor</strong>, paste the contents of <code className="rounded bg-mist px-1.5 py-0.5 text-sm">supabase/schema.sql</code> from the repository and run it once. Then refresh this page.</p>
      <pre className="mt-6 overflow-x-auto rounded-lg bg-night p-4 text-xs text-white/80">{message}</pre>
      <form action="/auth/signout" method="post" className="mt-8"><button className="btn btn-outline">Sign out</button></form>
    </div>
  );
}
