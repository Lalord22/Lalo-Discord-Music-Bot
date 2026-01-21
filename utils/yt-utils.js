const { spawn, exec } = require('child_process');
const { createAudioResource, StreamType } = require('@discordjs/voice');
const path = require('path');
const fs = require('fs');

// Paths
const bundledCookiesPath = path.join(__dirname, 'cookies.txt');
const workingCookiesPath = path.join(process.cwd(), 'cookies.txt');
const downloadsDir = path.join(process.cwd(), 'downloads');

// Ensure cookies file exists
if (!fs.existsSync(workingCookiesPath) && fs.existsSync(bundledCookiesPath)) {
  fs.copyFileSync(bundledCookiesPath, workingCookiesPath);
  console.log('✅ Copied cookies.txt to working directory.');
}

// Ensure downloads directory exists
if (!fs.existsSync(downloadsDir)) {
  fs.mkdirSync(downloadsDir, { recursive: true });
  console.log('✅ Created downloads directory.');
}

// Generate a unique filename for each download
const generateUniqueFilename = () => {
  const timestamp = new Date().toISOString().replace(/[:.-]/g, '');
  return `audio_${timestamp}.mp4`; // Use MP4 for Discord Opus support
};

// Download and create Discord audio resource
const createAudioResourceFromYtdl = async (url) => {
  return new Promise((resolve, reject) => {
    const filename = generateUniqueFilename();
    const outputPath = path.join(downloadsDir, filename);

    console.log(`🎵 Downloading from YouTube: ${url}`);
    console.log(`📁 Output path: ${outputPath}`);

    const args = [
      '--cookies', workingCookiesPath,
      '-f', 'bestaudio[ext=m4a]/bestaudio/best',
      '--no-playlist',
      '--geo-bypass',
      '--add-header', 'Referer: https://www.youtube.com/',
      '--add-header', 'User-Agent: Mozilla/5.0',
      '-o', outputPath,
      url
    ];

    const ytProcess = spawn('yt-dlp', args, { stdio: ['ignore', 'pipe', 'pipe'] });

    ytProcess.stdout.on('data', (data) => {
      const line = data.toString().trim();
      if (line) console.log(`yt-dlp: ${line}`);
    });

    ytProcess.stderr.on('data', (data) => {
      const line = data.toString().trim();
      if (line) console.error(`yt-dlp error: ${line}`);
    });

    ytProcess.on('exit', (code) => {
      if (code !== 0) {
        return reject(new Error(`yt-dlp exited with code ${code}`));
      }

      if (!fs.existsSync(outputPath)) {
        return reject(new Error('❌ Downloaded audio file not found.'));
      }

      try {
        const resource = createAudioResource(outputPath, { inputType: StreamType.Arbitrary });
        console.log(`✅ Audio resource created successfully: ${filename}`);
        resolve(resource);
      } catch (error) {
        reject(new Error(`Error creating audio resource: ${error.message}`));
      }
    });
  });
};

// Fetch video info (title, duration, etc.)
const getVideoInfo = (url) => {
  return new Promise((resolve, reject) => {
    exec(`yt-dlp -j --no-warnings --no-playlist "${url}"`, { maxBuffer: 1024 * 1024 * 10 }, (err, stdout, stderr) => {
      if (err) return reject(new Error(`Exec error: ${err.message}`));
      if (stderr) console.error(`yt-dlp stderr: ${stderr}`);

      try {
        const jsonEnd = stdout.indexOf('}\n') + 1;
        const jsonPart = stdout.slice(0, jsonEnd);
        const info = JSON.parse(jsonPart);
        resolve(info);
      } catch (parseErr) {
        reject(new Error(`JSON parse error: ${parseErr.message}`));
      }
    });
  });
};

module.exports = { createAudioResourceFromYtdl, getVideoInfo };
