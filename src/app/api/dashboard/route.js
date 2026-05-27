// =============================================================
// Dashboard API Route
// GET /api/dashboard — Compute all financial metrics
// Returns: totals, DTI, net cash flow, advisory messages
// =============================================================

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  normalizeToMonthly,
  calcNetIncome,
  calcDTI,
  calcNetCashFlow,
  calcMonthlyInterest,
  calcEMI,
  getDTIStatus,
} from "@/lib/financial";
import { generateAdvisory } from "@/lib/advisory";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Fetch all user data
  const [incomes, debts] = await Promise.all([
    prisma.income.findMany({ where: { userId: session.user.id } }),
    prisma.debt.findMany({ where: { userId: session.user.id } }),
  ]);

  // =============================================
  // Calculate income totals (normalized to monthly)
  // =============================================
  let totalMonthlyGross = 0;
  let totalMonthlyNet = 0;

  incomes.forEach((inc) => {
    const monthlyGross = normalizeToMonthly(inc.amount, inc.frequency);
    const monthlyNet = calcNetIncome(monthlyGross, inc.taxDeduction);
    totalMonthlyGross += monthlyGross;
    totalMonthlyNet += monthlyNet;
  });

  // =============================================
  // Calculate debt totals
  // =============================================
  let totalOutstanding = 0;
  let totalMonthlyDebt = 0;

  const debtDetails = debts.map((d) => {
    const monthlyInterest = calcMonthlyInterest(d.principal, d.annualRate);
    const emi = d.termMonths
      ? calcEMI(d.principal, d.annualRate, d.termMonths)
      : null;

    totalOutstanding += d.principal;
    totalMonthlyDebt += d.minMonthlyPayment;

    return {
      ...d,
      monthlyInterest,
      emi,
    };
  });

  // =============================================
  // Calculate financial health metrics
  // =============================================

  // DTI = (total monthly debt / total monthly gross income) × 100
  const dti = calcDTI(totalMonthlyDebt, totalMonthlyGross);
  const dtiStatus = getDTIStatus(dti);

  // Net cash flow = net income - debt payments
  const netCashFlow = calcNetCashFlow(totalMonthlyNet, totalMonthlyDebt);

  // Generate advisory messages
  const advisories = generateAdvisory(dti, debts, netCashFlow);

  return NextResponse.json({
    income: {
      items: incomes,
      totalMonthlyGross,
      totalMonthlyNet,
    },
    debt: {
      items: debtDetails,
      totalOutstanding,
      totalMonthlyDebt,
    },
    metrics: {
      dti,
      dtiStatus,
      netCashFlow,
    },
    advisories,
  });
}
