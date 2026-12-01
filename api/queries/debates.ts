import { and, desc, eq, sql } from "drizzle-orm";
import { argumentsTable, debates, users } from "@db/schema";
import type {
  CreateArgumentInput,
  CreateDebateInput,
} from "@contracts/debate-inputs";
import { getDb, getReadDb } from "./connection";

export async function listPublicDebates(limit = 30) {
  const db = getReadDb();
  return db
    .select({
      id: debates.id,
      title: debates.title,
      topic: debates.topic,
      description: debates.description,
      category: debates.category,
      status: debates.status,
      viewsCount: debates.viewsCount,
      argumentsCount: debates.argumentsCount,
      participantsCount: debates.participantsCount,
      createdAt: debates.createdAt,
      creatorUsername: users.username,
      creatorDisplayName: users.displayName,
    })
    .from(debates)
    .leftJoin(users, eq(debates.creatorId, users.id))
    .where(
      and(
        eq(debates.moderationStatus, "approved"),
        eq(debates.visibility, "PUBLIC")
      )
    )
    .orderBy(desc(debates.createdAt))
    .limit(limit);
}

export async function findDebateById(debateId: number) {
  const db = getReadDb();
  const rows = await db
    .select({
      id: debates.id,
      title: debates.title,
      topic: debates.topic,
      description: debates.description,
      category: debates.category,
      status: debates.status,
      creatorId: debates.creatorId,
      argumentsCount: debates.argumentsCount,
      createdAt: debates.createdAt,
      creatorUsername: users.username,
      creatorDisplayName: users.displayName,
    })
    .from(debates)
    .leftJoin(users, eq(debates.creatorId, users.id))
    .where(and(eq(debates.id, debateId), eq(debates.moderationStatus, "approved")))
    .limit(1);
  return rows.at(0) ?? null;
}

export async function insertDebate(
  creatorId: number,
  input: CreateDebateInput
) {
  const db = getDb();
  const [result] = await db.insert(debates).values({
    title: input.title,
    topic: input.topic,
    description: input.description,
    category: input.category,
    creatorId,
    status: "open",
    moderationStatus: "approved",
    visibility: "PUBLIC",
  });
  return findDebateById(result.insertId);
}

export async function listDebateArguments(debateId: number, limit = 100) {
  const db = getReadDb();
  return db
    .select({
      id: argumentsTable.id,
      debateId: argumentsTable.debateId,
      side: argumentsTable.side,
      title: argumentsTable.title,
      content: argumentsTable.content,
      evidence: argumentsTable.evidence,
      authorId: argumentsTable.authorId,
      createdAt: argumentsTable.createdAt,
      authorUsername: users.username,
      authorDisplayName: users.displayName,
    })
    .from(argumentsTable)
    .leftJoin(users, eq(argumentsTable.authorId, users.id))
    .where(
      and(
        eq(argumentsTable.debateId, debateId),
        eq(argumentsTable.moderationStatus, "approved")
      )
    )
    .orderBy(desc(argumentsTable.createdAt))
    .limit(limit);
}

export async function insertArgument(
  authorId: number,
  input: CreateArgumentInput
) {
  const db = getDb();
  return db.transaction(async (tx) => {
    const [result] = await tx.insert(argumentsTable).values({
      debateId: input.debateId,
      authorId,
      side: input.side,
      title: input.title,
      content: input.content,
      evidence: input.evidence || null,
      moderationStatus: "approved",
    });

    await tx
      .update(debates)
      .set({
        argumentsCount: sql`${debates.argumentsCount} + 1`,
      })
      .where(eq(debates.id, input.debateId));

    const [created] = await tx
      .select({
        id: argumentsTable.id,
        debateId: argumentsTable.debateId,
        side: argumentsTable.side,
        title: argumentsTable.title,
        content: argumentsTable.content,
        evidence: argumentsTable.evidence,
        authorId: argumentsTable.authorId,
        createdAt: argumentsTable.createdAt,
      })
      .from(argumentsTable)
      .where(eq(argumentsTable.id, result.insertId))
      .limit(1);

    return created;
  });
}
