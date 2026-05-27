// =============================================================
// Income Management Page
// Add, edit, delete income sources with category & frequency
// =============================================================

"use client";

import { useState, useEffect, useCallback } from "react";

// Category and frequency options in Thai
const CATEGORIES = [
  { value: "salary", label: "💼 เงินเดือนประจำ" },
  { value: "freelance", label: "🎨 ฟรีแลนซ์/รายได้เสริม" },
  { value: "investment", label: "📈 รายได้จากการลงทุน" },
  { value: "business", label: "🏪 ธุรกิจส่วนตัว" },
];

const FREQUENCIES = [
  { value: "monthly", label: "รายเดือน" },
  { value: "yearly", label: "รายปี" },
  { value: "one-time", label: "รับครั้งเดียว" },
];

const getCategoryLabel = (val) =>
  CATEGORIES.find((c) => c.value === val)?.label || val;
const getFrequencyLabel = (val) =>
  FREQUENCIES.find((f) => f.value === val)?.label || val;

function formatBaht(amount) {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: 2,
  }).format(amount);
}

// Normalize to monthly for display
function toMonthly(amount, freq) {
  if (freq === "yearly" || freq === "one-time") return amount / 12;
  return amount;
}

const emptyForm = {
  name: "",
  category: "salary",
  amount: "",
  taxDeduction: "0",
  frequency: "monthly",
};

export default function IncomePage() {
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch incomes
  const fetchIncomes = useCallback(async () => {
    try {
      const res = await fetch("/api/incomes");
      if (res.ok) {
        setIncomes(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIncomes();
  }, [fetchIncomes]);

  // Open modal for add or edit
  const openAdd = () => {
    setForm({ ...emptyForm });
    setEditId(null);
    setError("");
    setShowModal(true);
  };

  const openEdit = (income) => {
    setForm({
      name: income.name,
      category: income.category,
      amount: income.amount.toString(),
      taxDeduction: income.taxDeduction.toString(),
      frequency: income.frequency,
    });
    setEditId(income.id);
    setError("");
    setShowModal(true);
  };

  // Save (create or update)
  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const url = editId ? `/api/incomes/${editId}` : "/api/incomes";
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
      fetchIncomes();
    } catch {
      setError("เกิดข้อผิดพลาด กรุณาลองใหม่");
    } finally {
      setSaving(false);
    }
  };

  // Delete
  const handleDelete = async (id) => {
    if (!confirm("คุณต้องการลบรายได้นี้หรือไม่?")) return;

    try {
      await fetch(`/api/incomes/${id}`, { method: "DELETE" });
      fetchIncomes();
    } catch (err) {
      console.error(err);
    }
  };

  // Compute totals
  const totalMonthlyGross = incomes.reduce(
    (sum, inc) => sum + toMonthly(inc.amount, inc.frequency),
    0
  );
  const totalMonthlyNet = incomes.reduce((sum, inc) => {
    const monthly = toMonthly(inc.amount, inc.frequency);
    return sum + monthly * (1 - (inc.taxDeduction || 0) / 100);
  }, 0);

  return (
    <>
      <div className="page-header">
        <h1>💵 จัดการรายได้</h1>
        <p>บันทึกและจัดหมวดหมู่แหล่งรายได้ทั้งหมดของคุณ</p>
      </div>

      {/* Totals Bar */}
      <div className="totals-bar" style={{ marginBottom: 24 }}>
        <div className="total-item">
          <div className="total-label">จำนวนแหล่งรายได้</div>
          <div className="total-value number">{incomes.length}</div>
        </div>
        <div className="total-item">
          <div className="total-label">รายได้รวม/เดือน (ก่อนภาษี)</div>
          <div className="total-value number" style={{ color: "var(--color-success)" }}>
            {formatBaht(totalMonthlyGross)}
          </div>
        </div>
        <div className="total-item">
          <div className="total-label">รายได้สุทธิ/เดือน</div>
          <div className="total-value number" style={{ color: "var(--color-success)" }}>
            {formatBaht(totalMonthlyNet)}
          </div>
        </div>
      </div>

      {/* Data Section */}
      <div className="data-section">
        <div className="section-header">
          <h2>รายการรายได้</h2>
          <button className="btn btn-primary btn-sm" onClick={openAdd}>
            ＋ เพิ่มรายได้
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>
            <div className="spinner" style={{ margin: "0 auto 12px" }} />
            กำลังโหลด...
          </div>
        ) : incomes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💵</div>
            <p>ยังไม่มีรายได้ เริ่มเพิ่มแหล่งรายได้ของคุณ</p>
            <button className="btn btn-primary" onClick={openAdd}>
              ＋ เพิ่มรายได้แรก
            </button>
          </div>
        ) : (
          <div className="data-list">
            {incomes.map((income, idx) => (
              <div className="data-item" key={income.id} style={{ animationDelay: `${idx * 0.05}s` }}>
                <div className="item-info">
                  <div className="item-name">{income.name}</div>
                  <div className="item-meta">
                    <span className="tag">{getCategoryLabel(income.category)}</span>
                    <span>{getFrequencyLabel(income.frequency)}</span>
                    {income.taxDeduction > 0 && (
                      <span>หักภาษี {income.taxDeduction}%</span>
                    )}
                  </div>
                </div>
                <div className="item-amount">
                  <div className="number" style={{ color: "var(--color-success)" }}>
                    {formatBaht(income.amount)}
                  </div>
                  {income.frequency !== "monthly" && (
                    <div className="sub-amount">
                      ≈ {formatBaht(toMonthly(income.amount, income.frequency))}/เดือน
                    </div>
                  )}
                </div>
                <div className="item-actions">
                  <button
                    className="btn btn-secondary btn-icon"
                    onClick={() => openEdit(income)}
                    title="แก้ไข"
                  >
                    ✏️
                  </button>
                  <button
                    className="btn btn-danger btn-icon"
                    onClick={() => handleDelete(income.id)}
                    title="ลบ"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editId ? "✏️ แก้ไขรายได้" : "➕ เพิ่มรายได้ใหม่"}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>ชื่อรายได้</label>
                <input
                  type="text"
                  placeholder="เช่น เงินเดือน บริษัท ABC"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>หมวดหมู่</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>ความถี่</label>
                  <select
                    value={form.frequency}
                    onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                  >
                    {FREQUENCIES.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>จำนวนเงิน (บาท)</label>
                  <input
                    type="number"
                    placeholder="50000"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    required
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="form-group">
                  <label>หักภาษี (%)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={form.taxDeduction}
                    onChange={(e) =>
                      setForm({ ...form, taxDeduction: e.target.value })
                    }
                    min="0"
                    max="100"
                    step="0.1"
                  />
                </div>
              </div>

              {/* Preview */}
              {form.amount && (
                <div className="glass-card" style={{ marginTop: 8, padding: 16 }}>
                  <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                    ตัวอย่างรายได้ต่อเดือน:
                  </div>
                  <div className="number" style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--color-success)" }}>
                    ก่อนภาษี: {formatBaht(toMonthly(parseFloat(form.amount) || 0, form.frequency))}
                  </div>
                  <div className="number" style={{ fontSize: "0.95rem", color: "var(--text-muted)" }}>
                    หลังภาษี:{" "}
                    {formatBaht(
                      toMonthly(parseFloat(form.amount) || 0, form.frequency) *
                        (1 - (parseFloat(form.taxDeduction) || 0) / 100)
                    )}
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
