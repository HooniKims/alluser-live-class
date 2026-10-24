const encoder = new TextEncoder();
const base64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unbase64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')), c=>c.charCodeAt(0));
async function key(password: string) {
  return crypto.subtle.importKey('raw', encoder.encode(password), {name:'HMAC', hash:'SHA-256'}, false, ['sign','verify']);
}
export async function issueToken(password: string) {
  const payload = base64(encoder.encode(JSON.stringify({exp:Date.now()+12*60*60*1000, nonce:crypto.randomUUID()})));
  const signature = await crypto.subtle.sign('HMAC', await key(password), encoder.encode(payload));
  return `${payload}.${base64(new Uint8Array(signature))}`;
}
export async function verifyToken(token: string, password: string | undefined): Promise<boolean> {
  if (!password || token.length > 1024) return false;
  try {
    const [payload, signature, extra] = token.split('.');
    if (extra || !payload || !signature) return false;
    const valid = await crypto.subtle.verify('HMAC', await key(password), unbase64(signature), encoder.encode(payload));
    return valid && JSON.parse(new TextDecoder().decode(unbase64(payload))).exp > Date.now();
  } catch { return false; }
}
export function cookieToken(request: Request) {
  return request.headers.get('Cookie')?.match(/(?:^|;\s*)host_session=([^;]+)/)?.[1] || '';
}
export async function passwordMatches(input: string, expected: string) {
  const digest = async (s:string) => new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(s)));
  const [a,b]=await Promise.all([digest(input),digest(expected)]);
  let diff=0; for(let i=0;i<a.length;i++) diff |= a[i]^b[i];
  return diff===0;
}
