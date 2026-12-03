import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/categories";
import { ensureAccessGrant } from "@/lib/access-grants";
import {
  getClientIp,
  isValidPassword,
  MIN_PASSWORD_LENGTH,
  normalizeEmail,
  rateLimit,
  rateLimitResponse,
  sanitizeText,
} from "@/lib/security";

export async function POST(req: Request) {
  try {
    if (!rateLimit(`register:${getClientIp(req)}`, 5, 10 * 60 * 1000).ok) {
      return rateLimitResponse(600);
    }

    const { name, email: rawEmail, password } = await req.json();

    const email = normalizeEmail(rawEmail);
    if (!email) {
      return NextResponse.json(
        { error: "A valid email address is required" },
        { status: 400 }
      );
    }

    if (!isValidPassword(password)) {
      return NextResponse.json(
        {
          error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
        },
        { status: 400 }
      );
    }

    const displayName = sanitizeText(name, 80) || email.split("@")[0];

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name: displayName,
        email,
        password: hashedPassword,
      },
    });

    for (const cat of EXPENSE_CATEGORIES) {
      const parent = await prisma.category.create({
        data: {
          name: cat.name,
          icon: cat.icon,
          color: cat.color,
          type: "expense",
          userId: user.id,
          isDefault: true,
        },
      });

      if (cat.subcategories.length > 0) {
        await prisma.category.createMany({
          data: cat.subcategories.map((subName) => ({
            name: subName,
            icon: cat.icon,
            color: cat.color,
            type: "expense",
            userId: user.id,
            isDefault: true,
            parentId: parent.id,
          })),
        });
      }
    }

    for (const cat of INCOME_CATEGORIES) {
      const parent = await prisma.category.create({
        data: {
          name: cat.name,
          icon: cat.icon,
          color: cat.color,
          type: "income",
          userId: user.id,
          isDefault: true,
        },
      });

      if (cat.subcategories.length > 0) {
        await prisma.category.createMany({
          data: cat.subcategories.map((subName) => ({
            name: subName,
            icon: cat.icon,
            color: cat.color,
            type: "income",
            userId: user.id,
            isDefault: true,
            parentId: parent.id,
          })),
        });
      }
    }

    try {
      await ensureAccessGrant(user.id);
    } catch (grantError) {
      console.error("Error creating access grant:", grantError);
    }

    return NextResponse.json(
      { message: "User created successfully", user: { id: user.id, email: user.email, name: user.name } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
