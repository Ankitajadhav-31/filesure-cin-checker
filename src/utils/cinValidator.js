const STATE_NAMES = {
  AN: "Andaman and Nicobar Islands",
  AP: "Andhra Pradesh",
  AR: "Arunachal Pradesh",
  AS: "Assam",
  BR: "Bihar",
  CH: "Chandigarh",
  CG: "Chhattisgarh",
  DD: "Daman and Diu",
  DL: "Delhi",
  DN: "Dadra and Nagar Haveli",
  GA: "Goa",
  GJ: "Gujarat",
  HP: "Himachal Pradesh",
  HR: "Haryana",
  JH: "Jharkhand",
  JK: "Jammu and Kashmir",
  KA: "Karnataka",
  KL: "Kerala",
  LA: "Ladakh",
  LD: "Lakshadweep",
  MH: "Maharashtra",
  ML: "Meghalaya",
  MN: "Manipur",
  MP: "Madhya Pradesh",
  MZ: "Mizoram",
  NL: "Nagaland",
  OD: "Odisha",
  PB: "Punjab",
  PY: "Puducherry",
  RJ: "Rajasthan",
  SK: "Sikkim",
  TN: "Tamil Nadu",
  TR: "Tripura",
  TS: "Telangana",
  UK: "Uttarakhand",
  UP: "Uttar Pradesh",
  WB: "West Bengal"
}

const COMPANY_TYPES = {
  GOI: "Union Government Company",
  SGC: "State Government Company",
  PLC: "Public Limited Company",
  PTC: "Private Limited Company",
  FLC: "Foreign Public Company",
  FTC: "Foreign Private Company",
  ULL: "Unlimited Liability Public Company",
  ULT: "Unlimited Liability Private Company",
  GAP: "Guarantee and Association Public Company",
  GAT: "Guarantee and Association Private Company",
  NPL: "Section 8 / Non-Profit Company",
  OPC: "One Person Company"
}

export function validateCIN(value) {
  const cin = value.trim().toUpperCase()

  if (cin.length !== 21) {
    return {
      valid: false,
      type: "CIN",
      error: `CIN must contain exactly 21 characters. Found ${cin.length}.`
    }
  }

  if (!/^[LU]/.test(cin)) {
    return {
      valid: false,
      type: "CIN",
      error: "First character must be L (Listed) or U (Unlisted)."
    }
  }

  if (!/^[0-9]{5}$/.test(cin.slice(1, 6))) {
    return {
      valid: false,
      type: "CIN",
      error: "Industry code must contain exactly 5 digits."
    }
  }

  const stateCode = cin.slice(6, 8)

  if (!STATE_NAMES[stateCode]) {
    return {
      valid: false,
      type: "CIN",
      error: `Unrecognized state code: ${stateCode}.`
    }
  }

  const year = Number(cin.slice(8, 12))

  if (year < 1857 || year > new Date().getFullYear()) {
    return {
      valid: false,
      type: "CIN",
      error: "Incorporation year is outside the accepted range."
    }
  }

  const companyCode = cin.slice(12, 15)

  if (!/^[A-Z]{3}$/.test(companyCode)) {
    return {
      valid: false,
      type: "CIN",
      error: "Company type code must contain 3 letters."
    }
  }

  if (!COMPANY_TYPES[companyCode]) {
    return {
      valid: false,
      type: "CIN",
      error: `Unrecognized company type code: ${companyCode}.`
    }
  }

  if (!/^[0-9]{6}$/.test(cin.slice(15, 21))) {
    return {
      valid: false,
      type: "CIN",
      error: "Registration number must contain exactly 6 digits."
    }
  }

  return {
    valid: true,
    type: "CIN",
    cin,
    listingStatus: cin[0] === "L" ? "Listed" : "Unlisted",
    industryCode: cin.slice(1, 6),
    state: STATE_NAMES[stateCode],
    year,
    companyType: COMPANY_TYPES[companyCode],
    registrationNumber: cin.slice(15, 21)
  }
}
