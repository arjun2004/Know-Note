export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getUserFromRequest } from "@/lib/middleware";
import { ObjectId } from "mongodb";

export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";

    const db = await getDb();
    const notes = db.collection("notes");

    let query: any = { userId: user.userId };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ];
    }

    if (category) {
      query.category = category;
    }

    const userNotes = await notes.find(query).sort({ updatedAt: -1 }).toArray();

    const formattedNotes = userNotes.map((note) => ({
      _id: note._id.toString(),
      title: note.title,
      content: note.content,
      category: note.category || "",
      userId: note.userId,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
    }));

    return NextResponse.json(formattedNotes);
  } catch (error) {
    console.error("Get notes error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, content, category } = await request.json();

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const notes = db.collection("notes");

    const newNote = {
      title,
      content,
      category: category || "",
      userId: user.userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await notes.insertOne(newNote);

    const createdNote = {
      _id: result.insertedId.toString(),
      ...newNote,
    };

    return NextResponse.json(createdNote, { status: 201 });
  } catch (error) {
    console.error("Create note error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
