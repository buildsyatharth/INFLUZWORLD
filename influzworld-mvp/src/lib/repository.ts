import {
  AssignmentEntity,
  EscrowBreakdown,
  ReviewNoteEntity,
  UserEntity,
} from "./types";

interface MemoryDatabase {
  users: UserEntity[];
  assignments: AssignmentEntity[];
  reviews: ReviewNoteEntity[];
}

const globalForDb = globalThis as unknown as { __influzDb?: MemoryDatabase };

const db: MemoryDatabase =
  globalForDb.__influzDb ?? {
    users: [],
    assignments: [],
    reviews: [],
  };

if (!globalForDb.__influzDb) {
  globalForDb.__influzDb = db;
}

export function computeEscrowSplit(
  budgetInr: number,
  settled = false
): EscrowBreakdown {
  const gross = Math.max(0, Math.round(budgetInr));
  const creator_share_inr = Math.round(gross * 0.6);
  const freelancer_share_inr = Math.round(gross * 0.2);
  const platform_fee_inr = gross - creator_share_inr - freelancer_share_inr;

  return {
    gross_inr: gross,
    creator_share_inr,
    freelancer_share_inr,
    platform_fee_inr,
    settled,
    settled_at: settled ? new Date().toISOString() : undefined,
  };
}

export const InfluzRepo = {
  listUsers(): UserEntity[] {
    return db.users;
  },

  findUserByEmail(email: string): UserEntity | undefined {
    return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },

  createUser(input: Omit<UserEntity, "id" | "created_at">): UserEntity {
    const existing = this.findUserByEmail(input.email);
    if (existing) return existing;

    const user: UserEntity = {
      ...input,
      id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      created_at: new Date().toISOString(),
    };
    db.users.unshift(user);
    return user;
  },

  listAssignments(): AssignmentEntity[] {
    return db.assignments;
  },

  getAssignment(id: string): AssignmentEntity | undefined {
    return db.assignments.find((a) => a.id === id);
  },

  createAssignment(
    input: Omit<
      AssignmentEntity,
      "id" | "status" | "sla_hours" | "due_at" | "escrow" | "created_at"
    >
  ): AssignmentEntity {
    const isVideoEditor = input.discipline.toLowerCase().includes("video");
    const sla_hours = isVideoEditor ? 48 : 72;

    const assignment: AssignmentEntity = {
      ...input,
      id: `asg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      status: "BRIEF_LOCKED",
      sla_hours,
      due_at: new Date(Date.now() + sla_hours * 3600 * 1000).toISOString(),
      escrow: computeEscrowSplit(input.budget_inr, false),
      created_at: new Date().toISOString(),
    };

    db.assignments.unshift(assignment);
    return assignment;
  },

  updateAssignment(
    id: string,
    patch: Partial<
      Pick<
        AssignmentEntity,
        "status" | "raw_footage_url" | "deliverable_url"
      >
    >
  ): AssignmentEntity | null {
    const target = this.getAssignment(id);
    if (!target) return null;

    if (patch.raw_footage_url !== undefined) {
      target.raw_footage_url = patch.raw_footage_url;
      target.status = "RAW_UPLOADED";
      target.due_at = new Date(
        Date.now() + target.sla_hours * 3600 * 1000
      ).toISOString();
    }

    if (patch.deliverable_url !== undefined) {
      target.deliverable_url = patch.deliverable_url;
      target.status = "IN_REVIEW";
    }

    if (patch.status === "APPROVED") {
      target.status = "APPROVED";
      target.escrow = computeEscrowSplit(target.budget_inr, true);
    } else if (patch.status) {
      target.status = patch.status;
    }

    return target;
  },

  listReviews(assignmentId?: string): ReviewNoteEntity[] {
    if (!assignmentId) return db.reviews;
    return db.reviews.filter((r) => r.assignment_id === assignmentId);
  },

  addReview(input: {
    assignment_id: string;
    timecode: string;
    note: string;
    author_role: string;
  }): ReviewNoteEntity {
    const review: ReviewNoteEntity = {
      id: `rev_${Date.now()}`,
      assignment_id: input.assignment_id,
      timecode: input.timecode || "00:00",
      note: input.note,
      author_role: input.author_role || "CREATOR",
      created_at: new Date().toISOString(),
    };
    db.reviews.unshift(review);
    return review;
  },
};