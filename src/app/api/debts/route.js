// =============================================================
// Debt API Routes
// GET  /api/debts — List all debts for authenticated user
// POST /api/debts — Create a new debt entry
// =============================================================

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET — Fetch all debts for current user
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const debts = await prisma.debt.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(debts);
}

// POST — Create a new debt entry
export async function POST(request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await request.json();

    // Validate required fields
    if (
      !data.name ||
      !data.type ||
      data.principal === undefined ||
      data.annualRate === undefined ||
      data.minMonthlyPayment === undefined
    ) {
      return NextResponse.json(
        { error: "กรุณากรอกข้อมูลให้ครบถ้วน" },
        { status: 400 }
      );
    }

    const debt = await prisma.debt.create({
      data: {
        name: data.name,
        type: data.type,
        principal: parseFloat(data.principal),
        annualRate: parseFloat(data.annualRate),
        minMonthlyPayment: parseFloat(data.minMonthlyPayment),
        termMonths: data.termMonths ? parseInt(data.termMonths) : null,
        userId: session.user.id,
      },
    });

    return NextResponse.json(debt, { status: 201 });
  } catch (error) {
    console.error("Create debt error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการบันทึกข้อมูล" },
      { status: 500 }
    );
  }
}
