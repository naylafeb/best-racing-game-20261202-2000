const {chromium}=require('/home/hatch/.hermes/cache/scratch/neon-tools/node_modules/playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:'/opt/meta-chromium/chrome',headless:true,args:['--no-sandbox','--disable-features=LocalNetworkAccessChecks,LocalNetworkAccessChecksWebRTC','--disable-dev-shm-usage','--hatch-webgl-allowed-domains-file=/tmp/webgl-policy.txt','--hatch-webgl-allowed-domains-sha256='+require('node:crypto').createHash('sha256').update(require('node:fs').readFileSync('/tmp/webgl-policy.txt')).digest('hex')]});
 const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
 const cdp=await page.context().newCDPSession(page);
 await cdp.send('Browser.grantPermissions',{origin:'http://127.0.0.1:8082',permissions:['localNetworkAccess']}).catch(e=>console.log(e.message));
 page.on('pageerror',error=>console.log('PAGE ERROR',error.message));
 await page.route('http://127.0.0.1:8082/**',async route=>{const response=await page.request.get(route.request().url());await route.fulfill({response});});
 await page.goto('http://127.0.0.1:8082');await page.waitForTimeout(600);
 await page.screenshot({path:'/home/hatch/.hermes/cache/scratch/neon-menu.jpg',quality:85});
 await page.click('#start');await page.waitForTimeout(3700);
 await page.screenshot({path:'/home/hatch/.hermes/cache/scratch/neon-track.jpg',quality:85});
 console.log(await page.evaluate(()=>window.nightCircuit.telemetry));
 await browser.close();
})();
