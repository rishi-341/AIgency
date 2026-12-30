import { sql } from "drizzle-orm";
import { boolean, check, customType, index, integer, jsonb, pgTable, real, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

const vector = customType<{ data: number[]; driverData: string }>({
  dataType: () => "vector",
  toDriver: (value) => `[${value.join(",")}]`,
  fromDriver: (value) => value.slice(1, -1).split(",").map(Number),
});

const timestamps = () => ({
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  icon: text("icon"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  passwordHash: text("password_hash").notNull(),
  accountType: text("account_type").notNull().default("Individual"),
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  otpHash: text("otp_hash"),
  otpPurpose: text("otp_purpose"),
  otpExpiresAt: timestamp("otp_expires_at", { withTimezone: true }),
  otpAttempts: integer("otp_attempts").notNull().default(0),
  role: text("role").notNull().default("USER"),
  ...timestamps(),
}, (table) => [
  uniqueIndex("users_email_unique").on(table.email),
  uniqueIndex("users_email_lower_unique").on(sql`lower(${table.email})`),
  check("users_account_type_check", sql`${table.accountType} IN ('Organization', 'Individual')`),
]);

export const specialists = pgTable("specialists", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  specialty: text("specialty").notNull(),
  categoryId: uuid("category_id").references(() => categories.id, { onDelete: "set null" }),
  shortDescription: text("short_description"),
  welcomeMessage: text("welcome_message"),
  profile: text("profile"),
  instructions: text("instructions"),
  suggestedQuestions: jsonb("suggested_questions").$type<string[]>(),
  // The raw diagram refers to model IDs but does not define an AI models table.
  defaultModelId: text("default_model_id"),
  avatarUrl: text("avatar_url"),
  gender: text("gender"),
  iconUrl: text("icon_url"),
  isActive: boolean("is_active").notNull().default(true),
  ...timestamps(),
}, (table) => [uniqueIndex("specialists_slug_unique").on(table.slug), index("specialists_category_idx").on(table.categoryId)]);

export const chats = pgTable("chats", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  specialistId: uuid("specialist_id").notNull().references(() => specialists.id, { onDelete: "restrict" }),
  title: text("title").notNull(),
  summary: text("summary"),
  modelId: text("model_id"),
  totalTokens: integer("total_tokens").notNull().default(0),
  status: text("status").notNull().default("active"),
  ...timestamps(),
}, (table) => [index("chats_user_updated_idx").on(table.userId, table.updatedAt), index("chats_specialist_idx").on(table.specialistId)]);

export const messages = pgTable("messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  chatId: uuid("chat_id").notNull().references(() => chats.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  modelId: text("model_id"),
  inputTokens: integer("input_tokens").notNull().default(0),
  outputTokens: integer("output_tokens").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index("messages_chat_created_idx").on(table.chatId, table.createdAt)]);

export const memories = pgTable("memories", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  specialistId: uuid("specialist_id").references(() => specialists.id, { onDelete: "set null" }),
  sourceChatId: uuid("source_chat_id").references(() => chats.id, { onDelete: "set null" }),
  sourceMessageId: uuid("source_message_id").references(() => messages.id, { onDelete: "set null" }),
  content: text("content").notNull(),
  memoryType: text("memory_type").notNull(),
  scope: text("scope").notNull(),
  embedding: vector("embedding"),
  importance: real("importance").notNull().default(0),
  ...timestamps(),
}, (table) => [index("memories_user_scope_idx").on(table.userId, table.scope)]);

export const files = pgTable("files", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  chatId: uuid("chat_id").references(() => chats.id, { onDelete: "set null" }),
  fileName: text("file_name").notNull(),
  storageKey: text("storage_key").notNull(),
  mimeType: text("mime_type").notNull(),
  fileType: text("file_type").notNull(),
  extractedText: text("extracted_text"),
  status: text("status").notNull().default("uploaded"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index("files_user_created_idx").on(table.userId, table.createdAt), index("files_chat_idx").on(table.chatId)]);

export const fileChunks = pgTable("file_chunks", {
  id: uuid("id").defaultRandom().primaryKey(),
  fileId: uuid("file_id").notNull().references(() => files.id, { onDelete: "cascade" }),
  chunkIndex: integer("chunk_index").notNull(),
  content: text("content").notNull(),
  embedding: vector("embedding"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex("file_chunks_file_index_unique").on(table.fileId, table.chunkIndex)]);

export const tools = pgTable("tools", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  instructions: text("instructions"),
  inputSchema: jsonb("input_schema").$type<Record<string, unknown>>(),
  handlerKey: text("handler_key"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const plugins = pgTable("plugins", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  profile: text("profile"),
  instructions: text("instructions"),
  iconUrl: text("icon_url"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const schema = { categories, users, specialists, chats, messages, memories, files, fileChunks, tools, plugins };
export type ResourceName = keyof typeof schema;
