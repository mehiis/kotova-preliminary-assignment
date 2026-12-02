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
  /** Työntekijöiden ID:t, jotka ovat pyytäneet tätä avointa vuoroa */
  claimRequests?: string[];
  /** Työntekijä, joka on pyytänyt vuoron vapauttamista */
  releaseRequestedBy?: string;
  /** Toinen työntekijä, joka on ottamassa/pyytämässä vapautettua vuoroa */
  pendingClaimBy?: string;
  /** Vapautuksen ja uuden oton hyväksyntävaihe */
  releaseStatus: ReleaseRequestStatus;
}