# 京华胜迹 · 北京古建三维漫游

[开始游览](https://menghao11.github.io/boyaweb/beijing/) · [圆明园](https://menghao11.github.io/boyaweb/)

在底部切换祈年殿、天坛、天安门、太和殿和故宫。拖动改变方位和俯仰，用双指或鼠标滚轮缩放。支持日景、暮色、自动环绕和隐藏界面。轻点画面恢复界面。

三组独立场景以明清建筑为题。天安门呈现历史风貌，故宫和天坛突出中轴线与主要建筑。建筑尺寸、院落间距、植被、配殿和远景经过艺术化处理，适用于观赏和教学，不能用于测绘。

## 运行与开发

解压后直接用支持 WebAssembly 的浏览器打开 dist/index.html。所有渲染代码已内嵌或放在同目录，离线可用。发布到 GitHub Pages 时将 dist 内的文件复制到 gh-pages 分支的 beijing 目录。

- dist/landmarks.js 定义三个场景与主体建筑的参数化几何。
- dist/geometry.js 提供面片、屋顶、附属殿宇、石桥和树木。
- dist/viewer.js 管理相机、触控与日暮切换。
- raster.ts 沿用圆明园的 AssemblyScript 软件光栅器。修改引擎后，在 Linux 上运行以下命令生成 dist/engine.js。

```sh
npm install --no-save assemblyscript@0.28.8
PATH="$PWD/node_modules/.bin:$PATH" sh build.sh
```

## 建筑参考

[故宫博物院 · 太和殿](https://www.dpm.org.cn/explore/building/236465.html) · [北京市政府 · 天安门与金水桥](https://www.beijing.gov.cn/renwen/zt/pwzz/index.html) · [北京市公园管理中心 · 祈年殿](https://gygl.beijing.gov.cn/whgy/whgy_wsgc/201912/t20191206_885633.html)
