Folio
在浏览器打开 Folio.html 即可离线体验。使用手机时可通过静态站点托管此文件。阅读数据保存在当前浏览器。
首页点 The story so far → Continue reading → 轻触正文打开设置 → Finish excerpt → 选择感受并查看下一本。
六本书均为短篇改写。首次进入预置《傲慢与偏见》阅读进度。示例进度按段落计算，回顾以当前位置为已读边界，跳读时可能包含跳过的段落。
Folio.fig 是静态画板文件，使用 Figma Import 导入。PNG 为同一组画板备份。
源码构建使用 Node 24，执行 npm ci 和 node build.mjs。test.mjs 用于本机导出，其他环境需调整 Chromium 路径。node fig.mjs 从 PNG 生成静态稿。
