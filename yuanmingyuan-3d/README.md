# 圆明园 · 三维漫游

浏览器中的三维园林。双击 dist/index.html 或将 dist 目录作为静态网站根目录即可运行。浏览器需支持 WebAssembly，运行时无需网络请求或第三方依赖。支持鼠标或触摸旋转、双指缩放、自动环绕、日景与暮色、三园鸟瞰和景点跳转。

## 模型与渲染

- dist/garden.js 用程序生成屋脊、瓦面、柱网、格窗、石桥、水岸和植物。场景采用固定随机种子。
- dist/viewer.js 处理相机、场景定位、交互及分辨率。
- raster.ts 使用 AssemblyScript 编写透视投影、深度测试、阴影贴图、反射和水面着色，编译结果内嵌在 dist/engine.js。
- 重编译需要 Node.js 和 AssemblyScript 0.28.8。在 Linux 中运行 npm install --no-save assemblyscript@0.28.8，再运行 PATH="$PWD/node_modules/.bin:$PATH" sh build.sh。已有编译产物，可跳过此步骤。

## 场景依据与范围

该作品是历史园林的艺术想象。景点采用近似方位和压缩尺度，西洋楼为综合示意。园路、水系、殿宇尺寸、装饰、植被均不适合作为测绘与文物修复依据。

- [圆明园遗址公园 · 蓬岛瑶台](https://www.yuanmingyuanpark.cn/cgll/zyjd/ymy/fhjq/201101/t20110105_231469.html)
- [圆明园遗址公园 · 鉴碧亭](https://www.yuanmingyuanpark.cn/cgll/zyjd/qcy/201101/t20110105_231484.html)
- [故宫博物院 · 圆明园长春园图](https://www.dpm.org.cn/ancient/yuanmingqing/160017.html)
- [中国人民大学清史研究所 · 论圆明园离宫渊源及其布局形制](https://iqh.ruc.edu.cn/old/qdhjylyjzx/xszl/ylfj/357f9502afc845f8aa3a7d67386e024a.htm)
