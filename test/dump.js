const path=require('path');for(const f of ['core.js','units1.js','units2.js','units3.js','units4.js'])require(path.join(__dirname,'..',f));
const FE=globalThis.FE;const seed=+process.argv[2]||5;const only=process.argv[3];
for(const u of FE.units){if(only&&!only.split(',').includes(u.id))continue;for(const s of u.skills)(s.g||[]).forEach((g,i)=>{const r=FE.withSeed(seed*1000+i,g);const q=FE.build(r,'mc');console.log(`[${u.id}/${s.id}/${i}] ${q.prompt.replace(/\n/g,' / ')}\n  => ${q.choices[q.ans]}   {${q.choices.filter((c,j)=>j!==q.ans).join(' | ')}}\n  sol: ${q.sol.replace(/\n/g,' / ')}`)})}
