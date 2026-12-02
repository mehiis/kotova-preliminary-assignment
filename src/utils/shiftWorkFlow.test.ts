import { describe, expect, it } from "vitest";
import type { Shift } from "../types/shift";
import {
  approveOpenShiftClaim,
  approveReleaseRequest,
  cancelOpenShiftRequest,
  cancelShiftReleaseRequest,
  claimReleasedShift,
  hasOverlappingShift,
  rejectAllOpenShiftClaims,
  rejectReleaseRequest,
  requestOpenShift,
  requestShiftRelease,
} from "./shiftWorkflow";

const createShift = (overrides: Partial<Shift> = {}): Shift => ({
  id: 1,
  title: "Toimistosiivous",
  customer: "Asiakas Oy",
  address: "Mannerheimintie 10",
  city: "Helsinki",
  zipcode: "00100",
  date: "2026-12-05",
  startTime: "08:00",
  endTime: "12:00",
  status: "open",
  releaseStatus: "none",
  ...overrides,
});


//SHIFT OVERLAP TESTING
describe("hasOverlappingShift", () => {
  
    it("Returns true, if has overlapping shift on the same day", () => {
    const existingBooked = createShift({
      id: 10,
      date: "2026-12-05",
      startTime: "10:00",
      endTime: "14:00",
      status: "booked",
      assignedTo: "emp-1",
    });

    const candidate = createShift({
      id: 11,
      date: "2026-12-05",
      startTime: "08:00",
      endTime: "11:00",
    });

    expect(hasOverlappingShift([existingBooked], candidate, "emp-1")).toBe(true);

  });

  it("palauttaa false peräkkäisille vuoroille samana päivänä", () => {
    const morningShift = createShift({
      id: 10,
      date: "2026-12-05",
      startTime: "08:00",
      endTime: "12:00",
      status: "booked",
      assignedTo: "emp-1",
    });

    const afternoonShift = createShift({
      id: 11,
      date: "2026-12-05",
      startTime: "12:00",
      endTime: "16:00",
    });

    expect(hasOverlappingShift([morningShift], afternoonShift, "emp-1")).toBe(
      false
    );
  });

  it("palauttaa false peruutetulle vuorolle", () => {
    const cancelledShift = createShift({
      id: 10,
      date: "2026-12-05",
      startTime: "08:00",
      endTime: "12:00",
      status: "cancelled",
      assignedTo: "emp-1",
    });

    const candidate = createShift({
      id: 11,
      date: "2026-12-05",
      startTime: "09:00",
      endTime: "11:00",
    });

    expect(hasOverlappingShift([cancelledShift], candidate, "emp-1")).toBe(
      false
    );
  });

  it("huomioi myös pendingClaimBy- ja claimRequests-osallistumiset", () => {
    const shiftWithClaimRequest = createShift({
      id: 10,
      date: "2026-12-05",
      startTime: "09:00",
      endTime: "12:00",
      claimRequests: ["emp-2"],
    });

    const shiftWithPendingClaim = createShift({
      id: 12,
      date: "2026-12-05",
      startTime: "13:00",
      endTime: "16:00",
      status: "booked",
      assignedTo: "emp-1",
      releaseRequestedBy: "emp-1",
      pendingClaimBy: "emp-3",
      releaseStatus: "pending_claim_approval",
    });

    const candidateA = createShift({
      id: 11,
      date: "2026-12-05",
      startTime: "10:00",
      endTime: "11:00",
    });

    const candidateB = createShift({
      id: 13,
      date: "2026-12-05",
      startTime: "14:00",
      endTime: "15:00",
    });

    expect(
      hasOverlappingShift([shiftWithClaimRequest], candidateA, "emp-2")
    ).toBe(true);
    expect(
      hasOverlappingShift([shiftWithPendingClaim], candidateB, "emp-3")
    ).toBe(true);
  });
});


//
describe("avoimen vuoron pyynnöt ja allokointi", () => {
  it("lisää pyytäjän claimRequests-listaan ilman duplikaatteja", () => {
    const openShift = createShift({ id: 1, status: "open" });

    const once = requestOpenShift(openShift, "emp-1");
    const twice = requestOpenShift(once, "emp-1");
    const withSecond = requestOpenShift(twice, "emp-2");

    expect(withSecond.status).toBe("open");
    expect(withSecond.assignedTo).toBeUndefined();
    expect(withSecond.claimRequests).toEqual(["emp-1", "emp-2"]);
  });

  it("peruu yksittäisen pyynnön ja nollaa claimRequests-kentän kun lista tyhjenee", () => {
    const shiftWithTwo = createShift({
      claimRequests: ["emp-1", "emp-2"],
    });

    const afterOneCancel = cancelOpenShiftRequest(shiftWithTwo, "emp-1");
    expect(afterOneCancel.claimRequests).toEqual(["emp-2"]);

    const afterLastCancel = cancelOpenShiftRequest(afterOneCancel, "emp-2");
    expect(afterLastCancel.claimRequests).toBeUndefined();
  });

  it("allokoi vuoron hyväksytylle työntekijälle ja tyhjentää pyynnöt", () => {
    const shiftWithRequests = createShift({
      status: "open",
      claimRequests: ["emp-1", "emp-2"],
    });

    const approved = approveOpenShiftClaim(shiftWithRequests, "emp-2");

    expect(approved.status).toBe("booked");
    expect(approved.assignedTo).toBe("emp-2");
    expect(approved.claimRequests).toBeUndefined();
  });

  it("hylkää kaikki avoimen vuoron pyynnöt", () => {
    const shiftWithRequests = createShift({
      status: "open",
      claimRequests: ["emp-1", "emp-2"],
    });

    const rejected = rejectAllOpenShiftClaims(shiftWithRequests);
    expect(rejected.status).toBe("open");
    expect(rejected.assignedTo).toBeUndefined();
    expect(rejected.claimRequests).toBeUndefined();
  });
});

describe("vapautus- ja otopyyntöjen työnkulku", () => {
  it("siirtää varatun vuoron tilaan pending_release ja mahdollistaa perumisen", () => {
    const bookedShift = createShift({
      status: "booked",
      assignedTo: "emp-1",
      releaseStatus: "none",
    });

    const requested = requestShiftRelease(bookedShift, "emp-1");
    expect(requested.releaseStatus).toBe("pending_release");
    expect(requested.releaseRequestedBy).toBe("emp-1");

    const cancelled = cancelShiftReleaseRequest(requested, "emp-1");
    expect(cancelled.releaseStatus).toBe("none");
    expect(cancelled.releaseRequestedBy).toBeUndefined();
  });

  it("estää oman vapautuspyynnön ottamisen ja asettaa toisen ottajan tilaan pending_claim_approval", () => {
    const pendingRelease = createShift({
      status: "booked",
      assignedTo: "emp-1",
      releaseRequestedBy: "emp-1",
      releaseStatus: "pending_release",
    });

    const selfClaim = claimReleasedShift(pendingRelease, "emp-1");
    expect(selfClaim).toEqual(pendingRelease);

    const otherClaim = claimReleasedShift(pendingRelease, "emp-2");
    expect(otherClaim.releaseStatus).toBe("pending_claim_approval");
    expect(otherClaim.pendingClaimBy).toBe("emp-2");
  });

  it("hyväksyy oton ja vapautuksen siirtäen vuoron uudelle tekijälle", () => {
    const pendingApproval = createShift({
      status: "booked",
      assignedTo: "emp-1",
      releaseRequestedBy: "emp-1",
      pendingClaimBy: "emp-2",
      releaseStatus: "pending_claim_approval",
    });

    const approved = approveReleaseRequest(pendingApproval);
    expect(approved.status).toBe("booked");
    expect(approved.assignedTo).toBe("emp-2");
    expect(approved.releaseStatus).toBe("none");
    expect(approved.releaseRequestedBy).toBeUndefined();
    expect(approved.pendingClaimBy).toBeUndefined();
  });

  it("vapauttaa vuoron avoimeksi, jos vapautuspyyntö hyväksytään ilman uutta ottajaa", () => {
    const pendingRelease = createShift({
      status: "booked",
      assignedTo: "emp-1",
      releaseRequestedBy: "emp-1",
      releaseStatus: "pending_release",
    });

    const approved = approveReleaseRequest(pendingRelease);
    expect(approved.status).toBe("open");
    expect(approved.assignedTo).toBeUndefined();
    expect(approved.releaseStatus).toBe("none");
    expect(approved.releaseRequestedBy).toBeUndefined();
  });

  it("hylkää pyynnön ja palauttaa vuoron tilaan none nykyiselle tekijälle", () => {
    const pendingApproval = createShift({
      status: "booked",
      assignedTo: "emp-1",
      releaseRequestedBy: "emp-1",
      pendingClaimBy: "emp-2",
      releaseStatus: "pending_claim_approval",
    });

    const rejected = rejectReleaseRequest(pendingApproval);
    expect(rejected.status).toBe("booked");
    expect(rejected.assignedTo).toBe("emp-1");
    expect(rejected.releaseStatus).toBe("none");
    expect(rejected.releaseRequestedBy).toBeUndefined();
    expect(rejected.pendingClaimBy).toBeUndefined();
  });
});