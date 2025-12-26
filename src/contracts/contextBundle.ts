import { z } from 'zod';

// --- LinkedIn Specific Types ---

const ExperienceItemSchema = z.object({
    title: z.string(),
    company: z.string(),
    dateRange: z.string().optional(),
    description: z.string().optional(),
});

const EducationItemSchema = z.object({
    school: z.string(),
    degree: z.string(),
});

const ActivityItemSchema = z.object({
    text: z.string(),
});

export const LinkedInProfileSchema = z.object({
    name: z.string(),
    headline: z.string(),
    location: z.string(),
    about: z.string(),
    experience: z.array(ExperienceItemSchema),
    education: z.array(EducationItemSchema),
    recentActivity: z.array(ActivityItemSchema),
    rawText: z.string().describe("Large blob of text for fallback context"),
});

export type LinkedInProfile = z.infer<typeof LinkedInProfileSchema>;

// --- Generic Context Bundle ---

export const ContextMetadataSchema = z.object({
    sourceUrl: z.string().url(),
    collectedAt: z.string().datetime(),
    version: z.string(),
    sizeBytes: z.number(),
    provenance: z.enum(['linkedin-extension', 'manual-input', 'other']),
});

export const ContextBundleSchema = z.object({
    title: z.string(),
    metadata: ContextMetadataSchema,
    // Content can be flexible, but we enforce specific shapes for known sources
    content: z.discriminatedUnion('kind', [
        z.object({ kind: z.literal('linkedin-profile'), data: LinkedInProfileSchema }),
        z.object({ kind: z.literal('web-page'), data: z.object({ text: z.string() }) }),
    ]),
});

export type ContextBundle = z.infer<typeof ContextBundleSchema>;
