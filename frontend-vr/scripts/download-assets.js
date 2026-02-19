/**
 * 素材下载脚本
 * 下载所有网络素材到本地 public/assets 目录
 * 运行: node scripts/download-assets.js
 */

import https from 'https';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 画作图片 (Wikipedia Commons - CC0/公共领域)
const IMAGES = [
  {
    name: 'starry-night.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/1280px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg',
    desc: '星夜 - 梵高'
  },
  {
    name: 'great-wave.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Tsunami_by_hokusai_19th_century.jpg/1280px-Tsunami_by_hokusai_19th_century.jpg',
    desc: '神奈川冲浪里 - 葛饰北斋'
  },
  {
    name: 'girl-pearl-earring.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/1665_Girl_with_a_Pearl_Earring.jpg/800px-1665_Girl_with_a_Pearl_Earring.jpg',
    desc: '戴珍珠耳环的少女 - 维米尔'
  },
  {
    name: 'mona-lisa.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg/800px-Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg',
    desc: '蒙娜丽莎 - 达芬奇'
  },
  {
    name: 'birth-of-venus.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project_-_edited.jpg/1280px-Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project_-_edited.jpg',
    desc: '维纳斯的诞生 - 波提切利'
  },
  {
    name: 'the-scream.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Edvard_Munch%2C_1893%2C_The_Scream%2C_oil%2C_tempera_and_pastel_on_cardboard%2C_91_x_73_cm%2C_National_Gallery_of_Norway.jpg/800px-Edvard_Munch%2C_1893%2C_The_Scream%2C_oil%2C_tempera_and_pastel_on_cardboard%2C_91_x_73_cm%2C_National_Gallery_of_Norway.jpg',
    desc: '呐喊 - 蒙克'
  }
];

// 背景音乐使用用户提供的 bg.mp3，不需要下载

const ASSETS_DIR = path.join(__dirname, '..', 'public', 'assets');
const IMAGES_DIR = path.join(ASSETS_DIR, 'images');

// 确保目录存在
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// 下载文件
function downloadFile(url, dest, desc) {
  return new Promise((resolve, reject) => {
    console.log(`下载: ${desc}`);
    console.log(`  URL: ${url}`);
    
    const file = fs.createWriteStream(dest);
    const protocol = url.startsWith('https') ? https : http;
    
    const request = protocol.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    }, (response) => {
      // 处理重定向
      if (response.statusCode === 301 || response.statusCode === 302) {
        file.close();
        fs.unlinkSync(dest);
        downloadFile(response.headers.location, dest, desc).then(resolve).catch(reject);
        return;
      }
      
      if (response.statusCode !== 200) {
        file.close();
        fs.unlinkSync(dest);
        reject(new Error(`HTTP ${response.statusCode}`));
        return;
      }
      
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        console.log(`  完成: ${dest}`);
        resolve();
      });
    });
    
    request.on('error', (err) => {
      file.close();
      fs.unlinkSync(dest);
      reject(err);
    });
    
    request.setTimeout(120000, () => {
      request.destroy();
      reject(new Error('下载超时'));
    });
  });
}

async function main() {
  console.log('=== 素材下载脚本 ===\n');
  
  ensureDir(IMAGES_DIR);
  
  console.log('--- 下载画作图片 ---\n');
  for (const img of IMAGES) {
    const dest = path.join(IMAGES_DIR, img.name);
    if (fs.existsSync(dest)) {
      console.log(`跳过 (已存在): ${img.desc}`);
      continue;
    }
    try {
      await downloadFile(img.url, dest, img.desc);
    } catch (err) {
      console.error(`  失败: ${err.message}`);
    }
  }
  
  console.log('\n=== 下载完成 ===');
  console.log(`图片目录: ${IMAGES_DIR}`);
  console.log('背景音乐: 使用本地 bg.mp3');
}

main().catch(console.error);
