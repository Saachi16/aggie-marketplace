// Lightweight polyfill for environments where `structuredClone` is not available.
// Vite's dist code calls `structuredClone` for cloning RegExp objects.
// This polyfill implements a minimal, safe version that supports RegExp and
// falls back to a JSON-based deep clone for plain objects.

if (typeof globalThis.structuredClone === "undefined") {
  globalThis.structuredClone = (value) => {
    // Handle RegExp specifically since Vite may clone RegExp instances.
    if (value instanceof RegExp) {
      return new RegExp(value.source, value.flags);
    }

    // Dates
    if (value instanceof Date) {
      return new Date(value.getTime());
    }

    // Fallback: attempt a JSON round-trip for plain objects/primitives.
    // This loses functions, undefined, symbols, and non-JSON types, but
    // Vite only calls structuredClone here for RegExp in our observed stack.
    try {
      return JSON.parse(JSON.stringify(value));
    } catch (e) {
      // As a last resort, return the original value (non-ideal but safe).
      return value;
    }
  };
}
