const {chromium}=require('/home/hatch/.hermes/cache/scratch/neon-tools/node_modules/playwright');
const fs=require('node:fs');const assert=require('node:assert/strict');const crypto=require('node:crypto');
(async()=>{
 const {circuit,angleDelta}=await import('../game/track.js');
 const browser=await chromium.launch({executablePath:'/opt/meta-chromium/chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--hatch-webgl-allowed-domains-file=/tmp/webgl-policy.txt','--hatch-webgl-allowed-domains-sha256='+crypto.createHash('sha256').update(fs.readFileSync('/tmp/webgl-policy.txt')).digest('hex')]});
 const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
 await page.route('http://127.0.0.1:8082/**',async route=>{const response=await page.request.get(route.request().url());await route.fulfill({response});});
 const state=()=>page.evaluate(()=>window.nightCircuit.telemetry);const key=async(k,ms)=>{await page.keyboard.down(k);await page.waitForTimeout(ms);await page.keyboard.up(k);};
 await page.goto('http://127.0.0.1:8082');await page.waitForTimeout(200);assert.equal((await state()).state,'ready');
 await page.click('[data-car="wraith"]');assert((await page.locator('[data-car="wraith"]').getAttribute('class')).includes('selected'));await page.click('[data-car="phantom"]');
 await page.click('[data-mode="timeattack"]');await page.click('[data-mode="championship"]');
 await page.click('#start');assert.equal((await state()).state,'countdown');await page.waitForTimeout(3600);
 await key('w',600);let t=await state();assert(t.speed>80,'W acceleration');const initialAngle=t.angle;
 await page.keyboard.down('w');await key('a',230);t=await state();assert(Math.abs(angleDelta(t.angle-initialAngle))>.1,'A steering');await key('d',230);await page.keyboard.up('w');
 await key('ArrowUp',300);let before=(await state()).speed;await key('ArrowDown',240);assert((await state()).speed<before,'Down braking');
 await page.keyboard.down('ArrowUp');await key('ArrowRight',120);await key('ArrowLeft',120);await page.keyboard.up('ArrowUp');
 await page.click('#restart');await page.waitForTimeout(3600);await page.keyboard.down('w');await page.waitForTimeout(650);await page.keyboard.down('Shift');await page.keyboard.down('d');await page.waitForTimeout(120);assert((await state()).drifting,'Shift drift');await page.keyboard.up('d');await page.keyboard.up('Shift');
 await page.keyboard.down('Space');await page.waitForTimeout(250);assert((await state()).boost,'Space boost');const charge=(await state()).nitro;await page.keyboard.up('Space');await page.keyboard.up('w');await page.waitForTimeout(300);assert((await state()).nitro>charge,'nitro recharge');
 await key('w',2100);t=await state();assert(circuit.nearest(t.x,t.y).distance<=56.1,'track boundary clamps car');
 await page.keyboard.press('m');assert.equal(await page.locator('#sound').textContent(),'SOUND ON');await page.keyboard.press('m');
 await page.keyboard.press('r');assert.equal((await state()).state,'countdown');await page.waitForTimeout(3600);await page.keyboard.press('p');const paused=await state();await page.waitForTimeout(200);assert.equal((await state()).time,paused.time);await page.keyboard.press('p');assert.equal((await state()).state,'racing');
 console.log('PASS browser: vehicle/mode selection, countdown, W/Up acceleration, A/D/arrows steering, Down braking, Shift drift, Space nitro/recharge, walls, sound, pause, R restart');
 // A clean race: the controller reads telemetry and sends only real keyboard events.
 await page.click('#restart');await page.waitForTimeout(950);await page.screenshot({path:'screenshots/03-midnight-grid.jpg',type:'jpeg',quality:88});await page.waitForTimeout(2650);
 const held=new Set();let cover=false,nitro=false,lapSet=new Set(),max=0,lastLog=0;const began=Date.now();
 while(Date.now()-began<115000){
  t=await state();if(t.state==='finished')break;lapSet.add(t.lap);max=Math.max(max,t.speed);
  const ahead=circuit.at(t.s+Math.max(48,t.speed*.23));const error=angleDelta(Math.atan2(ahead.y-t.y,ahead.x-t.x)-t.angle);const bend=Math.abs(angleDelta(circuit.at(t.s+150).angle-circuit.at(t.s+20).angle));const target=bend>.8?205:bend>.45?265:bend>.22?330:420;
  const desired=new Set();if(t.speed<target+12)desired.add('w');if(t.speed>target+28)desired.add('s');if(error<-.035)desired.add('a');if(error>.035)desired.add('d');if(Math.abs(error)<.13&&bend<.22&&t.speed>250)desired.add('Space');
  for(const k of held)if(!desired.has(k)){await page.keyboard.up(k);held.delete(k);}for(const k of desired)if(!held.has(k)){await page.keyboard.down(k);held.add(k);}
  if(!cover&&t.progress>900&&t.progress<1800&&t.speed>260){await page.screenshot({path:'screenshots/01-night-circuit.jpg',type:'jpeg',quality:88});cover=true;}
  if(!nitro&&cover&&t.boost&&t.speed>340&&t.progress>1300){await page.keyboard.press('c');await page.waitForTimeout(65);await page.screenshot({path:'screenshots/02-nitro-run.jpg',type:'jpeg',quality:88});await page.keyboard.press('c');nitro=true;}
  if(t.time-lastLog>10){console.log('RACING',JSON.stringify(t));lastLog=t.time;}
  await page.waitForTimeout(27);
 }
 for(const k of held)await page.keyboard.up(k);
 t=await state();console.log('FINISH',JSON.stringify(t));assert.equal(t.state,'finished');assert.equal(t.result.won,true);assert.equal(t.checkpoints,12);assert(cover&&nitro);assert(lapSet.has(2)&&lapSet.has(3));await page.waitForTimeout(100);await page.screenshot({path:'screenshots/04-night-champion.jpg',type:'jpeg',quality:88});
 await page.click('#restart');assert.equal((await state()).state,'countdown');
 // Once loaded, disable networking entirely; the live race must remain playable.
 await page.context().setOffline(true);await page.waitForTimeout(3700);await key('w',500);assert((await state()).speed>70);await page.context().setOffline(false);
 assert.equal(errors.length,0,errors.join('\n'));assert(requests.every(url=>url.startsWith('http://127.0.0.1:8082')||url.startsWith('data:')));
 console.log('PASS browser: keyboard-driven championship victory, laps 1/2/3, 12 gates, victory restart, offline driving, zero JavaScript errors, no external requests');
 fs.writeFileSync('tests/browser-results.json',JSON.stringify({passed:true,errors,requests:[...new Set(requests)],maxSpeed:max,laps:[...lapSet],result:t.result,screenshots:['01-night-circuit.jpg','02-nitro-run.jpg','03-midnight-grid.jpg','04-night-champion.jpg'],capturedAt:new Date().toISOString()},null,2));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
