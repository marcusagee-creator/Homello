import type { CommuteInfo } from "@/utils/func/google-map";
import {
  calculateFitScore,
  getCommuteMinutes,
  getFitStyles,
  type FavoritePlaceCommuteItem,
} from "../lifestyleHelpers";

// lucide-react-native is not covered by the transformIgnorePatterns allowlist,
// and these tests only exercise the pure scoring helpers. Babel hoists this
// mock above the imports above, so the icons are stubbed before they load.
jest.mock("lucide-react-native", () => ({
  Briefcase: () => null,
  Dumbbell: () => null,
  Coffee: () => null,
  GraduationCap: () => null,
  ShoppingCart: () => null,
  MapPin: () => null,
}));

const MILES_TO_METRES = 1609.344;

/** A commute Google measured successfully. */
const driveTime = (minutes: number, miles = 5): CommuteInfo => ({
  distance: `${miles} mi`,
  duration: `${minutes} mins`,
  durationValue: minutes * 60,
  distanceValue: Math.round(miles * MILES_TO_METRES),
  source: "google",
  status: "ok",
});

/** The haversine fallback: a real distance, but no drive time. */
const straightLineOnly = (miles: number): CommuteInfo => ({
  distance: `${miles} mi`,
  duration: null,
  durationValue: null,
  distanceValue: Math.round(miles * MILES_TO_METRES),
  source: "haversine",
  status: "fallback",
});

const place = (commute: CommuteInfo | null): FavoritePlaceCommuteItem => ({
  id: "place-1",
  name: "Gym",
  category: "gym",
  commute,
});

describe("getCommuteMinutes", () => {
  it("prefers the real drive time when Google returned one", () => {
    expect(getCommuteMinutes(driveTime(12))).toBe(12);
  });

  it("estimates a drive time from the haversine distance fallback", () => {
    // 15 miles at the 30 mph assumption => ~30 minutes.
    expect(getCommuteMinutes(straightLineOnly(15))).toBeCloseTo(30, 1);
  });

  it("returns null when there is neither a duration nor a distance", () => {
    expect(getCommuteMinutes(null)).toBeNull();
  });
});

describe("calculateFitScore", () => {
  it("returns null when there are no favorite places to measure", () => {
    expect(calculateFitScore([])).toBeNull();
    expect(calculateFitScore(undefined)).toBeNull();
  });

  it("returns null when no place could be measured at all", () => {
    expect(calculateFitScore([place(null), place(null)])).toBeNull();
  });

  it("gives a perfect score when everything is within 15 minutes", () => {
    expect(
      calculateFitScore([place(driveTime(5)), place(driveTime(14))]),
    ).toBe(100);
  });

  it("scores a haversine fallback instead of treating the place as unknown", () => {
    // Regression: the fallback used to cost a flat 30 points per place, so a
    // Distance Matrix outage made every nearby home look like a terrible fit.
    const score = calculateFitScore([place(straightLineOnly(2))]);
    expect(score).toBe(100);
  });

  it("does not punish a buyer for saving more favorite places", () => {
    const two = calculateFitScore([place(driveTime(25)), place(driveTime(25))]);
    const six = calculateFitScore(
      Array.from({ length: 6 }, () => place(driveTime(25))),
    );
    expect(two).toBe(six);
  });

  it("scores longer commutes strictly worse than shorter ones", () => {
    const scores = [10, 20, 40, 90].map((minutes) =>
      calculateFitScore([place(driveTime(minutes))]),
    ) as number[];

    // Regression: the old thresholds were discontinuous — a 31 minute drive
    // scored better than a 30 minute one.
    for (let i = 1; i < scores.length; i += 1) {
      expect(scores[i]).toBeLessThan(scores[i - 1]);
    }
  });

  it("ignores unmeasurable places rather than dragging the average down", () => {
    const measured = calculateFitScore([place(driveTime(10))]);
    const withUnknown = calculateFitScore([place(driveTime(10)), place(null)]);
    expect(withUnknown).toBe(measured);
  });

  it("stays within 0-100", () => {
    const score = calculateFitScore([place(driveTime(600))]) as number;
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });
});

describe("getFitStyles", () => {
  it("renders a neutral state for an unknown score", () => {
    const styles = getFitStyles(null);
    expect(styles.bgClass).toContain("gray");
    expect(styles.message).not.toContain("too far");
  });

  it("renders a positive state for a high score", () => {
    expect(getFitStyles(85).bgClass).toContain("emerald");
  });

  it("renders a negative state for a low score", () => {
    expect(getFitStyles(20).bgClass).toContain("red");
  });
});
