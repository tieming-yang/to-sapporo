import { z } from 'zod';

/** Runtime schema for valid snow footprint stamp kinds. */
export const TrackKindSchema = z.enum(['alien', 'boot', 'board', 'geta']);

/** Runtime schema for user guestbook submission payloads. */
export const GuestbookSubmissionSchema = z.object({
  origin: z
    .string()
    .trim()
    .min(1, 'Please enter where you are landing from.')
    .max(28, 'Origin must be 28 characters or fewer.')
    .refine(
      (val) => !/[<>]/.test(val),
      'Origin cannot contain angle brackets.',
    ),
  trackKind: TrackKindSchema,
});

/** Runtime schema for persisted guestbook footprint entries. */
export const GuestbookEntrySchema = z.object({
  id: z.string().min(1).max(80),
  origin: z.string().trim().min(1).max(28),
  trackKind: TrackKindSchema,
  createdAt: z.number().int().nonnegative(),
  seeded: z.boolean().optional(),
});

/** Runtime schema for a serialized guestbook array stored in persistence. */
export const GuestbookListSchema = z.array(GuestbookEntrySchema).max(200);

/** Validated snow guestbook entry record. */
export type GuestbookEntry = z.infer<typeof GuestbookEntrySchema>;

/** Validated guestbook submission input. */
export type GuestbookSubmission = z.infer<typeof GuestbookSubmissionSchema>;
