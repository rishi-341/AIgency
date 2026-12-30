import { z } from "zod";

const id = z.string().uuid();
const optionalText = z.string().nullable().optional();
const objectJson = z.record(z.string(), z.unknown()).nullable().optional();

export const inputSchemas = {
  categories: z.object({ name: z.string().trim().min(1).max(120), description: optionalText, icon: optionalText }).strict(),
  users: z.object({ firstName: z.string().trim().min(1).max(100), lastName: z.string().trim().min(1).max(100), email: z.email().transform((value) => value.trim().toLowerCase()), password: z.string().min(12).max(256), accountType: z.enum(["Organization", "Individual"]).default("Individual"), role: z.string().trim().min(1).max(40).optional() }).strict(),
  specialists: z.object({ name: z.string().trim().min(1).max(160), slug: z.string().trim().min(1).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), specialty: z.string().trim().min(1).max(160), categoryId: id.nullable().optional(), shortDescription: optionalText, welcomeMessage: optionalText, profile: optionalText, instructions: optionalText, suggestedQuestions: z.array(z.string().max(500)).nullable().optional(), defaultModelId: optionalText, avatarUrl: optionalText, gender: optionalText, iconUrl: optionalText, isActive: z.boolean().optional() }).strict(),
  chats: z.object({ userId: id, specialistId: id, title: z.string().trim().min(1).max(240), summary: optionalText, modelId: optionalText, totalTokens: z.number().int().nonnegative().optional(), status: z.string().trim().min(1).max(40).optional() }).strict(),
  messages: z.object({ chatId: id, role: z.enum(["user", "assistant", "system", "tool"]), content: z.string().min(1), modelId: optionalText, inputTokens: z.number().int().nonnegative().optional(), outputTokens: z.number().int().nonnegative().optional() }).strict(),
  memories: z.object({ userId: id, specialistId: id.nullable().optional(), sourceChatId: id.nullable().optional(), sourceMessageId: id.nullable().optional(), content: z.string().min(1), memoryType: z.string().trim().min(1).max(40), scope: z.string().trim().min(1).max(40), embedding: z.array(z.number().finite()).nullable().optional(), importance: z.number().min(0).max(1).optional() }).strict(),
  files: z.object({ userId: id, chatId: id.nullable().optional(), fileName: z.string().trim().min(1).max(512), storageKey: z.string().trim().min(1).max(1024), mimeType: z.string().trim().min(1).max(160), fileType: z.string().trim().min(1).max(80), extractedText: optionalText, status: z.string().trim().min(1).max(40).optional() }).strict(),
  fileChunks: z.object({ fileId: id, chunkIndex: z.number().int().nonnegative(), content: z.string().min(1), embedding: z.array(z.number().finite()).nullable().optional(), metadata: objectJson }).strict(),
  tools: z.object({ name: z.string().trim().min(1).max(160), description: optionalText, instructions: optionalText, inputSchema: objectJson, handlerKey: optionalText, isActive: z.boolean().optional() }).strict(),
  plugins: z.object({ name: z.string().trim().min(1).max(160), description: optionalText, profile: optionalText, instructions: optionalText, iconUrl: optionalText, isActive: z.boolean().optional() }).strict(),
} as const;

export type ResourceName = keyof typeof inputSchemas;

export function parseCreate(resource: ResourceName, body: unknown) {
  return inputSchemas[resource].safeParse(body);
}

export function parseUpdate(resource: ResourceName, body: unknown) {
  return inputSchemas[resource].partial().safeParse(body);
}
