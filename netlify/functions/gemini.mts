import { handleGeminiExplain, handleGeminiChat, handleGeminiOptimize } from "../../api/geminiHandlers";

const handlers = {
  "/api/gemini/explain": handleGeminiExplain,
  "/api/gemini/chat": handleGeminiChat,
  "/api/gemini/optimize": handleGeminiOptimize,
} as const;
const json = (value: unknown, status=200) => new Response(JSON.stringify(value), {
  status, headers: {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}
});
export default async function handler(req:Request) {
  const path=new URL(req.url).pathname.replace(/\/$/,'');
  if (!Object.prototype.hasOwnProperty.call(handlers,path)) return json({error:"Unknown API route."},404);
  if(req.method !== "POST") return json({error:"Method not allowed."},405);
  try {
    const raw=await req.text();
    if (new TextEncoder().encode(raw).length>4_000_000) return json({error:"Attachment payload too large."},413);
    let body:unknown;
    try { body=JSON.parse(raw); } catch { return json({error:"Invalid JSON."},400); }
    if(!body || typeof body !== "object" || Array.isArray(body)) return json({error:"Invalid request body."},400);
    let result:unknown;
    await handlers[path as keyof typeof handlers]({body},{json:value=>{result=value;return value;}});
    if(result===undefined) return json({error:"No response from AI service."},502);
    return json(result);
  } catch {
    return json({error:"AI service is unavailable. Please try again."},502);
  }
}
export const config={path:["/api/gemini/explain","/api/gemini/chat","/api/gemini/optimize"]};
