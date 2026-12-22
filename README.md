# 梦隙之书

**v0.1.8 · 第二位乘客**

九岁那年，林小满坐在车站等爸爸。十八年后，她要给那个雨夜画上最后一页。可每个人都记得她说过一句话，只有她自己想不起来。

《梦隙之书》是一款可离线游玩的第一人称 3D 解谜游戏。从晨光卧室和云上花庭出发，穿过萤光秘林、潮汐车站、时空隧道和沉星王庭。到达深海车站后，车票将带你走进画里。本版包含序章、七关主线和可操作的尾声。

![第四关晴雨长街，左侧的引船钟和黄伞，右侧的水果车，远处的玻璃车站](docs/harbour.jpg)

| 第五关 · 极光剧院 | 第六关 · 散场以后的雪 |
| --- | --- |
| ![从观众席望向舞台](docs/theatre.jpg) | ![撕开的纸幕背后](docs/snow.jpg) |

<details>
<summary>另看三张实机画面</summary>

![雨中的长街](docs/rain.jpg)

![第七关，未署名的站台](docs/press.jpg)


![从云上花庭入口望向莲花泉与圣坛](docs/cloud-garden.jpg)

</details>

## 开始游玩

从[公开发布页](https://github.com/ttbsdj/book-of-reverie/releases/latest)下载。无需登录 GitHub。下载后无需联网即可游玩。

| 版本 | 使用方式 |
| --- | --- |
| Setup | Windows 64 位。打开安装向导，点「下一步」，浏览或手动输入空目录，如 `D:\Games\梦隙之书`。只选盘符会自动添加游戏子目录。 |
| Portable | Windows 64 位。直接运行单文件，首次解包需要一点时间。 |
| Playtest | 解压并用支持 WebGL 2 的 Chrome 或 Edge 打开 `index.html`，请开启硬件加速。 |

Windows 版尚未签名。主线在关键节点自动存档，继续游戏时从所在区域入口恢复。独立版数据位于 `%APPDATA%\BookOfReverie`。窗口试玩版在浏览器里另存进度。标题页的「选择关卡」会列出主线曾到过的地方，点地点名即可从该处开头重玩。重玩不存档，也不会解锁新地点。回到标题页选「继续旅程」就能回到原来的主线。「从头开始」会重置主线存档，保留已解锁的地点。

旧版存档会根据当前位置和任务进度还原足迹。若以前短暂到过某地又折返，没有留下记录，再去一次就会解锁。

**已通关 v0.1.7 的玩家**可以点「继续旅程」，到深海车站车厢内，瞄准座位上的车票按 E，选「前往晴雨长街」。从「选择关卡」重玩不会写入主线存档。

标题页的「第一关试玩」会直接进入森林，本次试玩不会覆盖主线。

## 操作

| 动作 | 操作方式 |
| --- | --- |
| 移动、加速 | WASD 移动，在所有区域按住左侧或右侧 Shift 加速，松开恢复步行 |
| 环顾 | 移动鼠标或按方向键 |
| 对话、开门、解谜 | 鼠标左键 |
| 拾取、放下、拼合 | 对准物品按 E |
| 环境提示 | 探索时按 H。依次查看观察线索、规律、具体做法 |
| 旅途手记 | 探索时按 J 开合，方向键翻页。只显示当前旅程读过的内容 |
| 投影与裁纸 | 拖动灯头、调整距离，或用 A/D 左右移动、W/S 调节大小。E 换物件，R 旋转，空格裁纸 |
| 车站夜班 | Tab 查看换声匣，1 到 4 选两项交换声音。R 拉绳，B 翻手记 |
| 时空隧道 | 按住空格上升，松开下落 |
| 海底 | 空格上浮，Ctrl 或 C 下潜。空气中按空格跳跃，左键操作海螺 |
| 书页里的旅程 | A、D 横向移动，空格跳跃，鼠标或 E 与插画互动 |
| 跳过开场或场景演出 | 空格 |
| 暂停、释放鼠标 | Esc |
| 独立版全屏切换 | F11 或 Alt + Enter |

独立版首次全屏启动，之后记住上次显示模式。探索时鼠标锁在游戏内，水平转向没有圈数限制。窗口试玩版的鼠标可以自由移出画面，也可以用方向键连续转身。

回忆中的时间会暂停。可以点画面里的物件、拖动某些东西，或用 Tab 移动焦点、按回车操作。对照画面时，F 翻转，左右方向键移动玻璃。可以点「提示」或按 H，分三步获得帮助。已完成的片段可以「重温这一幕」，不会丢失印记。

靠近栗羽，用鼠标左键交谈。对白以文字显示，点击「继续交谈」翻到下一句。

<details>
<summary>卡关时展开查看路线</summary>

1. 瞄准窗边的苹果按 E，找到圆桌上的白瓷盘，再按 E。左键开门，走进光幕。
2. 在云上花庭唤醒许愿泉。水柱涌起后，回到圣坛上的魔法书旁，选择「进入第一关」。
3. 找守林鸮栗羽接过引路羽。留意水车和告示牌，看看湖面的演出，转动日晷，试试倒木上的萤阵，最后观察月岩旁的两轮月亮。水车和月湖相通。解开机关后按 E 收起水晶。
4. 在树屋门前左侧的星台按 E 拼合钥匙。左键触碰树心锁，回答问题后进门。可以回林中看看，再回来作答。
5. 潮汐车站有售票室、行李柜、失物招领处和海上站台。机器、广播和脚下的水洼都值得留心。回忆中的六道题不需要计算，收集的数字会按各自的位置记录下来。
6. 到达王庭后先靠近小水母。四座侧庭可以自由选择顺序，完成后去正殿。海底没有氧气倒计时，途中可以随时回到王庭。
7. 在晴雨长街交替观察同一处街景。雨中的桥、伞和晴日的摊位有些不同，留意两只小风车。
8. 在极光剧院先听女孩说话。试试追光灯旁边的裁绳，回到观众席看一看。
9. 散场以后，转动不同排的座椅，听录音里的话从哪里来。记录可以反复翻看。
10. 在印刷所找出喇叭和电话之间的联系，再去找值班员。回到卧室后，早饭还没吃完。

</details>

## 更新和换盘

v0.1.5 至 v0.1.7 玩家可在标题画面或暂停菜单检查更新。已经取得的水晶、车票、记忆印记和到过的关卡会保留。想从头体验重做的机关，可以用「选择关卡」单独重玩。

版本号从 0.1.5 重新起算。使用 1.x 的玩家请先退出游戏，手动下载并运行一次新安装包，或替换免安装文件。独立版存档位置没有变化。切换后可继续在游戏内检查更新。已有安装会沿用原目录。想换盘时，请先在 Windows 设置中的「已安装的应用」卸载原版，再运行安装向导选择新位置。卸载会保留存档。

在标题页或暂停菜单点「检查更新」。独立版通过 GitHub 公开接口检查新版本，无需安装 Git 或登录账号。发现新版后选择「下载并安装」，游戏会核对安装包大小与 [GitHub 发布附件](https://docs.github.com/en/rest/releases/assets) 的 SHA-256，校验通过后退出并打开安装向导。

免安装玩家若想继续使用单文件，可在发布页另下 Portable。窗口版玩家可以直接在浏览器中下载 Playtest。

## 构建与测试

使用 Windows、Node.js、npm 和本机 Chrome。运行 `npm ci` 安装锁定依赖。执行 `npm run build` 生成已嵌入美术和代码的单文件 `index.html`。

使用 `node tools/build.mjs station` 生成供开发者测试的 `dist/梦隙之书-第二关试玩.html`。它从潮汐车站开始，用独立的浏览器存档保存进度。使用 `npm run build:tour` 可生成本地 `dist/梦隙之书-全关卡试玩.html`，直接进入 18 个地点，进度与正常游戏隔离。正式发行版保留主线解锁限制。

- `npm test` 检查猫站长夜班每种可达局面是否都有解，验证谜题、任务门槛、存档、碰撞、鼠标和更新发布逻辑，包含六幕回忆的交互和关卡重玩测试。
- `npm run test:browser` 验证实际场景、键鼠流程和通关路径。给 `tools/forest-test.mjs`、`tools/tunnel-test.mjs`、`tools/ocean-test.mjs`、`tools/folio-test.mjs` 加上 `--compact --lock` 参数，可以用 Node 逐一补测小窗口锁鼠模式和替代解法。`npm run test:updates` 验证两种窗口尺寸下的更新界面。
- `npm run pack:win` 构建 Windows 发行文件与校验清单，输出在 `dist`。使用 Electron 45.5.0 官方 win32-x64 ZIP 和 NSIS。可以将 `REVERIE_ELECTRON_ZIP` 指向官方归档，将 `MAKENSIS` 指向 makensis.exe。打包脚本也会查找本机缓存。
- `node tools/installer-test.mjs` 测试安装目录规则。两个 EXE 都可带 `--reverie-check` 参数在临时目录验证游戏启动及全屏切换。

## 向玩家发布下一版

游戏跟踪公开仓库的最新正式 Release。普通源码提交、草稿和预发布版不会触发更新。

1. 每次发行前执行一次 `npm run bump:patch`，同步项目、桌面端和依赖锁文件的版本号。自 0.1.5 起只增加末段，依次为 0.1.6、0.1.7、0.1.8，过了 0.1.9 就是 0.1.10。只有项目所有者明确要求升级至 0.2.0 时，才调整 `tools/version.mjs` 的系列起点和对应测试。保留历史 1.x 标签。更新 `RELEASE.md` 作为本次发布说明。
2. 运行 `npm test`、`npm run pack:win`、`npm run test:browser` 和 `npm run test:updates`，验证两份 EXE。
3. 提交本版源码、版本号与发布说明，执行 `git push origin main`。确保工作区干净且本地 HEAD 与远端 main 一致。
4. 使用有发布权限的 GitHub 账号执行 `npm run release:win`。脚本核对公开仓库和构建清单，上传三份附件，逐份验证 SHA-256，再发布为最新版。中断时可在同一提交、同一套构建文件下重试。已发布的版本不会被覆盖。

## 项目结构

- `src/folio-progress.js` 校验第四关起的机关状态，`src/handbook.js` 只展示当前旅程已读的章节。`src/harbour.js`、`src/theatre.js`、`src/snow.js`、`src/press.js`、`src/dawn.js` 分别处理新区域的交互。
- `assets/folio/` 包含为本作生成的场景美术原稿。构建时将它们转为 WebP 嵌入离线包。`src/folio-sky.js` 负责全景天空、港口水面和石板积水的实时反射，`src/loggias.js` 搭建剧场包厢与拱廊。

- `src/forest-quests.js`、`src/station-quests.js` 和 `src/sea-world.js` 组织区域机关。`src/grove-progress.js`、`src/platform-progress.js` 和 `src/sea-progress.js` 负责进度校验和旧存档衔接。
- `src/night-progress.js` 处理猫站长对各种声音的反应，`src/compare-pictures.js` 处理两幅证词的比对。分级提示由 `src/clues.js` 和各区域脚本管理。
- `src/borrowed-word.js` 与 `src/paper-voyage.js` 承载书页冒险。`src/royal-bell.js`、`src/palace-window.js`、`src/station-memory.js` 与 `src/deep-station.js` 负责第三关结尾。
- `src/story.js` 与 `src/main.js` 负责主线进度和存档。`src/explore.js` 与 `src/mouse-look.js` 负责移动、碰撞与鼠标。
- `src/cloud-garden.js`、`src/wishing-spring.js` 负责花庭与喷泉。`src/keeper.js`、`src/forest-rites.js`、`src/seals.js` 负责栗羽、对话和谜题。
- `src/station-rift.js`、`src/tide-events.js` 负责车站和入场演出。`src/time-tunnel.js`、`src/atlantis.js` 负责新场景。`src/dossiers.js` 定义谜题规则，`src/archive.js`、`src/memory-art.js` 和 `src/memory-gestures.js` 负责交互插画与手势。`src/chapters.js` 管理关卡足迹和重玩起点。
- `desktop` 包含 Windows 外壳、安装向导与更新服务。`tools` 包含构建、测试和发布脚本。
- 美术素材和生成说明见 [卧室与基础场景](assets/README.md)、[云上花庭](assets/GARDEN.md)、[森林](assets/FOREST.md)和[地表](assets/SOIL.md)。HTML 内含 Three.js 许可，桌面版随附相关运行时许可。
