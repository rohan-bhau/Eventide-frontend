import { z } from "zod";

const clientEnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z.url(),
});

// Next.js only inlines NEXT_PUBLIC_* vars in client bundles when read statically.
const parsed = clientEnvSchema.safeParse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join(", ");
  throw new Error(`Invalid client environment configuration: ${details}`);
}

export type ClientEnv = z.infer<typeof clientEnvSchema>;
export const env: Readonly<ClientEnv> = Object.freeze(parsed.data);
