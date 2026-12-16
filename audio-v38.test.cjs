/* Headless Web Audio contract test. Uses a mock context, not device audio playback. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=__dirname,script=fs.readFileSync(path.join(root,'audio-v38.js'),'utf8'),manifest=JSON.parse(fs.readFileSync(path.join(root,'audio-v38/manifest.json')));
const param=()=>({value:0,setTargetAtTime(n){this.value=n},cancelScheduledValues(){},setValueAtTime(n){this.value=n},linearRampToValueAtTime(n){this.value=n}});
const nodes=[],gain=()=>({gain:param(),connect(){},disconnect(){}});
const ac={currentTime:0,state:'running',createGain:gain,createBufferSource(){const s={playbackRate:param(),connect(){},disconnect(){},start(...a){this.args=a;nodes.push(this)},stop(t){this.stopped=t}};return s},createStereoPanner(){return {pan:param(),connect(){},disconnect(){}}},decodeAudioData:async a=>({duration:a==='effects'?22.61:26.6666667})};
const w={};const box={window:w,fetch:async u=>({ok:true,arrayBuffer:async()=>path.basename(u,'.mp3')})};vm.createContext(box);vm.runInContext(script,box);
(async()=>{
const a=w.SF_AUDIO_V38;assert.equal(a.ready(),false);assert.equal(a.play('kick'),false);await a.init(ac,gain());assert.equal(a.ready(),true);assert.equal(a.status().tracks,3);
for(const k of Object.keys(manifest)){assert(a.play(k));const s=nodes.at(-1);assert.equal(s.args[1],manifest[k][0]);assert(Math.abs(s.args[2]-manifest[k][1])<.002);s.onended()}
assert.equal(a.status().voices,0);assert(a.music('menu'));assert.equal(a.status().mode,'menu');const menu=nodes.at(-1);assert.equal(menu.loop,true);ac.currentTime=4;
assert(a.music('combat'));assert.equal(a.status().mode,'combat');assert(menu.stopped>=4);assert(Math.abs(nodes.at(-1).args[1]-4)<.0001);
const count=nodes.length;assert(a.music('combat'));assert.equal(nodes.length,count);ac.currentTime=7;assert(a.music('boss'));assert.equal(a.status().mode,'boss');assert(Math.abs(nodes.at(-1).args[1]-7)<.0001);
assert(a.music('off'));assert.equal(a.status().mode,'off');a.setLevels(1,0);const num=nodes.length;assert(a.play('kick'));assert.equal(nodes.length,num);a.setLevels(0,1);
for(let i=0;i<40;i++)assert(a.play('kick'));assert.equal(a.status().voices,16);
for(const n of nodes.filter(n=>n.buffer?.duration===22.61).slice(-16))n.onended();assert.equal(a.status().voices,0);
for(const k of ['menu','combat','boss','effects'])assert(fs.statSync(path.join(root,'audio-v38',k+'.mp3')).size>20000);
console.log('PASS: 36 sample cues, crossfades + phase alignment, no source per unchanged mode, mute, independent levels, bounded voices, assets present');
})().catch(e=>{console.error(e);process.exitCode=1});
