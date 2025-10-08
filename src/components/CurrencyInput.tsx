import React, { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { 
  formatCurrencyDisplay, 
  handleCurrencyKeyPress, 
  parseCurrencyInput, 
  centsToDecimal,
  decimalToCents 
} from '@/utils/inputHandling';

interface CurrencyInputProps {
  id?: string;
  placeholder?: string;
  value: number; // Decimal value (e.g., 12.34)
  onChange: (value: number) => void; // Callback with decimal value
  className?: string;
  disabled?: boolean;
  'aria-label'?: string;
}

export function CurrencyInput({ 
  id, 
  placeholder = "0.00", 
  value, 
  onChange, 
  className,
  disabled,
  'aria-label': ariaLabel
}: CurrencyInputProps) {
  const [cents, setCents] = useState(() => decimalToCents(value));
  const [displayValue, setDisplayValue] = useState(() => formatCurrencyDisplay(decimalToCents(value)));
  const inputRef = useRef<HTMLInputElement>(null);

  // Update internal state when external value changes
  useEffect(() => {
    const newCents = decimalToCents(value);
    setCents(newCents);
    setDisplayValue(formatCurrencyDisplay(newCents));
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Allow navigation keys
    if (['Tab', 'Shift', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
      return;
    }

    // Prevent default for all other keys
    e.preventDefault();

    const newCents = handleCurrencyKeyPress(cents, e.key);
    
    if (newCents !== null) {
      setCents(newCents);
      const newDisplayValue = formatCurrencyDisplay(newCents);
      setDisplayValue(newDisplayValue);
      
      // Call onChange with decimal value
      onChange(centsToDecimal(newCents));
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    // Select all text on focus for easy replacement
    e.target.select();
  };

  const handleBlur = () => {
    // Ensure display is properly formatted on blur
    setDisplayValue(formatCurrencyDisplay(cents));
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    
    const pastedText = e.clipboardData.getData('text');
    const pastedCents = parseCurrencyInput(pastedText);
    
    if (pastedCents >= 0) {
      setCents(pastedCents);
      setDisplayValue(formatCurrencyDisplay(pastedCents));
      onChange(centsToDecimal(pastedCents));
    }
  };

  // Prevent onChange from firing on manual input changes
  const handleChange = () => {
    // This is intentionally empty - we handle all changes through keyDown
  };

  return (
    <Input
      ref={inputRef}
      id={id}
      type="text"
      inputMode="numeric"
      placeholder={placeholder}
      value={displayValue}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onPaste={handlePaste}
      className={`text-right ${className || ''}`}
      disabled={disabled}
      aria-label={ariaLabel}
      autoComplete="off"
    />
  );
}

export default CurrencyInput;