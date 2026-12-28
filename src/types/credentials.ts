import { z } from 'zod';

export type Credentials = {
  userId: string; 
  password: string;
};

export const credentials_Schema = z.object({
  userId: z.string().min(1, "Invalid user id"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type Credentials_Form_Data = z.infer<typeof credentials_Schema>;

/** The rule for a new password, as shown to the user. */
export const NEW_PASSWORD_RULE = "Au moins 8 caractères, dont une majuscule, une minuscule, un chiffre et un symbole";

/**
 * A new password (Profile › Mot de passe, Admin › Hash mot de passe): at least 8 characters,
 * with an uppercase letter, a lowercase letter, a digit and a symbol (any character that is
 * neither a letter, a digit nor a space). Accented letters count as letters (É uppercase).
 * Not checked at login: passwords set before this rule still work.
 */
export const NEW_PASSWORD_CHECKS: { label: string; missing: string; test: (value: string) => boolean }[] = [
  { label: "Au moins 8 caractères", missing: "au moins 8 caractères", test: (v) => v.length >= 8 },
  { label: "Une majuscule", missing: "une majuscule", test: (v) => /\p{Lu}/u.test(v) },
  { label: "Une minuscule", missing: "une minuscule", test: (v) => /\p{Ll}/u.test(v) },
  { label: "Un chiffre", missing: "un chiffre", test: (v) => /\p{Nd}/u.test(v) },
  { label: "Un symbole (! ? @ # $ % & * - _ …)", missing: "un symbole", test: (v) => /[^\p{L}\p{N}\s]/u.test(v) },
];

export const new_Password_Schema = z.string().superRefine((value, ctx) => {
  const missing = NEW_PASSWORD_CHECKS.filter((check) => !check.test(value)).map((check) => check.missing);
  if (missing.length > 0) {
    ctx.addIssue({ code: "custom", message: `Le mot de passe doit contenir ${missing.join(", ")}` });
  }
});