// Next.js calls register() once when a server instance starts, before it handles any request.
export async function register() {
  // Next.js inlines NEXT_RUNTIME, so the Edge build drops this block (it uses process.exit, a Node.js API).
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    try {
      // Importing the module parses and checks the server environment (see env.server.ts).
      await import('@/env.server');
    } catch (err) {
      console.error('[bento_public]', err instanceof Error ? err.message : err);
      process.exit(1);
    }
  }
}
