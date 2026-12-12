import { Buff, BuffDefinition, SingleItem } from '@/data/types';

import buffSources from './buffsources.json' with { type: 'json' };

const getBuffImageUrl = (name: string, buff: BuffDefinition): string => {
  if (buff.specialImageUrl) return buff.specialImageUrl;
  if (buff.unuseImage) return `/images/buffs/default-buff.png`;
  return `/images/buffs/${encodeURIComponent(name)}.png`;
};

//-----------------复用文案汇总区-----------------/

const damageStack =
  '伤害的计算方式较复杂，详见本网站机制板块的“伤害”相关介绍。此处仅列出一个极简版的伤害计算公式：\n角色造成的实际伤害=(基础伤害值+实际攻击力)×(1+攻击增伤倍率-受击减伤倍率)+攻击增伤固定值-受击减伤固定值。其中，实际攻击力=(基础攻击力×攻击力倍率)+攻击力加成值。\n若最终的伤害数值不大于0，则目标不受到伤害，也不会触发“受到伤害”的相关判定。';

const wallDamageStack =
  '破坏值的计算方式与伤害类似，但更加简洁，此处列出相关计算公式：\n角色造成的实际破坏值=基础破坏值+实际破坏力。其中，实际破坏力=(基础破坏力×攻击力倍率)+攻击力加成值。\n正常情况下，墙缝HP为100，归零后就会被砸开。';

const cheeseStack =
  '推奶酪速度遵循以下公式：实际推速=[(基础推速×推速倍率)+推速加成值]×第五块奶酪推速。多个倍率效果彼此乘算，加成值效果彼此加算。注意“第五块奶酪推速”有单独的生效条件。';

const commonStack =
  '属性相关效果的计算均遵循以下公式：属性值=(基础属性值×属性值倍率)+属性值加成值。多个倍率效果彼此乘算，加成值效果彼此加算。此外，部分高级效果可能会改变最终实际的生效数值。';
const logicStack =
  '角色获得状态时，会先判断该状态是否会被已有状态免疫，若未被免疫才会执行该状态后续效果，其中瞬时效果仅会在获得时（或正常结束时）被执行1次，持续效果则会覆盖整个状态流程期间。';
const underlyingStack =
  '状态的底层效果参数标志着对应状态的核心执行逻辑及作用。一个状态至多只有一个底层效果参数，因而至多只有一个底层效果。';
const groupStack =
  '状态分组本身并无效果，其作用更接近一个标志物，用于让其它状态（或技能）进行检索和集中处理。一个状态可以同时属于多个分组。';

//--------------------数据区---------------------/
const buffDefinitions: Record<string, BuffDefinition> = {
  /*-------------------------状态-------------------------*/
  爪刀: {
    type: '状态',
    class: '游戏流程',
    aliases: ['爪击', '攻击', '普通攻击', '常规攻击'],
    description: '造成{50*}伤害。',
    sourceDescription:
      '猫角色使用爪刀命中敌方时，[默认](部分角色技能/知识卡可能会改变猫角色爪刀，此时可能不会施加本状态)为对方施加本状态。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-debuff.png',
  },
  受伤: {
    type: '状态',
    class: '游戏流程',
    description:
      '移速降低5%，[恢复速度降低100%](特别注意：本游戏的角色属性结算方式为“先乘除后加减”，这意味着某些直接添加的恢复效果仍能生效)，自身头顶出现受伤特效。状态会一直持续，直到受到治疗或因[回复至满HP](实际判定条件为：回复HP超出HP上限。此时会解除受伤，同时使HP复位至HP上限)而解除。\n· 其它老鼠可通过交互键治疗受伤的老鼠，治疗共需2.4秒，治疗期间双方无法移动，成功治疗时获得100经验。多名老鼠可合作加速治疗。',
    sourceDescription:
      '当猫角色[对敌方造成”可致伤“的伤害](大多数伤害本质上是一种状态，并非所有伤害状态都能造成受伤，“可/不可致伤”即用于区分描述二者)时，同步造成受伤。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-debuff.png',
  },
  猫虚弱: {
    type: '状态',
    class: '游戏流程',
    description:
      '{眩晕}且禁用技能和道具、获得50Hp/秒的恢复，持续6秒，期间免疫{分组2}相关状态。\n本状态结束后，获得1秒{无敌}（同时清除{分组5}相关状态）。',
    stack: '虚弱期间不会再次进入虚弱状态。',
    sourceDescription: '当猫角色HP小于0时，会受到猫虚弱状态，同时使HP复位为0。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_08.png',
  },
  鼠虚弱: {
    type: '状态',
    class: '游戏流程',
    description:
      '移速和跳跃能力降低80%，[恢复速度降低100%](特别注意：本游戏的角色属性结算方式为“先乘除后加减”，这意味着某些直接添加的恢复效果仍能生效)，掉落手中道具，禁用道具和[大部分技能](包括主动技能、武器技能、特技、额外技能，不包括魔术师-兔子大表哥，特技-绝处逢生)，只能进行[少部分交互](包括：吃牛奶或蛋糕、从墙缝逃走、使用管道（包括太空堡垒的发射台/返回舱、熊猫馆的站牌，不包括经典之家的庭院-阁楼管道、雪夜古堡的盔甲房、装饰树大作战中的烟囱)，持续10秒，期间免疫{分组2}相关状态。\n· 猫可通过交互键{抓起}虚弱的老鼠。\n· 其它老鼠可通过交互键治疗虚弱的老鼠，治疗共需2.4秒，治疗期间双方无法移动，成功治疗时获得100经验（不会解除{受伤}）。多名老鼠可合作加速治疗。',
    stack: '虚弱期间不会再次进入虚弱状态。',
    sourceDescription: '当鼠角色HP小于0时，会受到鼠虚弱状态，同时使HP复位为0。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_08.png',
  },
  抓起: {
    type: '类状态',
    class: '游戏流程',
    aliases: ['抓住', '被抓起', '被抓住'],
    description:
      '被抓住的老鼠无法行动并切换至挣扎键位，可通过挣扎键增加挣扎进度条，进度条充满时[挣脱](自身恢复自由行动，同时使猫角色的攻击进入落空CD)。\n\n该内容并非一个"实际的状态"，但其在游戏中发挥着重要作用，因而在此处对其进行了收录。',
    sourceDescription:
      '只有鼠角色会被抓起。鼠角色虚弱后可被敌方猫角色抓起，若有多只鼠角色同时处于抓取范围，则优先抓取编号最大的（编号详见角色头像），猫角色同时只能抓起一只老鼠，且抓住老鼠期间无法使用道具。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-debuff.png',
  },
  绑上火箭: {
    type: '类状态',
    class: '游戏流程',
    aliases: ['被绑上火箭'],
    description:
      '无法行动并切换至挣扎键位。初始和每隔一段时间时获得一次挣扎交互机会，可通过挣扎键增加挣扎进度条（越高级的效果所需的进度越多），进度条充满时根据类型触发效果：\n· 奶酪：放飞倒计时+5秒；\n· 牛排：放飞倒计时+10秒；\n· [星星棒](现版本只能通过幸运或梦游杰瑞-1级梦中乐园触发)：直接挣脱。\n\n该内容的完整机制并非一个"实际的状态"，但其在游戏中发挥着重要作用，因而在此处对其进行了收录。\n另注意：被绑上{火箭}的角色会立即清除{分组15}相关状态，清除并免疫{分组16}相关状态。',
    sourceDescription:
      '只有鼠角色会被绑上火箭。鼠角色被敌方猫角色{抓起}后，猫角色可与空置的{火箭}交互，将该老鼠绑上火箭并立即使放飞倒计时-10秒。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-debuff.png',
  },
  放飞: {
    type: '类状态',
    class: '游戏流程',
    aliases: ['被放飞'],
    description:
      '使鼠方角色离开游戏，无法继续操作角色。在经典模式中，猫咪使3只老鼠被放飞即可取得胜利。\n该内容并非一个“实际的状态”，但其在游戏中发挥着重要作用，因而在此处对其进行了收录。',
    sourceDescription:
      '只有鼠角色会被放飞。鼠角色被{绑上火箭}后，火箭读秒结束时会起飞，使该老鼠被放飞。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-debuff.png',
  },
  害怕: {
    type: '类状态',
    class: '游戏流程',
    description:
      '使鼠角色站立时的动画由“正常站立”变为“害怕”，用于提示[同房间内](指的是同一个子房间内。有关“房间”的具体概念，可查阅本网站机制页的“地图”相关介绍)存在敌方。\n该内容并非一个“实际的状态”，但其在游戏中发挥着重要作用，因而在此处对其进行了收录。',
    stack: '具备{隐匿}的猫咪，将不会引发敌方的害怕。',
    sourceDescription:
      '仅对鼠角色：当[同房间内](指的是同一个子房间内。有关“房间”的具体概念，可查阅本网站机制页的“地图”相关介绍)存在敌方时，自动开始害怕。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-debuff.png',
  },
  老鼠推奶酪变慢: {
    type: '状态',
    class: '全局',
    description: '!{300}\n!{302}',
    sourceDescription:
      '仅对鼠角色：在{经典奶酪赛}等经典模式中，游戏初始3分钟内获得“老鼠推奶酪变慢-1”，有队友被绑上火箭期间获得“老鼠推奶酪变慢-2”。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_10.png',
  },
  老鼠推奶酪变快: {
    type: '状态',
    class: '全局',
    description: '!{301}',
    sourceDescription: '仅对鼠角色：在{经典奶酪赛}等经典模式中，游戏开始3分钟后获得该状态。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_08.png',
  },
  强化: {
    type: '状态',
    class: '全局',
    aliases: ['队友的鼓励'],
    description: '救援队友和挣脱老鼠夹的速度加快40%。',
    sourceDescription:
      '仅对鼠角色：在{经典奶酪赛}等经典模式中，自身周围有[友方角色](也包括猫角色及部分友方角色类NPC)时，自动获得该状态，直到周围没有友方角色。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_02.png',
  },
  第五块奶酪加速: {
    type: '状态',
    class: '全局',
    aliases: ['1分半', '一分半'],
    description:
      '清除并免疫{恐吓}状态；若已推入4块奶酪，则推奶酪速度提高至120%（$常规$text-blue-700 dark:text-blue-300 font-bold#）/50%（$天梯传奇V以上四排$text-blue-700 dark:text-blue-300 font-bold#）。\n特别注意：该状态隶属于{分组3}。游戏进行到应获取本状态的时刻时，若角色持有会免疫分组3相关状态的效果，则无法获得本状态，且后续也不会返还。',
    stack: cheeseStack,
    sourceDescription:
      '仅对鼠角色：在{经典奶酪赛}等经典模式中，[游戏时间剩余1分30秒时](更准确地说，是游戏开始8分30秒后)，自动获得“第五块奶酪加速-1”；在{天梯}模式，鼠方传奇V到传奇I的四排中，改为“第五块奶酪加速-2”；鼠皇及以上的四排中，改为“第五块奶酪加速-3”，且获得时机更晚。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_08.png',
  },
  低段位全局状态: {
    type: '状态',
    class: '全局',
    aliases: ['视野提升', '火箭阻燃', '健康值上限提升'],
    description:
      '在铂金及以下段位，根据鼠方组队情况有：\n\n当匹配到的鼠方$均为单排$text-blue-700 dark:text-blue-300 font-bold#时，$鼠方$font-bold#将获得增益：\n· 开局 60 秒内{临时HP上限}+20；健康值减少到临时上限以下、或持续时间结束时失效。\n· 开局 120 秒内，每个鼠方玩家第一次被绑火箭时不触发减少 10 秒的额外放飞时间；被绑上 1 次火箭、或时间结束时失效。\n· 推奶酪时，视野范围缩小的幅度降低（实际效果为视野范围另外扩大10%，以与原本的视野缩小相抵消）。\n\n当匹配到的队伍为$双排×1$text-blue-700 dark:text-blue-300 font-bold#时，$鼠方$font-bold#将获得增益：\n· 开局 60 秒内{临时HP上限}+20；健康值减少到临时上限以下、或持续时间结束时失效。\n· 开局 90 秒内，每个鼠方玩家第一次被绑火箭时不触发减少 10 秒的额外放飞时间；被绑上 1 次火箭、或时间结束时失效。\n\n当匹配到的鼠方队伍为$四排$text-blue-700 dark:text-blue-300 font-bold#时，$猫方$font-bold#将获得增益：\n· 开局前 90 秒猫方获得鼠方视野；时间结束、或将第一只老鼠虚弱后失效。\n· 开局前 90 秒猫移速不会低于基础值的90%，爪击冷却减少25%，时间结束、或将第一只老鼠虚弱后失效。\n· 开局前 90 秒，猫抓住第一只老鼠后获得 10 秒{免控}；时间结束、或将第一只老鼠绑上火箭后失效。',
    sourceDescription:
      '仅对鼠角色：在{天梯}模式，铂金及铂金以下的对局中，根据鼠方组队情况获得以上效果。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_12.png',
  },
  伤害保护: {
    type: '类状态',
    class: '全局',
    aliases: ['猫方伤害减少'],
    description:
      '受到伤害时，使接下来1秒内受到的伤害降低至原本的80%，可叠加，且叠加时会同步刷新每层状态的持续时间。\n该内容并非一个“实际的状态”，但其在游戏中发挥着重要作用，因而在此处对其进行了收录。',
    stack: '该效果在其它伤害影响因素均结算完毕后再结算。',
    sourceDescription: '仅对猫角色：默认拥有此状态，每次受到非”无视伤害保护“的伤害时自动叠加一层。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  眩晕叠加衰减: {
    type: '状态',
    class: '全局',
    aliases: ['1分半', '一分半'],
    description: '眩晕期间再次受到眩晕，则随后的眩晕持续时间降低至原本的30%（{猫虚弱}除外）。',
    sourceDescription: '仅对猫角色：在{经典奶酪赛}等经典模式中，自动获得此状态。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  感电: {
    type: '状态',
    description:
      '受到的{电击伤害}的伤害值增加$15×当前感电层数$text-blue-700 dark:text-blue-300#，持续10秒，可叠加。\n感电可被{引爆感电}引爆：提前结束感电状态，自身获得{电免疫}，对480范围内的角色造成{25*,电击}伤害，使其{眩晕}并{掉落道具和老鼠}，持续0.7秒，期间{保持速度}。\n（注：此状态实际上具备一个现版本游戏中唯一的底层效果。本词条仍以状态进行收录，但在{特殊底层效果}中有单独索引与注明）',
    stack:
      '可叠加，每次叠加重置持续时间。\n· 感电的伤害增加效果的结算次序后于{伤害保护}，因此不受其影响。\n· 感电会被{引爆感电}引爆。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  电免疫: {
    type: '状态',
    description:
      '免疫[大部分](不包括斯飞技能（迅、猎）造成的电击伤害){电击伤害}相关状态，持续5秒。',
    sourceDescription: '只会由{感电}引发。感电结束时，自动获得电免疫效果。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_01.png',
  },
  变身: {
    type: '状态',
    aliases: ['变形'],
    description:
      '改变外观，且可能会更改部分属性、特性、技能。\n根据实现方式，变身可被分为数种：\n1.{饮料变身}：此类变身本质上是一个具备特殊底层效果的状态。\n2.常规技能类变身：包括{小星星}/{大星星}/{线条猫}/{巨大泰菲球}等类似变身。此类变身本质上是一个指向特定衍生物的状态，更接近通常意义上的变身。\n3.角色彩蛋及{超级变！变！变！}：此类变身会提供一个用于监测变身的状态，但该状态本身似乎不提供变身。具体原理待进一步探索测试。\n4.{头盔(技能)}：该技能严格意义上并非变身，而是创造一个与自身绑定的头盔衍生物。不过，由于其表现形式酷似变身，目前仍将其暂时归入本词条下，待进一步探索测试后进行更准确地描述归类。\n5.{战车}：该技能的表现形式酷似{操纵}，但实际执行逻辑更接近变身，其具体原理待进一步测试。\n\n（注：为更精确地描述区分相关特性，有关更换操作对象的相关内容已移入{操纵}词条，不再隶属于本词条）',
    stack: '角色通常只能处于一种变身状态下，已有变身时会免疫其它变身。但可能并不绝对。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_09.png',
  },
  操纵: {
    type: '类状态',
    aliases: ['操作'],
    description:
      '隐藏玩家原本的角色，并改为操作某个[具有角色特征的衍生物](特殊：蒙金奇的军团战车虽然看似是被蒙金奇操纵，但实际上是一类极其特殊的变身，其具体原理待进一步探索测试)。\n该状态下，$角色与被操纵物体仍为两个独立物体$text-red-700 dark:text-red-300#——这意味着角色的属性、状态、道具、技能等内容互不相干，作用于其中一方的状态效果不会同步给另一方（除非有其它效果帮助做到这点）。\n\n（注：本词条原本隶属于{变身}，现已单独分离）',
    sourceDescription:
      '以下列出了游戏内可能会被操纵的物体。此外，{多元乱斗}中，角色拾取{变身星}变身为的常规角色在本质上也是操纵。',
    source: [
      { name: '乾坤袋', type: 'entity' },
      { name: '皇家盔甲', type: 'entity' },
      { name: '运动员汤姆', type: 'entity' },
      { name: '运动员杰瑞', type: 'entity' },
      { name: '肌肉杰瑞', type: 'entity' },
      { name: '肌肉汤姆', type: 'entity' },
      { name: '小象', type: 'entity' },
      { name: '机甲汤姆', type: 'entity' },
      { name: '兔霸哥', type: 'entity' },
      { name: '斯派克', type: 'entity' },
      { name: '柠檬杰瑞', type: 'entity' },
      { name: '盔甲人', type: 'fixture' },
    ],
    unuseImage: true,
  },
  抱起: {
    type: '类状态',
    description:
      '角色在特定情况下可抱起其他角色。接触其他角色后，可通过交互键交互，在短暂前摇后将角色如投掷物一般抱起，并可以如投掷物一般投掷出去，命中敌方会造成伤害和眩晕。无法抱起滞空或交互期间的角色。角色可通过跳跃解除被抱起状态。\n\n根据模式差异，抱起的特性有所不同：\n· 常规模式：只有{乾坤袋}可以抱起老鼠。只有牛仔杰瑞可以抱起{小牛}。\n· {装饰树大作战}与{5V5经典奶酪赛}：所有老鼠均可以抱起其他老鼠；只有虚弱的敌方老鼠可被抱起，抱起敌方老鼠时：敌方无法通过跳跃中断抱起交互和被抱起状态，但会在解除虚弱时自动解除被抱起；被投掷到火箭上时会自动被绑上。\n· {多元乱斗}：只有[老鼠](包括通过拾取变身星而变身为老鼠的角色)可以抱起其他[老鼠](包括通过拾取变身星而变身为老鼠的角色)。\n· {猫鼠广场}：抱起无前摇且不限阵营和人数。抱起多名角色时，将按顺序将他们堆叠在一起，被投掷时将以最底下角色抱起其他角色的状态投掷出去。',
    source: [
      { name: '乾坤袋', type: 'entity' },
      { name: '小牛', type: 'entity' },
      { name: '装饰树大作战', type: 'mode' },
      { name: '5V5经典奶酪赛', type: 'mode' },
      { name: '多元乱斗', type: 'mode' },
      { name: '猫鼠广场', type: 'mode' },
    ],
    unuseImage: true,
  },
  /*-------------------------效果-------------------------*/
  眩晕: {
    type: '底层效果',
    class: '底层效果',
    aliases: ['冰冻', '冰冻眩晕', '爆炸', '爆炸眩晕', '硬直', '僵直', '烫伤', '电击'],
    description:
      '持续期间，角色无法进行绝大多数操作（包括但不限于移动、跳跃、交互、使用技能等）。\n（注意：根据动画及某些附加效果的不同，“眩晕”在游戏内外实际上[有多个名称](详见本词条别名)，但它们本质上是同一种效果。出于习惯，通常将不会掉落道具和老鼠的眩晕称作$硬直$font-bold#或$僵直$font-bold#，其余眩晕则直接默认其具备掉落道具和老鼠效果（[若无，则需在描述中声明](由于过去长期存在名称混用的问题，目前网站上可能还残存部分未应用此规范的文本。若您发现了相关文本错误，欢迎通过在线提交进行修改（详见资料-工具-网站编辑指南），感谢)）',
    unuseImage: true,
    stack:
      underlyingStack +
      '\n对于眩晕，另需注意：[部分道具及技能](包括：灰花瓶、蓝花瓶、冰块、小鞭炮、鞭炮束、2级长枪（蓄满力）、沙包拳头、BOOM!!、巨大泰菲球（连撞眩晕）)造成的眩晕具备特殊类型标识，在持续时间内会免疫该类型眩晕。',
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  滑行: {
    type: '底层效果',
    class: '底层效果',
    description:
      '持续期间，角色不受控制地向[指定方向](通常是根据角色面朝方向向左/向右，但被百叶窗夹住是个例外——它是“向上滑行”)移动，期间无法自主移动、跳跃，但仍可进行投掷和交互。',
    unuseImage: true,
    stack: underlyingStack,
    specialImageUrl: '/images/buffs/ic_battle_debuff_05.png',
  },
  隐身: {
    type: '底层效果',
    class: '底层效果',
    aliases: ['隐形'],
    description:
      '持续期间，自身的[模型动画](包括身体，昵称，HP条，以及部分与自身未分离的技能特效等)在敌方视角中消失，在自身及友方视角中变为半透明。自身不会因位于敌方视野中而显示在小地图上。\n（注1：“隐身”只会隐藏角色的模型动画，不会隐藏角色从高处落地时产生的[脚气特效](表现为白色烟雾特效自落地点向两侧发散一小段距离，猫角色的该特效大小比鼠角色的大)（但会使3S级皮肤带来的特殊脚气变为普通脚气））\n（注2：部分隐身会在进行交互/使用投掷物/进行投掷物瞄准时被清除，此类隐身会单独注明）\n（注3：本词条与{间歇性隐身}的作用有些类似，但需注意：彼此的底层效果实际上不同）',
    unuseImage: true,
    stack: underlyingStack,
    specialImageUrl: '/images/buffs/ic_battle_buff_07.png',
  },
  失明: {
    type: '底层效果',
    class: '底层效果',
    description:
      '持续期间，自身的视野受到极大幅度地限制——除以自身为中心的一小片圆形区域外，其余部分均被黑色背景所覆盖。\n（注：现版本中，所有失明状态均兼具{禁用小地图}效果，本网站在描述中提到失明时默认其携带禁用小地图效果；但二者实际并不绑定，日后如有特例将进行单独标注）',
    unuseImage: true,
    stack: underlyingStack,
    specialImageUrl: '/images/buffs/ic_battle_debuff_02.png',
  },
  反向: {
    type: '底层效果',
    class: '底层效果',
    description:
      '持续期间，自身左右方向键的效果被反转（{飞行}期间仅左右移动受影响，上下移动不变）。\n（注：现版本中，所有反向状态均兼具[视野扭曲](使角色视野以波浪形和固定的频率幅度进行扭曲)效果，本网站在描述中提到反向时默认其携带视野扭曲效果；但二者实际并不绑定，日后如有特例将进行单独标注）',
    unuseImage: true,
    stack: underlyingStack,
    specialImageUrl: '/images/buffs/ic_battle_debuff_03.png',
  },
  护盾: {
    type: '底层效果',
    class: '底层效果',
    range: [0, 'infinity'],
    description:
      '持续期间，角色受到隶属于{分组1}的状态时，若[该状态未被免疫](注意：绝大多数护盾状态均能免疫分组5相关状态，因此通常受到该分组内的状态并不会消耗护盾层数)，则消耗1层护盾免疫该状态。当护盾层数归零时，状态将提前结束。\n（注1：护盾与{无敌}本质上完全相同，仅有层数不同——无敌的层数极高。正因如此，二者的特性是通用的）\n（注2：并非所有护盾都有护盾特效）',
    unuseImage: true,
    stack: underlyingStack,
    specialImageUrl: '/images/buffs/ic_battle_buff_01.png',
  },
  无敌: {
    type: '底层效果',
    class: '底层效果',
    description:
      '持续期间，角色受到隶属于{分组1}的状态时，免疫该状态。\n（注1：{护盾}与无敌本质上完全相同，仅有层数不同——无敌的层数极高。正因如此，二者的特性是通用的）\n（注2：并非所有无敌都有护盾特效）',
    unuseImage: true,
    stack: underlyingStack,
    specialImageUrl: '/images/buffs/ic_battle_buff_01.png',
  },
  饮料变身: {
    type: '底层效果',
    class: '底层效果',
    aliases: ['药水变身'],
    description:
      '持续期间，角色不再被{斯派克}和{遥控机器猫}/{遥控机器鼠}索敌。若为鼠方角色，还会变成{比利鼠}，此时可通过道具键释放[常规攻击](该攻击命中敌方会施加指定状态（由各个饮料变身状态的参数自行决定）)（[有2秒CD](该属性实际上由鼠方角色的“攻击CD”属性决定，但现版本所有鼠角色的此属性均为2，因此进行了合并撰写)），且[免疫](各个饮料变身的免疫项实际上由状态参数决定，但现版本所有鼠方饮料变身均具备该免疫项，因此进行了合并撰写)隶属于{分组3}的状态，并[改变体型](该属性实际上由每个饮料变身内置的参数决定，但现版本仅有鼠方状态具备有效的该属性值，因此进行了合并撰写。不同状态的该参数有差异)。\n\n本词条同时也与{变身}相关。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_09.png',
  },
  隐藏: {
    type: '底层效果',
    class: '底层效果',
    description:
      '持续期间，自身的[模型动画](包括身体，昵称，HP条，以及部分与自身未分离的技能特效等)暂时[消失](实际为使图层优先度降低，从而被其余物件的贴图覆盖)。',
    unuseImage: true,
    stack: underlyingStack,
    specialImageUrl: '/images/buffs/ic_battle_buff_07.png',
  },
  冲刺: {
    type: '底层效果',
    class: '底层效果',
    aliases: ['冲撞', '冲锋'],
    description:
      '持续期间，角色将自动向面朝方向进行持续地移动，并对碰撞到的敌方角色施加指定状态；角色在冲刺期间无法自由转向（有特别注明时除外）（可以通过使用交互的方式进行转向）。',
    unuseImage: true,
    stack: underlyingStack,
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  吻痕: {
    type: '底层效果',
    class: '底层效果',
    aliases: ['分组9'],
    description:
      '持续期间，角色在移动、跳跃和搬运{奶酪}时受到伤害：\n· 移动期间：每秒受到15次伤害；\n· 进行跳跃时：受到1次伤害；\n· 搬运{奶酪}期间：每秒受到30次伤害。\n伤害分型均为“不受来源影响、不可致伤”。\n（注1："吻痕"预留了能够使角色在推奶酪时也受到伤害的效果，但当前版本未启用）\n（注2：游戏中的3个吻痕相关状态均隶属于分组9，且分组9仅有上述状态。所谓受到伤害清除吻痕，实际上是通过使伤害状态附带清除分组9的效果来实现的。此处不再单独建立分组9词条）',
    unuseImage: true,
    stack: underlyingStack,
    specialImageUrl: '/images/buffs/ic_battle_debuff_08.png',
  },
  持续伤害: {
    type: '底层效果',
    class: '底层效果',
    aliases: [
      '每秒受到伤害',
      '每隔数秒受到伤害',
      '持续受到伤害',
      '间歇性受到伤害',
      'DOT',
      'Dot',
      'dot',
    ],
    description:
      '持续期间，角色每隔一段时间（默认为1秒）受到1次伤害。该伤害分型默认为“不受来源影响、不可致伤”。\n（注：本词条仅收录由状态底层效果参数直接产生的该效果。游戏中同样有其它方式实现类似效果，但作用机制不同）',
    stack: underlyingStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_05.png',
  },
  甜蜜碰撞: {
    type: '底层效果',
    class: '底层效果',
    description:
      '与雪梨之间生成连线，连线将在超过2400后断裂；自身获得永结同心状态，在失去本状态时也会失去该状态或其衍生状态；使雪梨获得额外技能[“爱心治疗”](属于额外技能；与近身治疗效果和速度相同；若被打断则进入5秒冷却；成功使用后失去此技能)；自身在{隐身}状态下将隐藏连线，若在连线期间自身获得{隐身}则雪梨也将获得相同状态。"。',
    stack: underlyingStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  间歇性受到状态: {
    type: '底层效果',
    class: '底层效果',
    aliases: ['每秒受到状态', '每隔数秒受到状态', '持续受到状态'],
    description:
      '持续期间，角色每隔一段时间受到1次指定状态。\n（注：本词条仅收录由状态底层效果参数直接产生的该效果。游戏中同样有其它方式实现类似效果，但作用机制不同）',
    stack: underlyingStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  间歇性隐身: {
    type: '底层效果',
    class: '底层效果',
    description:
      '持续期间，每隔7秒获得3.5秒的该效果：自身的[模型动画](包括身体，昵称，HP条，以及部分与自身未分离的技能特效等)在敌方视角中消失，在自身及友方视角中变为半透明。模型消失期间，自身不会因位于敌方视野中而显示在小地图上。\n（注1：“间歇性隐身”只会隐藏角色的模型动画，不会隐藏角色从高处落地时产生的“[脚气特效](表现为白色烟雾特效自落地点向两侧发散一小段距离，猫角色的该特效大小比鼠角色的大)”（但会使3S级皮肤带来的特殊脚气变为普通脚气））\n（注2：本词条与{隐身}和{间歇性受到状态}的作用有些类似，但需注意：彼此的底层效果实际上不同）',
    stack: underlyingStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_07.png',
  },
  禁疗: {
    type: '底层效果',
    class: '底层效果',
    description:
      '持续期间，角色无法以任何方式增加HP。\n（注：本词条仅收录由状态底层效果参数直接产生的该效果。游戏中同样有其它方式实现类似效果，但作用机制不同）',
    stack: underlyingStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  特殊底层效果: {
    type: '底层效果',
    class: '底层效果',
    description:
      '{感电}、{冷却时间倍率}、{当前冷却时间倍率}、{当前冷却时间减少值}，以及{番茄}/{烂番茄}的粘滞、{桶}/{小推车}/{鱼缸}的无法左右移动、{爱心之吻}的连线、{爱心花束}/{花束}的奔赴飞行、{奇思妙想}/{蓝色卡牌}的漂浮、{天使祝福}的[祝福状态](指角色未触发复活前时头顶光环的状态)、{追风状态}的飞行，本质上都是截然不同的“底层效果”，但因样例过少、效果不典型、分类易混淆等原因而未单独收录。本条目对它们进行集中收录。',
    sourceDescription: '可点击描述中的链接，查看对应词条内容。',
    stack: underlyingStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  移速: {
    type: '属性',
    aliases: ['移动速度'],
    range: [0, 'infinity'],
    description:
      '所有角色均有该属性，基础值因角色而异。该属性会影响角色进行移动时的速度。\n当角色在地面上水平移动时，速度与移速属性的数值相同（单位：[单位长](有关“单位长”的具体概念，可查阅本网站机制页的“移动”相关介绍)/秒）。\n移速属性受{移速倍率}、{移速加成值}、{移速保底}影响，最低为0。',
    stack: commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_03.png',
  },
  移速倍率: {
    type: '持续效果',
    class: '移动与跳跃',
    aliases: ['移动速度倍率'],
    range: [0, 'infinity'],
    description: '持续期间，使角色的{移速}提高（或降低）至指定倍数。',
    stack: '同名效果乘算叠加。\n' + commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_03.png',
  },
  移速加成值: {
    type: '持续效果',
    class: '移动与跳跃',
    aliases: ['移动速度加成值'],
    range: ['infinity', 'infinity'],
    description: '持续期间，使角色的{移速}增加（或减少）指定数值。',
    stack: '同名效果加算叠加。\n' + commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_03.png',
  },
  移速保底: {
    type: '持续效果',
    class: '移动与跳跃',
    aliases: ['移速下限', '移动速度下限', '移动速度保底', '最低移速保底'],
    range: [0, 'infinity'],
    description: '持续期间，使角色的{移速}始终不低于其基础值的一定倍数。',
    stack:
      '同名效果叠加方式暂不确定。\n角色移速保底值=基础移速×移速保底。角色实际的移速数值不会低于角色移速保底值。\n' +
      commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_03.png',
  },
  跳跃能力: {
    type: '属性',
    aliases: ['跳跃速度', '跳跃高度', '跳跃力'],
    range: [0, 'infinity'],
    description:
      '所有角色均有该属性，基础值因角色而异。该属性会影响角色的实际跳跃速度，进而影响跳跃高度。\n跳跃力属性受{跳跃力倍率}、{跳跃力加成值}、{跳跃力保底}影响，最低为0。\n（注1：角色在竖直方向上的速度有上限，因此“跳跃能力”并不会严格与最终的跳跃高度对应，具体可查阅 资料-机制-物理）\n（注2：由于过去官方未给出该能力的具体名称，社区中曾有过[多种称呼](详见本条目别名)，现版本中官方已将其命名为“跳跃能力”，本网站亦采用该名称）',
    stack: commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_04.png',
  },
  二段跳跃能力: {
    type: '属性',
    range: [0, 'infinity'],
    description:
      '现版本仅罗宾汉杰瑞具有该属性。该属性会影响角色进行第2段（及更多段）跳跃时的实际跳跃速度，进而影响跳跃高度。\n未定义该属性的角色的相关数值将沿用{跳跃能力}。\n角色通常仅在有{跳跃次数增加}效果时才能进行多段跳跃。',
    stack: commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_04.png',
  },
  跳跃能力倍率: {
    type: '持续效果',
    class: '移动与跳跃',
    aliases: ['跳速倍率', '跳跃力倍率', '跳跃高度倍率', '跳跃速度倍率'],
    range: [0, 'infinity'],
    description:
      '持续期间，使角色的{跳跃能力}提高（或降低）至指定倍数。\n跳跃能力会影响角色进行跳跃时的效果。角色基础属性中的“跳跃高度”与跳跃能力存在映射关系，但角色实际跳跃高度并不与跳跃能力严格挂钩，详见本网站机制板块的“移动”相关介绍。\n跳跃高度与跳跃速度也并非同义词，但日常往往混用。',
    stack: '同名效果乘算叠加。\n' + commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_04.png',
  },
  跳跃能力加成值: {
    type: '持续效果',
    class: '移动与跳跃',
    aliases: ['跳速加成值', '跳跃力加成值', '跳跃高度加成值', '跳跃速度加成值'],
    range: ['infinity', 'infinity'],
    description:
      '持续期间，使角色的{跳跃能力}增加（或减少）指定数值。\n跳跃能力会影响角色进行跳跃时的效果。角色基础属性中的“跳跃高度”与跳跃能力存在映射关系，但角色实际跳跃高度并不与跳跃能力严格挂钩，详见本网站机制板块的“移动”相关介绍。',
    stack: '同名效果加算叠加。\n' + commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_04.png',
  },
  跳跃能力保底: {
    type: '持续效果',
    class: '移动与跳跃',
    aliases: [
      '跳速下限',
      '跳跃力下限',
      '跳跃能力下限',
      '跳跃速度下限',
      '跳跃高度下限',
      '最低跳跃力',
      '最低跳跃力保底',
      '最低跳速保底',
      '最低跳跃速度保底',
      '最低跳跃速度',
    ],
    range: [0, 'infinity'],
    description:
      '持续期间，使角色的{跳跃能力}属性始终不低于基础值的一定倍数。\n跳跃能力会影响角色进行跳跃时的效果。角色基础属性中的“跳跃高度”与跳跃能力存在映射关系，但角色实际跳跃高度并不与跳跃能力严格挂钩，详见本网站机制板块的“移动”相关介绍。',
    stack:
      '同名效果叠加方式暂不确定。\n角色跳跃能力保底值=基础跳跃能力×跳跃能力保底。角色实际的跳跃力数值不会低于角色跳跃力保底值。\n' +
      commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_04.png',
  },
  跳跃次数增加: {
    type: '持续效果',
    class: '移动与跳跃',
    aliases: ['二段跳', '三段跳', '多段跳', '额外跳跃'],
    range: [0, 'infinity'],
    description:
      '持续期间，使角色可进行的跳跃次数提高。\n角色每次进行跳跃（或在未跳跃的情况下进入下落动作）时，会消耗一次跳跃次数；角色[结束滞空](“结束滞空”通常指角色接触地面或平面，可观察到角色动作由“下落”变为“站立”)时重置次数。\n（默认情况下，角色可进行的跳跃次数为1——这意味着角色通常无法在空中起跳）',
    stack: '同效果不叠加，取数值最高者生效。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_04.png',
  },
  重力: {
    type: '属性',
    aliases: ['重力加速度'],
    range: [0, 'infinity'],
    description:
      '使角色持续受到垂直向下的力。\n所有角色均具有该属性，基础值因角色而异，现版本中的同阵营常规角色的该属性数值一致。鼠方受到的基础重力产生的加速度为3202.94/秒²，猫方则为3543.22/秒²。',
    stack: '重力的效果会被{完全失重}覆盖；重力的具体数值受{重力缩放倍率}影响。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_05.png',
  },
  重力倍率: {
    type: '持续效果',
    class: '移动与跳跃',
    aliases: ['失重', '超重', '重力缩放倍率'],
    range: [0, 'infinity'],
    description: '持续期间，使角色的{重力}属性提高（或降低）至指定倍数。',
    stack: '同名效果乘算叠加。\n' + commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_05.png',
  },
  完全失重: {
    type: '持续效果',
    class: '移动与跳跃',
    aliases: ['不受重力', '无视重力'],
    description: '持续期间，使角色不受{重力}影响。',
    stack: '本效果生效优先级高于{重力}。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_05.png',
  },
  受力: {
    type: '瞬时效果',
    class: '移动与跳跃',
    aliases: ['击飞', '击退'],
    description:
      '使角色（或其它物体）瞬间改变速度。\n受力效果作用于角色时，由于角色往往在接触地面时即停止移动，因此实际位移距离往往并不长。但当角色同时持有{速度保持}效果时，二者组合会令角色以受力瞬间的速度一直保持移动，可因此产生高速滑行效果。游戏中最常见的一类击退状态就是通过 {眩晕}+受力+眩晕期间保持速度 的组合来实现的。\n游戏中也存在另一类击退：使角色无法移动并持续受力。这类击退不借助速度保持，因而不会产生较远的击退距离。',
    sourceDescription:
      '游戏中的受力效果极其常见，诸如物体碰撞、角色被弹飞等事件中均有受力效果的参与，此处不再单独列举。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_05.png',
  },
  保持速度: {
    type: '持续效果',
    class: '移动与跳跃',
    aliases: ['冻结物理运算', '禁用物理更新', '速度保持'],
    description:
      '持续期间，角色不会因与{地面}（包括{平台}）接触而降低速度。\n这同时意味着：角色在该状态下{受力}时，会以受力瞬间的速度一直保持移动，可因此产生高速滑行效果。游戏中最常见的一类击退状态就是通过 {眩晕}+受力+眩晕期间保持速度 的组合来实现的。',
    sourceDescription:
      '在{眩晕}及类似状态中也十分常见。另外，可移动释放但无法自主移动的技能的动作期间通常也附带本效果。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_05.png',
  },
  伤害: {
    type: '瞬时效果',
    class: '伤害及伤害更改',
    aliases: ['瞬间伤害', '瞬时伤害'],
    range: [0, 'infinity'],
    description:
      '使角色瞬间减少数点HP。注意：角色HP小于0时，会受到{猫虚弱}或{鼠虚弱}，同时使HP复位为0。\n“伤害”的结算方式较为复杂，[会受到不同效果的影响](这被称之为“伤害分型”)，详见本网站机制板块的“伤害”相关介绍。\n“伤害”本质上是角色在受到状态瞬间产生的HP降低效果；{吻痕}和{持续伤害}也能造成“伤害”，不过与本词条指代的“伤害”在产生机制与触发时机上有一定差异，但它们具体的数值结算方式基本相同。\n（{电击伤害}实际上是包括“伤害”在内的三个效果的合并统称，并非单纯的某种伤害）',
    sourceDescription: '{吻痕}与{持续伤害}可以造成伤害。除此之外，伤害还有以下来源，此处进行列举。',
    stack: damageStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-debuff.png',
  },
  攻击力: {
    type: '属性',
    range: [0, 'infinity'],
    description:
      '所有角色均有该属性，基础值因角色而异。当角色对$其他角色$font-bold#造成伤害时，将受到攻击力的影响。\n攻击力属性受{攻击力倍率}及{攻击力加成值}影响，最低为0。\n（[曾用名：攻击增伤](由于先前对游戏了解不足，本网站在过去一段时间一直将“攻击力”与真正的“攻击增伤”混淆，但前者是角色的基础属性，后者只是一个能够影响伤害的附加属性)）',
    stack: damageStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_11.png',
  },
  攻击力倍率: {
    type: '持续效果',
    class: '伤害及伤害更改',
    range: [0, 'infinity'],
    description: '持续期间，使角色的{攻击力}提高（或降低）至指定倍数。',
    stack: '同名效果乘算叠加。\n' + damageStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_11.png',
  },
  攻击力加成值: {
    type: '持续效果',
    class: '伤害及伤害更改',
    aliases: ['兴奋'],
    range: ['infinity', 'infinity'],
    description: '持续期间，使角色的{攻击力}增加（或减少）指定数值。',
    stack: '同名效果加算叠加。\n' + damageStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_11.png',
  },
  攻击增伤倍率: {
    type: '持续效果',
    class: '伤害及伤害更改',
    aliases: [
      '攻击增伤',
      '攻击增伤比例',
      '攻击增伤比率',
      '比值攻击增伤',
      '百分比攻击增伤',
      '受击增伤',
      '受击增伤比例',
      '受击增伤比率',
      '比值受击增伤',
      '百分比受击增伤',
      '受击增伤倍率',
    ],
    range: ['infinity', 'infinity'],
    description:
      '持续期间，角色对$其他角色$font-bold#造成伤害时，使伤害按倍率提高（或降低）。\n本词条与{攻击力}属性提供的效果类似，但指代对象不同：前者为状态附带的参数，后者为角色基础属性。因此，二者的结算方式和顺序有显著不同。',
    stack: '同名效果加算叠加。\n' + damageStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_11.png',
  },
  攻击增伤固定值: {
    type: '持续效果',
    class: '伤害及伤害更改',
    aliases: [
      '攻击增伤',
      '攻击增伤加成值',
      '定值攻击增伤',
      '固定值攻击增伤',
      '攻击减伤',
      '攻击减伤加成值',
      '定值攻击减伤',
      '固定值攻击减伤',
      '攻击减伤固定值',
    ],
    range: ['infinity', 'infinity'],
    description:
      '持续期间，角色对$其他角色$font-bold#造成伤害时，使伤害按固定值提高（或降低）。\n本词条与{攻击力}属性提供的效果类似，但指代对象不同：前者为状态附带的参数，后者为角色基础属性。因此，二者的结算方式和顺序有显著不同。',
    stack: '同名效果加算叠加。\n' + damageStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_11.png',
  },
  受击减伤倍率: {
    type: '持续效果',
    class: '伤害及伤害更改',
    aliases: [
      '受击减伤',
      '受击减伤比例',
      '受击减伤比率',
      '比值受击减伤',
      '百分比受击减伤',
      '攻击减伤',
      '攻击减伤比例',
      '攻击减伤比率',
      '比值攻击减伤',
      '百分比攻击减伤',
      '攻击减伤倍率',
    ],
    range: ['infinity', 'infinity'],
    description: '持续期间，角色受到伤害时，使伤害按倍率降低（或提高）。',
    stack: '同名效果加算叠加。\n' + damageStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_01.png',
  },
  受击减伤固定值: {
    type: '持续效果',
    class: '伤害及伤害更改',
    aliases: [
      '受击减伤',
      '受击减伤加成值',
      '定值受击减伤',
      '固定值受击减伤',
      '受击增伤',
      '受击增伤加成值',
      '定值受击增伤',
      '固定值受击增伤',
      '受击增伤固定值',
    ],
    range: ['infinity', 'infinity'],
    description: '持续期间，角色受到伤害时，使伤害按固定值降低（或提高）。',
    stack: '同名效果加算叠加。\n' + damageStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_01.png',
  },
  投掷伤害降低值: {
    type: '持续效果',
    class: '伤害及伤害更改',
    aliases: ['投掷减伤', '投掷伤害', '投掷伤害降低'],
    range: ['infinity', 'infinity'],
    description:
      '持续期间，角色对其他角色造成[来自道具的伤害](也包括部分与道具类似的衍生物)时，使基础伤害按固定值降低。若基础伤害因此降低至0及以下，则改为不造成伤害，跳过其它伤害结算判定。\n本词条与{攻击力}属性和攻击增伤相关内容提供的效果类似，但指代对象不同，因此结算方式和顺序有显著不同。',
    stack: '该效果现版本仅有一个来源。\n' + damageStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_11.png',
  },
  伤害保底: {
    type: '瞬时效果',
    class: '伤害及伤害更改',
    aliases: ['最低受到伤害', '最少受到伤害'],
    range: [0, 'infinity'],
    description: '使角色受到的伤害不会低于原伤害一定比例。', //待补充
    stack: damageStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_11.png',
  },
  电击伤害: {
    type: '瞬时效果',
    class: '伤害及伤害更改',
    description:
      '使状态造成的伤害受目标角色的{感电}状态加成，并在伤害结算完毕后再附加一层感电。\n（上述内容实际上为两个独立效果，但现版本中它们总是同时出现，因此进行了合并收录）',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  引爆感电: {
    type: '持续效果',
    class: '伤害及伤害更改',
    aliases: ['水元素状态', '水地形状态'],
    description:
      '角色持有{感电}状态时，立即将其[引爆](可被引爆的特性及引爆后的效果实际上由“感电”的相关参数决定，具体引爆效果详见“感电”)。',
    sourceDescription: '现版本中该效果仅见于部分“水地形”相关状态。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  破坏力: {
    type: '属性',
    range: [0, 'infinity'],
    description:
      '所有角色均有该属性，基础值因角色而异，默认为0。当角色对{墙缝}造成伤害时，将受到破坏力的影响。\n破坏力属性受{破坏力倍率}及{破坏力加成值}影响，最低为0。\n（[曾用名：破坏增伤](由于先前对游戏了解不足，本网站在过去一段时间一直使用这个名称，但它与这个属性的本质并不相称)）',
    stack: wallDamageStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_11.png',
  },
  破坏力倍率: {
    type: '持续效果',
    class: '伤害及伤害更改',
    range: [0, 'infinity'],
    description: '持续期间，使角色的{破坏力}提高（或降低）至指定倍数。',
    stack: '同名效果乘算叠加。\n' + wallDamageStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_11.png',
  },
  破坏力加成值: {
    type: '持续效果',
    class: '伤害及伤害更改',
    range: ['infinity', 'infinity'],
    description: '持续期间，使角色的{破坏力}增加（或减少）指定数值。',
    stack: '同名效果加算叠加。\n' + wallDamageStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_11.png',
  },
  HP上限: {
    type: '属性',
    aliases: [
      '健康值上限',
      'Hp上限',
      'hp上限',
      'HP值上限',
      'Hp值上限',
      'hp值上限',
      '血量上限',
      '生命值上限',
      '生命上限',
    ],
    range: ['infinity', 'infinity'],
    description:
      '所有角色均具有该属性，基础值因角色而异。角色的HP值无法超过HP上限。\nHP上限会受{HP上限加成值}和{临时HP上限}影响，在极少数极端情况下可以低于0，此时会发生较为诡异的情况，详见网站机制页的“血量”相关介绍。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_05.png',
  },
  HP上限加成值: {
    type: '持续效果',
    class: '回复',
    aliases: [
      '#^(?:健康值|生命|生命值|血量|Hp|HP|hp|Hp值|HP值|hp值)(?:减少|降低|缩减|增加|提高|延长|更改)$',
    ],
    range: ['infinity', 'infinity'],
    description:
      '持续期间，使角色的{HP上限}提高（或降低）指定数值。\n当角色提高HP上限时，立即{回复}等量的HP（若无，会单独注明）；当角色降低HP上限时，其HP超过降低后的HP上限的部分将被扣除。',
    stack: '同类效果加算叠加。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_05.png',
  },
  临时HP上限: {
    type: '持续效果',
    class: '回复',
    aliases: [
      '临时健康值上限',
      '临时Hp上限',
      '临时hp上限',
      '临时HP值上限',
      '临时Hp值上限',
      '临时hp值上限',
      '临时血量上限',
      '临时生命值上限',
      '临时生命上限',
      '临时HP',
      '临时健康值',
    ],
    range: [0, 'infinity'],
    description:
      '持续期间，使角色的{HP上限}临时提高一定数值，但角色降低HP时会降低等量的临时HP上限，降完为止。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_05.png',
  },
  回复: {
    type: '瞬时效果',
    class: '回复',
    aliases: ['HP回复', 'Hp回复', 'hp回复', '回复HP', '回复Hp', '回复hp'],
    range: [0, 'infinity'],
    description: '使角色瞬间增加数点HP，但当前HP不会超过HP上限。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_05.png',
  },
  恢复速度: {
    type: '属性',
    aliases: ['恢复', 'HP恢复', 'HP恢复速度'],
    range: [0, 'infinity'],
    description:
      '所有角色均具有该属性，基础值因角色而异。角色每秒会{回复}等同于该属性数值的HP。\nHP恢复与{持续伤害}的效果刚好彼此相反，但二者实质上并无关联。\nHP恢复会受{HP恢复倍率}与{HP恢复加成值}影响，不会低于0。',
    stack: '同名效果乘算叠加。\n' + commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_05.png',
  },
  恢复速度倍率: {
    type: '持续效果',
    class: '回复',
    aliases: ['恢复速度倍率', '持续恢复倍率', '持续回血倍率', '持续回复倍率', 'HP恢复速度倍率'],
    range: [0, 'infinity'],
    description: '持续期间，使角色的{HP恢复}属性提高（或降低）至指定倍数。',
    stack: '同名效果乘算叠加。\n' + commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_05.png',
  },
  恢复速度加成值: {
    type: '持续效果',
    class: '回复',
    aliases: [
      '恢复速度加成值',
      '持续恢复加成值',
      '持续回血加成值',
      '持续回复加成值',
      'HP恢复速度加成值',
    ],
    range: ['infinity', 'infinity'],
    description: '持续期间，使角色的{HP恢复}属性增加（或减少）指定数值。',
    stack: '同名效果加算叠加。\n' + commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_05.png',
  },
  推速: {
    type: '属性',
    aliases: ['推奶酪速度'],
    range: [0, 'infinity'],
    description:
      '仅有鼠角色具有该属性，基础值因角色而异，会影响老鼠推奶酪的速度。\n在本网站中，本属性单位为%/秒（%/s），代表鼠角色[在正常情况下](常规模式、单人、无特殊效果影响下)每秒推入奶酪的进度百分比。游戏实际采用的单位为点，1点=5%/秒。\n部分奶酪洞所需的推入总值可能不同，鼠角色推入这类洞口的奶酪时的实际所需时间需按比例进行折算。\n推速会受{推速倍率}、{推速加成值}、{第五块奶酪推速}影响，最低为0。',
    stack: cheeseStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_08.png',
  },
  推速倍率: {
    type: '持续效果',
    class: '交互',
    aliases: ['推奶酪速度', '推奶酪速度倍率'],
    range: [0, 'infinity'],
    description: '持续期间，使角色的{推速}提高（或降低）至指定倍数。',
    stack: '同名效果乘算叠加。\n' + cheeseStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_08.png',
  },
  推速加成值: {
    type: '持续效果',
    class: '交互',
    aliases: ['推奶酪速度', '推奶酪速度加成值'],
    range: ['infinity', 'infinity'],
    description:
      '持续期间，使角色的{推速}增加（或减少）指定数值（默认单位：%/秒，注意与游戏内的差异）。',
    stack: '同名效果加算叠加。\n' + cheeseStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_08.png',
  },
  攻击冷却: {
    type: '属性',
    aliases: ['攻击CD', '爪刀冷却', '爪刀CD'],
    range: [0, 'infinity'],
    description:
      '仅有猫角色具有该属性，基础值因角色而异。猫角色使用爪击命中时，爪击会进入一段时间的冷却，具体时长由攻击冷却属性决定。若爪刀没有命中，则当次爪击冷却会减少一定比例，具体比例因角色而异。\n本网站角色界面的基础属性中的“爪刀CD”展示了角色在爪刀未命中/命中情况下的基础攻击冷却时长，可据此推算空刀返还冷却比例。\n攻击冷却会受{攻击冷却倍率}、{攻击冷却加成值}影响，最低为0。',
    stack: commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_11.png',
  },
  攻击冷却倍率: {
    type: '持续效果',
    class: '攻击',
    aliases: ['攻击CD倍率', '爪刀冷却倍率', '爪刀CD倍率'],
    range: [0, 'infinity'],
    description: '持续期间，使角色的{攻击冷却}属性提高（或降低）至指定倍数。',
    stack: '同名效果乘算叠加。\n' + commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_11.png',
  },
  攻击冷却加成值: {
    type: '持续效果',
    class: '攻击',
    aliases: [
      '攻击CD加成值',
      '爪刀冷却加成值',
      '爪刀CD加成值',
      '攻击冷却降低值',
      '攻击CD降低值',
      '爪刀冷却降低值',
      '爪刀CD降低值',
    ],
    range: ['infinity', 'infinity'],
    description: '持续期间，使角色的{攻击冷却}属性增加（或减少）指定数值。',
    stack: '同名效果加算叠加。\n' + commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_11.png',
  },
  攻击范围: {
    type: '属性',
    aliases: ['爪击范围', '爪刀范围'],
    range: [0, 'infinity'],
    description:
      '仅有猫角色具有该属性，基础值因角色而异。猫角色使用爪刀或{苍蝇拍}时，实际的横向生效范围受攻击范围属性的影响。\n部分特殊爪刀（例如{戏剧转折}带来的特殊爪刀）不受攻击范围属性的影响。',
    stack: commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_11.png',
  },
  攻击范围倍率: {
    type: '持续效果',
    class: '攻击',
    aliases: ['爪击范围倍率', '爪刀范围倍率'],
    range: [0, 'infinity'],
    description: '持续期间，使角色的{攻击范围}属性提高（或降低）至指定倍数。',
    stack: '同名效果乘算叠加。\n' + commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_11.png',
  },
  攻击范围加成值: {
    type: '持续效果',
    class: '攻击',
    aliases: ['爪击范围加成值', '爪击范围降低值', '爪刀范围加成值', '爪刀范围降低值'],
    range: ['infinity', 'infinity'],
    description: '持续期间，使角色的{攻击范围}属性增加（或减少）指定数值。',
    stack: '同名效果加算叠加。\n' + commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_11.png',
  },
  可空刀次数增加: {
    type: '持续效果',
    class: '攻击',
    aliases: ['可空刀次数', '最大空刀次数'],
    range: [0, 'infinity'],
    description:
      '持续期间，使角色的爪刀攻击在未命中指定次数后才会进入CD。\n（默认情况下，角色可空刀的次数为1——这意味着角色通常在空刀后就会进入爪刀CD）',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_11.png',
  },
  禁止攻击: {
    type: '持续效果',
    class: '攻击',
    aliases: [
      '缴械',
      '禁用攻击',
      '禁止使用攻击',
      '禁止进行攻击',
      '无法攻击',
      '无法使用攻击',
      '无法进行攻击',
      '禁止爪刀',
      '禁用爪刀',
      '禁止使用爪刀',
      '无法使用爪刀',
    ],
    description:
      '持续期间，角色无法使用爪刀攻击。（期间爪刀冷却正常进行，若已在出刀前摇则不会中断）',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_09.png',
  },
  交互速度倍率: {
    type: '持续效果',
    class: '交互',
    aliases: [
      '交互速度',
      '读条速度',
      '交互速度提高',
      '交互速度降低',
      '读条速度提高',
      '读条速度降低',
    ],
    range: [0, 'infinity'],
    description:
      '持续期间，使角色进行指定交互时的交互/读条速度提高（或降低）至指定倍数。\n具备该效果的状态同时会具备一份具体生效对象列表，该效果仅对列出的交互生效。此外，虽然推奶酪和攀爬也是交互，但其具体速度由角色的{推速}与{攀爬速度}属性调控，而非本词条指代效果调控。\n\n当前版本中，可能会受到该效果影响的交互：\n{老鼠夹}：布置；\n{打开的老鼠夹}：挣脱；\n{火箭}：绑火箭（注意：常规模式、{5V5经典奶酪赛}、{装饰树大作战}中的绑火箭交互是三个不同交互）、修火箭、救援；\n{受伤}：治疗队友；\n被抓起或被绑上火箭：自我挣扎；\n{牛奶}：食用；\n{蛋糕}：食用；\n{木门}：开门、关门（注意：木门的开门和关门是两个不同交互）；\n{叉子}：拔出。', //rattrapdestroy指代对象不明
    stack: '同名效果乘算叠加。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_02.png',
  },
  交互白名单: {
    type: '持续效果',
    class: '交互',
    aliases: ['只能进行部分交互'],
    description: '持续期间，使角色只能进行指定交互，无法进行其他交互。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_09.png',
  },
  交互黑名单: {
    type: '持续效果',
    class: '交互',
    aliases: ['禁止进行部分交互', '无法进行部分交互'],
    description: '持续期间，使角色无法进行指定交互。\n（该效果会被{交互白名单}的效果覆盖）',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_09.png',
  },
  攀爬速度: {
    type: '属性',
    range: [0, 'infinity'],
    description: '该属性会影响角色长按交互键攀爬{梯子}的速度。',
    stack: commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_02.png',
  },
  攀爬速度加成值: {
    type: '持续效果',
    class: '交互',
    aliases: ['攀爬速度提高', '攀爬速度降低'],
    range: ['infinity', 'infinity'],
    description: '持续期间，使角色的{攀爬速度}提高（或降低）指定数值。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_02.png',
  },
  挣扎读条: {
    type: '持续效果',
    class: '交互',
    aliases: ['挣脱读条'],
    range: [0, 'infinity'],
    description:
      '角色切换至挣扎键位，同时屏幕中出现不会自然增长的交互读条，角色需通过点击挣扎键进行{挣扎}，才能够正常增加读条。\n（注1：本词条特指需要进行挣扎操作的读条，与普通的交互读条无关）\n（注2：不同挣扎读条所需的时长不同。本状态的“取值范围”表示挣脱所需的基础时长，单位：秒）',
    unuseImage: true,
    sourceDescription:
      '老鼠被{抓住}或{绑上火箭}时会出现挣扎读条。此外，部分状态也会出现挣扎读条，此处对它们单独进行列举。',
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  挣扎: {
    type: '瞬时效果',
    class: '交互',
    description:
      '使角色的{挣扎读条}在1秒内正常增长。\n（挣扎的本质是一种特殊的交互，因此如果在挣脱的瞬间还在进行挣扎，且附近有可进行交互的对象，那可能会立即进行一次交互）。',
    unuseImage: true,
    sourceDescription:
      '当角色进入{挣扎读条}时，可点击挣扎键进行挣扎，进度满后就会{挣脱}（被{绑上火箭}时除外——这种情况下只有出现“星星棒”才会挣脱）。',
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  挣脱: {
    type: '瞬时效果',
    class: '交互',
    description: '解除角色的挣扎读条相关状态（通常来说这意味着角色可重新自由行动）。',
    unuseImage: true,
    sourceDescription:
      '当角色进入{挣扎读条}时，可点击挣扎键进行挣扎，进度满后就会{挣脱}（被{绑上火箭}时除外——这种情况下只有出现“星星棒”才会挣脱）。',
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  掉落道具: {
    type: '瞬时效果',
    class: '道具',
    aliases: ['掉落', '掉落手持道具'],
    description:
      '使角色立即掉落手中道具（不包括饮料），但不掉落手中的老鼠。\n该效果本质上是 掉落道具和老鼠+不会掉落手中老鼠 两个参数共同作用的结果，此处进行了合并展示。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  掉落道具和老鼠: {
    type: '瞬时效果',
    class: '道具',
    aliases: ['掉落', '掉落手持道具和老鼠'],
    description: '使角色立即掉落手中道具（不包括饮料）及老鼠。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  禁用道具: {
    type: '持续效果',
    class: '道具',
    aliases: ['禁止使用道具', '禁止拾取和投掷', '禁止拾取', '禁止投掷'],
    description: '持续期间，使角色无法拾取、投掷、使用或丢弃道具（包括饮料）。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_09.png',
  },
  投掷速度增加: {
    type: '持续效果',
    class: '道具',
    aliases: ['投掷初速度增加', '投掷力度增加'],
    range: [0, 'infinity'],
    description: '持续期间，被角色投掷的道具的初始速度将增加。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_02.png',
  },
  禁用技能: {
    type: '持续效果',
    class: '技能',
    aliases: ['沉默', '禁用技能', '禁止使用技能', '禁用全部技能'],
    description:
      '使角色无法使用所有[需主动使用的技能](包括主动技能、武器技能、特技、特殊技能、“进入机器鼠”等)（期间技能冷却正常进行）（若获得该状态时处于技能前摇期间，则前摇继续进行，但前摇结束时可能不会触发技能效果也不进入CD，具体判定情况因技能而异）。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  禁用部分技能: {
    type: '持续效果',
    class: '技能',
    aliases: [
      '禁用主动技能',
      '禁用武器技能',
      '禁用特技',
      '禁止使用部分技能',
      '禁止使用主动技能',
      '禁止使用武器技能',
      '禁止使用特技',
    ],
    description:
      '使角色无法使用指定技能和（或）指定类型的技能。（期间技能冷却正常进行）（若获得该状态时处于技能前摇期间，则前摇继续进行，但前摇结束时可能不会触发技能效果也不进入CD，具体判定情况因技能而异）',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  冷却: {
    type: '持续效果',
    class: '技能',
    aliases: ['冷却时间', '技能冷却', '技能冷却时间', 'CD', '技能CD'],
    range: [0, 'infinity'],
    description:
      '当[技能储存次数未达上限](该次数默认为1，表现为“技能使用后立即进入冷却”；部分技能可以储存多次，会单独注明)时，技能会进入冷却，冷却结束后储存一次次数。本效果对角色的[每个技能](部分状态下，角色可能会获得新技能并替换原有技能，这两者的冷却仍然是单独结算的)单独结算，通常情况下冷却时间会显示在对应图标上。\n（注1：“爪刀”也具有类似的“冷却”机制，但部分情况下与技能的冷却机制有所不同。本词条暂只指代技能的相关冷却）',
    sourceDescription: '“冷却”是技能的底层逻辑之一，此处不再单独列举。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_09.png',
  },
  冷却时间倍率: {
    type: '持续效果',
    class: '技能',
    aliases: ['#^(?:技能)?(?:冷却|冷却时间|CD)(?:减少|降低|缩减|增加|提高|加成|更改|倍率)$'],
    range: [0, 'infinity'],
    description:
      '持续期间，使[主动技能和（或）武器技能](部分状态下，角色可能会获得新技能并替换原有技能，通常来说新获得的技能即便与原技能键位相同，也不会算作主动/武器技能，因而也享受不到该效果)新进入的冷却时间变为指定倍。\n（注：此效果实际上是底层效果，在{特殊底层效果}中有单独索引与注明）',
    stack: '同名效果乘算叠加。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_09.png',
  },
  当前冷却时间倍率: {
    type: '瞬时效果',
    class: '技能',
    aliases: ['#^当前(?:技能)?(?:冷却|冷却时间|CD)(?:减少|降低|缩减|增加|提高|加成|更改|倍率)$'],
    range: [0, 'infinity'],
    description:
      '使正在冷却的[主动技能和（或）武器技能](部分状态下，角色可能会获得新技能并替换原有技能，通常来说新获得的技能即便与原技能键位相同，也不会算作主动/武器技能，因而也享受不到该效果)的剩余冷却时间变为指定倍。\n（注（注：此效果实际上是底层效果，在{特殊底层效果}中有单独索引与注明）',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_09.png',
  },
  当前冷却时间减少值: {
    type: '瞬时效果',
    class: '技能',
    aliases: [
      '#^当前(?:技能)?(?:冷却|冷却时间|CD)(?:减少|降低|缩减|增加|提高|加成|更改|固定值|加成值|降低值)$',
    ],
    range: ['infinity', 'infinity'],
    description:
      '使正在冷却的[主动技能和（或）武器技能](部分状态下，角色可能会获得新技能并替换原有技能，通常来说新获得的技能即便与原技能键位相同，也不会算作主动/武器技能，因而也享受不到该效果)的剩余冷却时间减少（[或增加](目前暂无“冷却增加”的实例，不排除以后出现的可能)）指定秒数。\n注意：若冷却因本效果而归零，多余的冷却缩减数值不会继承到下一次冷却中——即使该技能仍有可储存次数。\n。\n（注：此效果实际上是底层效果，在{特殊底层效果}中有单独索引与注明）',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_09.png',
  },
  视野范围: {
    type: '属性',
    aliases: ['视野范围'],
    range: [0, 'infinity'],
    description:
      '所有角色均具有该属性，基础值因角色而异。注意：该属性与实际的视野范围呈$反比$font-bold#关系，即该属性$越低$font-bold#，实际视野范围$越大$font-bold#；反之亦然。\n视野范围会受{视野范围倍率}影响。此外，猫角色的视野范围属性往往低于鼠，这意味着猫咪的实际视野范围往往比鼠更大。',
    stack: '视野范围受{视野范围缩放倍率}影响。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_12.png',
  },
  视野范围倍率: {
    type: '持续效果',
    class: '视野与地图',
    aliases: ['远视', '视野范围增大', '视野范围减小', '视野范围倍率', '视野范围缩放'],
    range: [0, 'infinity'],
    description:
      '持续期间，使角色的{视野范围}属性提高（或降低）至指定倍数。注意：视野范围属性与实际的视野范围呈$反比$font-bold#关系，即该属性$越低$font-bold#，实际视野范围$越大$font-bold#；反之亦然。',
    stack: commonStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_12.png',
  },
  隐匿: {
    type: '持续效果',
    class: '视野与地图',
    aliases: ['不在小地图出现', '消音'],
    description:
      '持续期间，自身不会因位于敌方视野中而显示在小地图上；开关门不再产生声音和特效提示；处于同一房间内时不会使敌方感到{害怕}。\n（上述内容实际上为三个独立效果，但现版本中它们总是同时出现，因此进行了合并收录）',
    stack: '有关“显示小地图位置”的生效优先级：{隐藏位置}＞{暴露位置}＞{隐匿}＞被敌方看到。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_07.png',
  },
  暴露位置: {
    type: '持续效果',
    class: '视野与地图',
    aliases: ['暴露视野', '暴露自身视野', '暴露小地图视野', '暴露自身位置', '暴露小地图位置'],
    description: '持续期间，自身位置会显示在敌方的小地图上。',
    stack: '有关“显示小地图位置”的生效优先级：{隐藏位置}＞{暴露位置}＞{隐匿}＞被敌方看到。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_02.png',
  },
  隐藏位置: {
    type: '持续效果',
    class: '视野与地图',
    aliases: ['隐藏视野', '隐藏自身视野', '隐藏小地图视野', '隐藏自身位置', '隐藏小地图位置'],
    description: '持续期间，自身位置在任何情况下都不会显示在敌方的小地图上。',
    stack: '有关“显示小地图位置”的生效优先级：{隐藏位置}＞{暴露位置}＞{隐匿}＞被敌方看到。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_07.png',
  },
  禁用小地图: {
    type: '持续效果',
    class: '视野与地图',
    aliases: ['隐藏小地图', '不显示小地图', '无法使用小地图', '屏蔽小地图'],
    description: '持续期间，使小地图键被隐藏，玩家将因此无法查看小地图信息。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_02.png',
  },
  真视: {
    aliases: ['透视'],
    type: '持续效果',
    class: '视野与地图',
    description: '持续期间，角色能看到{隐身}或{间歇性隐身}状态下的敌方。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_12.png',
  },
  免控: {
    type: '持续效果',
    class: '霸体',
    aliases: ['真霸体', '强霸体'],
    description:
      '持续期间，角色免疫所有隶属于{分组1}的状态，[但仍会受到伤害](除“仍会受到伤害”与“会击破角色身上的护盾”外，其余结算与真正的“免疫”保持一致，即不会触发其它瞬时效果)。该分组包含了游戏内大多数{眩晕}、{反向}、{失明}、{减速}的状态。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_01.png',
  },
  跳舞免控: {
    type: '持续效果',
    class: '霸体',
    aliases: ['跳舞霸体', '跳舞'],
    description:
      '持续期间，角色免疫所有隶属于{分组14}的状态，[但仍会受到伤害](除“仍会受到伤害”与“会击破角色身上的护盾”外，其余结算与真正的“免疫”保持一致，即不会触发其它瞬时效果)。该分组包含了游戏内大多数来自敌方角色技能的{眩晕}及类似状态，以及{冰块}/{鞭炮}的相关状态。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_01.png',
  },
  霸体: {
    type: '持续效果',
    class: '霸体',
    aliases: ['弱霸体', '伪霸体'],
    description:
      '持续期间，角色免疫所有隶属于{分组16}的状态，[但仍会受到伤害](除“仍会受到伤害”与“会击破角色身上的护盾”外，其余结算与真正的“免疫”保持一致，即不会触发其它瞬时效果)。该分组包含了游戏内大多数{眩晕}及类似状态，但同时也包括众多{隐身}状态——这意味着霸体会免疫这些隐身状态。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_01.png',
  },
  清除: {
    type: '瞬时效果',
    class: '逻辑与互动',
    aliases: ['移除', '解除'],
    description:
      '清除角色当前持有的指定状态，且不触发该状态的[后续效果](包括但不限于“结束时附加xx状态”等)。',
    stack: logicStack,
    unuseImage: true,
    sourceDescription: '“清除”是大多数状态及技能的底层执行逻辑之一，数量繁多，此处不再单独列举。',
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  免疫: {
    type: '持续效果',
    class: '逻辑与互动',
    description: '持续期间，阻止角色获得指定状态和（或）指定类型的状态。（不会{清除}已有状态）',
    stack: logicStack,
    unuseImage: true,
    sourceDescription: '“免疫”是许多状态的底层执行逻辑之一，数量繁多，此处不再单独列举。',
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  附加: {
    type: '瞬时效果',
    class: '逻辑与互动',
    aliases: ['并行', '同时受到'],
    description:
      '获得时/，立即使角色再获得另一个/另一些指定的状态。\n（注：本词条仅指代“一个状态带来了其它状态”的情况，而不指代“一个状态带来了一些效果”的情况，后者只是状态按原本规则发挥作用而已）',
    stack: logicStack,
    unuseImage: true,
    sourceDescription: '“附加”是许多状态的底层执行逻辑之一，数量繁多，此处不再单独列举。',
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  可叠加: {
    type: '持续效果',
    class: '逻辑与互动',
    aliases: ['叠加', '叠加层数'],
    range: [0, 'infinity'],
    stack: logicStack,
    description:
      '具有该效果的状态在重复获得时，不仅会刷新持续时间，还会叠加层数，最多叠加至指定层，叠满后再次获得时只会刷新持续时间。\n（注意：同名状态各层之间的实际效果是独立的，在结算时会被当作数个效果相同的状态，而非一个“数值翻倍”的状态）',
    unuseImage: true,
    sourceDescription: '“可叠加”是许多状态的底层执行逻辑之一，数量繁多，此处不再单独列举。',
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  叠满获得新状态: {
    type: '瞬时效果',
    class: '逻辑与互动',
    description:
      '具有该效果的状态在层数{叠加}至上限时，会在结算效果后立即清除全部层数，但获得一个对应的新状态。',
    unuseImage: true,
    stack: logicStack,
    sourceDescription:
      '“叠满获得新状态”是许多{可叠加}状态的底层执行逻辑之一，数量繁多，此处不再单独列举。',
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  更改: {
    type: '持续效果',
    class: '逻辑与互动',
    aliases: ['改为', '改变为', '变为', '改变', '更改', '更改效果'],
    description: '使对应状态的某个实际生效的参数值被新的参数值覆盖。',
    unuseImage: true,
    stack:
      '仅当角色持有目标状态时，更改才会生效。当数值被更改时，原有数值不再生效，而是被新数值取而代之。未涉及的其它效果仍照常生效。\n（例：搬起{奶酪}会使角色受到移速降低30%、视野范围降低16.7%的状态，此时2级{奶酪好手}将该状态的移速改为提高8%，那么实际的最终效果为移速提高8%、视野范围降低16.7%。',
    sourceDescription:
      '更改实际上是部分技能用于精准调控对应状态而诞生的特殊机制，此处不再单独列举。',
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  获得经验: {
    type: '瞬时效果',
    class: '经验与等级',
    aliases: ['提高经验'],
    range: [0, 'infinity'],
    description: '使角色获得一定量的经验值。\n注意：鼠方获得的经验将与所有未被放飞的队友平分。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  初始等级提高: {
    type: '瞬时效果',
    class: '特殊',
    aliases: ['初始等级', '提高初始等级', '增加初始等级', '初始等级增加'],
    range: [0, 'infinity'],
    description:
      '在游戏开始时生效，使角色等级立即提高数级（注意：角色初始为1级，因此最终等级为该效果的数值+1）。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  可直接抓起: {
    type: '持续效果',
    class: '特殊',
    aliases: ['直接抓取', '直接抓起', '可直接抓取', '可被直接抓取', '可被直接抓起'],
    description:
      '鼠角色持有该效果时，若被敌方猫咪用爪刀命中，对方将改为[尝试](若猫咪手中已有老鼠/猫咪正处于无法抓起老鼠的状态，则抓起将失败，反之则会成功)直接将该角色{抓起}至手中，成功抓起则不造成爪刀伤害，反之则照常造成伤害。',
    unuseImage: true,
    detailedDescription:
      '鼠角色持有该效果时，若被敌方猫咪用爪刀命中，对方将改为[尝试](若猫咪手中已有老鼠/猫咪正处于无法抓起老鼠的状态，则抓起将失败，反之则会成功)直接将该角色{抓起}至手中，[猫会掉落持有的道具](除非该效果是{斗牛}或{鞭子}赋予的)，成功抓起则不造成爪刀伤害，反之则照常造成伤害。\n{泰克}也可以直接抓起持有该效果的鼠角色。',
    specialImageUrl: '/images/buffs/default-debuff.png',
  },
  禁止购物: {
    type: '持续效果',
    class: '特殊',
    aliases: [
      '无法购物',
      '禁止购买物品',
      '无法购买物品',
      '禁用商店',
      '禁止使用商店',
      '无法使用商店',
    ],
    description: '持续期间，角色无法从商店购买物品（进行中的购物进程会被打断）。',
    sourceDescription:
      '{眩晕}等状态自带“禁止购物”效果。此外，部分状态会特地单独附加该效果，此处对它们的相关来源进行列举。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-debuff.png',
  },
  牵引: {
    type: '持续效果',
    class: '特殊',
    aliases: ['鱼钩眩晕'],
    description:
      '使被牵引物体向牵引方向以固定速度被动运动。\n（注1：少部分牵引只有在被牵引者与牵引者接触时才会停止。为避免因部分地形阻挡导致出现极端情况，这类牵引通常具有额外修正机制：若长时间未到达终点则会将目标直接{传送}到对应位置）\n（注2：该效果在本质上并不属于“状态”带来的“效果”，但由于在游戏中具有较大意义，此处仍对其进行了收录）',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_02.png',
  },
  传送: {
    type: '瞬时效果',
    class: '特殊',
    description:
      '使物体瞬间变更到新的位置。若被传送的物体是角色，则[正常情况下](角色被二次传送、被传送到地图外、处于观战期间等特殊情况下，视野可能不会立刻切换到对应位置)会立即换到对应位置的视野。\n（该效果在本质上并不属于“状态”带来的“效果”，但由于在游戏中具有较大意义，此处仍对其进行了收录）',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_02.png',
  },
  飞行: {
    type: '持续效果',
    class: '特殊',
    description:
      '完全失重，移动方式切换至摇杆，可通过摇杆向斜向的四个方向进行移动，陷入{无法移动}效果时仍可进行上下移动。进入飞行状态时若未松开方向键，则会[暂时保持方向键的移动方式](键位仍会切换至摇杆，但只能进行左右方向的移动)，直到松开移动键。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_02.png',
  },
  隐藏模型: {
    type: '持续效果',
    class: '特殊',
    aliases: ['隐藏角色模型', '模型消失'],
    description:
      '使角色模型（包括昵称和Hp条）消失且不再产生碰撞，但某些情况下仍能被少部分范围类效果影响。',
    sourceDescription:
      '该效果通常不由“状态”，而是由某些更为高级的内容施加。角色在使用{管道}等情形下会暂时隐藏自身模型。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_07.png',
  },
  角色闪烁: {
    type: '瞬时效果',
    class: '特殊',
    aliases: ['闪烁'],
    description: '使角色模型发生一次白光闪烁特效。',
    sourceDescription: '许多状态均附带该效果，用于提示角色受到伤害等负面内容。此处不再单独列举。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-debuff.png',
  },
  勇气值: {
    type: '属性',
    range: [0, 100],
    description: '仅有{剑客泰菲}拥有该属性，具体效果详见{勇者不惧}相关介绍。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  怜悯值: {
    type: '属性',
    range: [0, 100],
    description: '仅有{天使泰菲}拥有该属性，具体效果详见{怜悯之心}相关介绍。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  怒气值: {
    type: '属性',
    range: [0, 100],
    description: '仅有{马索尔}拥有该属性，具体效果详见{怒气喷发}相关介绍。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  士气值: {
    type: '属性',
    range: [0, 100],
    description: '仅有{蒙金奇}拥有该属性，具体效果详见{我，即是军团}相关介绍。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  电能值: {
    type: '属性',
    range: [0, 100],
    description: '仅有{朵朵}拥有该属性，具体效果详见{能源装置}相关介绍。',
    unuseImage: true,
    specialImageUrl: '/images/buffs/default-buff.png',
  },
  分组1: {
    type: '持续效果',
    class: '状态分组',
    description:
      '隶属于该分组的状态，会被{护盾}（包括{无敌}）免疫。此外，该分组状态也会被{免控}免疫（[但仍能造成伤害](除“仍能造成伤害”与“会击破角色身上的护盾”外，其余结算与真正的“免疫”保持一致，即不会触发其它瞬时效果)）。',
    stack: groupStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  分组2: {
    type: '持续效果',
    class: '状态分组',
    description: '隶属于该分组的状态，会被虚弱（包括{猫虚弱}、{鼠虚弱}、{乾坤袋}虚弱）免疫。',
    stack: groupStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  分组3: {
    type: '持续效果',
    class: '状态分组',
    description:
      '隶属于该分组的状态，会被{比利鼠}（含{巨型比利鼠}）、{蛛丝茧}，以及{勇气冲刺}、{横冲直撞}、{骑士连斩}的冲刺状态等状态免疫。',
    stack: groupStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  分组5: {
    type: '持续效果',
    class: '状态分组',
    description:
      '隶属于该分组的状态，会被[大多数](不包括：格挡之剑、皇家火炮（召唤护盾及炮弹命中护盾）、爱之花束（捧花传送）、运动员汤姆、运动员杰瑞、冰冻保鲜、狡兔三窟、如玉（花枪反击滞空无敌）、明察秋毫（主动轮椅）、皇家盔甲（入场无敌）、蛛丝茧){护盾}、{无敌}状态，以及{金色花}的减伤，3级{旋转桶盖(衍生物)}、1级{野性迸发}的免控状态免疫。',
    stack: groupStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_06.png',
  },
  分组6: {
    type: '持续效果',
    class: '状态分组',
    description: '隶属于该分组的状态，会被{机器鼠}和{盔甲人}免疫。',
    stack: groupStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  分组7: {
    type: '持续效果',
    class: '状态分组',
    description:
      '隶属于该分组的状态，会在角色进入{铁血}及[类似状态](包括：3级老牛仔、1级喜剧之王相关状态)时被清除。',
    stack: groupStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  分组8: {
    type: '持续效果',
    class: '状态分组',
    description: '隶属于该分组的状态，会被持有3级{捣蛋鬼}效果的恶魔杰瑞免疫。',
    stack: groupStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  分组10: {
    type: '持续效果',
    class: '状态分组',
    description: '隶属于该分组的状态，会被{盔甲人}免疫。',
    stack: groupStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  分组11: {
    type: '持续效果',
    class: '状态分组',
    description:
      '隶属于该分组的状态，会被处于{铁血}及[类似状态](包括：3级老牛仔、1级喜剧之王相关状态)的角色免疫。',
    stack: groupStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_01.png',
  },
  分组12: {
    type: '持续效果',
    class: '状态分组',
    description:
      '隶属于该分组的状态，会被侍卫汤姆相关技能效果（{警戒}、{皇家火炮(衍生物)}-{炮弹}、{皇家盔甲(衍生物)}-旋风斧）清除。\n注：蒙金奇使用{军团战车}期间，也会清除并免疫此类状态；{红色卡牌}也[能清除此类状态](该分组大多为鼠方相关状态，因此红色卡牌这类情况实际较为罕见)。',
    stack: groupStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_07.png',
  },
  分组14: {
    type: '持续效果',
    class: '状态分组',
    description:
      '隶属于该分组的状态，会被{跳舞免控}免疫（[但仍能造成伤害](除“仍能造成伤害”与“会击破角色身上的护盾”外，其余结算与真正的“免疫”保持一致，即不会触发其它瞬时效果)）。此外，2级以上的{咸鱼(衍生物)}及{咸鱼-投射物}施加的鱼腥味会让角色无法对敌方造成隶属于本分组的状态（但仍能造成伤害，同上）。',
    stack: groupStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  分组15: {
    type: '持续效果',
    class: '状态分组',
    description:
      '隶属于该分组的状态，会被{贵族礼仪}和{绑上火箭}清除。此外，侦探泰菲持有该分组状态时，可激活{暗中观察}的自身效果。',
    stack: groupStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_buff_07.png',
  },
  分组16: {
    type: '持续效果',
    class: '状态分组',
    description:
      '隶属于该分组的状态，会被{霸体}免疫（[但仍能造成伤害](除“仍能造成伤害”与“会击破角色身上的护盾”外，其余结算与真正的“免疫”保持一致，即不会触发其它瞬时效果)）。此外，该分组状态也会被火箭上的老鼠，以及{狡兔三窟}遁地期间的兔八哥、{立体机动}穿梭期间的巴特免疫。',
    stack: groupStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
  清除吻痕: {
    type: '持续效果',
    class: '状态分组',
    description:
      '此类状态会在获得时清除角色持有的{吻痕}状态。\n另注：实际上，吻痕的涵盖范围与分组9一致。本词条实际指代所有能够$清除分组9所属状态$text-red-700 dark:text-red-300#的状态，而非一个实际上的分组。不过，由于此类状态众多，为便于查阅，仍然建立了本词条。',
    stack: groupStack,
    unuseImage: true,
    specialImageUrl: '/images/buffs/ic_battle_debuff_01.png',
  },
}; // 合并 buffsources.json 中的来源数据
for (const [buffName, sources] of Object.entries(buffSources)) {
  if (buffDefinitions[buffName]) {
    buffDefinitions[buffName].source = sources as SingleItem[];
  }
}

const buffsWithImages: Record<string, Buff> = Object.fromEntries(
  Object.entries(buffDefinitions).map(([buffName, buff]) => [
    buffName,
    {
      ...buff,
      name: buffName,
      imageUrl: getBuffImageUrl(buffName, buff),
    },
  ])
);

export function createBuffsData(): Record<string, Buff> {
  return structuredClone(buffsWithImages);
}

export default createBuffsData();
