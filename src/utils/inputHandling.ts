/**
 * Input handling utilities for supporting comma as decimal separator
 */

/**
 * Handles keyboard input for number fields, converting comma to period
 * @param event - The keyboard event
 * @param currentValue - The current input value
 * @returns The processed value or null if no change needed
 */
export function handleNumberKeyDown(
  event: React.KeyboardEvent<HTMLInputElement>,
  currentValue: string
): string | null {
  // Only handle comma key press
  if (event.key !== ',') {
    return null;
  }

  // Prevent default comma behavior
  event.preventDefault();

  // Get cursor position
  const input = event.target as HTMLInputElement;
  const cursorPosition = input.selectionStart || 0;

  // Check if there's already a decimal separator (period) in the value
  if (currentValue.includes('.')) {
    // If there's already a period, don't add another decimal separator
    return null;
  }

  // Insert period at cursor position
  const newValue = 
    currentValue.slice(0, cursorPosition) + 
    '.' + 
    currentValue.slice(cursorPosition);

  // Set cursor position after the inserted period
  setTimeout(() => {
    input.setSelectionRange(cursorPosition + 1, cursorPosition + 1);
  }, 0);

  return newValue;
}

/**
 * Normalizes input value by converting comma to period for consistent parsing
 * @param value - The input value that might contain comma
 * @returns The normalized value with period as decimal separator
 */
export function normalizeDecimalInput(value: string): string {
  return value.replace(',', '.');
}

/**
 * Validates that a string represents a valid positive number
 * @param value - The string to validate
 * @returns True if the value is a valid positive number
 */
export function isValidPositiveNumber(value: string): boolean {
  if (!value || value.trim() === '') return true; // Empty is valid (will be 0)
  
  const normalizedValue = normalizeDecimalInput(value);
  const num = parseFloat(normalizedValue);
  
  return !isNaN(num) && num >= 0;
}

/**
 * Safely parses a string to a positive number, handling comma decimal separator
 * @param value - The string to parse
 * @param defaultValue - The default value if parsing fails (default: 0)
 * @returns The parsed number or default value
 */
export function parsePositiveNumber(value: string, defaultValue: number = 0): number {
  if (!value || value.trim() === '') return defaultValue;
  
  const normalizedValue = normalizeDecimalInput(value);
  const num = parseFloat(normalizedValue);
  
  return isNaN(num) ? defaultValue : Math.max(0, num);
}

/**
 * Safely parses a string to a positive integer, handling comma decimal separator
 * @param value - The string to parse
 * @param defaultValue - The default value if parsing fails (default: 1)
 * @returns The parsed integer or default value
 */
export function parsePositiveInteger(value: string, defaultValue: number = 1): number {
  if (!value || value.trim() === '') return defaultValue;
  
  const normalizedValue = normalizeDecimalInput(value);
  const num = parseInt(normalizedValue);
  
  return isNaN(num) ? defaultValue : Math.max(1, num);
}

/**
 * Currency Input System - Right-to-Left Entry
 * Handles currency input with automatic decimal formatting
 */

/**
 * Formats cents as currency display (X.XX format)
 * @param cents - The value in cents (e.g., 1234 = 12.34)
 * @returns Formatted currency string
 */
export function formatCurrencyDisplay(cents: number): string {
  if (cents < 0) cents = 0;
  const wholePart = Math.floor(cents / 100);
  const centsPart = cents % 100;
  return `${wholePart}.${centsPart.toString().padStart(2, '0')}`;
}

/**
 * Handles currency key press with right-to-left digit entry
 * @param currentCents - Current value in cents
 * @param key - The pressed key
 * @returns New value in cents, or null if key should be ignored
 */
export function handleCurrencyKeyPress(currentCents: number, key: string): number | null {
  // Handle backspace - remove rightmost digit
  if (key === 'Backspace') {
    return Math.floor(currentCents / 10);
  }
  
  // Only allow digits 0-9
  if (!/^[0-9]$/.test(key)) {
    return null;
  }
  
  const digit = parseInt(key);
  const newCents = (currentCents * 10) + digit;
  
  // Prevent overflow (max 999999.99 PLN = 99999999 cents)
  if (newCents > 99999999) {
    return currentCents;
  }
  
  return newCents;
}

/**
 * Parses currency display value to cents
 * @param displayValue - The display value (e.g., "12.34")
 * @returns Value in cents
 */
export function parseCurrencyInput(displayValue: string): number {
  if (!displayValue || displayValue.trim() === '') return 0;
  
  const normalizedValue = normalizeDecimalInput(displayValue);
  const num = parseFloat(normalizedValue);
  
  if (isNaN(num) || num < 0) return 0;
  
  // Convert to cents and round to avoid floating point issues
  return Math.round(num * 100);
}

/**
 * Converts cents to decimal number for calculations
 * @param cents - Value in cents
 * @returns Decimal number
 */
export function centsToDecimal(cents: number): number {
  return cents / 100;
}

/**
 * Converts decimal number to cents
 * @param decimal - Decimal number
 * @returns Value in cents
 */
export function decimalToCents(decimal: number): number {
  return Math.round(decimal * 100);
}