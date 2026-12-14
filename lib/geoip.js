import { IP2Region } from "ip2region/node";

let searcher = null;
let initFailed = false;

function isPrivateIp(ip) {
  if (!ip) return true;
  if (ip === "::1" || ip.startsWith("127.")) return true;
  if (ip.startsWith("10.")) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return true;
  if (ip.startsWith("192.168.")) return true;
  if (ip.startsWith("169.254.")) return true;
  return false;
}

// 复用同一个实例，仅加载 IPv4 数据（约 11MB），首次调用时初始化
function getSearcher() {
  if (searcher || initFailed) return searcher;
  try {
    searcher = new IP2Region({ families: [4] });
  } catch (error) {
    console.error("ip2region 初始化失败", error);
    initFailed = true;
  }
  return searcher;
}

export function lookupIp(ip) {
  if (isPrivateIp(ip)) return null;

  const instance = getSearcher();
  if (!instance) return null;

  try {
    const result = instance.lookup(ip);
    if (!result) return null;

    return {
      country: result.country?.name ?? null,
      province: result.subdivisions?.[0]?.name ?? null,
      city: result.city?.name ?? null,
      isp: result.isp ?? null,
    };
  } catch {
    return null;
  }
}
