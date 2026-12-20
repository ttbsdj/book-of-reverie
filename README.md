# 梦隙之书

一款可以离线游玩的第一人称 3D 解谜游戏。你从晨光卧室醒来，和魔法书一起寻找出口。序章的终点是云上花庭，第一关从萤光秘林开始，在树心阁收尾。

![从云上花庭入口望向莲花泉与圣坛](docs/cloud-garden.jpg)

## 开始游玩

从[私有发布页](https://github.com/ttbsdj/book-of-reverie/releases/latest)下载。只有获得此仓库访问权限的账号可以看到附件。下载后无需联网即可游玩。

| 版本 | 使用方式 |
| --- | --- |
| Setup | Windows 64 位。打开安装向导，点「下一步」，浏览或手动输入空目录，如 `D:\Games\梦隙之书`。只选盘符会自动添加游戏子目录。 |
| Portable | Windows 64 位。直接运行单文件，首次解包需要一点时间。 |
| Playtest | 解压并用支持 WebGL 2 的 Chrome 或 Edge 打开 `index.html`，请开启硬件加速。 |

Windows 版尚未签名。主线在关键节点自动存档，继续游戏时从所在区域入口恢复。独立版数据位于 `%APPDATA%\BookOfReverie`。窗口试玩版在浏览器里另存进度。标题页的「第一关试玩」会直接进入森林，本次试玩不会覆盖主线。

## 操作

| 动作 | 操作方式 |
| --- | --- |
| 移动、加速 | WASD 移动，在所有区域按住左侧或右侧 Shift 加速，松开恢复步行 |
| 环顾 | 移动鼠标或按方向键 |
| 对话、开门、解谜 | 鼠标左键 |
| 拾取、放下、拼合 | 对准物品按 E |
| 感应林中目标 | H，需要开启目标指引 |
| 跳过开场或场景演出 | 空格 |
| 暂停、释放鼠标 | Esc |
| 独立版全屏切换 | F11 或 Alt + Enter |

独立版首次全屏启动，之后记住上次显示模式。探索时鼠标锁在游戏内，水平转向没有圈数限制。窗口试玩版的鼠标可以自由移出画面，也可以用方向键连续转身。

靠近栗羽，用鼠标左键交谈。对白以文字显示，点击「继续交谈」翻到下一句。

<details>
<summary>卡关时展开查看路线</summary>

1. 瞄准窗边的苹果按 E，找到圆桌上的白瓷盘，再按 E。左键开门，走进光幕。
2. 在云上花庭唤醒许愿泉。水柱涌起后，回到圣坛上的魔法书旁，选择「进入第一关」。
3. 找守林鸮栗羽交谈并接过引路羽。五道封印可按任意顺序解开，进度随主线存档保留。走近水晶后左键解谜，解开后按 E 拾取。谜盘可以重置或点击「栗羽提示」。
4. 树桩的水渠要全部接通，菌伞要回应两段旋律。石门的每片叶子只能走一次，倒木的萤灯会联动，月岩上的三个天体要对准指定月相。
5. 在树屋门前左侧的星台按 E 拼合钥匙。左键触碰树心锁，回答问题后进门。可以回林中看看，再回来作答。翻开书桌上的魔法书完成第一关。读完后选择「再逛一会儿」可以留在原来的存档中自由探索。

</details>

## 更新和换盘

1.0 玩家先手动安装一次新版。已有安装会沿用原目录。想换盘时，请先在 Windows 设置中的「已安装的应用」卸载原版，再运行安装向导选择新位置。卸载会保留存档。

在标题页或暂停菜单点「检查更新」。独立版经确认后使用系统默认安装位置的 GitHub CLI 或 Git for Windows 的已登录账号读取私有发布页。账号需有仓库读取权限，凭据不会打包进游戏。发现新版后选择「下载并安装」，游戏会核对安装包大小与 [GitHub 发布附件](https://docs.github.com/en/rest/releases/assets) 的 SHA-256，校验通过后退出并打开安装向导。

免安装玩家若想继续使用单文件，可在发布页另下 Portable。没有本机 GitHub 登录环境、或使用窗口版时，可直接进入发布页，通过已授权的浏览器账号下载。

## 构建与测试

使用 Windows、Node.js、npm 和本机 Chrome。运行 `npm ci` 安装锁定依赖。执行 `npm run build` 生成已嵌入美术和代码的单文件 `index.html`。

使用 `node tools/build.mjs station` 生成供开发者测试的 `dist/梦隙之书-第二关试玩.html`。它从潮汐车站开始，用独立的浏览器存档保存进度。正式发行版保留原来的入口和主线流程。

- `npm test` 验证谜题、任务门槛、存档、碰撞、鼠标和更新发布逻辑，包含六份档案的唯一解校验。
- `npm run test:browser` 验证实际场景、键鼠流程和通关路径。随后运行 `node tools/tunnel-test.mjs --compact --lock` 可以补测小窗口鼠标锁定模式。`npm run test:updates` 验证两种窗口尺寸下的更新界面。
- `npm run pack:win` 构建 Windows 发行文件与校验清单，输出在 `dist`。使用 Electron 45.5.0 官方 win32-x64 ZIP 和 NSIS。可以将 `REVERIE_ELECTRON_ZIP` 指向官方归档，将 `MAKENSIS` 指向 makensis.exe。打包脚本也会查找本机缓存。
- `node tools/installer-test.mjs` 测试安装目录规则。两个 EXE 都可带 `--reverie-check` 参数在临时目录验证游戏启动及全屏切换。

## 向玩家发布下一版

游戏跟踪私有仓库的最新正式 Release。普通源码提交、草稿和预发布版不会触发更新。

1. 合入改动后，在 main 上用 `npm version patch --no-git-tag-version` 递增版本，也可按需要选择 minor。打包使用根目录 package.json 的版本。同步维护 desktop/package.json，改写 RELEASE.md 作为本次发布说明。
2. 运行 `npm test`、`npm run pack:win`、`npm run test:browser` 和 `npm run test:updates`，验证两份 EXE。
3. 提交本版源码、版本号与发布说明，执行 `git push origin main`。确保工作区干净且本地 HEAD 与远端 main 一致。
4. 使用有发布权限的 GitHub 账号执行 `npm run release:win`。脚本核对私有仓库和构建清单，上传三份附件，逐份验证 SHA-256，再发布为最新版。中断时可在同一提交、同一套构建文件下重试。已发布的版本不会被覆盖。

## 项目结构

- `src/story.js` 与 `src/main.js` 负责主线进度和存档。`src/explore.js` 与 `src/mouse-look.js` 负责移动、碰撞与鼠标。
- `src/cloud-garden.js`、`src/wishing-spring.js` 负责花庭与喷泉。`src/keeper.js`、`src/forest-rites.js`、`src/seals.js` 负责栗羽、对话和谜题。
- `src/station-rift.js`、`src/tide-events.js` 负责车站和入场演出。`src/time-tunnel.js`、`src/atlantis.js` 负责新场景。`src/dossiers.js` 定义谜题规则，`src/archive.js` 负责界面和交互。
- `desktop` 包含 Windows 外壳、安装向导与更新服务。`tools` 包含构建、测试和发布脚本。
- 美术素材和生成说明见 [卧室与基础场景](assets/README.md)、[云上花庭](assets/GARDEN.md)、[森林](assets/FOREST.md)和[地表](assets/SOIL.md)。HTML 内含 Three.js 许可，桌面版随附相关运行时许可。
