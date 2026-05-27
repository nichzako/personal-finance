// =============================================================
// Debt Management Page
// Add, edit, delete debts with interest/EMI calculations
// =============================================================

"use client";

import { useState, useEffect, useCallback } from "react";

// Debt type options in Thai
const DEBT_TYPES = [
  { value: "credit-card", label: "💳 บัตรเครดิต" },
  { value: "personal-loan", label: "🏦 สินเชื่อส่วนบุคคล" },
  { value: "car-loan", label: "🚗 สินเชื่อรถยนต์" },
  { value: "mortgage", label: "🏠 สินเชื่อที่อยู่อาศัย" },
];

const getTypeLabel = (val) =>
  DEBT_TYPES.find((t) => t.value === val)?.label || val;

function formatBaht(amount) {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: 2,
  }).format(amount);
}

/**
 * Calculate monthly interest: I = P × (R/100) × (30/365)
 */
function calcMonthlyInterest(principal, annualRate) {
  if (principal <= 0 || annualRate <= 0) return 0;
  return principal * (annualRate / 100) * (30 / 365);
}

/**
 * Calculate EMI: A = P × [r(1+r)^n] / [(1+r)^n - 1]
 */
function calcEMI(principal, annualRate, totalMonths) {
  if (principal <= 0 || totalMonths <= 0) return 0;
  if (annualRate <= 0) return principal / totalMonths;
  const r = annualRate / 12 / 100;
  const factor = Math.pow(1 + r, totalMonths);
  return principal * (r * factor) / (factor - 1);
}

const emptyForm = {
  name: "",
  type: "credit-card",
  principal: "",
  annualRate: "",
  minMonthlyPayment: "",
  termMonths: "",
};

export default function DebtsPage() {
  const [debts, setDebts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch debts
  const fetchDebts = useCallback(async () => {
    try {
      const res = await fetch("/api/debts");
      if (res.ok) {
        setDebts(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDebts();
  }, [fetchDebts]);

  const openAdd = () => {
    setForm({ ...emptyForm });
    setEditId(null);
    setError("");
    setShowModal(true);
  };

  const openEdit = (debt) => {
    setForm({
      name: debt.name,
      type: debt.type,
      principal: debt.principal.toString(),
      annualRate: debt.annualRate.toString(),
      minMonthlyPayment: debt.minMonthlyPayment.toString(),
      termMonths: debt.termMonths?.toString() || "",
    });
    setEditId(debt.id);
    setError("");
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const url = editId ? `/api/debts/${editId}` : "/api/debts";
      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "เกิดข้อผิดพลาด");
        return;
      }

      setShowModal(false);
      fetchDebts();
    } catch {
      setError("เกิดข้อผิดพลาด กรุณาลองใหม่");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("คุณต้องการลบหนี้สินนี้หรือไม่?")) return;
    try {
      await fetch(`/api/debts/${id}`, { method: "DELETE" });
      fetchDebts();
    } catch (err) {
      console.error(err);
    }
  };

  // Compute totals
  const totalOutstanding = debts.reduce((sum, d) => sum + d.principal, 0);
  const totalMonthlyDebt = debts.reduce(
    (sum, d) => sum + d.minMonthlyPayment,
    0
  );

  return (
    <>
      <div className="page-header">
        <h1>💳 จัดการหนี้สิน</h1>
        <p>บันทึกและติดตามภาระหนี้ทั้งหมดของคุณ</p>
      </div>

      {/* Totals Bar */}
      <div className="totals-bar" style={{ marginBottom: 24 }}>
        <div className="total-item">
          <div className="total-label">จำนวนหนี้</div>
          <div className="total-value number">{debts.length}</div>
        </div>
        <div className="total-item">
          <div className="total-label">หนี้คงค้างรวม</div>
          <div className="total-value number" style={{ color: "var(--color-danger)" }}>
            {formatBaht(totalOutstanding)}
          </div>
        </div>
        <div className="total-item">
          <div className="total-label">ภาระผ่อน/เดือนรวม</div>
          <div className="total-value number" style={{ color: "var(--color-warning)" }}>
            {formatBaht(totalMonthlyDebt)}
          </div>
        </div>
      </div>

      {/* Data Section */}
      <div className="data-section">
        <div className="section-header">
          <h2>รายการหนี้สิน</h2>
          <button className="btn btn-primary btn-sm" onClick={openAdd}>
            ＋ เพิ่มหนี้สิน
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>
            <div className="spinner" style={{ margin: "0 auto 12px" }} />
            กำลังโหลด...
          </div>
        ) : debts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎉</div>
            <p>ยังไม่มีหนี้สิน — สถานะการเงินดีเยี่ยม!</p>
            <button className="btn btn-primary" onClick={openAdd}>
              ＋ เพิ่มหนี้สิน
            </button>
          </div>
        ) : (
          <div className="data-list">
            {debts.map((debt, idx) => {
              const monthlyInterest = calcMonthlyInterest(
                debt.principal,
                debt.annualRate
              );
              const emi = debt.termMonths
                ? calcEMI(debt.principal, debt.annualRate, debt.termMonths)
                : null;

              return (
                <div className="data-item" key={debt.id} style={{ animationDelay: `${idx * 0.05}s` }}>
                  <div className="item-info">
                    <div className="item-name">{debt.name}</div>
                    <div className="item-meta">
                      <span className="tag">{getTypeLabel(debt.type)}</span>
                      <span>ดอกเบี้ย {debt.annualRate}% ต่อปี</span>
                      {debt.termMonths && <span>{debt.termMonths} งวด</span>}
                    </div>
                    <div className="item-meta" style={{ marginTop: 4 }}>
                      <span style={{ color: "var(--color-warning)" }}>
                        ดอกเบี้ย/เดือน: {formatBaht(monthlyInterest)}
                      </span>
                      {emi && (
                        <span style={{ color: "var(--text-accent)" }}>
                          EMI: {formatBaht(emi)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="item-amount">
                    <div className="number" style={{ color: "var(--color-danger)" }}>
                      {formatBaht(debt.principal)}
                    </div>
                    <div className="sub-amount">
                      ผ่อน/เดือน: {formatBaht(debt.minMonthlyPayment)}
                    </div>
                  </div>
                  <div className="item-actions">
                    <button
                      className="btn btn-secondary btn-icon"
                      onClick={() => openEdit(debt)}
                      title="แก้ไข"
                    >
                      ✏️
                    </button>
                    <button
                      className="btn btn-danger btn-icon"
                      onClick={() => handleDelete(debt.id)}
                      title="ลบ"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editId ? "✏️ แก้ไขหนี้สิน" : "➕ เพิ่มหนี้สินใหม่"}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>ชื่อหนี้สิน</label>
                <input
                  type="text"
                  placeholder="เช่น บัตรเครดิต ธนาคาร ABC"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>ประเภทหนี้</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  {DEBT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>เงินต้นคงค้าง (บาท)</label>
                  <input
                    type="number"
                    placeholder="100000"
                    value={form.principal}
                    onChange={(e) =>
                      setForm({ ...form, principal: e.target.value })
                    }
                    required
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="form-group">
                  <label>อัตราดอกเบี้ย/ปี (%)</label>
                  <input
                    type="number"
                    placeholder="18"
                    value={form.annualRate}
                    onChange={(e) =>
                      setForm({ ...form, annualRate: e.target.value })
                    }
                    required
                    min="0"
                    max="100"
                    step="0.01"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>ยอดผ่อนขั้นต่ำ/เดือน (บาท)</label>
                  <input
                    type="number"
                    placeholder="5000"
                    value={form.minMonthlyPayment}
                    onChange={(e) =>
                      setForm({ ...form, minMonthlyPayment: e.target.value })
                    }
                    required
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="form-group">
                  <label>จำนวนงวด (ไม่บังคับ)</label>
                  <input
                    type="number"
                    placeholder="60"
                    value={form.termMonths}
                    onChange={(e) =>
                      setForm({ ...form, termMonths: e.target.value })
                    }
                    min="1"
                  />
                </div>
              </div>

              {/* Preview calculations */}
              {form.principal && form.annualRate && (
                <div className="glass-card" style={{ marginTop: 8, padding: 16 }}>
                  <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: 8 }}>
                    📐 ผลคำนวณเบื้องต้น:
                  </div>
                  <div className="number" style={{ fontSize: "0.95rem", color: "var(--color-warning)" }}>
                    ดอกเบี้ย/เดือน (30 วัน):{" "}
                    {formatBaht(
                      calcMonthlyInterest(
                        parseFloat(form.principal) || 0,
                        parseFloat(form.annualRate) || 0
                      )
                    )}
                  </div>
                  {form.termMonths && (
                    <div className="number" style={{ fontSize: "0.95rem", color: "var(--text-accent)", marginTop: 4 }}>
                      ค่างวดคงที่ (EMI):{" "}
                      {formatBaht(
                        calcEMI(
                          parseFloat(form.principal) || 0,
                          parseFloat(form.annualRate) || 0,
                          parseInt(form.termMonths) || 1
                        )
                      )}
                    </div>
                  )}
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 8 }}>
                    * สูตร: I = P × (R/100) × (D/365) | EMI = P × r(1+r)^n / ((1+r)^n - 1)
                  </div>
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <span className="spinner" /> บันทึก...
                    </>
                  ) : (
                    "💾 บันทึก"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
