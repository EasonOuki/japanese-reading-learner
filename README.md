# japanese-reading-learner

一个仿照“文法学习器”风格制作的日语 N2+ 阅读学习器，包含浏览器版本和 Android 版本。

当前内容为项目原创阅读材料：不复制 JLPT 真题，不冒充真题，不搬运网络文章，目标是尽量避免版权风险，同时保留接近 N2、略高于普通 N2 的阅读训练强度。

## 当前版本

- 浏览器版：用 Python 标准库启动本地 Web 服务，电脑浏览器或同 Wi-Fi 手机浏览器都可以访问。
- Android 版：原生 WebView 壳，离线内置网页、80 篇阅读数据和语法索引，不需要电脑运行 Python 服务。
- 内容规模：80 篇原创 N2+ 风格长文。
- 题目规模：长文显示 4 道理解检测题，选择后立即显示答案详解。
- 评分方式：满分 100 分，句子熟练度、理解题正确率和完成度共同参与评分。

## 主要功能

- 主页：学习、复习、文章库。
- 学习：按设置抽取未学习文章，支持阅读量升序、阅读量降序、随机学习。
- 复习：优先抽取已学习但弱项较多或分数较低的文章。
- 全文阅读：显示全文日文，带逐字假名注音，不显示翻译。
- 逐句学习：每句单独学习，不显示假名注音，可展开中文翻译和语法说明。
- 语法分色：句中语法结构会按“内容、语法、后项”等部分用颜色对应标出。
- 文法学习器索引：已收录语法显示对应等级，未收录显示“未收录”。
- 理解检测：每篇文章 2～4 道选择题，选项作答后显示中文为主体的答案详解。
- 文章库：支持按状态、题材和关键词筛选。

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

- 当前 80 篇均为项目原创 N2+ 风格阅读。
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
