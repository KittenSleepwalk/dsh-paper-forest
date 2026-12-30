const API_BASE = "/paper-forest/api";

function withArea(route, area) {
  if (area !== "writing") return route;
  const [base, query = ""] = route.split("?");
  if (/(?:^|&)area=/.test(query)) return route;
  return `${base}?${query ? `${query}&` : ""}area=writing`;
}

export async function api(path, options = {}) {
  // 调用方有的写 "overview"、有的写 "/overview"，统一补斜杠，
  // 否则会拼成 /paper-forest/api/overview 这种 404。
  const route = withArea(path.startsWith("/") ? path : `/${path}`, options.area);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeout ?? 30000);
  const headers = { accept: "application/json", ...(options.headers ?? {}) };
  const init = {
    method: options.method ?? "GET",
    headers,
    signal: controller.signal,
  };
  if (options.json !== undefined) {
    init.method = options.method ?? "POST";
    init.body = JSON.stringify(options.json);
    headers["content-type"] = "application/json";
  }
  try {
    const response = await fetch(`${API_BASE}${route}`, init);
    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      throw new Error(`接口返回了非 JSON 内容（HTTP ${response.status}）`);
    }
    if (!response.ok) {
      throw new Error(data?.reason || `请求失败（HTTP ${response.status}）`);
    }
    if (data?.ok === false && !options.allowNotOk) {
      throw new Error(data?.reason || "请求失败");
    }
    return data;
  } catch (error) {
    if (error?.name === "AbortError") throw new Error("请求超时，请稍后重试");
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export function fileUrl(path, download = false, area = "") {
  if (!path) return "";
  if (/^(?:https?:|data:)/i.test(path)) return path;
  const params = new URLSearchParams({ path: String(path) });
  if (download) params.set("download", "1");
  if (area === "writing") params.set("area", "writing");
  return `${API_BASE}/file?${params.toString()}`;
}

export function uploadUrl(name) {
  return `${API_BASE}/upload?name=${encodeURIComponent(name)}`;
}
