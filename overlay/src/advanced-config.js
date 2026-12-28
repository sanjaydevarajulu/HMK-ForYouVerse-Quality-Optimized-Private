import {worlds} from './rules.js';
const themes=[
['Blossom','Sakura','Petal','Moonflower','Garden','Silk','Spring'],
['Strawberry','Sugar','Cocoa','Vanilla','Berry','Caramel','Honey'],
['Rose','Heart','Promise','Love Letter','Evergreen','Ribbon','Cupid'],
['Moon','Tide','Cloud','Pearl','Starlight','Dream','Mist'],
['Crown','Royal','Sapphire','Palace','Regal','Throne','Scepter'],
['Candle','Birthday','Wish','Gift','Golden','Celebration','Diamond']];
const sites=['Gate','Vault','Sanctuary','Tower','Chamber','Bridge','Archive','Observatory','Labyrinth','Pavilion','Citadel','Portal','Workshop','Temple','Hall','Lighthouse'];
export function levelInfo(level){const world=worlds.findIndex(w=>level<=w[2]);const local=level-(world?worlds[world-1][2]:0)-1;const title=level===1?'The Forbidden Blossom Gate':`The ${themes[world][local%7]} ${sites[local]}`;return {world,worldName:worlds[world][0],title,difficulty:['Very Hard','Expert','Advanced Expert','Master','Grandmaster','Legendary'][world],color:['#bd679c','#db667d','#ce5283','#858bdf','#a576df','#edaa6c'][world]};}

export const challengeCache=new Map()
export const config=n=>challengeCache.get(n)
