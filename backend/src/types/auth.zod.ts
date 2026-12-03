import z, { email } from "zod";

export const signupZod = z.object({
  username: z.string(),
  email: z.email(),
  password: z.string(),
});

export const signinZod = z.object({
  email: z.email(),
  password: z.string(),
});
