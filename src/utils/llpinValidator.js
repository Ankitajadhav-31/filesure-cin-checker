export function validateLLPIN(value) {
  const llpin = value.trim().toUpperCase()

  if (!/^[A-Z]{3}-[0-9]{4}$/.test(llpin)) {
    return {
      valid: false,
      type: "LLPIN",
      error: "Invalid LLPIN format. Expected 3 letters, a hyphen and 4 digits. Example: AAA-1234."
    }
  }

  return {
    valid: true,
    type: "LLPIN",
    llpin
  }
}
