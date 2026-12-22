# japanese-reading-learner

一个仿照“文法学习器”风格制作的日语 N2 阅读学习器，包含浏览器版本和 Android 版本。

本项目参照 [JLPT N2 大题目标](https://www.jlpt.jp/guideline/pdf/n2.pdf) 编写原创模拟材料，不收录真题，也未经官方难度认证。注重中长篇阅读训练，不包含短文，也不按整套试卷配题。

## 当前版本

- 浏览器版：用 Python 标准库启动本地 Web 服务，电脑浏览器或同 Wi-Fi 手机浏览器都可以访问。
- Android 版：原生 WebView 壳，离线内置网页、80 篇阅读数据和语法索引，不需要电脑运行 Python 服务。
- 内容规模：80 篇，合计 228 道四选一。中篇 40 篇（每篇 3 题）、双文比较 14 篇（每组 2 题）、信息检索 12 篇（每篇 2 题）、主张理解 14 篇（每篇 4 题）。
- 答题时可展开无注音原文，作答后显示正确答案、答案中译、原文依据和依据中译。
- 新版使用独立文章编号，旧题记录保留在原存储中，不计入替换后的新题成绩。
- 评分方式：满分 100 分，句子熟练度、理解题正确率和完成度共同参与评分。

## 主要功能

- 主页：学习、复习、文章库。
- 学习：按设置抽取未学习文章，支持阅读量升序、阅读量降序、随机学习。
- 复习：优先抽取已学习但弱项较多或分数较低的文章。
- 全文阅读：按段落显示日文，逐字假名可隐藏，不显示翻译。
- 逐句学习：每句单独学习，不显示假名注音，可展开中文翻译和语法说明。
- 语法分色：句中语法结构会按“内容、语法、后项”等部分用颜色对应标出。
- 文法学习器索引：已收录语法显示对应等级，未收录显示“未收录”。
- 理解检测：每篇文章 2～4 道选择题，选项作答后显示中文为主体的答案详解。
- 文章库：支持按阅读题型、状态、题材和关键词组合筛选，不影响主页学习抽取。

## 浏览器版启动

双击：

```text
run.bat
```

或在项目目录运行：

```powershell
python app.py --open
```

如果系统使用 Windows Python 启动器：

```powershell
py app.py --open
```

默认端口是 `8081`。启动后会显示电脑访问地址和同 Wi-Fi 手机访问地址。

## Android 版

Android 工程位于：

```text
android/
```

Android 版会把下面内容打包进 APK：

```text
static/
data/readings.json
data/grammar_index.json
```

不会打包：

```text
data/progress.json
android/app/build/
android/.gradle/
dist/
```

安卓端学习记录保存在应用私有数据中，不使用浏览器版的 `data/progress.json`。只要包名 `com.easonouki.japanesereadinglearner` 不变，并且是覆盖安装而不是卸载重装，手机端进度会保留。

命令行构建调试 APK：

```powershell
cd android
.\gradlew.bat :app:assembleDebug
```

生成位置：

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

如果本机默认 Java 版本过低，请使用 Android Studio 自带 JBR 或 JDK 17+。

## 数据文件

```text
data/readings.json       # 80 篇阅读、逐句翻译、语法标注、理解题
data/grammar_index.json  # 用于判断语法是否来自文法学习器
data/progress.json       # 浏览器版本地学习记录，首次学习后自动生成
```

`data/progress.json` 是个人学习数据，不应上传 GitHub，也不应打包进 APK。

## 内容与版权策略

- 新版使用 AI 辅助改稿，注音、分句、答案依据均建议人工复核。
- 执行 `python scripts/validate_readings.py` 检查全部文章的题型、逐字注音覆盖、语法片段、选项和原文依据。旧模板生成器只写入 tmp/。
- 不复制 JLPT 真题。
- 不复制网上文章。
- 如果以后引入外部材料，只能使用公版、明确 Creative Commons 授权或明确允许再利用的文本，并必须在 `sourceType`、`sourceNote`、`examTag` 中标明来源。
- 生成式原创内容仍建议人工复核表达、难度和答案依据。

## 项目结构

```text
japanese-reading-learner/
├─ app.py                 # 浏览器版本地 Web 服务
├─ run.bat                # Windows 双击启动入口
├─ data/                  # 阅读数据、语法索引、本地进度
├─ static/                # 前端页面、样式和交互逻辑
├─ scripts/               # 内容生成与维护脚本
└─ android/               # Android WebView 版本工程
```

## GitHub 上传范围

建议上传：

```text
app.py
run.bat
README.md
CONTENT_EXPANSION_PLAN.md
data/readings.json
data/grammar_index.json
static/
scripts/
android/ 源码与 Gradle 配置
```

不建议上传：

```text
data/progress.json
__pycache__/
*.pyc
android/.gradle/
android/app/build/
dist/
*.jks
*.keystore
```
