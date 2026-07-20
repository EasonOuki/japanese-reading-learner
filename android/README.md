# japanese-reading-learner Android 版

这是阅读学习器的 Android WebView 版本。它复用浏览器版前端界面，并把阅读数据打包进 APK，因此安装后可以离线使用。

## 设计

- 使用原生 Android WebView 加载 `assets/www/index.html`。
- 构建时自动同步根目录 `static/` 到 APK 的 `assets/www/`。
- 构建时自动同步 `data/readings.json` 和 `data/grammar_index.json` 到 APK 的 `assets/data/`。
- 不打包 `data/progress.json`，避免把个人学习记录带进 APK。
- 安卓端进度保存在应用私有 `SharedPreferences` 中。
- 包名为 `com.easonouki.japanesereadinglearner`。
- 图标为自制“阅读”文字图标，没有使用外部图片素材。

## 构建

用 Android Studio 打开本目录：

```text
android/
```

或使用命令行：

```powershell
cd android
.\gradlew.bat :app:assembleDebug
```

生成的调试 APK：

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

## 进度保留条件

- 更新时保持同一个 `applicationId`：`com.easonouki.japanesereadinglearner`
- 使用覆盖安装，不要先卸载旧版本。
- 不要在手机系统设置里清除应用数据。

## 隐私与上传

Android 工程可以上传源码、Gradle 配置、图标资源和说明文件。

不要上传：

```text
android/.gradle/
android/build/
android/app/build/
*.jks
*.keystore
```
