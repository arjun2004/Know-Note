import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getUserFromRequest } from "@/lib/middleware";
import { ObjectId } from "mongodb";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDb();
    const notes = db.collection("notes");

    const note = await notes.findOne({
      _id: new ObjectId(params.id),
      userId: user.userId,
    });

    if (!note) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    const formattedNote = {
      _id: note._id.toString(),
      title: note.title,
      content: note.content,
      category: note.category || "",
      userId: note.userId,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
    };

    return NextResponse.json(formattedNote);
  } catch (error) {
    console.error("Get note error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const result = await notes.updateOne(
      {
        _id: new ObjectId(params.id),
        userId: user.userId,
      },
      {
        $set: {
          title,
          content,
          category: category || "",
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    const updatedNote = await notes.findOne({ _id: new ObjectId(params.id) });

    const formattedNote = {
      _id: updatedNote?._id.toString(),
      title: updatedNote?.title,
      content: updatedNote?.content,
      category: updatedNote?.category || "",
      userId: updatedNote?.userId,
      createdAt: updatedNote?.createdAt,
      updatedAt: updatedNote?.updatedAt,
    };

    return NextResponse.json(formattedNote);
  } catch (error) {
    console.error("Update note error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDb();
    const notes = db.collection("notes");

    const result = await notes.deleteOne({
      _id: new ObjectId(params.id),
      userId: user.userId,
    });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Note deleted successfully" });
  } catch (error) {
    console.error("Delete note error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
