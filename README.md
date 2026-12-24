# 梦隙之书

**v1.0.0 正式版**　·　第一人称解谜冒险　·　简体中文　·　可离线游玩

星汐电影院明早九点交钥匙。林小满从外地回来，给放了三十二年电影的爸爸剪了一部告别短片。爸爸却从柜子里翻出一个鞋盒。

「小满，最后一场，能点这部吗？」

盒子里是她九岁那年做的《开往海底的火车》。拧动两支铅笔，画着森林的纸带缓缓走过小窗。火车开到树屋就停住了。后半卷呢？

![《梦隙之书》实机画面，夕阳下的小船驶过瀑布](docs/river.jpg)

## [下载 v1.0.0](https://github.com/ttbsdj/book-of-reverie/releases/tag/v1.0.0)

| 下载 | 适用场景 |
| --- | --- |
| [Windows 安装版](https://github.com/ttbsdj/book-of-reverie/releases/download/v1.0.0/BookOfReverie-Setup-1.0.0.exe) | 推荐。首次安装时选择磁盘和空文件夹。已有公开版会沿用原安装目录。 |
| [Windows 免安装版](https://github.com/ttbsdj/book-of-reverie/releases/download/v1.0.0/BookOfReverie-Portable-1.0.0.exe) | 双击运行完整游戏。首次启动解包需要一点时间。 |
| [完整窗口版](https://github.com/ttbsdj/book-of-reverie/releases/download/v1.0.0/BookOfReverie-Playtest-1.0.0.zip) | 解压整个 ZIP，保留 `media` 文件夹，用 Edge 或 Chrome 打开 `index.html`。 |
| [单独试玩渡河](https://github.com/ttbsdj/book-of-reverie/releases/download/v1.0.0/BookOfReverie-River-1.0.0.html) | 下载 HTML，直接用浏览器打开。无需通关前置章节，进度与主线隔离。 |

Windows 版需要 64 位系统，两份 EXE 均未数字签名。浏览器版需要 WebGL 2 和硬件加速。

**旧版玩家请先手动升级一次。** 旧版的「检查更新」可能会跳过 v1.0.0。请退出游戏，从这里下载 Setup 或 Portable。Windows 版沿用原有主线存档和关卡足迹。升级后可在标题画面或暂停菜单检查后续更新。

## 从一张纸开始

从晨光卧室走进云上花庭，穿过萤光秘林、潮汐车站和沉星王庭，再从深海车站回到第一次给爸爸放电影的那个雨天。游戏包含序章、七关主线和可操作的尾声。

**珊瑚图书馆**　写出「彼岸」后，点第二本书登船。小船会自动顺流前进。绕开礁石、浮木和漩涡，朝天边的渡口驶去。已经点亮「远帆」的玩家可以在「选择关卡」里选择「重游渡河」，不会覆盖主线进度。

![极光剧院的纸电影，粉色水母在海底列车上方漂浮](docs/sea-train.jpg)

按 **J** 翻小满的手记，能看到她记起了什么、还在找什么。按 **H** 逐层查看解谜提示。结尾的四秒交给你剪，看完还可以回到剪辑台试试另一版。

| 第四关 · 晴雨长街 | 第六关 · 散场以后的雪 |
| --- | --- |
| ![长椅上的小满抱着鞋盒](docs/waiting.jpg) | ![撕开的纸幕背后](docs/snow.jpg) |

<details>
<summary>另看四张实机画面</summary>

![晴雨长街，左侧的引船钟和黄伞，右侧的水果车，远处的玻璃车站](docs/harbour.jpg)

![雨中的长街](docs/rain.jpg)

![第七关，未署名的站台](docs/press.jpg)


![从云上花庭入口望向莲花泉与圣坛](docs/cloud-garden.jpg)

</details>

## 开始游玩

**通关后的放映**　主线结束后回到标题，在「重温尾声」下方点击「剧情短片」，即可离线观看《留两个座》。全片约 8 分 23 秒，采用 1080p 二维画面、情感配音和中文字幕。两种片尾都能解锁。读取旧版已通关的主线存档也能直接观看。解锁后选择「从头开始」仍会保留短片。

主线在关键节点自动存档，继续游戏时从所在区域入口恢复。独立版数据位于 `%APPDATA%\BookOfReverie`。窗口试玩版在浏览器里另存进度。标题页的「选择关卡」会列出主线曾到过的地方，点地点名即可从该处开头重玩。重玩不存档，也不会解锁新地点。回到标题页选「继续旅程」就能回到原来的主线。「从头开始」会重置主线存档，保留已解锁的地点。

**从 v0.1.9 继续**　进度和已解锁地点会保留。继续游戏不会重播前面的新剧情。想完整看一遍，可以从「选择关卡」重玩晨光卧室。旧通关存档点「重温尾声」后可以在窗边书桌找白纸筒，想从早餐开始则重玩「留两个座」。

标题页的「第一关试玩」会直接进入森林，本次试玩不会覆盖主线。

## 操作

| 动作 | 操作方式 |
| --- | --- |
| 移动、加速 | WASD 移动，在所有区域按住左侧或右侧 Shift 加速，松开恢复步行 |
| 环顾 | 移动鼠标或按方向键 |
| 对话、开门、解谜 | 鼠标左键 |
| 拾取、放下、拼合 | 对准物品按 E |
| 环境提示 | 探索时按 H。依次查看观察线索、规律、具体做法 |
| 旅途手记 | 探索时按 J 开合，方向键翻页。主线回顾只显示当前旅程已确认的事，结局后解锁全片回顾 |
| 投影与裁纸 | 拖动灯头、调整距离，或用 A/D 左右移动、W/S 调节大小。E 换物件，R 旋转，空格裁纸 |
| 车站夜班 | Tab 查看换声匣，1 到 4 选两项交换声音。R 拉绳，B 翻手记 |
| 时空隧道 | 按住空格上升，松开下落 |
| 海底 | 空格上浮，Ctrl 或 C 下潜。空气中按空格跳跃，左键操作海螺 |
| 渡河 | A、D 或 ←、→ 掌舵，空格手动减速，右键拖动环顾，Esc 暂停 |
| 片尾剪辑 | 直接点击，或用左右键选片尾，按 E 导出 |
| 影院 | 按 E 开机、入座。Esc 起身，空格跳到片尾。观看后可重剪或重放 |
| 标题页剧情短片 | 点击画面或按空格暂停与继续。左右键前后跳 5 秒，M 静音，F 切换全屏，Esc 返回标题。放完自动回到标题 |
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
4. 在树屋门前左侧的星台按 E，调换和转动五块底片，让旧合照重新显影。拿到钥匙后用左键触碰树心锁，可以回林中看看，再回来作答。
5. 一张往返车票的两面共用三个孔。试试翻转和透光。走过失物招领处和海上站台，调查时空隧道里的六段回忆。密码锁上可以直接点选回忆，印记按事情发生的先后排列。无需计算。
6. 到达王庭后先靠近小水母。四座侧庭可以自由选择顺序，完成后去正殿。在珊瑚图书馆找到枕边的书签，写出「彼岸」，从书桌后方登船。碰撞会回到当前险段。海底没有氧气倒计时，途中可以随时回到王庭。
7. 在晴雨长街交替观察同一处街景。雨中的桥、伞和晴日的摊位有些不同，留意两只小风车。到达长椅后，沿着伞上的缝线还原雨夜的路线。
8. 在极光剧院先听女孩说话。试试追光灯旁边的裁绳，回到观众席看一看。
9. 散场以后，转动不同排的座椅。把台口的录音和纸门上的片段接成一条连续的磁带。可以听声音，也可以读字幕。
10. 在未署名的站台找出广播和听筒之间的联系。分清画片、原声和场间广告，替报幕员留个座。
11. 早餐后在窗光下展开纸卷，决定片尾四秒怎么剪。走进影院，在后排按下放映键，到第四排坐下。

</details>

## 更新和换盘

如果以前玩过 v0.1.x，或使用早期测试版 v1.1.0 至 v1.5.0，请从[正式发布页](https://github.com/ttbsdj/book-of-reverie/releases/tag/v1.0.0)下载 v1.0.0。历史测试版沿用了另一套编号。游戏会从 v1.0.0 开始按新的正式版本号检查更新。

已有公开版安装会沿用原目录。想换盘时，请先在 Windows 设置中的「已安装的应用」卸载原版，再运行安装向导选择新位置。卸载会保留存档。曾安装单独的本地渡河篇时，请先退出游戏。正式版和本地渡河篇使用各自的安装目录和快捷方式，共用 Windows 主线存档。

在标题页或暂停菜单点「检查更新」。独立版通过 GitHub 公开接口检查新版本，无需安装 Git 或登录账号。发现新版后选择「下载并安装」，游戏会核对安装包大小与 [GitHub 发布附件](https://docs.github.com/en/rest/releases/assets) 的 SHA-256，校验通过后退出并打开安装向导。

免安装玩家若想继续使用单文件，可在发布页另下 Portable。窗口版玩家可以直接在浏览器中下载 Playtest。

## 构建与测试

使用 Windows、Node.js、npm 和本机 Chrome。运行 `npm ci` 安装锁定依赖。执行 `npm run build` 生成已嵌入美术和代码的 `index.html`。

影片独立存放在项目根目录的 `media/last-show.mp4`，只在点击「剧情短片」时加载。该大文件未纳入 Git。新检出的工作区可从 [v1.0.0 窗口版 ZIP](https://github.com/ttbsdj/book-of-reverie/releases/download/v1.0.0/BookOfReverie-Playtest-1.0.0.zip) 解压 `media` 到根目录，构建 Windows 版时将核验影片的 SHA-256。

执行 `npm run build:river` 构建单文件渡河试玩版。`npm run test:river` 检查航行控制、靠岸问答、回看与重新启航。执行 `node tools/build.mjs debug` 后，可分别运行 `node tools/ocean-test.mjs`、`node tools/ocean-test.mjs --lock --compact` 和 `node tools/river-encore.mjs`。执行 `npm run build` 后可用 `node tools/river-live.mjs --full` 实时测试完整主程序的重游入口和过河航线。

使用 `node tools/build.mjs station` 生成供开发者测试的 `dist/梦隙之书-第二关试玩.html`。它从潮汐车站开始，用独立的浏览器存档保存进度。使用 `npm run build:tour` 可生成本地 `dist/梦隙之书-全关卡试玩.html`，直接进入 18 个地点，进度与正常游戏隔离。常规版本保留主线解锁限制。

`npm run build:story` 生成单文件故事试玩版。`node tools/story-test.mjs` 用离线浏览器逐页检查插图、片段入口、返回键、片尾剪辑和存档隔离。

- `npm test` 检查猫站长夜班每种可达局面是否都有解，验证谜题、任务门槛、存档、碰撞、鼠标和更新发布逻辑，包含六幕回忆的交互和关卡重玩测试。
- `npm run test:film` 使用离线浏览器检查标题解锁、旧存档、播放操作、片尾返回和存档隔离。
- `npm run test:browser` 验证实际场景、键鼠流程和通关路径。给 `tools/forest-test.mjs`、`tools/tunnel-test.mjs`、`tools/ocean-test.mjs`、`tools/folio-test.mjs` 加上 `--compact --lock` 参数，可以用 Node 逐一补测小窗口锁鼠模式和替代解法。`npm run test:updates` 验证两种窗口尺寸下的更新界面。
- `npm run pack:win` 构建 Windows 发行文件与校验清单，输出在 `dist`。使用 Electron 45.5.0 官方 win32-x64 ZIP 和 NSIS。可以将 `REVERIE_ELECTRON_ZIP` 指向官方归档，将 `MAKENSIS` 指向 makensis.exe。打包脚本也会查找本机缓存。
- `node tools/installer-test.mjs` 测试安装目录规则。两个 EXE 都可带 `--reverie-check` 参数在临时目录验证游戏启动、全屏切换和影片中段解码。

## 向玩家发布下一版

游戏跟踪公开仓库的最新正式 Release。普通源码提交、草稿和预发布版不会触发更新。

1. 执行一次 `npm run bump:patch`，同步项目、桌面端和依赖锁文件。首个正式系列从 1.0.0 开始，后续依次为 1.0.1、1.0.2。保留早期测试版的历史标签。更新 `RELEASE.md` 及下载链接。
2. 运行 `npm test`、`npm run pack:win`、`npm run test:browser` 和 `npm run test:updates`，验证两份 EXE。
3. 提交本版源码、版本号与发布说明，执行 `git push origin main`。确保工作区干净且本地 HEAD 与远端 main 一致。
4. 使用有发布权限的 GitHub 账号执行 `npm run release:win`。脚本核对公开仓库和构建清单，上传四份附件，逐份验证 SHA-256，再发布为最新版。中断时可在同一提交、同一套构建文件下重试。已发布的版本不会被覆盖。

## 项目结构

- `src/thread.js` 按当前进度组织主线，`src/rain-child.js` 构建长椅上的角色和动作。`src/reconstruction.js` 负责合照、双面车票、地图、磁带接缝与剪辑素材的整体验证，隧道回忆的顺序由 `src/dossiers.js` 管理。

- `src/folio-progress.js` 校验第四关起的机关状态，`src/handbook.js` 只展示当前旅程已读的章节。`src/harbour.js`、`src/theatre.js`、`src/snow.js`、`src/press.js`、`src/dawn.js` 分别处理后半段各区域的交互。
- `src/reel-sound.js` 生成可拼接的现场音效，`src/marionettes.js` 制作台上的海底列车和水母。`src/last-cut.js`、`src/cinema.js`、`src/picture-house.js`、`src/silver-screen.js` 和 `src/projectionist.js` 负责剪辑、影院、放映和演员。`src/story-preview.js` 仅在本地故事试玩中启用。
- `assets/folio/` 包含为本作生成的场景美术原稿。构建时将它们转为 WebP 嵌入离线包。`src/folio-sky.js` 负责全景天空、港口水面和石板积水的实时反射，`src/loggias.js` 搭建剧场包厢与拱廊。

- `src/forest-quests.js`、`src/station-quests.js` 和 `src/sea-world.js` 组织区域机关。`src/grove-progress.js`、`src/platform-progress.js` 和 `src/sea-progress.js` 负责进度校验和旧存档衔接。
- `src/night-progress.js` 处理猫站长对各种声音的反应，`src/compare-pictures.js` 处理两幅证词的比对。分级提示由 `src/clues.js` 和各区域脚本管理。
- `src/river-course.js` 处理航线、碰撞与靠岸问答，`src/river-world.js` 管理场景与镜头，`src/river.js` 负责交互。`src/royal-bell.js`、`src/palace-window.js`、`src/station-memory.js` 与 `src/deep-station.js` 负责第三关结尾。
- `src/story.js` 与 `src/main.js` 负责主线进度和存档。`src/explore.js` 与 `src/mouse-look.js` 负责移动、碰撞与鼠标。
- `src/cloud-garden.js`、`src/wishing-spring.js` 负责花庭与喷泉。`src/keeper.js`、`src/forest-rites.js`、`src/seals.js` 负责栗羽、对话和谜题。
- `src/station-rift.js`、`src/tide-events.js` 负责车站和入场演出。`src/time-tunnel.js`、`src/atlantis.js` 负责新场景。`src/dossiers.js` 定义谜题规则，`src/archive.js`、`src/memory-art.js` 和 `src/memory-gestures.js` 负责交互插画与手势。`src/chapters.js` 管理关卡足迹和重玩起点。
- `desktop` 包含 Windows 外壳、安装向导与更新服务。`tools` 包含构建、测试和发布脚本。
- 美术素材和生成说明见 [卧室与基础场景](assets/README.md)、[云上花庭](assets/GARDEN.md)、[森林](assets/FOREST.md)和[地表](assets/SOIL.md)。HTML 内含 Three.js 许可，桌面版随附相关运行时许可。