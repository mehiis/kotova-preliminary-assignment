export type ShiftStatus = "open" | "booked" | "cancelled";

export type ReleaseRequestStatus =
  | "none"
  | "pending_release"
  | "pending_claim_approval";

export interface Shift {
  id: number;
  title: string;
  customer: string;
  address: string;
  city: string;
  zipcode: string;
  date: string;
  startTime: string;
  endTime: string;
  assignedTo?: string;
  status: ShiftStatus;
  claimRequests?: string[];
  releaseRequestedBy?: string;
  pendingClaimBy?: string;
  releaseStatus: ReleaseRequestStatus;
}