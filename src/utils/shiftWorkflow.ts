import type { Shift } from "../types/shift";

const toMinutes = (time: string): number => {
  const [hours, minutes] = time.split(":").map(Number);
  return (hours || 0) * 60 + (minutes || 0);
};

export const hasOverlappingShift = (
  shifts: Shift[],
  candidateShift: Shift,
  employeeId: string
): boolean => {
  const startA = toMinutes(candidateShift.startTime);
  const endA = toMinutes(candidateShift.endTime);

  return shifts.some((other) => {
    if (other.id === candidateShift.id || other.status === "cancelled") {
      return false;
    }
    if (other.date !== candidateShift.date) {
      return false;
    }

    const isInvolvement =
      other.assignedTo === employeeId ||
      other.pendingClaimBy === employeeId ||
      (other.claimRequests?.includes(employeeId) ?? false);

    if (!isInvolvement) {
      return false;
    }

    const startB = toMinutes(other.startTime);
    const endB = toMinutes(other.endTime);

    return startA < endB && endA > startB;
  });
};

export const requestOpenShift = (shift: Shift, employeeId: string): Shift => {
  if (shift.status !== "open" || shift.assignedTo) {
    return shift;
  }
  const currentRequests = shift.claimRequests ?? [];
  if (currentRequests.includes(employeeId)) {
    return shift;
  }
  return {
    ...shift,
    claimRequests: [...currentRequests, employeeId],
  };
};

export const cancelOpenShiftRequest = (
  shift: Shift,
  employeeId: string
): Shift => {
  const currentRequests = shift.claimRequests ?? [];
  if (!currentRequests.includes(employeeId)) {
    return shift;
  }
  const updated = currentRequests.filter((id) => id !== employeeId);
  return {
    ...shift,
    claimRequests: updated.length > 0 ? updated : undefined,
  };
};

export const approveOpenShiftClaim = (
  shift: Shift,
  approvedEmployeeId: string
): Shift => {
  const currentRequests = shift.claimRequests ?? [];
  if (!currentRequests.includes(approvedEmployeeId)) {
    return shift;
  }
  return {
    ...shift,
    status: "booked",
    assignedTo: approvedEmployeeId,
    claimRequests: undefined,
    releaseStatus: "none",
    releaseRequestedBy: undefined,
    pendingClaimBy: undefined,
  };
};

export const rejectAllOpenShiftClaims = (shift: Shift): Shift => {
  return {
    ...shift,
    claimRequests: undefined,
  };
};

export const requestShiftRelease = (shift: Shift, employeeId: string): Shift => {
  if (shift.assignedTo !== employeeId || shift.status !== "booked") {
    return shift;
  }
  return {
    ...shift,
    releaseRequestedBy: employeeId,
    pendingClaimBy: undefined,
    releaseStatus: "pending_release",
  };
};

export const cancelShiftReleaseRequest = (
  shift: Shift,
  employeeId: string
): Shift => {
  if (
    shift.assignedTo !== employeeId ||
    shift.releaseRequestedBy !== employeeId
  ) {
    return shift;
  }
  return {
    ...shift,
    releaseRequestedBy: undefined,
    pendingClaimBy: undefined,
    releaseStatus: "none",
  };
};

export const claimReleasedShift = (shift: Shift, employeeId: string): Shift => {
  if (
    shift.releaseStatus !== "pending_release" ||
    !shift.releaseRequestedBy ||
    shift.releaseRequestedBy === employeeId
  ) {
    return shift;
  }
  return {
    ...shift,
    pendingClaimBy: employeeId,
    releaseStatus: "pending_claim_approval",
  };
};

export const approveReleaseRequest = (shift: Shift): Shift => {
  if (shift.releaseStatus === "pending_claim_approval" && shift.pendingClaimBy) {
    return {
      ...shift,
      assignedTo: shift.pendingClaimBy,
      status: "booked",
      releaseRequestedBy: undefined,
      pendingClaimBy: undefined,
      releaseStatus: "none",
    };
  }

  if (shift.releaseStatus === "pending_release") {
    return {
      ...shift,
      assignedTo: undefined,
      status: "open",
      releaseRequestedBy: undefined,
      pendingClaimBy: undefined,
      releaseStatus: "none",
    };
  }

  return shift;
};

export const rejectReleaseRequest = (shift: Shift): Shift => {
  if (
    shift.releaseStatus !== "pending_release" &&
    shift.releaseStatus !== "pending_claim_approval"
  ) {
    return shift;
  }

  return {
    ...shift,
    releaseRequestedBy: undefined,
    pendingClaimBy: undefined,
    releaseStatus: "none",
  };
};