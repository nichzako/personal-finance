// =============================================================
// Debt [id] API Routes
// PUT    /api/debts/:id — Update a debt entry
// DELETE /api/debts/:id — Delete a debt entry
// =============================================================

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// PUT — Update an existing debt entry
export async function PUT(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Verify ownership
    const existing = await prisma.debt.findFirst({
      where: { id: params.id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "ไม่พบข้อมูลหนี้สิน" }, { status: 404 });
    }

    const data = await request.json();

    const updated = await prisma.debt.update({
      where: { id: params.id },
      data: {
        name: data.name,
        type: data.type,
        principal: parseFloat(data.principal),
        annualRate: parseFloat(data.annualRate),
        minMonthlyPayment: parseFloat(data.minMonthlyPayment),
        termMonths: data.termMonths ? parseInt(data.termMonths) : null,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update debt error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการอัปเดตข้อมูล" },
      { status: 500 }
    );
  }
}

// DELETE — Remove a debt entry
export async function DELETE(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Verify ownership
    const existing = await prisma.debt.findFirst({
      where: { id: params.id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "ไม่พบข้อมูลหนี้สิน" }, { status: 404 });
    }

    await prisma.debt.delete({ where: { id: params.id } });

    return NextResponse.json({ message: "ลบข้อมูลสำเร็จ" });
  } catch (error) {
    console.error("Delete debt error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการลบข้อมูล" },
      { status: 500 }
    );
  }
}
