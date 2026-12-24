const {chromium}=require('playwright');
const S={web:[1440,900,1.25],movil:[390,844,2.5],tarjeta:[1050,680,1],tarjeta2:[1050,680,1],hoja:[1240,1754,.6],muestras:[1200,500,1],post1:[1080,1350,.75],post2:[1080,1350,.75],post3:[1080,1350,.75],perfil:[390,844,2.5],historia:[1080,1920,.55],feed:[390,844,2.5]};
(async()=>{const b=await chromium.launch();const order=process.argv.slice(2).length?process.argv.slice(2):Object.keys(S);
for(const k of order){const [w,h,d]=S[k];const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:d});await p.goto('file://'+__dirname+'/superficies.html#'+k);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250);await p.screenshot({path:''+__dirname+'/out/'+k+'.jpg',type:'jpeg',quality:90});await p.close();console.log(k)}
await b.close()})();
