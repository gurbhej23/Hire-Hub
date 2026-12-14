export const parse = (str = "") => {
  const result = {};
  if (!str || typeof str !== "string") return result;

  str.split(";").forEach((pair) => {
    const idx = pair.indexOf("=");
    if (idx < 0) return;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  });

  return result;
};

export const serialize = (name, val, options = {}) => {
  let str = `${name}=${encodeURIComponent(val ?? "")}`;
  if (options.maxAge != null) str += `; Max-Age=${Math.floor(options.maxAge)}`;
  if (options.path) str += `; Path=${options.path}`;
  if (options.domain) str += `; Domain=${options.domain}`;
  if (options.expires) str += `; Expires=${new Date(options.expires).toUTCString()}`;
  if (options.httpOnly) str += "; HttpOnly";
  if (options.secure) str += "; Secure";
  if (options.sameSite) str += `; SameSite=${options.sameSite}`;
  return str;
};

export const parseCookie = parse;
export const stringifyCookie = serialize;
export const stringifySetCookie = serialize;

export default { parse, serialize };
