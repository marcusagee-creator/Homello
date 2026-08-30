import { getListingHistoryLabel, isClosedListing } from "../listingHistory";

describe("isClosedListing", () => {
  it("treats a listing with a close date as closed", () => {
    expect(isClosedListing({ closeDate: "2020-06-01", isMls: true })).toBe(true);
  });

  it("treats a Closed standardStatus as closed", () => {
    expect(isClosedListing({ standardStatus: "Closed", isMls: true })).toBe(true);
  });

  it("treats an inactive MLS listing as closed even if its status still says Active", () => {
    // Reconciliation clears isActive but cannot know why the listing left the
    // MLS active set, so standardStatus is often stale.
    expect(
      isClosedListing({ standardStatus: "Active", isActive: false, isMls: true }),
    ).toBe(true);
  });

  it("does not treat a live MLS listing as closed", () => {
    expect(
      isClosedListing({ standardStatus: "Active", isActive: true, isMls: true }),
    ).toBe(false);
  });

  it("does not treat an inactive local listing as closed on isActive alone", () => {
    // Local listings are toggled off-market by their owner and have no MLS
    // status; that is a different concept from a closed MLS cycle.
    expect(
      isClosedListing({ standardStatus: null, isActive: false, isMls: false }),
    ).toBe(false);
  });
});

describe("getListingHistoryLabel", () => {
  it("says nothing for a live listing", () => {
    expect(
      getListingHistoryLabel({
        standardStatus: "Active",
        isActive: true,
        isMls: true,
        closeDate: null,
        listingContractDate: "2026-02-10",
      }),
    ).toEqual({ primary: null, secondary: null, listedOn: null, soldOn: null });
  });

  it("reports when a home was last listed and sold", () => {
    expect(
      getListingHistoryLabel({
        standardStatus: "Closed",
        isMls: true,
        listingContractDate: "2020-01-15",
        closeDate: "2020-06-01",
      }),
    ).toEqual({
      primary: "Sold Jun 2020",
      secondary: "Listed Jan 2020",
      listedOn: "Jan 2020",
      soldOn: "Jun 2020",
    });
  });

  it("reports the sale even when the listing date is missing", () => {
    expect(
      getListingHistoryLabel({
        standardStatus: "Closed",
        isMls: true,
        closeDate: "2020-06-01",
      }),
    ).toEqual({
      primary: "Sold Jun 2020",
      secondary: null,
      listedOn: null,
      soldOn: "Jun 2020",
    });
  });

  it("does not claim a sale for a home that merely went off market", () => {
    expect(
      getListingHistoryLabel({
        standardStatus: "Withdrawn",
        isMls: true,
        listingContractDate: "2020-01-15",
        closeDate: null,
      }),
    ).toEqual({
      primary: "Off market",
      secondary: "Listed Jan 2020",
      listedOn: "Jan 2020",
      soldOn: null,
    });
  });

  it("ignores unparseable dates rather than rendering 'Invalid date'", () => {
    expect(
      getListingHistoryLabel({
        standardStatus: "Closed",
        isMls: true,
        listingContractDate: "not a date",
        closeDate: "also not a date",
      }),
    ).toEqual({
      primary: "Off market",
      secondary: null,
      listedOn: null,
      soldOn: null,
    });
  });
});
