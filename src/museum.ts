const pages: Record<string, [string, string]> = {
  '': ['가상과학관', '<p>보고 만지며 과학을 배워요.</p><a class="museum-notice" href="/museum/notice">11월 2관 관람 제한 공지를 확인해요 →</a>'],
  visit: ['관람 안내', '<p>운영 시간은 09:30–17:30이에요.</p><p>매주 월요일은 쉬어요.</p>'],
  price: ['관람 요금', '<p>개인 입장료는 1인 5,000원이에요.</p><p><strong>20인 이상 단체는 1인 4,000원이에요.</strong></p>'],
  group: ['단체 예약', '<p>단체 관람은 2주 전까지 예약해요.</p><p>인솔 교사는 무료로 입장해요.</p>'],
  notice: ['2관 관람 제한 안내', '<p>2026-11-17(화)~2026-11-21(토)에 2관(우주관) 공사를 해요.</p><p>이 기간에는 2관 관람이 제한돼요. 다른 전시관은 정상 운영해요.</p>'],
  location: ['오시는 길', '<p>가상시 배움로 123 (연수용 가상 주소)이에요.</p><p>실제 방문할 수 있는 기관은 아니에요.</p>']
};
export function museumResponse(path: string, headers: Record<string, string>, method: string) {
  const key = path.replace(/^\/museum\/?/, '').replace(/\/$/, '');
  const page = pages[key];
  const [title, body] = page || ['페이지를 찾을 수 없어요', '<a href="/museum/">처음으로 돌아가요</a>'];
  const nav = Object.entries(pages).map(([slug, [label]]) => `<a href="/museum/${slug}"${slug === key ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} · 연수용 가상 누리집</title><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/v5.css"></head><body class="museum-page"><div class="museum-banner">연수용 가상 누리집 · 기관과 주소는 모두 지어냈어요</div><header><a href="/museum/">가상과학관</a><span>과학을 만나는 하루</span></header><nav aria-label="과학관 안내">${nav}</nav><main><p class="eyebrow">방문 전에 확인해요</p><h1>${title}</h1>${body}</main><footer>이 누리집은 에이전트 연수를 위한 가상 자료예요.</footer></body></html>`;
  return new Response(method === 'HEAD' ? null : html, {status: page ? 200 : 404, headers: {...headers, 'Content-Type': 'text/html; charset=utf-8'}});
}
