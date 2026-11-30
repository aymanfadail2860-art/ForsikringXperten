import { describe, expect, it } from "vitest";
import { dkToUtc, quickDays, fmtWhen, fmtDkk, parseDkk, fmtDateTime, dkDateString } from "@/lib/time";

/**
 * "Ring fredag kl. 10" must mean 10:00 in Copenhagen, whatever time zone the
 * server runs in, in winter and in summer.
 */
describe("Danish time", () => {
  it("reads a winter time as UTC+1", () => {
    expect(dkToUtc("2026-12-04", "10:00")!.toISOString()).toBe("2026-12-04T09:00:00.000Z");
  });
  it("reads a summer time as UTC+2", () => {
    expect(dkToUtc("2027-06-04", "10:00")!.toISOString()).toBe("2027-06-04T08:00:00.000Z");
  });
  it("handles the days around the clock change", () => {
    expect(dkToUtc("2027-03-28", "10:00")!.toISOString()).toBe("2027-03-28T08:00:00.000Z");
    expect(dkToUtc("2027-10-31", "10:00")!.toISOString()).toBe("2027-10-31T09:00:00.000Z");
    // 02:30 does not exist on the spring-forward night.
    expect(dkToUtc("2027-03-28", "02:30")).toBeNull();
  });
  it("rejects nonsense", () => {
    expect(dkToUtc("2026-13-01", "10:00")).toBeNull();
    expect(dkToUtc("fredag", "10:00")).toBeNull();
    expect(dkToUtc("2026-12-04", "25:00")).toBeNull();
  });
  it("offers today, tomorrow and the next weekdays by name", () => {
    // Tuesday 1 December 2026, 15:00 in Copenhagen.
    const now = new Date("2026-12-01T14:00:00Z");
    const days = quickDays(now);
    expect(days[0]).toMatchObject({ value: "2026-12-01", label: "I dag" });
    expect(days[1]).toMatchObject({ value: "2026-12-02", label: "I morgen" });
    const friday = days.find((d) => d.label === "Fredag");
    expect(friday?.value).toBe("2026-12-04");
    expect(days.some((d) => d.label === "Lørdag" || d.label === "Søndag")).toBe(false);
  });
  it("uses the Copenhagen date late in the evening UTC", () => {
    // 23:30 UTC on 1 Dec is 00:30 on 2 Dec in Copenhagen.
    expect(dkDateString(new Date("2026-12-01T23:30:00Z"))).toBe("2026-12-02");
  });
  it("formats follow-ups the way people say them", () => {
    const now = new Date("2026-12-01T08:00:00Z");
    expect(fmtWhen("2026-12-01T13:00:00Z", now)).toBe("i dag kl. 14.00");
    expect(fmtWhen("2026-12-02T09:00:00Z", now)).toBe("i morgen kl. 10.00");
    expect(fmtDateTime("2026-12-04T09:00:00Z")).toMatch(/fre\. 4\. dec\. kl\. 10\.00/);
  });
  it("shows and reads Danish kroner", () => {
    expect(fmtDkk(18500.5).replace(/ /g, " ")).toBe("18.500,50 kr.");
    expect(parseDkk("18.500,50")).toBe(18500.5);
    expect(parseDkk("18500")).toBe(18500);
    expect(parseDkk("18 500 kr.")).toBe(18500);
    expect(parseDkk("")).toBeNull();
    expect(parseDkk("-5")).toBe("invalid");
    expect(parseDkk("abc")).toBe("invalid");
  });
});
