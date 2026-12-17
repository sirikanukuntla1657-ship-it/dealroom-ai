import {
  ApproveResponse,
  BriefResponse,
  InteractionStage,
  SeedResponse,
} from "./types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:8000";

export async function seedStage(
  stage: InteractionStage
): Promise<SeedResponse> {
  const res = await fetch(`${API_URL}/api/seed`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stage }),
  });

  if (!res.ok) {
    throw new Error(`Seed failed (${res.status}): ${await res.text()}`);
  }
  return res.json();
}

export async function generateBrief(params: {
  prompt: string;
  stage: InteractionStage;
  simulate400: boolean;
  demoReplay: boolean;
}): Promise<BriefResponse> {
  const { prompt, stage, simulate400, demoReplay } = params;

  const res = await fetch(`${API_URL}/api/brief`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt,
      stage,
      simulate_400: simulate400,
      demo_replay: demoReplay,
    }),
  });

  if (!res.ok) {
    throw new Error(`Brief failed (${res.status}): ${await res.text()}`);
  }
  return res.json();
}

export async function submitApproval(params: {
  action: "approved" | "rejected";
  note: string;
}): Promise<ApproveResponse> {
  const { action, note } = params;

  const res = await fetch(`${API_URL}/api/approve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, note }),
  });

  if (!res.ok) {
    throw new Error(`Approve failed (${res.status}): ${await res.text()}`);
  }
  return res.json();
}
