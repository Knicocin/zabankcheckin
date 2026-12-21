/**
 * 众安银行签到接口探针脚本（仅用于分析结构，自动脱敏）
 * 建议放在：Quantumult X/Scripts/zabank_probe.js
 */
const STATIC_EXT_RE = /\.(js|css|png|jpe?g|gif|webp|svg|ico|woff2?|ttf|eot|map|html?)(\?|$)/i;
const SENSITIVE_HEADER_RE = /^(authorization|cookie|set-cookie|x-.*token.*|token|session.*|x-auth.*)$/i;
const SENSITIVE_KEY_RE = /(token|cookie|session|auth|secret|password|pwd|phone|mobile|card|account|idcard|sign)/i;
function maskValue(val) {
  const s = String(val ?? "");
  if (!s) return "<empty>";
  if (s.length <= 12) return `*** (len=${s.length})`;
  return `${s.slice(0, 6)}...${s.slice(-4)} (len=${s.length})`;
}
function summarizeCookie(cookieStr) {
  const keys = String(cookieStr || "")
    .split(";")
    .map((p) => p.trim().split("=")[0])
    .filter(Boolean);
  return `keys=[${keys.join(", ")}] (count=${keys.length}, len=${String(cookieStr || "").length})`;
}
function sanitizeHeaders(headers) {
  const out = {};
  for (const [k, v] of Object.entries(headers || {})) {
    if (/^cookie$/i.test(k)) {
      out[k] = summarizeCookie(v);
    } else if (SENSITIVE_HEADER_RE.test(k)) {
      out[k] = maskValue(v);
    } else if (/^(user-agent|content-type|origin|referer|accept-language|x-.*)$/i.test(k)) {
      out[k] = String(v);
    }
  }
  return out;
}
function sanitizeJson(obj, depth = 0) {
  if (depth > 3) return "<max-depth>";
  if (obj === null || obj === undefined) return obj;
  if (Array.isArray(obj)) return [`<Array len=${obj.length}>`];
  if (typeof obj !== "object") return `<${typeof obj}>`;
  const res = {};
  for (const [k, v] of Object.entries(obj)) {
    if (SENSITIVE_KEY_RE.test(k)) {
      res[k] = maskValue(v);
    } else if (v && typeof v === "object") {
      res[k] = sanitizeJson(v, depth + 1);
    } else {
      res[k] = `<${typeof v}:${String(v).slice(0, 20)}>`;
    }
  }
  return res;
}
function summarizeBody(body) {
  if (!body) return "<empty>";
  try {
    const parsed = JSON.parse(body);
    return JSON.stringify(sanitizeJson(parsed));
  } catch (_) {
    return `<non-json len=${body.length}>`;
  }
}
try {
  const url = $request?.url || "";
  const method = $request?.method || "UNKNOWN";
  // 忽略静态资源，减少日志噪音
  if (!STATIC_EXT_RE.test(url)) {
    const [baseUrl, queryStr] = url.split("?");
    const queryKeys = queryStr
      ? queryStr.split("&").map((kv) => kv.split("=")[0]).filter(Boolean)
      : [];
    const report = {
      method,
      path: baseUrl,
      queryKeys,
      headers: sanitizeHeaders($request?.headers),
      body: summarizeBody($request?.body),
    };
    console.log(`[ZA-Probe] ${JSON.stringify(report, null, 2)}`);
    $notify("ZA 探针命中", `${method} ${baseUrl.replace(/^https?:\/\/[^/]+/, "")}`, "详情已脱敏输出至 QX 日志");
  }
} catch (err) {
  console.log(`[ZA-Probe] Error: ${err}`);
} finally {
  $done({});
}
