// Round 20 keeps every existing role/theme combination and adds the required
// full-HD presentation surface. Heights are part of the test identity.
export const baseViewports=[{width:1366,height:768},{width:760,height:860},{width:390,height:844}];
export const configurations=[
 ...baseViewports.flatMap(size=>['light','dark'].flatMap(theme=>['host','student','presentation'].map(role=>({...size,theme,role})))),
 ...['light','dark'].map(theme=>({width:1920,height:1080,theme,role:'presentation'}))
];
export const requiredHeight=width=>baseViewports.find(size=>size.width===width)?.height||(width===1920?1080:undefined);
