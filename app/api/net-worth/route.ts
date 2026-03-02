import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const snapshots = await prisma.netWorthSnapshot.findMany({
      orderBy: { date: "asc" },
    });
    return NextResponse.json(snapshots);
  } catch (error) {
    console.error("Error fetching net worth snapshots:", error);
    return NextResponse.json(
      { error: "Failed to fetch net worth data" },
      { status: 500 }
    );
  }
}
