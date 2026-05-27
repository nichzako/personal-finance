// =============================================================
// Income [id] API Routes
// PUT    /api/incomes/:id — Update an income entry
// DELETE /api/incomes/:id — Delete an income entry
// =============================================================

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// PUT — Update an existing income entry
export async function PUT(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Verify ownership
    const existing = await prisma.income.findFirst({
      where: { id: params.id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "ไม่พบข้อมูลรายได้" }, { status: 404 });
    }

    const data = await request.json();

    const updated = await prisma.income.update({
      where: { id: params.id },
      data: {
        name: data.name,
        category: data.category,
        amount: parseFloat(data.amount),
        taxDeduction: parseFloat(data.taxDeduction || 0),
        frequency: data.frequency,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update income error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการอัปเดตข้อมูล" },
      { status: 500 }
    );
  }
}

// DELETE — Remove an income entry
export async function DELETE(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Verify ownership
    const existing = await prisma.income.findFirst({
      where: { id: params.id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "ไม่พบข้อมูลรายได้" }, { status: 404 });
    }

    await prisma.income.delete({ where: { id: params.id } });

    return NextResponse.json({ message: "ลบข้อมูลสำเร็จ" });
  } catch (error) {
    console.error("Delete income error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในการลบข้อมูล" },
      { status: 500 }
    );
  }
}
