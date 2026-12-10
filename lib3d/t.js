const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('console',m=>console.log('C',m.text()));p.on('pageerror',e=>console.log('E',e.message));
await p.goto('file://'+__dirname+'/test.html');await p.waitForFunction('window.ready');
let t0=Date.now();
for(let i=0;i<10;i++){await p.evaluate(t=>window.renderFrame(t),i/30);await p.locator('#c').screenshot({path:'/tmp/claude-0/s/053653362834/f3d_'+i+'.png'});}
console.log('ms/frame',(Date.now()-t0)/10);await b.close();})();
