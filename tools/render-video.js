const { chromium } = require('playwright'); const fs = require('fs'); const { spawn } = require('child_process');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file:///home/user/geometry-motion/'+(process.env.PAGE_NAME||'factor')+'.html');
  await p.evaluate(() => { window.__capture = true; });
  // audio -> wav
  const sr = 44100;
  const pcm = await p.evaluate(sr => { const [L, R] = synthMusic(sr); const out = new Int16Array(L.length * 2); for (let i = 0; i < L.length; i++) { out[2*i] = Math.max(-1, Math.min(1, L[i])) * 32767; out[2*i+1] = Math.max(-1, Math.min(1, R[i])) * 32767; } const u8 = new Uint8Array(out.buffer); let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); }, sr);
  const data = Buffer.from(pcm, 'base64'); const h = Buffer.alloc(44);
  h.write('RIFF',0); h.writeUInt32LE(36+data.length,4); h.write('WAVEfmt ',8); h.writeUInt32LE(16,16); h.writeUInt16LE(1,20); h.writeUInt16LE(2,22);
  h.writeUInt32LE(sr,24); h.writeUInt32LE(sr*4,28); h.writeUInt16LE(4,32); h.writeUInt16LE(16,34); h.write('data',36); h.writeUInt32LE(data.length,40);
  fs.writeFileSync('music.wav', Buffer.concat([h, data]));
  const D = await p.evaluate(() => DURATION), FPS = 30;
  const ff = spawn('ffmpeg', ['-loglevel','error','-y','-f','image2pipe','-framerate',String(FPS),'-i','-','-i','music.wav','-i','tts/voice.wav','-filter_complex','[1:a]aformat=channel_layouts=stereo[m];[2:a]aformat=channel_layouts=stereo,volume=1.15[v];[m][v]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]','-map','0:v','-map','[a]','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-preset','medium','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart','/home/user/geometry-motion/'+(process.env.PAGE_NAME||'factor')+'.mp4'], { stdio: ['pipe','inherit','inherit'] });
  for (let f = 0; f < D * FPS; f++) {
    const u = await p.evaluate(t => { renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', .92); }, f / FPS);
    if (!ff.stdin.write(Buffer.from(u.slice(23), 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done');
})();
