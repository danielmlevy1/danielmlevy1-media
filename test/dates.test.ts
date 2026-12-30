import { describe, expect, it } from "vitest";
import { addDays, isRealDate, nyDay } from "@/lib/dates";

describe("calendar days", () => {
  it("9:30 pm in New York is still today, winter and summer", () => {
    expect(nyDay("2027-01-15T02:30:00Z")).toBe("2027-01-14");
    expect(nyDay("2027-07-15T01:30:00Z")).toBe("2027-07-14");
    expect(nyDay("2027-01-01T02:30:00Z")).toBe("2026-12-31");
  });

  it("the day after is the next day through both clock changes", () => {
    expect(addDays(nyDay("2027-03-14T04:30:00Z"), 1)).toBe("2027-03-14");
    expect(addDays(nyDay("2027-11-07T04:30:00Z"), 1)).toBe("2027-11-08");
  });

  it("February 29 only in a leap year, February 30 never", () => {
    expect(isRealDate("2028-02-29")).toBe(true);
    for (const d of ["2027-02-29", "2028-02-30", "2027-04-31", "2027-13-01", "2027-1-1", "", null]) expect(isRealDate(d)).toBe(false);
  });
});
