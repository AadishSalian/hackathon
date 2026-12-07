import { randomInt } from 'node:crypto';
import { z } from 'zod';
import { HACKATHON_CONFIG } from '../config/hackathonData';

const VALID_TRACK_IDS = new Set(HACKATHON_CONFIG.tracks.map((t) => t.id));
const ID_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export const memberSchema = z.object({
  role: z.enum(['leader', 'participant']),
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address')
    .max(160)
    .transform((v) => v.toLowerCase()),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s\-()]{7,20}$/, 'Enter a valid phone number'),
  collegeName: z.string().trim().min(2, 'College name is required').max(150),
  ieeeMemberId: z
    .string()
    .trim()
    .max(32)
    .optional()
    .or(z.literal(''))
    .transform((v) => (v && v.length > 0 ? v : null))
    .refine(
      (v) => v === null || /^[A-Za-z0-9-]{4,32}$/.test(v),
      'IEEE Membership ID must be 4-32 alphanumeric characters',
    ),
});

export const registrationSchema = z
  .object({
    teamName: z.string().trim().min(2, 'Team name is required').max(80),
    trackId: z
      .string()
      .trim()
      .refine((id) => VALID_TRACK_IDS.has(id), 'Select a valid hackathon track'),
    turnstileToken: z
      .string()
      .trim()
      .min(1, 'Complete the verification check before submitting'),
    members: z
      .array(memberSchema)
      .length(3, 'Exactly 3 team members are required'),
  })
  .superRefine((data, ctx) => {
    const leaders = data.members.filter((m) => m.role === 'leader');
    if (leaders.length !== 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['members'],
        message: 'Select exactly 1 Team Leader and 2 Participants',
      });
    }

    const seen = new Set<string>();
    data.members.forEach((m, index) => {
      if (seen.has(m.email)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['members', index, 'email'],
          message: 'Each team member must have a unique email',
        });
      }
      seen.add(m.email);
    });
  });

export type RegistrationInput = z.infer<typeof registrationSchema>;
export type MemberInput = z.infer<typeof memberSchema>;

export function generateRegistrationId(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += ID_ALPHABET[randomInt(ID_ALPHABET.length)];
  }
  return `VH26-${code}`;
}
