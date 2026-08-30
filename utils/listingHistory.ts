import moment from "moment";
import type { Property } from "@/types/property";

/**
 * A home whose only MLS listing cycle has closed is still shown — that sale is
 * the property's current state. But it must not read like a live listing, so
 * the UI labels it with when it was last listed and sold.
 *
 * A home that was relisted never reaches here: the older cycle is superseded
 * server-side and never returned.
 */

/** MLS statuses that mean the listing cycle is over. */
const CLOSED_STATUSES = new Set(["closed", "sold", "expired", "withdrawn", "canceled", "cancelled"]);

export const isClosedListing = (
  property: Pick<Property, "standardStatus" | "closeDate" | "isMls"> & {
    isActive?: boolean | null;
  },
): boolean => {
  if (property.closeDate) return true;

  const status = property.standardStatus?.trim().toLowerCase();
  if (status && CLOSED_STATUSES.has(status)) return true;

  // Reconciliation clears isActive without being able to say why, so an
  // inactive MLS listing is off-market even when its status still says Active.
  if (property.isMls && property.isActive === false) return true;

  return false;
};

export interface ListingHistoryLabel {
  /** e.g. "Sold Jun 2020" — null when there is nothing definite to say. */
  primary: string | null;
  /** e.g. "Listed Jan 2020" — null when the listing date is unknown. */
  secondary: string | null;
  /** e.g. "Jan 2020" — the date alone, for a labelled detail row. */
  listedOn: string | null;
  /** e.g. "Jun 2020" — null when the MLS never reported a sale. */
  soldOn: string | null;
}

const formatMonthYear = (value?: string | null): string | null => {
  if (!value) return null;
  // Parse with Date first: moment warns loudly on non-ISO input, and MLS dates
  // arrive as ISO strings, so anything else is bad data we simply skip.
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return moment(date).format("MMM YYYY");
};

/**
 * Wording for a closed listing. Returns nulls for a live listing so callers can
 * skip rendering entirely rather than showing an empty badge.
 */
export const getListingHistoryLabel = (
  property: Pick<
    Property,
    "standardStatus" | "closeDate" | "listingContractDate" | "isMls"
  > & { isActive?: boolean | null },
): ListingHistoryLabel => {
  if (!isClosedListing(property)) {
    return { primary: null, secondary: null, listedOn: null, soldOn: null };
  }

  const soldOn = formatMonthYear(property.closeDate);
  const listedOn = formatMonthYear(property.listingContractDate);

  if (soldOn) {
    return {
      primary: `Sold ${soldOn}`,
      secondary: listedOn ? `Listed ${listedOn}` : null,
      listedOn,
      soldOn,
    };
  }

  // Off-market without a close date — the MLS did not tell us it sold, so do
  // not claim it did.
  return {
    primary: "Off market",
    secondary: listedOn ? `Listed ${listedOn}` : null,
    listedOn,
    soldOn: null,
  };
};
