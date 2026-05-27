// =============================================================
// Financial Calculation Engine
// Contains all core financial math functions used throughout
// the application. Each function includes JSDoc documentation
// and the mathematical formula it implements.
// =============================================================

/**
 * Calculate interest for a period using the reducing balance method.
 *
 * Formula: I = P × (R / 100) × (D / 365)
 *
 * @param {number} principal - Outstanding principal (P)
 * @param {number} annualRate - Annual interest rate in percent (R), e.g. 18 for 18%
 * @param {number} days - Number of days in the period (D)
 * @returns {number} Interest amount for the period
 */
function calcInterest(principal, annualRate, days) {
  if (principal <= 0 || annualRate <= 0 || days <= 0) return 0;
  // I = P × (R / 100) × (D / 365)
  return principal * (annualRate / 100) * (days / 365);
}

/**
 * Calculate Equated Monthly Installment (EMI).
 *
 * Formula: A = P × [ r(1+r)^n ] / [ (1+r)^n - 1 ]
 * where r = monthly interest rate = R / 12 / 100
 *
 * @param {number} principal - Loan principal (P)
 * @param {number} annualRate - Annual interest rate in percent (R)
 * @param {number} totalMonths - Total number of monthly installments (n)
 * @returns {number} Monthly installment amount (A)
 */
function calcEMI(principal, annualRate, totalMonths) {
  if (principal <= 0 || totalMonths <= 0) return 0;

  // If interest rate is 0, simply divide principal by months
  if (annualRate <= 0) return principal / totalMonths;

  // r = monthly interest rate as decimal
  const r = annualRate / 12 / 100;

  // (1 + r)^n
  const compoundFactor = Math.pow(1 + r, totalMonths);

  // A = P × [ r × (1+r)^n ] / [ (1+r)^n - 1 ]
  const emi = principal * (r * compoundFactor) / (compoundFactor - 1);

  return emi;
}

/**
 * Calculate Debt-to-Income Ratio (DTI).
 *
 * Formula: DTI = (Total Monthly Debt Payments / Total Monthly Income) × 100
 *
 * @param {number} totalMonthlyDebt - Sum of all monthly debt obligations
 * @param {number} totalMonthlyIncome - Sum of all monthly income (gross)
 * @returns {number} DTI as a percentage (0-100+)
 */
function calcDTI(totalMonthlyDebt, totalMonthlyIncome) {
  if (totalMonthlyIncome <= 0) return totalMonthlyDebt > 0 ? 100 : 0;
  return (totalMonthlyDebt / totalMonthlyIncome) * 100;
}

/**
 * Calculate Net Cash Flow.
 *
 * Formula: Net Cash Flow = Total Monthly Income - Total Monthly Debt Payments
 *
 * @param {number} totalMonthlyIncome - Total monthly income (net)
 * @param {number} totalMonthlyDebt - Total monthly debt obligations
 * @returns {number} Net cash flow (positive = surplus, negative = deficit)
 */
function calcNetCashFlow(totalMonthlyIncome, totalMonthlyDebt) {
  return totalMonthlyIncome - totalMonthlyDebt;
}

/**
 * Normalize an amount to its monthly equivalent based on frequency.
 *
 * @param {number} amount - The original amount
 * @param {string} frequency - "monthly" | "yearly" | "one-time"
 * @returns {number} Monthly equivalent amount
 */
function normalizeToMonthly(amount, frequency) {
  switch (frequency) {
    case "monthly":
      return amount;
    case "yearly":
      // Spread annual amount across 12 months
      return amount / 12;
    case "one-time":
      // One-time income spread across 12 months for averaging
      return amount / 12;
    default:
      return amount;
  }
}

/**
 * Calculate net income after tax deduction.
 *
 * @param {number} grossAmount - Gross income amount
 * @param {number} taxDeductionPercent - Tax deduction percentage (0-100)
 * @returns {number} Net income after deduction
 */
function calcNetIncome(grossAmount, taxDeductionPercent) {
  if (taxDeductionPercent <= 0) return grossAmount;
  return grossAmount * (1 - taxDeductionPercent / 100);
}

/**
 * Get DTI health status with traffic-light coloring.
 *
 * Thresholds:
 *   - DTI < 36%  → Green  (Healthy / Manageable)
 *   - DTI 36-49% → Yellow (Caution / Stretched)
 *   - DTI >= 50% → Red    (Critical / High Risk)
 *
 * @param {number} dti - DTI ratio as percentage
 * @returns {{ color: string, label: string, labelTh: string, level: string }}
 */
function getDTIStatus(dti) {
  if (dti < 36) {
    return {
      color: "#10b981", // emerald-500
      label: "Healthy",
      labelTh: "สุขภาพดี",
      level: "good",
    };
  } else if (dti < 50) {
    return {
      color: "#f59e0b", // amber-500
      label: "Caution",
      labelTh: "เฝ้าระวัง",
      level: "warning",
    };
  } else {
    return {
      color: "#ef4444", // red-500
      label: "Critical",
      labelTh: "วิกฤต",
      level: "danger",
    };
  }
}

/**
 * Calculate monthly interest for a debt (30-day period).
 *
 * @param {number} principal - Outstanding principal
 * @param {number} annualRate - Annual interest rate in %
 * @returns {number} Monthly interest (using 30 days)
 */
function calcMonthlyInterest(principal, annualRate) {
  return calcInterest(principal, annualRate, 30);
}

/**
 * Format a number as Thai Baht currency string.
 *
 * @param {number} amount - The amount to format
 * @returns {string} Formatted string, e.g. "฿1,234,567.89"
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format a number as percentage string.
 *
 * @param {number} value - The percentage value
 * @param {number} [decimals=1] - Decimal places
 * @returns {string} Formatted string, e.g. "45.2%"
 */
function formatPercent(value, decimals = 1) {
  return `${value.toFixed(decimals)}%`;
}

module.exports = {
  calcInterest,
  calcEMI,
  calcDTI,
  calcNetCashFlow,
  normalizeToMonthly,
  calcNetIncome,
  getDTIStatus,
  calcMonthlyInterest,
  formatCurrency,
  formatPercent,
};
