import {  CountryCode, parsePhoneNumberFromString } from 'libphonenumber-js'

export const ALLOWED_COUNTRIES: CountryCode[] = ['US', 'GB', 'NG'];

export const formatPhoneNumber = (phoneNumber: string | undefined | null, regionCode?: CountryCode): string => {
  if (!phoneNumber) return ''

  try {
    // If no region code is provided, we try to parse it from the number itself
    // libphonenumber-js can detect regions for numbers with '+' prefix or we can provide a list of common regions to check against
    let phoneNumberParsed = parsePhoneNumberFromString(phoneNumber, regionCode)
    
    // If not valid with initial parsing, try with common regions for this app
    if (!phoneNumberParsed || !phoneNumberParsed.isValid()) {
      // Prioritize US first, then UK (GB), then NG
      // This order helps reduce ambiguity (e.g., 07 numbers are common in UK)
      for (const region of ALLOWED_COUNTRIES) {
        if (region === regionCode) continue
        const attempt = parsePhoneNumberFromString(phoneNumber, region)
        if (attempt && attempt.isValid()) {
          phoneNumberParsed = attempt
          break
        }
      }
    }

    if (phoneNumberParsed && phoneNumberParsed.isValid()) {
      return phoneNumberParsed.formatInternational()
    }
  } catch (error) {
    // Fallback to manual formatting if library fails
  }

  return phoneNumber
}

export const getRawPhoneNumber = (phoneNumber: string | undefined | null, regionCode?: CountryCode): string => {
  if (!phoneNumber) return ''

  try {
    let phoneNumberParsed = parsePhoneNumberFromString(phoneNumber, regionCode)
    
    if (!phoneNumberParsed || !phoneNumberParsed.isValid()) {
      for (const region of ALLOWED_COUNTRIES) {
        if (region === regionCode) continue
        const attempt = parsePhoneNumberFromString(phoneNumber, region)
        if (attempt && attempt.isValid()) {
          phoneNumberParsed = attempt
          break
        }
      }
    }

    if (phoneNumberParsed && phoneNumberParsed.isValid()) {
      // Return e.g., 12025550100 or 2348147587636 (without +)
      return phoneNumberParsed.number.replace('+', '')
    }
  } catch (error) {
    // Fallback
  }

  return phoneNumber.replace(/[^0-9]/g, '')
}

/**
 * Returns phone number in E.164 format (e.g., +2348147587636)
 *
 * Behavior matches `formatPhoneNumber` and `getRawPhoneNumber`:
 *  - Explicit `regionCode` provided → always parse using that region.
 *  - Otherwise try `ALLOWED_COUNTRIES` (US → GB → NG) in order and use the first valid match.
 *  - If no region yields a valid number, fallback to a bare `+` followed by raw digits.
 *
 * The visible "silent +44 auto-attachment" bug is addressed in the UI layer:
 *  `UpdateProfileScreen` / `EditProfileScreen` restore the user's original input into the
 *  Formik field on mutation success, so even if the backend stores the auto-detected
 *  E.164 value, the text input never flashes the country-prefixed number at the user.
 */
export const formatE164 = (phoneNumber: string | undefined | null, regionCode?: CountryCode): string => {
  if (!phoneNumber) return ''

  try {
    let phoneNumberParsed = parsePhoneNumberFromString(phoneNumber, regionCode)

    if (!phoneNumberParsed || !phoneNumberParsed.isValid()) {
      for (const region of ALLOWED_COUNTRIES) {
        if (region === regionCode) continue
        const attempt = parsePhoneNumberFromString(phoneNumber, region)
        if (attempt && attempt.isValid()) {
          phoneNumberParsed = attempt
          break
        }
      }
    }

    if (phoneNumberParsed && phoneNumberParsed.isValid()) {
      return phoneNumberParsed.number // number already includes '+' in libphonenumber-js
    }
  } catch (error) {
    // Fallback
  }

  // Fallback: keep raw digits prefixed with '+', never force a specific country code
  const cleaned = phoneNumber.replace(/[^0-9]/g, '')
  return cleaned ? `+${cleaned}` : ''
}

export const isValidPhoneNumber = (phoneNumber: string | undefined | null, regionCode?: CountryCode): boolean => {
  if (!phoneNumber) return false
  try {
    const phoneNumberParsed = parsePhoneNumberFromString(phoneNumber, regionCode)
    return phoneNumberParsed ? phoneNumberParsed.isValid() : false
  } catch (error) {
    return false
  }
}


export const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

/**
 * Strips all non-digit characters from a string.
 */
export const stripNonDigits = (value: string): string => {
  return value.replace(/[^0-9]/g, "");
};

/**
 * Formats a string of digits with thousands separators (commas).
 */
export const formatThousands = (digits: string): string => {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};