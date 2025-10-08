/**
 * Advanced URL compression utilities for the Pyszne order calculator
 * Implements binary packing, field mapping, and value compression for ultra-short URLs
 */

import type { ShareableData, ShareableDataType, ShareableIndividualData, ShareableGroupData } from './urlSharing';

// Advanced compression constants and mappings
const COMPRESSION_VERSION = 1;

// Field mappings for compression (single characters)
const FIELD_MAP = {
  // Individual data fields
  'products': 'p',
  'hasOrderDiscount': 'h',
  'deliveryFee': 'd',
  'serviceFee': 's',
  'totalPeople': 't',
  
  // Product fields
  'id': 'i',
  'name': 'n',
  'price': 'r',
  
  // Group data fields
  'people': 'e',
  
  // Person fields (same as product where applicable)
  // 'id': 'i', (reused)
  // 'name': 'n', (reused)
  // 'products': 'p', (reused)
  // 'hasOrderDiscount': 'h', (reused)
};

// Reverse mapping for decompression
const REVERSE_FIELD_MAP = Object.fromEntries(
  Object.entries(FIELD_MAP).map(([key, value]) => [value, key])
);

// Common values lookup table for further compression
const COMMON_VALUES = {
  // Common product names (Polish food items)
  'Pizza': 0,
  'Burger': 1,
  'Kebab': 2,
  'Sushi': 3,
  'Pasta': 4,
  'Salad': 5,
  'Drink': 6,
  'Water': 7,
  'Cola': 8,
  'Beer': 9,
  'Fries': 10,
  'Soup': 11,
  'Sandwich': 12,
  'Coffee': 13,
  'Tea': 14,
  'Juice': 15,
  // Add more as needed
};

const REVERSE_COMMON_VALUES = Object.fromEntries(
  Object.entries(COMMON_VALUES).map(([key, value]) => [value, key])
);

/**
 * Compress field names using single-character mapping
 */
function compressFieldNames(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(compressFieldNames);
  }
  
  if (obj && typeof obj === 'object') {
    const compressed: any = {};
    for (const [key, value] of Object.entries(obj)) {
      const compressedKey = FIELD_MAP[key as keyof typeof FIELD_MAP] || key;
      compressed[compressedKey] = compressFieldNames(value);
    }
    return compressed;
  }
  
  return obj;
}

/**
 * Decompress field names from single-character mapping
 */
function decompressFieldNames(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(decompressFieldNames);
  }
  
  if (obj && typeof obj === 'object') {
    const decompressed: any = {};
    for (const [key, value] of Object.entries(obj)) {
      const decompressedKey = REVERSE_FIELD_MAP[key] || key;
      decompressed[decompressedKey] = decompressFieldNames(value);
    }
    return decompressed;
  }
  
  return obj;
}

/**
 * Compress common string values using lookup table
 */
function compressCommonValues(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(compressCommonValues);
  }
  
  if (obj && typeof obj === 'object') {
    const compressed: any = {};
    for (const [key, value] of Object.entries(obj)) {
      if (key === 'n' && typeof value === 'string' && value in COMMON_VALUES) {
        // Compress common product/person names
        compressed[key] = `#${COMMON_VALUES[value as keyof typeof COMMON_VALUES]}`;
      } else {
        compressed[key] = compressCommonValues(value);
      }
    }
    return compressed;
  }
  
  return obj;
}

/**
 * Decompress common string values from lookup table
 */
function decompressCommonValues(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(decompressCommonValues);
  }
  
  if (obj && typeof obj === 'object') {
    const decompressed: any = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'string' && value.startsWith('#')) {
        // Decompress common values
        const index = parseInt(value.slice(1), 10);
        decompressed[key] = REVERSE_COMMON_VALUES[index] || value;
      } else {
        decompressed[key] = decompressCommonValues(value);
      }
    }
    return decompressed;
  }
  
  return obj;
}

/**
 * Pack numeric values more efficiently
 */
function packNumericValues(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(packNumericValues);
  }
  
  if (obj && typeof obj === 'object') {
    const packed: any = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'number') {
        // Pack prices and fees as integers (multiply by 100 to preserve cents)
        if (key === 'r' || key === 'd' || key === 's') {
          packed[key] = Math.round(value * 100);
        } else {
          packed[key] = value;
        }
      } else {
        packed[key] = packNumericValues(value);
      }
    }
    return packed;
  }
  
  return obj;
}

/**
 * Unpack numeric values
 */
function unpackNumericValues(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(unpackNumericValues);
  }
  
  if (obj && typeof obj === 'object') {
    const unpacked: any = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'number') {
        // Unpack prices and fees (divide by 100)
        if (key === 'r' || key === 'd' || key === 's') {
          unpacked[key] = value / 100;
        } else {
          unpacked[key] = value;
        }
      } else {
        unpacked[key] = unpackNumericValues(value);
      }
    }
    return unpacked;
  }
  
  return obj;
}

/**
 * Remove default values to minimize data size
 */
function removeDefaults(obj: any, type: ShareableDataType): any {
  if (type === 'individual') {
    const data = obj as any;
    const cleaned: any = {};
    
    // Only include non-default values
    if (data.p && data.p.length > 0) {
      cleaned.p = data.p.map((product: any) => {
        const cleanProduct: any = {};
        if (product.i !== undefined) cleanProduct.i = product.i;
        if (product.n && product.n !== '') cleanProduct.n = product.n;
        if (product.r && product.r !== 0) cleanProduct.r = product.r;
        return cleanProduct;
      }).filter((p: any) => Object.keys(p).length > 0);
    }
    
    if (data.h === true) cleaned.h = data.h; // Only include if true
    if (data.d && data.d !== 0) cleaned.d = data.d;
    if (data.s && data.s !== 0) cleaned.s = data.s;
    if (data.t && data.t !== 1) cleaned.t = data.t;
    
    return cleaned;
  } else {
    const data = obj as any;
    const cleaned: any = {};
    
    if (data.e && data.e.length > 0) {
      cleaned.e = data.e.map((person: any) => {
        const cleanPerson: any = {};
        if (person.i !== undefined) cleanPerson.i = person.i;
        if (person.n && person.n !== '') cleanPerson.n = person.n;
        if (person.h === true) cleanPerson.h = person.h; // Only include if true
        
        if (person.p && person.p.length > 0) {
          cleanPerson.p = person.p.map((product: any) => {
            const cleanProduct: any = {};
            if (product.i !== undefined) cleanProduct.i = product.i;
            if (product.n && product.n !== '') cleanProduct.n = product.n;
            if (product.r && product.r !== 0) cleanProduct.r = product.r;
            return cleanProduct;
          }).filter((p: any) => Object.keys(p).length > 0);
        }
        
        return cleanPerson;
      }).filter((p: any) => Object.keys(p).length > 0);
    }
    
    if (data.d && data.d !== 0) cleaned.d = data.d;
    if (data.s && data.s !== 0) cleaned.s = data.s;
    
    return cleaned;
  }
}

/**
 * Restore default values during decompression (with compressed field names)
 */
function restoreDefaultsCompressed(obj: any, type: ShareableDataType): any {
  if (type === 'individual') {
    const data = obj as any;
    return {
      p: (data.p || []).map((product: any) => ({
        i: product.i || 1,
        n: product.n || '',
        r: product.r || 0
      })),
      h: data.h || false,
      d: data.d || 0,
      s: data.s || 0,
      t: data.t || 1
    };
  } else {
    const data = obj as any;
    return {
      e: (data.e || []).map((person: any) => ({
        i: person.i || 1,
        n: person.n || '',
        h: person.h || false,
        p: (person.p || []).map((product: any) => ({
          i: product.i || 1,
          n: product.n || '',
          r: product.r || 0
        }))
      })),
      d: data.d || 0,
      s: data.s || 0
    };
  }
}

/**
 * Restore default values during decompression (legacy - with decompressed field names)
 */
function restoreDefaults(obj: any, type: ShareableDataType): any {
  if (type === 'individual') {
    const data = obj as any;
    return {
      products: (data.p || []).map((product: any) => ({
        id: product.i || 1,
        name: product.n || '',
        price: product.r || 0
      })),
      hasOrderDiscount: data.h || false,
      deliveryFee: data.d || 0,
      serviceFee: data.s || 0,
      totalPeople: data.t || 1
    };
  } else {
    const data = obj as any;
    return {
      people: (data.e || []).map((person: any) => ({
        id: person.i || 1,
        name: person.n || '',
        hasOrderDiscount: person.h || false,
        products: (person.p || []).map((product: any) => ({
          id: product.i || 1,
          name: product.n || '',
          price: product.r || 0
        }))
      })),
      deliveryFee: data.d || 0,
      serviceFee: data.s || 0
    };
  }
}



// URL-safe character set for compact encoding (Base64 URL-safe variant)
const COMPACT_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';

/**
 * Simple character substitution for more compact URLs
 * Replace common patterns in base36 with shorter equivalents
 */
export function compactEncode(base36String: string): string {
  try {
    // Simple character mapping to use more of the URL-safe character space
    let result = base36String;
    
    // Replace common patterns with shorter equivalents
    result = result.replace(/00/g, '-');  // Replace '00' with '-'
    result = result.replace(/11/g, '_');  // Replace '11' with '_'
    
    // Use uppercase letters for some lowercase letters to save space
    result = result.replace(/aa/g, 'A');
    result = result.replace(/bb/g, 'B');
    result = result.replace(/cc/g, 'C');
    result = result.replace(/dd/g, 'D');
    result = result.replace(/ee/g, 'E');
    result = result.replace(/ff/g, 'F');
    result = result.replace(/gg/g, 'G');
    result = result.replace(/hh/g, 'H');
    result = result.replace(/ii/g, 'I');
    result = result.replace(/jj/g, 'J');
    result = result.replace(/kk/g, 'K');
    result = result.replace(/ll/g, 'L');
    result = result.replace(/mm/g, 'M');
    result = result.replace(/nn/g, 'N');
    result = result.replace(/oo/g, 'O');
    result = result.replace(/pp/g, 'P');
    result = result.replace(/qq/g, 'Q');
    result = result.replace(/rr/g, 'R');
    result = result.replace(/ss/g, 'S');
    result = result.replace(/tt/g, 'T');
    result = result.replace(/uu/g, 'U');
    result = result.replace(/vv/g, 'V');
    result = result.replace(/ww/g, 'W');
    result = result.replace(/xx/g, 'X');
    result = result.replace(/yy/g, 'Y');
    result = result.replace(/zz/g, 'Z');
    
    return result;
  } catch (error) {
    console.error('Compact encoding failed:', error);
    throw error;
  }
}

/**
 * Decode compact-encoded string back to base36
 */
export function compactDecode(compactString: string): string {
  try {
    let result = compactString;
    
    // Reverse the character mappings
    result = result.replace(/Z/g, 'zz');
    result = result.replace(/Y/g, 'yy');
    result = result.replace(/X/g, 'xx');
    result = result.replace(/W/g, 'ww');
    result = result.replace(/V/g, 'vv');
    result = result.replace(/U/g, 'uu');
    result = result.replace(/T/g, 'tt');
    result = result.replace(/S/g, 'ss');
    result = result.replace(/R/g, 'rr');
    result = result.replace(/Q/g, 'qq');
    result = result.replace(/P/g, 'pp');
    result = result.replace(/O/g, 'oo');
    result = result.replace(/N/g, 'nn');
    result = result.replace(/M/g, 'mm');
    result = result.replace(/L/g, 'll');
    result = result.replace(/K/g, 'kk');
    result = result.replace(/J/g, 'jj');
    result = result.replace(/I/g, 'ii');
    result = result.replace(/H/g, 'hh');
    result = result.replace(/G/g, 'gg');
    result = result.replace(/F/g, 'ff');
    result = result.replace(/E/g, 'ee');
    result = result.replace(/D/g, 'dd');
    result = result.replace(/C/g, 'cc');
    result = result.replace(/B/g, 'bb');
    result = result.replace(/A/g, 'aa');
    
    // Restore common patterns
    result = result.replace(/_/g, '11');  // Restore '11' from '_'
    result = result.replace(/-/g, '00');  // Restore '00' from '-'
    
    return result;
  } catch (error) {
    console.error('Compact decoding failed:', error);
    throw error;
  }
}

/**
 * Enhanced compression pipeline with compact encoding
 * Process: Data → Compression → Base36 → Compact Encoding
 */
export function compressDataUltraShort(data: ShareableData, type: ShareableDataType): string {
  try {
    // Step 1: Compress field names
    let compressed = compressFieldNames(data);
    
    // Step 2: Compress common values
    compressed = compressCommonValues(compressed);
    
    // Step 3: Pack numeric values
    compressed = packNumericValues(compressed);
    
    // Step 4: Remove default values
    compressed = removeDefaults(compressed, type);
    
    // Step 5: Create compressed object with version and type
    const compressedObj = {
      v: COMPRESSION_VERSION,
      t: type === 'individual' ? 'i' : 'g',
      d: compressed
    };
    
    // Step 6: JSON stringify with minimal spacing
    const jsonString = JSON.stringify(compressedObj);
    
    // Step 7: Use base36 encoding for shorter URLs (instead of base64)
    const bytes = new TextEncoder().encode(jsonString);
    let base36Result = '';
    for (let i = 0; i < bytes.length; i++) {
      base36Result += bytes[i].toString(36).padStart(2, '0');
    }
    
    // Step 8: Apply compact encoding for more efficient representation
    const compactCompressed = compactEncode(base36Result);
    
    // Only use compact encoding if it's actually shorter
    if (compactCompressed.length < base36Result.length) {
      return compactCompressed;
    }
    
    return base36Result;
  } catch (error) {
    console.error('Ultra-short compression failed:', error);
    throw error;
  }
}

/**
 * Enhanced decompression pipeline with compact decoding
 * Reverse process: Compact Decode → Base36 → Decompression → Data
 */
export function decompressDataUltraShort(compressedString: string): { type: ShareableDataType; data: ShareableData } | null {
  try {
    // Try compact decompression first
    let base36Compressed: string;
    
    if (isCompactEncoded(compressedString)) {
      try {
        base36Compressed = compactDecode(compressedString);
      } catch {
        // If compact decompression fails, assume it's already base36
        base36Compressed = compressedString;
      }
    } else {
      base36Compressed = compressedString;
    }
    
    // Step 1: Decode from base36
    const bytes = new Uint8Array(base36Compressed.length / 2);
    for (let i = 0; i < base36Compressed.length; i += 2) {
      bytes[i / 2] = parseInt(base36Compressed.substr(i, 2), 36);
    }
    const jsonString = new TextDecoder().decode(bytes);
    
    // Step 2: Parse JSON
    const compressedObj = JSON.parse(jsonString);
    
    // Step 3: Check version compatibility
    if (compressedObj.v !== COMPRESSION_VERSION) {
      console.warn('Unsupported compression version:', compressedObj.v);
      return null;
    }
    
    // Step 4: Determine type
    const type: ShareableDataType = compressedObj.t === 'i' ? 'individual' : 'group';
    
    // Step 5: Start with compressed data (keep field names compressed for now)
    let decompressed = compressedObj.d;
    
    // Step 6: Restore defaults (with compressed field names)
    decompressed = restoreDefaultsCompressed(decompressed, type);
    
    // Step 7: Unpack numeric values (with compressed field names)
    decompressed = unpackNumericValues(decompressed);
    
    // Step 8: Decompress common values (with compressed field names)
    decompressed = decompressCommonValues(decompressed);
    
    // Step 9: Decompress field names (final step)
    decompressed = decompressFieldNames(decompressed);
    
    return { type, data: decompressed };
  } catch (error) {
    console.error('Ultra-short decompression failed:', error);
    return null;
  }
}

/**
 * Detect if a string uses compact encoding
 * Compact encoded strings contain uppercase letters, hyphens, or underscores
 */
export function isCompactEncoded(compressedString: string): boolean {
  // Compact encoding uses uppercase letters, hyphens, or underscores
  return (/[A-Z\-_]/.test(compressedString) && /^[0-9A-Za-z\-_]+$/.test(compressedString));
}

/**
 * Smart decompression with backward compatibility
 * Automatically detects format and uses appropriate decompression method
 */
export function smartDecompressData(compressedString: string): { type: ShareableDataType; data: ShareableData } | null {
  try {
    const result = decompressDataUltraShort(compressedString);
    if (result) {
      return result;
    }
  } catch (error) {
    console.warn('Ultra-short decompression failed:', error);
  }
  
  return null;
}

/**
 * Test ultra-short compression with sample data
 */
export function testUltraCompression(): void {
  console.log('=== Ultra-Short URL Compression Test ===');
  
  // Test individual data
  const individualData: ShareableIndividualData = {
    products: [
      { id: 1, name: 'Pizza', price: 25.50 },
      { id: 2, name: 'Drink', price: 8.00 }
    ],
    hasOrderDiscount: true,
    deliveryFee: 5.00,
    serviceFee: 2.50,
    totalPeople: 2
  };
  
  // Calculate original size (legacy method)
  const originalJson = JSON.stringify({ type: 'individual', data: individualData });
  const originalEncoded = btoa(encodeURIComponent(originalJson));
  const originalSize = originalEncoded.length;
  
  // Calculate ultra compressed size
  const ultraCompressed = compressDataUltraShort(individualData, 'individual');
  const ultraCompressedSize = ultraCompressed.length;
  
  const ultraSavings = ((originalSize - ultraCompressedSize) / originalSize) * 100;
  
  console.log('Individual Calculator:');
  console.log(`  Original size: ${originalSize} chars`);
  console.log(`  Ultra compressed: ${ultraCompressedSize} chars (${ultraSavings.toFixed(1)}% savings)`);
  
  // Test round-trip compression
  console.log('\n=== Ultra-Short Round-trip Test ===');
  try {
    const decompressed = decompressDataUltraShort(ultraCompressed);
    
    if (decompressed && JSON.stringify(decompressed.data) === JSON.stringify(individualData)) {
      console.log('✅ Ultra-short round-trip compression successful');
      console.log(`✅ Ultra-compressed URL length: ${ultraCompressed.length} characters`);
    } else {
      console.log('❌ Ultra-short round-trip compression failed');
      console.log('Original:', individualData);
      console.log('Decompressed:', decompressed?.data);
    }
  } catch (error) {
    console.log('❌ Ultra-short round-trip compression error:', error);
  }
}