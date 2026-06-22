/* ============================================================================
   maskData — DATA MASKING UTILITY FUNCTIONS
   ============================================================================
   Provides functions to mask sensitive financial and personal data for display.
   These functions ensure that sensitive information (account numbers, phone
   numbers, emails, etc.) are partially hidden in the UI while still being
   identifiable to the user.
   
   Security Note:
   This is CLIENT-SIDE display masking only. The actual data protection
   happens on the server via field-level encryption. These functions simply
   provide a visual representation that doesn't expose full sensitive data
   on screen (protecting against shoulder-surfing and screenshots).
   
   Masking Strategy:
   - Show enough characters for the user to identify which account it is
   - Hide enough characters to prevent unauthorized data capture
   - Use consistent masking patterns (•••• or ***) for familiar UX
   ============================================================================ */

/**
 * maskAccountNumber — Masks a bank account number.
 * Shows only the last 4 digits; the rest are replaced with bullets (••••).
 * 
 * @param {string} num - The full account number (e.g., "1234567890123456")
 * @returns {string} - Masked version (e.g., "•••• •••• •••• 3456")
 * 
 * Example:
 *   maskAccountNumber("1234567890123456") → "•••• •••• •••• 3456"
 *   maskAccountNumber("12345678")         → "•••• 5678"
 *   maskAccountNumber("")                 → "••••"
 */
export const maskAccountNumber = (num) => {
  /* Guard: return placeholder if input is missing or empty */
  if (!num || typeof num !== 'string') return '••••';

  /* Extract the last 4 characters — these will be visible */
  const lastFour = num.slice(-4);

  /* Calculate how many characters to mask (everything before last 4) */
  const maskedLength = Math.max(0, num.length - 4);

  /* Create mask groups of 4 dots separated by spaces for readability.
     This mimics the familiar card number format (•••• •••• •••• 1234). */
  const maskGroups = Math.ceil(maskedLength / 4);
  const mask = Array(maskGroups).fill('••••').join(' ');

  return mask ? `${mask} ${lastFour}` : lastFour;
};

/**
 * maskPhone — Masks a phone number.
 * Shows only the last 4 digits; prefix is replaced with asterisks.
 * 
 * @param {string} phone - The full phone number (e.g., "9876543210")
 * @returns {string} - Masked version (e.g., "******3210")
 * 
 * Example:
 *   maskPhone("9876543210") → "******3210"
 *   maskPhone("1234")       → "1234"
 */
export const maskPhone = (phone) => {
  /* Guard: return placeholder if input is missing */
  if (!phone || typeof phone !== 'string') return '****';

  /* For very short numbers (4 or fewer digits), show as-is */
  if (phone.length <= 4) return phone;

  /* Mask everything except the last 4 digits */
  const lastFour = phone.slice(-4);
  const masked = '*'.repeat(phone.length - 4);

  return `${masked}${lastFour}`;
};

/**
 * maskEmail — Masks an email address.
 * Shows the first 2 characters of the local part + *** + full domain.
 * This lets users identify the email while hiding the full address.
 * 
 * @param {string} email - The full email (e.g., "johndoe@example.com")
 * @returns {string} - Masked version (e.g., "jo***@example.com")
 * 
 * Example:
 *   maskEmail("johndoe@example.com") → "jo***@example.com"
 *   maskEmail("a@b.com")             → "a***@b.com"
 */
export const maskEmail = (email) => {
  /* Guard: return placeholder if input is missing */
  if (!email || typeof email !== 'string') return '***@***.com';

  /* Split email at @ to separate local part and domain */
  const atIndex = email.indexOf('@');

  /* If no @ found, it's not a valid email — mask the whole thing */
  if (atIndex === -1) return '***';

  /* Show first 2 characters of local part (or 1 if local part is very short) */
  const localPart = email.slice(0, atIndex);
  const domain = email.slice(atIndex); /* Includes the @ symbol */
  const visibleChars = Math.min(2, localPart.length);

  return `${localPart.slice(0, visibleChars)}***${domain}`;
};

/**
 * maskUPI — Masks a UPI ID.
 * Shows the first 3 characters + *** + the provider suffix (@...).
 * UPI IDs follow the format: username@provider (e.g., "johndoe@upi").
 * 
 * @param {string} upi - The full UPI ID (e.g., "johndoe@upi")
 * @returns {string} - Masked version (e.g., "joh***@upi")
 * 
 * Example:
 *   maskUPI("johndoe@okaxis") → "joh***@okaxis"
 *   maskUPI("ab@ybl")         → "ab***@ybl"
 */
export const maskUPI = (upi) => {
  /* Guard: return placeholder if input is missing */
  if (!upi || typeof upi !== 'string') return '***@***';

  /* Find the @ separator in the UPI ID */
  const atIndex = upi.indexOf('@');

  /* If no @ found, just show first 3 chars + *** */
  if (atIndex === -1) {
    const visible = Math.min(3, upi.length);
    return `${upi.slice(0, visible)}***`;
  }

  /* Show first 3 chars of username + *** + full provider (@suffix) */
  const username = upi.slice(0, atIndex);
  const provider = upi.slice(atIndex); /* Includes @ */
  const visibleChars = Math.min(3, username.length);

  return `${username.slice(0, visibleChars)}***${provider}`;
};

/**
 * maskAddress — Masks a crypto wallet address.
 * Shows the first 6 and last 4 characters with ellipsis in between.
 * Crypto addresses are typically 26-42+ characters long.
 * 
 * @param {string} addr - The full wallet address
 * @returns {string} - Masked version (e.g., "0x1234...abcd")
 * 
 * Example:
 *   maskAddress("0x1234567890abcdef1234567890abcdef12345678")
 *     → "0x1234...5678"
 *   maskAddress("TRX1234567890123456789012345678901234")
 *     → "TRX123...1234"
 */
export const maskAddress = (addr) => {
  /* Guard: return placeholder if input is missing */
  if (!addr || typeof addr !== 'string') return '****...****';

  /* If address is short enough (10 or fewer chars), show as-is.
     No need to mask very short strings — they're already hard to exploit. */
  if (addr.length <= 10) return addr;

  /* Show first 6 + ellipsis + last 4 characters.
     This is the standard format used by wallets and block explorers. */
  const prefix = addr.slice(0, 6);
  const suffix = addr.slice(-4);

  return `${prefix}...${suffix}`;
};
