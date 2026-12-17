# Echo 回声

一款在手机和电脑浏览器上使用的英语复习工具。静态部署，无需 API 密钥或用户账号。

## 使用

- **导入单词** 支持手动粘贴、拍照、相册、粘贴截图、拖放文件，以及 TXT、CSV、TSV、XLSX 和 DOCX。表格的前四列依次为英文、中文、例句、例句翻译。Excel 读取首张工作表。英文印刷体识别结果需要核对。
- **今日复习** 包含听音辨义、看词回忆、情境运用。每天默认最多 30 个计划词。到期冲突时会顺延。建议结合可用时间减少新增量。
- **今日动画** 按当天计划和当天已练词的英文及中文释义匹配四个原创故事，在浏览器本地组合动作和对白。点击词可回到相应时刻，“看动作，接台词”会先隐藏答案，可再听原句或换场景开口。支持中英、英文和无字幕，朗读依赖系统语音。动画不改变复习进度。没有匹配的词继续正常复习，全部未匹配时会明确标为样片。
- **开口练** 提供约 1、3、5 分钟的练习，分别选取最多 1、3、5 个词。先听对方说话，不看目标词先回应，核对后换场景。也可在单词详情中指定词。两轮中任一轮需要提示，就不会计作独立完成。仅当天安排的情境任务计入日计划，其他是额外练习。
- **设置** 可导出或恢复 JSON 备份。不同手机、浏览器、域名之间不会自动同步。恢复会覆盖该浏览器原有进度。备份包含个人信息，请自行保管。

## 数据与局限

图片由浏览器中的英文 Tesseract 识别，应用不上传图片、词表或录音。录音在当前页面中临时回放，进入下一题时释放。文本回复和自评进度保存在本机浏览器。发音使用系统 Web Speech API，部分系统语音依赖网络。录音要求支持 MediaRecorder、HTTPS 或 localhost 和麦克风授权。应用支持离线缓存，首次载入及首次识别需联网，缓存可被浏览器清除。

口语训练采用预设双场景、类别模板、例句转述和个人经历表达。参考回应不是唯一答案，系统只检查输入中是否含目标词原形，不给语法、语音或交际能力打分。词典可能不完全匹配特定义项，请自行校对。练习原理和研究来源见应用内复习原理。实际效果因人而异。

## 运行和发布

使用静态 HTTP 服务提供本目录，例如 python -m http.server 8000 --bind 127.0.0.1 。浏览器访问 http://127.0.0.1:8000/ 。部署到 GitHub Pages 时选择 main 分支根目录。更新资源时同步修改 sw.js 的缓存版本和文件清单。请勿将个人备份或图片放入本目录。

## 第三方资源

- 中文词典、音标节选及部分修订来自 [ECDICT](https://github.com/skywind3000/ECDICT)，见 ECDICT-LICENSE.txt。
- 例句选自 [Tatoeba](https://tatoeba.org/en/downloads) 和 [ManyThings](https://www.manythings.org/anki/)。句子编号、作者和 CC0 标识随例句存放。未标注 CC0 的语料按 [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/) 提供，部分练习将目标词挖空，答案展示完整原句。
- [Tesseract.js 6.0.1](https://github.com/naptha/tesseract.js) 和 [Tesseract.js Core 6.0.0](https://github.com/naptha/tesseract.js-core) 采用 Apache 2.0，见 APACHE-LICENSE.txt 及相应的 LICENSE.txt 文件。英文模型来自 [tesseract.js-data/eng 1.0.0](https://github.com/naptha/tessdata) 的 4.0.0_best_int，基于 [Tesseract 语言数据](https://github.com/tesseract-ocr/tessdata_fast)。
- [fflate 0.8.2](https://github.com/101arrowz/fflate) 用于本地读取 Office 文档，见 FFLATE-LICENSE.txt。


## 照片墙

- 在“照片墙”里拍照或从相册选择照片，每批最多 20 张。手机调用系统拍照入口，电脑使用摄像头，需要 HTTPS 或 localhost 和相机权限。
- 浏览器在本机用 [MobileNet](https://github.com/tensorflow/tfjs-models/tree/master/mobilenet) 判断常见物品与场景，首次加载约 6 MB。根据照片场景、复习计划和已启用的词卡，使用双语句型或词库例句生成短句。无法保证识别所有照片或覆盖任意词义。没有匹配的词时可修正场景、搜索词库、亲自写句子。
- 点开照片可朗读、看图回想、换词、修改中英文。有关联的词会在单词详情及情境运用时显示照片。拍照和看图回想不改变复习进度。
- 自动关联同一类场景或同一个词的照片，也可以按顺序选择 2 到 8 张照片，按场景串成双语练习短文。故事包含虚构情节，可单独保存和朗读。
- 照片在本机压缩至长边最多 1440 像素，以 JPEG 和缩略图保存在当前浏览器的 IndexedDB。请另存原图。照片和短文不上传、不跨设备同步，也不包含在进度备份里。清理网站数据可能删除这些内容。删除照片后，已保存短文中的文字会保留。
- TensorFlow.js 和 MobileNet 的来源及改动见 PHOTO-NOTICE.txt 和 APACHE-LICENSE.txt。
