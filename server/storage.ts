import {
  type User,
  type InsertUser,
  type University,
  type InsertUniversity,
  type TutorProfile,
  type InsertTutorProfile,
  type StudentProfile,
  type InsertStudentProfile,
  type Session,
  type InsertSession,
  type Review,
  type InsertReview,
  type Transaction,
  type InsertTransaction,
  type TutorWithProfile,
  type SessionWithDetails,
  type ReviewWithDetails,
  type Message,
  type InsertMessage,
  users,
  universities,
  tutorProfiles,
  studentProfiles,
  sessions,
  reviews,
  transactions,
  messages,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, or } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByWallet(walletAddress: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<User | undefined>;

  getUniversities(): Promise<University[]>;
  getUniversity(id: string): Promise<University | undefined>;
  createUniversity(university: InsertUniversity): Promise<University>;

  getTutorProfile(userId: string): Promise<TutorProfile | undefined>;
  createTutorProfile(profile: InsertTutorProfile): Promise<TutorProfile>;
  updateTutorProfile(userId: string, data: Partial<TutorProfile>): Promise<TutorProfile | undefined>;

  getStudentProfile(userId: string): Promise<StudentProfile | undefined>;
  createStudentProfile(profile: InsertStudentProfile): Promise<StudentProfile>;

  getTutors(): Promise<TutorWithProfile[]>;
  getTutor(id: string): Promise<TutorWithProfile | undefined>;
  getRecommendedTutors(userId: string): Promise<TutorWithProfile[]>;

  getSessions(userId: string): Promise<SessionWithDetails[]>;
  getSession(id: string): Promise<Session | undefined>;
  createSession(session: InsertSession): Promise<Session>;
  updateSession(id: string, data: Partial<Session>): Promise<Session | undefined>;

  getReviews(tutorId: string): Promise<ReviewWithDetails[]>;
  createReview(review: InsertReview): Promise<Review>;

  getTransactions(userId: string): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;

  getMessages(sessionId: string): Promise<Message[]>;
  getConversation(userId: string, otherUserId: string): Promise<Message[]>;
  sendMessage(message: InsertMessage): Promise<Message>;
  markMessageAsRead(messageId: string): Promise<Message | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByWallet(walletAddress: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.walletAddress, walletAddress));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User | undefined> {
    const [user] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return user || undefined;
  }

  async getUniversities(): Promise<University[]> {
    return db.select().from(universities).orderBy(universities.name);
  }

  async getUniversity(id: string): Promise<University | undefined> {
    const [university] = await db.select().from(universities).where(eq(universities.id, id));
    return university || undefined;
  }

  async createUniversity(insertUniversity: InsertUniversity): Promise<University> {
    const [university] = await db.insert(universities).values(insertUniversity).returning();
    return university;
  }

  async getTutorProfile(userId: string): Promise<TutorProfile | undefined> {
    const [profile] = await db.select().from(tutorProfiles).where(eq(tutorProfiles.userId, userId));
    return profile || undefined;
  }

  async createTutorProfile(profile: InsertTutorProfile): Promise<TutorProfile> {
    const [tutorProfile] = await db.insert(tutorProfiles).values(profile).returning();
    return tutorProfile;
  }

  async updateTutorProfile(userId: string, data: Partial<TutorProfile>): Promise<TutorProfile | undefined> {
    const [profile] = await db
      .update(tutorProfiles)
      .set(data)
      .where(eq(tutorProfiles.userId, userId))
      .returning();
    return profile || undefined;
  }

  async getStudentProfile(userId: string): Promise<StudentProfile | undefined> {
    const [profile] = await db.select().from(studentProfiles).where(eq(studentProfiles.userId, userId));
    return profile || undefined;
  }

  async createStudentProfile(profile: InsertStudentProfile): Promise<StudentProfile> {
    const [studentProfile] = await db.insert(studentProfiles).values(profile).returning();
    return studentProfile;
  }

  async getTutors(): Promise<TutorWithProfile[]> {
    const result = await db
      .select()
      .from(users)
      .leftJoin(tutorProfiles, eq(users.id, tutorProfiles.userId))
      .leftJoin(universities, eq(users.universityId, universities.id))
      .where(eq(tutorProfiles.isActive, true));

    return result.map((row) => ({
      ...row.users,
      tutorProfile: row.tutor_profiles,
      university: row.universities,
    }));
  }

  async getTutor(id: string): Promise<TutorWithProfile | undefined> {
    const [result] = await db
      .select()
      .from(users)
      .leftJoin(tutorProfiles, eq(users.id, tutorProfiles.userId))
      .leftJoin(universities, eq(users.universityId, universities.id))
      .where(eq(users.id, id));

    if (!result) return undefined;

    return {
      ...result.users,
      tutorProfile: result.tutor_profiles,
      university: result.universities,
    };
  }

  async getRecommendedTutors(userId: string): Promise<TutorWithProfile[]> {
    const result = await db
      .select()
      .from(users)
      .leftJoin(tutorProfiles, eq(users.id, tutorProfiles.userId))
      .leftJoin(universities, eq(users.universityId, universities.id))
      .where(eq(tutorProfiles.isActive, true))
      .orderBy(desc(tutorProfiles.avgRating))
      .limit(10);

    return result.map((row) => ({
      ...row.users,
      tutorProfile: row.tutor_profiles,
      university: row.universities,
    }));
  }

  async getSessions(userId: string): Promise<SessionWithDetails[]> {
    const studentAlias = db.select().from(users).as('student');
    const tutorAlias = db.select().from(users).as('tutor');

    const result = await db
      .select({
        session: sessions,
        student: users,
      })
      .from(sessions)
      .leftJoin(users, eq(sessions.studentId, users.id))
      .where(
        sql`${sessions.studentId} = ${userId} OR ${sessions.tutorId} = ${userId}`
      )
      .orderBy(desc(sessions.scheduledAt));

    const sessionsWithDetails: SessionWithDetails[] = [];

    for (const row of result) {
      const [student] = await db.select().from(users).where(eq(users.id, row.session.studentId));
      const [tutor] = await db.select().from(users).where(eq(users.id, row.session.tutorId));

      if (student && tutor) {
        sessionsWithDetails.push({
          ...row.session,
          student,
          tutor,
        });
      }
    }

    return sessionsWithDetails;
  }

  async getSession(id: string): Promise<Session | undefined> {
    const [session] = await db.select().from(sessions).where(eq(sessions.id, id));
    return session || undefined;
  }

  async createSession(session: InsertSession): Promise<Session> {
    const [newSession] = await db.insert(sessions).values(session).returning();
    return newSession;
  }

  async updateSession(id: string, data: Partial<Session>): Promise<Session | undefined> {
    const [session] = await db.update(sessions).set(data).where(eq(sessions.id, id)).returning();
    return session || undefined;
  }

  async getReviews(tutorId: string): Promise<ReviewWithDetails[]> {
    const result = await db
      .select({
        review: reviews,
        reviewer: users,
        session: sessions,
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.reviewerId, users.id))
      .leftJoin(sessions, eq(reviews.sessionId, sessions.id))
      .where(eq(reviews.tutorId, tutorId))
      .orderBy(desc(reviews.createdAt));

    return result.map((row) => ({
      ...row.review,
      reviewer: row.reviewer!,
      session: row.session!,
    }));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();

    const tutorReviews = await db
      .select()
      .from(reviews)
      .where(eq(reviews.tutorId, review.tutorId));

    const avgRating =
      tutorReviews.reduce((sum, r) => sum + r.rating, 0) / tutorReviews.length;

    await db
      .update(tutorProfiles)
      .set({
        avgRating: avgRating.toFixed(2),
        totalReviews: tutorReviews.length,
      })
      .where(eq(tutorProfiles.userId, review.tutorId));

    return newReview;
  }

  async getTransactions(userId: string): Promise<Transaction[]> {
    return db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.createdAt));
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db.insert(transactions).values(transaction).returning();
    return newTransaction;
  }

  async getMessages(sessionId: string): Promise<Message[]> {
    return db
      .select()
      .from(messages)
      .where(eq(messages.sessionId, sessionId))
      .orderBy(messages.createdAt);
  }

  async getConversation(userId: string, otherUserId: string): Promise<Message[]> {
    return db
      .select()
      .from(messages)
      .where(
        and(
          or(
            and(eq(messages.senderId, userId), eq(messages.receiverId, otherUserId)),
            and(eq(messages.senderId, otherUserId), eq(messages.receiverId, userId))
          )
        )
      )
      .orderBy(desc(messages.createdAt))
      .limit(50);
  }

  async sendMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  async markMessageAsRead(messageId: string): Promise<Message | undefined> {
    const [updatedMessage] = await db
      .update(messages)
      .set({ readAt: new Date() })
      .where(eq(messages.id, messageId))
      .returning();
    return updatedMessage || undefined;
  }
}

export const storage = new DatabaseStorage();
