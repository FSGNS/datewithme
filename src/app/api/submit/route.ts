import { NextResponse } from "next/server";
import { placeLabel, type PlaceId } from "@/lib/places";

const PLACE_IDS: PlaceId[] = ["kalinka", "lipa", "gorod", "theater", "custom"];

function escapeHtml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function formatRuDate(isoDate: string, time: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const datePart = dt.toLocaleDateString("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return `${datePart}, ${time}`;
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }

  const { place, customPlace, date, time, comment } = body as Record<
    string,
    unknown
  >;

  if (typeof place !== "string" || !PLACE_IDS.includes(place as PlaceId)) {
    return NextResponse.json({ ok: false, error: "invalid_place" }, { status: 400 });
  }
  const placeId = place as PlaceId;

  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ ok: false, error: "invalid_date" }, { status: 400 });
  }
  if (typeof time !== "string" || !/^\d{2}:\d{2}$/.test(time)) {
    return NextResponse.json({ ok: false, error: "invalid_time" }, { status: 400 });
  }

  if (placeId === "custom") {
    if (typeof customPlace !== "string" || !customPlace.trim()) {
      return NextResponse.json(
        { ok: false, error: "custom_place_required" },
        { status: 400 },
      );
    }
  }

  const commentStr =
    typeof comment === "string" && comment.trim() ? comment.trim() : null;
  const customStr =
    typeof customPlace === "string" ? customPlace.trim() : undefined;

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return NextResponse.json(
      { ok: false, error: "not_configured" },
      { status: 503 },
    );
  }

  const when = formatRuDate(date, time);
  const where = placeLabel(placeId, customStr);

  const lines = [
    "💌 <b>Ответ от Юлии на приглашение</b>",
    "",
    `<b>Место:</b> ${escapeHtml(where)}`,
    `<b>Когда:</b> ${escapeHtml(when)}`,
  ];
  if (commentStr) {
    lines.push(`<b>Комментарий:</b> ${escapeHtml(commentStr)}`);
  }
  lines.push("", `<i>Отправлено: ${escapeHtml(new Date().toLocaleString("ru-RU"))}</i>`);

  const tgRes = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join("\n"),
        parse_mode: "HTML",
      }),
    },
  );

  if (!tgRes.ok) {
    return NextResponse.json(
      { ok: false, error: "telegram_failed" },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}