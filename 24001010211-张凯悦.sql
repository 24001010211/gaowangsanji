-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: xiaohongshu
-- ------------------------------------------------------
-- Server version	8.4.6

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `lives`
--

DROP TABLE IF EXISTS `lives`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lives` (
  `id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `cover` varchar(255) NOT NULL,
  `author` varchar(64) NOT NULL,
  `authorAvatar` varchar(255) DEFAULT '',
  `viewers` int DEFAULT '0',
  `category` varchar(32) NOT NULL,
  `isLive` tinyint(1) DEFAULT '1',
  `tags` json DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lives`
--

LOCK TABLES `lives` WRITE;
/*!40000 ALTER TABLE `lives` DISABLE KEYS */;
INSERT INTO `lives` VALUES (1,'唯物辩证法完整逻辑? 哲学老教师直播讲解','/img/26.png','哲学老张','',1823,'知识',1,'[]'),(2,'AJ球鞋开箱? 今天这双太帅了','/img/27.png','鞋狗阿凯','',527,'兴趣手工',1,'[]'),(3,'伟人思想分享? 那个时代的超前眼光','/img/28.png','历史老郑','',9876,'知识',1,'[]'),(4,'啤酒鄙视链大揭秘? 你在第几层？','/img/29.png','酒友小飞','',243,'生活分享',1,'[]'),(5,'脑雾改善指南? 告别昏昏沉沉','/img/30.png','健康小芮','',1567,'知识',1,'[]'),(6,'秋日限定? 枫叶林里的治愈时刻','/img/31.png','摄影师阿风','',4321,'生活分享',1,'[]'),(7,'中国有钱人分布图? 你的城市上榜了吗','/img/32.png','财经老李','',3210,'科技财经',1,'[]'),(8,'出租屋爆改? 巴掌大房间秒变温馨小窝','/img/33.png','租房小明','',2890,'生活分享',1,'[]'),(9,'橘猫日常? 小橘子今天又闯祸了','/img/34.png','橘子妈妈','',456,'生活分享',1,'[]'),(10,'户外写真拍摄? 秋冬氛围感满满','/img/35.png','摄影师阿恒','',789,'才艺颜值',1,'[]');
/*!40000 ALTER TABLE `lives` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `messages`
--

DROP TABLE IF EXISTS `messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `messages` (
  `id` int NOT NULL,
  `userName` varchar(64) NOT NULL,
  `userAvatar` varchar(255) DEFAULT '',
  `lastMessage` text,
  `time` varchar(32) DEFAULT '',
  `active` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `messages`
--

LOCK TABLES `messages` WRITE;
/*!40000 ALTER TABLE `messages` DISABLE KEYS */;
INSERT INTO `messages` VALUES (1,'抓一只小蓝','/img/10.png','这件衣服有链接吗？','14:20',1),(2,'阿黛','/img/7.png','好的，谢谢啦~','昨天',0),(3,'爱穿搭的喵','/img/8.png','[图片]','星期一',0);
/*!40000 ALTER TABLE `messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `note_details`
--

DROP TABLE IF EXISTS `note_details`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `note_details` (
  `id` int NOT NULL,
  `content` text,
  `createdAt` varchar(32) DEFAULT '',
  `views` int DEFAULT '0',
  `collects` int DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `note_details`
--

LOCK TABLES `note_details` WRITE;
/*!40000 ALTER TABLE `note_details` DISABLE KEYS */;
INSERT INTO `note_details` VALUES (1,'这是一篇关于秋冬穿搭的笔记内容。\n\n秋冬季节来临，很多同学都在问秋冬应该怎么穿才好看又保暖。今天给大家分享一些秋冬穿搭的小技巧：\n\n1️⃣ 层次感很重要，内搭+外套的组合永远不会出错\n2️⃣ 大地色系百搭不出错，棕色、米色、卡其色都是秋冬的好选择\n3️⃣ 一件好的大衣可以穿很多年\n4️⃣ 围巾帽子是提升氛围感的利器\n\n希望这些小技巧对你有帮助～记得点赞收藏哦！','2026-11-25 10:30',1523,45),(2,'男生平价店铺分享来了！\n\n这些都是我自己经常逛的店铺，价格从几十到几百都有，设计感不输大牌：\n\n日系简约风：XX工作室\n街头潮牌：XX旗舰店\n复古工装：XX原创\n\n每一家都有自己的风格，适合不同穿搭路线的男生。收藏起来慢慢逛！','2026-11-24 15:20',3241,238),(3,'考研政治思维导图大合集！\n\n考研政治需要背诵的知识点太多了，思维导图是非常好的学习工具。\n\n这6张图涵盖了：马原核心框架、毛中特体系、史纲时间线、思修法律、形势与政策、当代世界经济。\n\n建议打印出来贴在书桌边，每天过一遍，考前再看一遍效果更佳！','2026-11-23 09:15',8920,1205),(4,'iPhone 18 Pro Max 使用一周真实感受！\n\n优点：钛合金边框质感确实好、A18芯片性能提升明显、拍照夜景更加通透。\n\n缺点：太重长时间手持累、充电速度还是慢、价格真的贵。\n\n总的来说如果预算充足值得入，否则 17 Pro 性价比更高。','2026-11-22 20:45',5672,892),(5,'神仙头像合集来了！\n\n精心收集了半个月的男生女生头像，各种风格都有：可爱动漫风、治愈系风景、手绘插画、氛围感实拍。\n\n总有一款适合你～快换上新头像去惊艳朋友圈吧！','2026-11-21 14:30',12350,3456),(6,'猪肉的这些部位最好吃！\n\n猪肉不同部位做法不同，选对了超级好吃：\n梅花肉 — 烤肉、煎牛排首选\n五花肉 — 红烧肉、东坡肉\n里脊 — 最嫩，适合小炒\n排骨 — 炖汤、糖醋排骨\n\n记住了吗？下次买菜再也不纠结！','2026-11-20 18:00',2341,567),(7,'打工人的上班便当合集！\n\n一周五天不重样，简单好做又好吃：\n周一：番茄牛腩饭\n周二：照烧鸡腿饭\n周三：黑椒牛柳饭\n周四：日式烤鱼饭\n周五：香菇滑鸡饭\n\n提前一天晚上准备好食材，早上20分钟搞定！','2026-11-19 07:30',4561,1023),(8,'不允许任何人错过这道甜品！\n\n在家也能做出饭店级别的芒果班戟，超简单！\n\n材料：芒果2个、淡奶油200ml、低筋面粉80g、牛奶250ml、鸡蛋2个。\n\n步骤简单，零失败率，赶紧试试吧～','2026-11-18 16:20',7823,2341),(9,'秋日野餐氛围感组图！\n\n和朋友去公园野餐的照片怎么拍？\n\n构图技巧：俯拍野餐垫全貌、侧拍人物与食物互动、特写甜品和花艺、远景虚化突出人物。\n\n搭配奶油色系衣服，滤镜用醒图的秋日模板，一秒出片！','2026-11-17 11:00',3456,789),(10,'北京合生汇探店！\n\n终于来了传说中的合生汇，地下两层全是美食！\n\n推荐几个必吃：老北京炸酱面、手工现包饺子、网红芋泥奶冻卷、限定季节奶茶。\n\n逛吃一圈下来肚子快装不下了，强烈推荐大家来打卡！','2026-11-16 13:45',6543,1567);
/*!40000 ALTER TABLE `note_details` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notes`
--

DROP TABLE IF EXISTS `notes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notes` (
  `id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `cover` varchar(255) NOT NULL,
  `author` varchar(64) NOT NULL,
  `authorAvatar` varchar(255) DEFAULT '',
  `likes` int DEFAULT '0',
  `category` varchar(32) NOT NULL,
  `tags` json DEFAULT NULL,
  `overlay` varchar(255) DEFAULT '',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notes`
--

LOCK TABLES `notes` WRITE;
/*!40000 ALTER TABLE `notes` DISABLE KEYS */;
INSERT INTO `notes` VALUES (1,'秋冬男女生怎么穿？来LookLook','/img/yifu.png','Louis','',2,'穿搭','[\"秋冬穿搭\", \"OOTD\", \"男生穿搭\"]',''),(2,'私藏男装店铺，平价到设计师品牌都有','/img/7.png','阿黛','',24,'穿搭','[]',''),(3,'考研政治思维导图1️⃣6️⃣','/img/8.png','酵母盼盼','',231,'职场','[\"考研\", \"学习\", \"思维导图\"]',''),(4,'一台18promax在失望的看着我','/img/9.png','贝贝优品2','',181,'数码','[\"iPhone\", \"苹果\", \"开箱\"]',''),(5,'WeChat｜小众男头','/img/10.png','抓一只小蓝','./img/10.png',1090,'情感','[\"头像\", \"男生头像\"]',''),(6,'猪的哪个部位最好吃？看这里就够了！','/img/11.png','职场达人','',88,'美食','[\"猪肉\", \"美食科普\"]',''),(7,'plog?｜00后打工人的上班解馋搭子','/img/12.png','打工人日常','',12,'美食','[\"打工人\", \"上班摸鱼\", \"美食\"]',''),(8,'不允许任何人错过泽田的金色飞球魔法烧??','/img/13.png','反诈中心','',456,'美食','[\"甜品\", \"泽田本家\"]',''),(9,'秋日野餐氛围组✨盒马这罐微醺快乐酒安排','/img/14.png','校园小助手','',33,'生活','[\"野餐\", \"盒马\", \"微醺\"]',''),(10,'北京合生汇！！有了有了！','/img/15.png','理财日记','',777,'美食','[\"北京\", \"合生汇\", \"探店\"]','');
/*!40000 ALTER TABLE `notes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int NOT NULL,
  `groupName` varchar(32) NOT NULL,
  `userName` varchar(64) NOT NULL,
  `userAvatar` varchar(255) DEFAULT '',
  `action` varchar(128) DEFAULT '',
  `content` text,
  `thumb` varchar(255) DEFAULT '',
  `time` varchar(32) DEFAULT '',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (1,'comments','抓一只小蓝','/img/10.png','评论了你的笔记','这件衣服太好看了！求链接?','/img/yifu.png','刚刚'),(2,'comments','旅行日记','/img/7.png','在评论中@了你','@我 快来看这个，下次我们也去这里打卡！','/img/12.png','1小时前'),(3,'comments','爱穿搭的喵','/img/8.png','回复了你的评论','我也觉得，这件外套真的很百搭。','/img/9.png','3小时前'),(4,'likes','职场达人','/img/11.png','赞了你的笔记','','/img/10.png','昨天'),(5,'likes','反诈中心','/img/13.png','收藏了你的笔记','','/img/14.png','2天前'),(6,'follows','理财日记','/img/15.png','关注了你','','','2天前'),(7,'follows','阿黛','/img/7.png','关注了你','','','3天前');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `red_notes`
--

DROP TABLE IF EXISTS `red_notes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `red_notes` (
  `id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `cover` varchar(255) NOT NULL,
  `author` varchar(64) NOT NULL,
  `authorAvatar` varchar(255) DEFAULT '',
  `likes` int DEFAULT '0',
  `category` varchar(32) NOT NULL,
  `tags` json DEFAULT NULL,
  `overlay` varchar(255) DEFAULT '',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `red_notes`
--

LOCK TABLES `red_notes` WRITE;
/*!40000 ALTER TABLE `red_notes` DISABLE KEYS */;
INSERT INTO `red_notes` VALUES (101,'萌宠日常? 家有两只小奶猫是什么体验','/img/16.png','猫奴小A','',23000,'生活','[\"萌宠\", \"猫咪\", \"日常\"]','萌宠潮装分享? 戴上帽子一秒变潮猫'),(102,'iPhone 18Pro 拍照实测? 夜景提升太绝了','/img/17.png','数码测评师','',12000,'数码','[\"iPhone\", \"拍照\", \"测评\"]','秋冬萌宠穿搭✨ 喵星人的OOTD'),(103,'职场新人必备? 这些话术太好用了','/img/18.png','职场小菜鸟','',3280,'职场','[\"职场\", \"话术\", \"新人\"]','iPhone 18Pro 实拍? 夜景差距有多大'),(104,'超下饭水煮牛肉? 家常硬菜零失败','/img/19.png','厨房小能手','',4210,'美食','[\"水煮牛肉\", \"家常菜\", \"美食\"]','高情商说话之道? 组会聊天不尴尬'),(105,'12月星座运势✨ 快来看看你的好运','/img/20.png','星座占卜师','',9820,'情感','[\"星座\", \"运势\", \"占卜\"]','超下饭牛肉做法? 新手零失败教程'),(106,'高颜值书桌分享? 学习效率翻倍的秘密','/img/21.png','学习小能手','',7890,'学习','[\"书桌\", \"学习\", \"效率\"]','十二星座运势✨ 本月好运星座是你吗'),(107,'iPhone 18系列上手? 外观细节全解析','/img/22.png','数码前沿','',5630,'数码','[\"iPhone\", \"上手\", \"解析\"]','iPhone配色怎么选? 深色vs紫色你pick哪个'),(108,'便携轻薄羽绒服? 冬天保暖不臃肿','/img/23.png','穿搭小达人','',3180,'穿搭','[\"羽绒服\", \"秋冬\", \"保暖\"]','书桌改造分享✨ 氛围感满满超治愈'),(109,'早起打卡第54天⏰ 自律的人有多可怕','/img/24.png','自律女孩','',1560,'健身','[\"早起\", \"自律\", \"打卡\"]','轻薄羽绒服推荐? 保暖不臃肿太好穿'),(110,'周末下午茶☕️ 治愈系小蛋糕分享','/img/25.png','甜品控','',2170,'美食','[\"下午茶\", \"甜品\", \"蛋糕\"]','早起打卡第54天⏰ 自律让人生开挂');
/*!40000 ALTER TABLE `red_notes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` varchar(32) NOT NULL,
  `userName` varchar(64) NOT NULL,
  `avatar` varchar(255) DEFAULT '',
  `password` varchar(512) NOT NULL,
  `bio` varchar(255) DEFAULT '',
  `follows` int DEFAULT '0',
  `fans` int DEFAULT '0',
  `likesCollects` int DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `userName` (`userName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('user_001','zhangkaiyue','','15C14VpzfQmvLQkdarqW5w==$ymoppPJPALPkkbWOKg7pCs0E+IDK3OCkvJ6VZJWd1Q1ZoQELGaKk2orw9wXSJH/BZ8RNn9MfTMCiljBbE2vCxg==','',0,0,0),('user_1796824094289','haha','','6iyyHF+b2Iap3+l0+W562w==$i7jJDtMeLzsUl//yRSwLAEayWfpEIPLFkAUXJa5CGTTpV1y1qlR8PT8E1JUO6Bm4nV5QUUSZCak1S6hV2Gg4jA==','',0,0,0);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-09 22:53:10
