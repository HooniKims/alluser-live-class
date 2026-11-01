// Preserve authored text; repeated fields (shot, item, q) stay in source order.
export const sceneKinds = ['taskpick','efficiency','route','road','desk','aha','verify','complete','assembly','reuse','journey','finale','secretary','team','results','revision','worksheet','everyday','personalize','hero','chapter','compare','define','evolution','anatomy','agentlog','autonomy','flip','sort','usecases','formula','decide','watch','rules','download','findings','skill','mywork','flow','demo','windows','break'];
export function parseBlock(body) {
  const fields = Object.create(null), rows = [], lines = [];
  let fenced = false;
  for (const line of body.split('\n')) {
    if (line.startsWith('```')) { fenced = !fenced; continue; }
    if (fenced || !line.trim()) continue;
    const match = line.match(/^([A-Za-z][\w]*):\s*(.*)$/);
    if (match) (fields[match[1]] ||= []).push(match[2]);
    else { lines.push(line.trim()); rows.push(line.split('|').map(s => s.trim())); }
  }
  return {fields, rows, lines};
}
export const value = (data,key) => data.fields[key]?.[0] || '';
export function demoDurations(data) { return (data.fields.shot || []).map((_,i) => (value(data,'id') === 'practice1' ? [6,6,8,8,6,14,8] : [7,8,10,9,14,8])[i] || 8); }
export const isSyncedScene = kind => ['demo','everyday','personalize'].includes(kind);
export function demoLength(data) { if(value(data,'id')==='intro-everyday')return 18;if(value(data,'id')==='intro-personalize')return 15;return demoDurations(data).reduce((a,b)=>a+b,0); }
