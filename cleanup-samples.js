import fs from 'fs';
import path from 'path';

// 定义目标目录
const __dirname = path.dirname(new URL(import.meta.url).pathname);
const samplesDir = path.join(__dirname, 'public', 'samples');

// 遍历目录函数
function cleanDirectory(dir) {
  try {
    // 读取目录内容
    const items = fs.readdirSync(dir);
    
    items.forEach(item => {
      const itemPath = path.join(dir, item);
      const stats = fs.statSync(itemPath);
      
      if (stats.isDirectory()) {
        // 递归处理子目录
        console.log(`处理目录: ${itemPath}`);
        cleanDirectory(itemPath);
      } else if (stats.isFile()) {
        // 检查文件扩展名
        const ext = path.extname(item).toLowerCase();
        if (ext !== '.mp3') {
          // 删除非mp3文件
          console.log(`删除文件: ${itemPath}`);
          fs.unlinkSync(itemPath);
        } else {
          console.log(`保留文件: ${itemPath}`);
        }
      }
    });
  } catch (error) {
    console.error(`处理目录 ${dir} 时出错:`, error.message);
  }
}

// 开始清理
console.log('开始清理样本文件，只保留MP3格式...');
cleanDirectory(samplesDir);
console.log('清理完成！');