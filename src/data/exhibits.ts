export interface ScriptSegment {
  text: string;
  type: 'intro' | 'science' | 'story' | 'conclusion';
  emotion: 'calm' | 'engaging' | 'reflective';
  gesture?: 'nod' | 'handRaise' | 'guide' | 'none';
  pauseAfter?: number;
}

export interface ExhibitScript {
  id: string;
  name: string;
  era: string;
  image: string;
  description: string;
  segments: ScriptSegment[];
}

export const exhibits: ExhibitScript[] = [
  {
    id: 'bronze_ding',
    name: '后母戊鼎',
    era: '商代晚期',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ancient+Chinese+bronze+ding+vessel+museum+exhibit+dark+background&image_size=square',
    description: '后母戊鼎，又称司母戊鼎，是商代晚期的青铜礼器，也是迄今世界上出土最大、最重的青铜礼器。',
    segments: [
      {
        text: '您好，欢迎来到青铜器展厅。在我面前的，是举世闻名的后母戊鼎。',
        type: 'intro',
        emotion: 'calm',
        gesture: 'guide',
        pauseAfter: 800,
      },
      {
        text: '后母戊鼎通高一百三十三厘米，重达八百三十二点八四公斤，是迄今世界上出土最大、最重的青铜礼器，被誉为"镇国之宝"。',
        type: 'science',
        emotion: 'calm',
        gesture: 'none',
        pauseAfter: 600,
      },
      {
        text: '您看鼎的四面，装饰有精美的兽面纹和夔龙纹，线条刚劲有力，展现出商代青铜铸造的巅峰技艺。',
        type: 'story',
        emotion: 'engaging',
        gesture: 'handRaise',
        pauseAfter: 800,
      },
      {
        text: '后母戊鼎的铸造，需要二三百人协同合作，从炼铜、制模、浇铸到修整，每一道工序都凝聚着古代工匠的智慧与心血。',
        type: 'story',
        emotion: 'engaging',
        gesture: 'nod',
        pauseAfter: 600,
      },
      {
        text: '鼎腹内壁铸有"后母戊"三字铭文，是商王祖庚或祖甲为祭祀其母所铸。这件青铜重器，见证了三千多年前商王室对母亲的深切追思。',
        type: 'story',
        emotion: 'reflective',
        gesture: 'none',
        pauseAfter: 800,
      },
      {
        text: '后母戊鼎不仅是一件青铜器，更是中华文明辉煌历史的永恒见证。让我们怀着敬畏之心，继续探索更多珍贵的文物。',
        type: 'conclusion',
        emotion: 'calm',
        gesture: 'guide',
      },
    ],
  },
  {
    id: 'terracotta',
    name: '秦始皇兵马俑',
    era: '秦代',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=terracotta+warrior+statue+museum+exhibit+dark+dramatic+lighting&image_size=square',
    description: '秦始皇兵马俑是秦始皇帝陵的陪葬坑，被誉为"世界第八大奇迹"。',
    segments: [
      {
        text: '接下来，让我们走进秦代，领略被誉为"世界第八大奇迹"的秦始皇兵马俑。',
        type: 'intro',
        emotion: 'calm',
        gesture: 'guide',
        pauseAfter: 800,
      },
      {
        text: '兵马俑位于陕西省西安市，是秦始皇帝陵的大型陪葬坑群，总面积超过两万平方米，共出土陶俑、陶马八千余件。',
        type: 'science',
        emotion: 'calm',
        gesture: 'none',
        pauseAfter: 600,
      },
      {
        text: '令人惊叹的是，每一尊兵马俑的面容都各不相同，发式、神态、衣着皆有差异，堪称古代写实雕塑的巅峰之作。',
        type: 'story',
        emotion: 'engaging',
        gesture: 'handRaise',
        pauseAfter: 800,
      },
      {
        text: '这些陶俑原本通体彩绘，色彩鲜艳如新，但因出土后氧化，大部分颜色在数分钟内便脱落消失，这也成为考古学上的一大遗憾。',
        type: 'story',
        emotion: 'reflective',
        gesture: 'none',
        pauseAfter: 600,
      },
      {
        text: '两千多年前，秦始皇以天下为疆，身后的陪葬军团同样气吞万里。兵马俑沉默地守护着这位千古一帝，直到1974年被当地农民偶然发现，才重见天日。',
        type: 'story',
        emotion: 'engaging',
        gesture: 'nod',
        pauseAfter: 800,
      },
      {
        text: '兵马俑让我们得以一窥大秦帝国的恢弘气魄，也再次证明，伟大的文明从不会真正消逝。',
        type: 'conclusion',
        emotion: 'calm',
        gesture: 'guide',
      },
    ],
  },
  {
    id: 'celadon',
    name: '青花瓷',
    era: '元代',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese+blue+and+white+porcelain+vase+museum+exhibit+elegant+dark+background&image_size=square',
    description: '元代青花瓷是中国陶瓷史上的巅峰之作，以钴蓝绘饰、釉色莹润著称于世。',
    segments: [
      {
        text: '欢迎来到陶瓷展厅。请看这件元青花大罐，它是中国陶瓷艺术的瑰宝。',
        type: 'intro',
        emotion: 'calm',
        gesture: 'guide',
        pauseAfter: 800,
      },
      {
        text: '元青花采用进口钴料"苏麻离青"绘制，烧成后呈现浓艳的宝石蓝色，色深处有自然形成的铁锈斑点，这是鉴别真品的重要依据。',
        type: 'science',
        emotion: 'calm',
        gesture: 'none',
        pauseAfter: 600,
      },
      {
        text: '您看这罐身的纹饰——缠枝牡丹层层绽放，龙凤穿行其间，笔触潇洒自如，繁而不乱。画师以毛笔蘸钴料在素胎上一气呵成，运笔如行云流水。',
        type: 'story',
        emotion: 'engaging',
        gesture: 'handRaise',
        pauseAfter: 800,
      },
      {
        text: '元青花的诞生，与丝绸之路上的文化交流密不可分。钴料来自波斯，器形适配伊斯兰世界的饮食习惯，而纹饰则融汇了中原的绘画传统——它是东西方文明碰撞的结晶。',
        type: 'story',
        emotion: 'reflective',
        gesture: 'nod',
        pauseAfter: 600,
      },
      {
        text: '每一件元青花，都承载着七百年前的丝路记忆。它们跨越时空，向我们诉说着文明交融的永恒魅力。',
        type: 'conclusion',
        emotion: 'calm',
        gesture: 'guide',
      },
    ],
  },
  {
    id: 'jade',
    name: '金缕玉衣',
    era: '西汉',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese+jade+burial+suit+gold+thread+museum+exhibit+dark+background&image_size=square',
    description: '金缕玉衣是汉代王侯贵族的殓服，以金丝连缀玉片制成，象征永生不朽的信仰。',
    segments: [
      {
        text: '请随我来，这件展品是西汉金缕玉衣，是汉代丧葬文化的巅峰之作。',
        type: 'intro',
        emotion: 'calm',
        gesture: 'guide',
        pauseAfter: 800,
      },
      {
        text: '金缕玉衣由两千四百九十八片岫玉以金丝编缀而成，全长一百八十八厘米，用工精细，耗时数年方可完成。',
        type: 'science',
        emotion: 'calm',
        gesture: 'none',
        pauseAfter: 600,
      },
      {
        text: '古人深信玉能防腐，保护灵魂不灭。汉代王侯以金缕玉衣殓葬，金丝象征至高权力，玉片寄托永生之愿，这是对死亡最奢华的抗争。',
        type: 'story',
        emotion: 'engaging',
        gesture: 'handRaise',
        pauseAfter: 800,
      },
      {
        text: '然而历史却开了个残酷的玩笑——据记载，许多穿戴玉衣下葬的王侯陵墓反而更早被盗，精美的玉衣并未带来安宁，反而引来了觊觎。',
        type: 'story',
        emotion: 'reflective',
        gesture: 'none',
        pauseAfter: 600,
      },
      {
        text: '金缕玉衣，是古人对永恒的执念，也是历史留给后人的深思。让我们带着这份感悟，继续参观。',
        type: 'conclusion',
        emotion: 'calm',
        gesture: 'guide',
      },
    ],
  },
];
