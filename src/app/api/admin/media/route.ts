import { NextResponse } from "next/server";
import { getSession } from "@/lib/dal";
import {
  ACCEPTED_TYPES,
  MAX_UPLOAD_BYTES,
  MediaStorageUnavailableError,
  storeImage,
} from "@/media/storage";

/**
 * Receives a photo from the admin and returns the URL it was stored at.
 *
 * A route handler rather than a Server Action: actions cap request bodies at
 * 1 MB, and a file upload is the one thing in this app that legitimately
 * carries bulk. Here the ceiling is the platform's 4.5 MB, which a resized
 * photo never approaches.
 *
 * `getSession` rather than `requireAdmin`, because this answers a `fetch`
 * rather than rendering a page: a redirect to the login form would arrive as
 * a confusing 200 full of HTML instead of a 401.
 */
export async function POST(request: Request) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json(
      { error: "انتهت الجلسة. أعد تسجيل الدخول." },
      { status: 401 },
    );
  }

  const file = (await request.formData()).get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "لم يُرسل أي ملف." }, { status: 400 });
  }

  /**
   * Re-checked on the server even though the browser checks first: the client
   * guard exists to give fast feedback, not to be the rule.
   */
  if (!ACCEPTED_TYPES.includes(file.type as (typeof ACCEPTED_TYPES)[number])) {
    return NextResponse.json(
      { error: "صيغة غير مدعومة. استخدم WebP أو JPEG أو PNG أو AVIF." },
      { status: 415 },
    );
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "حجم الصورة كبير جداً." },
      { status: 413 },
    );
  }

  try {
    return NextResponse.json(await storeImage(file));
  } catch (error) {
    if (error instanceof MediaStorageUnavailableError) {
      console.error("[media]", error.message);
      return NextResponse.json(
        { error: "لا يوجد مخزن صور مُعد." },
        { status: 503 },
      );
    }

    console.error("[media] upload failed", error);
    return NextResponse.json({ error: "تعذّر رفع الصورة." }, { status: 500 });
  }
}
