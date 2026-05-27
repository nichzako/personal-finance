// =============================================================
// Dashboard Page — Financial health overview
// Shows summary cards, DTI gauge, and advisory panel
// =============================================================

"use client";

import { useState, useEffect, useCallback } from "react";

// =============================================
// SVG Gauge Component for DTI visualization
// =============================================
function DTIGauge({ value, status }) {
  // Clamp value between 0 and 100 for the gauge arc
  const clampedValue = Math.min(Math.max(value, 0), 100);

  // SVG arc parameters
  const centerX = 110;
  const centerY = 110;
  const radius = 90;
  const startAngle = Math.PI; // 180 degrees (left)
  const endAngle = 0; // 0 degrees (right)

  // Calculate the angle for the current value
  const valueAngle = startAngle - (clampedValue / 100) * Math.PI;

  // Generate arc path
  const arcPath = (start, end) => {
    const x1 = centerX + radius * Math.cos(start);
    const y1 = centerY - radius * Math.sin(start);
    const x2 = centerX + radius * Math.cos(end);
    const y2 = centerY - radius * Math.sin(end);
    const largeArc = start - end > Math.PI ? 1 : 0;
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;
  };

  // Needle endpoint
  const needleX = centerX + (radius - 15) * Math.cos(valueAngle);
  const needleY = centerY - (radius - 15) * Math.sin(valueAngle);

  return (
    <div className="gauge-container">
      <svg className="gauge-svg" viewBox="0 0 220 140">
        {/* Background arc */}
        <path
          d={arcPath(startAngle, endAngle)}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="16"
          strokeLinecap="round"
        />

        {/* Green zone (0-36%) */}
        <path
          d={arcPath(startAngle, startAngle - (36 / 100) * Math.PI)}
          fill="none"
          stroke="rgba(16, 185, 129, 0.3)"
          strokeWidth="16"
          strokeLinecap="round"
        />

        {/* Yellow zone (36-50%) */}
        <path
          d={arcPath(
            startAngle - (36 / 100) * Math.PI,
            startAngle - (50 / 100) * Math.PI
          )}
          fill="none"
          stroke="rgba(245, 158, 11, 0.3)"
          strokeWidth="16"
          strokeLinecap="round"
        />

        {/* Red zone (50-100%) */}
        <path
          d={arcPath(startAngle - (50 / 100) * Math.PI, endAngle)}
          fill="none"
          stroke="rgba(239, 68, 68, 0.3)"
          strokeWidth="16"
          strokeLinecap="round"
        />

        {/* Value arc */}
        {clampedValue > 0 && (
          <path
            d={arcPath(startAngle, valueAngle)}
            fill="none"
            stroke={status?.color || "#818cf8"}
            strokeWidth="16"
            strokeLinecap="round"
            style={{
              filter: `drop-shadow(0 0 6px ${status?.color || "#818cf8"})`,
            }}
          />
        )}

        {/* Needle */}
        <line
          x1={centerX}
          y1={centerY}
          x2={needleX}
          y2={needleY}
          stroke={status?.color || "#818cf8"}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle
          cx={centerX}
          cy={centerY}
          r="6"
          fill={status?.color || "#818cf8"}
        />
        <circle cx={centerX} cy={centerY} r="3" fill="var(--bg-primary)" />

        {/* Labels */}
        <text x="20" y="125" fill="var(--text-muted)" fontSize="10">
          0%
        </text>
        <text x="185" y="125" fill="var(--text-muted)" fontSize="10">
          100%
        </text>
      </svg>

      <div className="gauge-label">อัตราส่วนหนี้ต่อรายได้ (DTI)</div>
      <div className="gauge-value number" style={{ color: status?.color }}>
        {value.toFixed(1)}%
      </div>
      <div
        className="gauge-status"
        style={{
          color: status?.color,
          background: `${status?.color}15`,
        }}
      >
        {status?.labelTh}
      </div>
    </div>
  );
}

// =============================================
// Format currency helper
// =============================================
function formatBaht(amount) {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// =============================================
// Main Dashboard Component
// =============================================
export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", color: "var(--text-muted)" }}>
        <div className="spinner" style={{ marginRight: 12 }} /> กำลังโหลดข้อมูล...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📊</div>
        <p>ไม่สามารถโหลดข้อมูลได้</p>
      </div>
    );
  }

  const { income, debt, metrics, advisories } = data;
  const cashFlowColor =
    metrics.netCashFlow >= 0 ? "var(--color-success)" : "var(--color-danger)";

  return (
    <>
      <div className="page-header">
        <h1>📊 แดชบอร์ด</h1>
        <p>ภาพรวมสุขภาพทางการเงินของคุณ</p>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        <div className="summary-card income">
          <div className="card-label">💵 รายได้รวม/เดือน (ก่อนภาษี)</div>
          <div className="card-value number" style={{ color: "var(--color-success)" }}>
            {formatBaht(income.totalMonthlyGross)}
          </div>
          <div className="card-sub">
            สุทธิ: {formatBaht(income.totalMonthlyNet)}
          </div>
        </div>

        <div className="summary-card debt">
          <div className="card-label">💳 ภาระหนี้/เดือน</div>
          <div className="card-value number" style={{ color: "var(--color-danger)" }}>
            {formatBaht(debt.totalMonthlyDebt)}
          </div>
          <div className="card-sub">
            หนี้คงค้างรวม: {formatBaht(debt.totalOutstanding)}
          </div>
        </div>

        <div className="summary-card cashflow">
          <div className="card-label">📈 กระแสเงินสดสุทธิ/เดือน</div>
          <div className="card-value number" style={{ color: cashFlowColor }}>
            {metrics.netCashFlow >= 0 ? "+" : ""}
            {formatBaht(metrics.netCashFlow)}
          </div>
          <div className="card-sub">รายได้สุทธิ - ภาระหนี้</div>
        </div>

        <div className="summary-card dti">
          <div className="card-label">📉 สัดส่วนหนี้ต่อรายได้ (DTI)</div>
          <div
            className="card-value number"
            style={{ color: metrics.dtiStatus.color }}
          >
            {metrics.dti.toFixed(1)}%
          </div>
          <div className="card-sub">{metrics.dtiStatus.labelTh}</div>
        </div>
      </div>

      {/* DTI Gauge */}
      <div className="glass-card" style={{ maxWidth: 400, margin: "0 auto 32px" }}>
        <DTIGauge value={metrics.dti} status={metrics.dtiStatus} />
      </div>

      {/* Advisory Panel */}
      {advisories && advisories.length > 0 && (
        <div className="advisory-section">
          <h2>💡 คำแนะนำทางการเงิน</h2>
          <div className="advisory-list">
            {advisories.map((advice, idx) => (
              <div
                key={idx}
                className={`advisory-card ${advice.severity}`}
              >
                <div className="advisory-title">{advice.title}</div>
                <div className="advisory-message">{advice.message}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick summary if no data */}
      {income.items.length === 0 && debt.items.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🚀</div>
          <p>
            เริ่มต้นโดยเพิ่มรายได้และหนี้สินของคุณ
            <br />
            เพื่อดูการวิเคราะห์สุขภาพทางการเงิน
          </p>
        </div>
      )}
    </>
  );
}
