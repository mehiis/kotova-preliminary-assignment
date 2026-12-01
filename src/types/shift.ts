export type ShiftStatus = "open" | "booked" | "cancelled";

export interface Shift {
  id: number;
  title: string;
  customer: string;
  address: string;
  city: string,
  zipcode: string,
  date: string;
  startTime: string;
  endTime: string;
  assignedTo?: string;
  status: ShiftStatus;
}