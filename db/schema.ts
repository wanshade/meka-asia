import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { projectSeedRows } from "./projects";

export { projectSeedRows };

export const userRoleEnum = pgEnum("user_role", ["customer", "sales", "admin"]);
export const bookingStatusEnum = pgEnum("booking_status", [
  "new",
  "contacted",
  "site_visit",
  "reserved",
  "rejected",
  "cancelled",
]);

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: userRoleEnum("role").notNull().default("customer"),
    phone: text("phone"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("users_email_unique").on(table.email)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("sessions_token_hash_unique").on(table.tokenHash),
    index("sessions_user_id_idx").on(table.userId),
  ],
);

export const projects = pgTable(
  "projects",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    location: text("location").notNull(),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("projects_name_unique").on(table.name)],
);

export const bookings = pgTable(
  "bookings",
  {
    id: text("id").primaryKey(),
    customerId: text("customer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    projectId: text("project_id").notNull().references(() => projects.id, { onDelete: "restrict" }),
    fullName: text("full_name"),
    phone: text("phone"),
    nik: text("nik"),
    address: text("address"),
    incomeRange: text("income_range"),
    preferredVisitDate: timestamp("preferred_visit_date", { withTimezone: true }),
    note: text("note"),
    ktpDocumentKey: text("ktp_document_key"),
    kkDocumentKey: text("kk_document_key"),
    status: bookingStatusEnum("status").notNull().default("new"),
    assignedSalesId: text("assigned_sales_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("bookings_customer_id_idx").on(table.customerId),
    index("bookings_project_id_idx").on(table.projectId),
    index("bookings_assigned_sales_id_idx").on(table.assignedSalesId),
    index("bookings_status_idx").on(table.status),
  ],
);

export const bookingNotes = pgTable(
  "booking_notes",
  {
    id: text("id").primaryKey(),
    bookingId: text("booking_id").notNull().references(() => bookings.id, { onDelete: "cascade" }),
    authorId: text("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    note: text("note").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("booking_notes_booking_id_idx").on(table.bookingId)],
);

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  customerBookings: many(bookings, { relationName: "customerBookings" }),
  assignedBookings: many(bookings, { relationName: "assignedBookings" }),
  bookingNotes: many(bookingNotes),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const projectsRelations = relations(projects, ({ many }) => ({
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  customer: one(users, {
    fields: [bookings.customerId],
    references: [users.id],
    relationName: "customerBookings",
  }),
  assignedSales: one(users, {
    fields: [bookings.assignedSalesId],
    references: [users.id],
    relationName: "assignedBookings",
  }),
  project: one(projects, { fields: [bookings.projectId], references: [projects.id] }),
  notes: many(bookingNotes),
}));

export const bookingNotesRelations = relations(bookingNotes, ({ one }) => ({
  booking: one(bookings, { fields: [bookingNotes.bookingId], references: [bookings.id] }),
  author: one(users, { fields: [bookingNotes.authorId], references: [users.id] }),
}));
