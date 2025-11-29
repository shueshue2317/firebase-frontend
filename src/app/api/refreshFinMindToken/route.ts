import { NextResponse } from "next/server";
import axios from "axios";
import admin from "@/lib/firebase-admin";
import { Timestamp } from "firebase-admin/firestore";

export async function GET() {
  try {
    const response = await axios.post("https://api.finmindtrade.com/api/v4/login", {
      email: process.env.FINMIND_EMAIL,
      password: process.env.FINMIND_PASSWORD,
    });

    const token = response.data?.token;
    if (!token) {
      return NextResponse.json({ error: "FinMind 回傳錯誤", data: response.data });
    }

    await admin.firestore().collection("system").doc("finmind").set(
      {
        token,
        updatedAt: Timestamp.now(),
      },
      { merge: true }
    );

    return NextResponse.json({ message: "Token 更新成功", token });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
