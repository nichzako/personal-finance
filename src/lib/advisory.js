// =============================================================
// Automated Financial Advisory System
// Generates contextual advice in Thai based on the user's
// financial health metrics (DTI, debt types, cash flow).
// =============================================================

/**
 * @typedef {Object} Advice
 * @property {string} type - Advice category: "dti" | "high-interest" | "cashflow" | "general"
 * @property {"danger" | "warning" | "success" | "info"} severity
 * @property {string} title - Short title in Thai
 * @property {string} message - Detailed advice in Thai
 * @property {string} icon - Emoji icon for the advice card
 */

/**
 * Generate personalized financial advisory messages based on
 * the user's DTI ratio, debt portfolio, and net cash flow.
 *
 * Logic:
 *   1. DTI >= 50%   → Critical warning + debt consolidation advice
 *   2. DTI 36-49%   → Caution + spending reduction advice
 *   3. DTI < 36%    → Positive reinforcement
 *   4. Any debt with APR > 15% → Debt Avalanche strategy
 *   5. Positive cash flow + low DTI → Investment/emergency fund advice
 *
 * @param {number} dti - Debt-to-Income ratio (%)
 * @param {Array<{name: string, type: string, annualRate: number, principal: number}>} debts
 * @param {number} netCashFlow - Monthly net cash flow
 * @returns {Advice[]} Array of advisory messages
 */
function generateAdvisory(dti, debts, netCashFlow) {
  /** @type {Advice[]} */
  const advices = [];

  // =========================================================
  // Rule 1: DTI-based advice
  // =========================================================
  if (dti >= 50) {
    advices.push({
      type: "dti",
      severity: "danger",
      title: "⚠️ ภาระหนี้สูงวิกฤต",
      icon: "🚨",
      message:
        `สถานะภาระหนี้ของคุณอยู่ในระดับเสี่ยง (DTI ${dti.toFixed(1)}% เกิน 50% ของรายได้) ` +
        `แนะนำให้งดการสร้างหนี้ใหม่ทุกชนิด และพิจารณาการทำ Debt Consolidation (รวมหนี้) ` +
        `เพื่อลดอัตราดอกเบี้ยโดยรวม รวมถึงหาทางเพิ่มรายได้เสริมเพื่อลดสัดส่วน DTI ลง`,
    });
  } else if (dti >= 36) {
    advices.push({
      type: "dti",
      severity: "warning",
      title: "⚡ ภาระหนี้เริ่มตึงตัว",
      icon: "⚡",
      message:
        `สัดส่วนหนี้ต่อรายได้ของคุณอยู่ที่ ${dti.toFixed(1)}% ซึ่งเริ่มสูงกว่าเกณฑ์ที่แนะนำ (36%) ` +
        `ควรระมัดระวังการก่อหนี้เพิ่ม ลดค่าใช้จ่ายที่ไม่จำเป็น และพยายามเพิ่มยอดผ่อนชำระ ` +
        `ให้มากกว่าขั้นต่ำเพื่อลดเงินต้นให้เร็วขึ้น`,
    });
  } else if (dti > 0) {
    advices.push({
      type: "dti",
      severity: "success",
      title: "✅ สัดส่วนหนี้อยู่ในเกณฑ์ดี",
      icon: "✅",
      message:
        `สัดส่วนหนี้ต่อรายได้อยู่ที่ ${dti.toFixed(1)}% ซึ่งต่ำกว่า 36% ถือว่าจัดการได้ดี ` +
        `ยังมีพื้นที่ทางการเงินสำหรับการออมและการลงทุนเพิ่มเติม`,
    });
  }

  // =========================================================
  // Rule 2: High-interest debt detection (APR > 15%)
  // Uses Debt Avalanche strategy — target highest rate first
  // =========================================================
  const highInterestDebts = debts
    .filter((d) => d.annualRate > 15)
    .sort((a, b) => b.annualRate - a.annualRate);

  if (highInterestDebts.length > 0) {
    const worst = highInterestDebts[0];
    advices.push({
      type: "high-interest",
      severity: "warning",
      title: "🔥 มีหนี้ดอกเบี้ยสูง",
      icon: "🔥",
      message:
        `คุณมีหนี้ที่ดอกเบี้ยสูงมาก${highInterestDebts.length > 1 ? ` จำนวน ${highInterestDebts.length} รายการ` : ""} ` +
        `แนะนำให้ใช้กลยุทธ์ Debt Avalanche โดยโฟกัสการนำเงินสดส่วนเกินไปโปะหนี้ ` +
        `"${worst.name}" (ดอกเบี้ย ${worst.annualRate}% ต่อปี) ก่อนเป็นอันดับแรก ` +
        `เพื่อลดการเสียดอกเบี้ยให้รวดเร็วที่สุด`,
    });
  }

  // =========================================================
  // Rule 3: Positive cash flow + low DTI → savings/investment
  // =========================================================
  if (netCashFlow > 0 && dti < 36) {
    advices.push({
      type: "cashflow",
      severity: "success",
      title: "💰 สภาพคล่องดีเยี่ยม",
      icon: "💰",
      message:
        `สภาพคล่องของคุณอยู่ในเกณฑ์เยี่ยม! คุณมีกระแสเงินสดเหลือ ` +
        `${new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB" }).format(netCashFlow)} ต่อเดือน ` +
        `แนะนำให้แบ่งเงินสดส่วนเกินนี้ไปสร้างกองทุนสำรองฉุกเฉิน (Emergency Fund) ` +
        `ให้ครอบคลุมค่าใช้จ่าย 6 เดือน หรือเริ่มนำไปลงทุนตามความเสี่ยงที่รับได้`,
    });
  } else if (netCashFlow < 0) {
    advices.push({
      type: "cashflow",
      severity: "danger",
      title: "📉 กระแสเงินสดติดลบ",
      icon: "📉",
      message:
        `คุณมีรายจ่ายมากกว่ารายได้ ` +
        `${new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB" }).format(Math.abs(netCashFlow))} ต่อเดือน ` +
        `สถานการณ์นี้ไม่ยั่งยืนในระยะยาว ต้องลดค่าใช้จ่ายหรือเพิ่มรายได้โดยเร็ว ` +
        `พิจารณาเจรจาปรับโครงสร้างหนี้กับสถาบันการเงิน`,
    });
  }

  // =========================================================
  // Rule 4: No debts at all — congratulations!
  // =========================================================
  if (debts.length === 0) {
    advices.push({
      type: "general",
      severity: "success",
      title: "🎉 ปลอดหนี้",
      icon: "🎉",
      message:
        `ยินดีด้วย! คุณไม่มีภาระหนี้สิน สามารถโฟกัสที่การออมและการลงทุน ` +
        `เพื่อสร้างความมั่งคั่งในระยะยาวได้เต็มที่`,
    });
  }

  return advices;
}

module.exports = { generateAdvisory };
