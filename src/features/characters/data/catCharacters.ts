import { AssetManager } from '@/lib/assetManager';
import {
  CardGroupType,
  type CharacterDefinition,
  type PartialCharacterDefinition,
} from '@/data/types';
import { processCharacters } from '@/features/characters/utils/skillId';

const catCharacterDefinitions = {
  /* ----------------------------------- 汤姆 ----------------------------------- */
  汤姆: {
    description:
      '全能男神汤姆，开得了大型演唱会，造得出飞行翅膀，弹琴舞蹈样样精通，除了不会抓老鼠什么都会。',
    aliases: ['蓝猫'],
    EnglishName: 'Tom',
    counterTags: ['怕拉扯'],
    catPositioningTags: [
      {
        tagName: '进攻',
        level: 4,
        description: '{主动技能}的无敌有很强的上火箭能力。',
        additionalDescription:
          '{手型枪}+{蓄力重击}，或{1级被动}+{平底锅}，都能极大威胁守火箭的老鼠。',
      },
      {
        tagName: '打架',
        level: 2,
        description: '{主动技能}提供无敌和解控，{2级被动}提供续航，克制打架阵容。',
        additionalDescription: '',
      },
      {
        tagName: '翻盘',
        level: 2,
        description: '{手型枪}和{平底锅}的直接抓取提供了一定的翻盘能力。',
        additionalDescription: '',
      },
    ],
    skillAllocations: [
      {
        id: '手型枪',
        pattern: '121220001',
        weaponType: 'weapon1',
        description: '',
        additionaldescription: '',
      },
      {
        id: '平底锅',
        pattern: '131[3300]01',
        weaponType: 'weapon2',
        description: '非常顺风的时候可以考虑先点被动再点平底锅。',
        additionaldescription: '血量告急时，可以考虑先点2级被动回血。',
      },
    ],
    knowledgeCardGroups: [
      {
        id: '平底锅',
        groups: [
          {
            cards: ['S-乘胜追击', 'S-击晕', 'A-熊熊燃烧'],
            description:
              '经典776锅汤，适用大部分情况。{击晕}爪刀命中后，接二级平底锅接爪刀轻松打死124Hp老鼠、接三级平底锅还可以直接抓取。{乘胜追击}弥补机动性不足的缺点。{熊熊燃烧}配合主动技能增加绑火箭收益。但开局难找节奏，需留意。',
          },
          {
            cards: [
              'S-击晕',
              'S-乾坤一掷',
              [CardGroupType.Or, 'S-屈打成招', 'A-熊熊燃烧'],
              'C-猫是液体',
            ],
            description: '应对管道图的卡组，大图带{屈打成招}，小图带{熊熊燃烧}。',
          },
          {
            cards: ['S-击晕', 'S-乘胜追击', 'S-屈打成招'],
            description: '待补充',
          },
        ],
        description: '',
        defaultFolded: false,
        detailedDescription: '',
      },
      {
        id: '手型枪',
        groups: [
          {
            cards: [
              'S-乘胜追击',
              'A-熊熊燃烧',
              'A-穷追猛打',
              [CardGroupType.Or, 'B-皮糙肉厚', 'A-加大火力'],
            ],
            description:
              '手型枪双烧卡组，适合无管道图。{穷追猛打}解决开局难找节奏的问题，{乘胜追击}弥补机动性不足的缺点，{加大火力}进一步提高火箭收益或{皮糙肉厚}提高生存能力。',
          },
          {
            cards: ['S-乘胜追击', 'A-熊熊燃烧', 'A-穷追猛打', 'C-猫是液体', 'C-狡诈'],
            description: '手型枪，应对管道图。',
          },
        ],
        description: '',
        defaultFolded: false,
      },
    ],
    specialSkills: [
      {
        name: '绝地反击',
        description: '与{主动技能}的无敌相互弥补真空期。',
      },
      {
        name: '蓄力重击',
        description: '配合{击晕}或手型枪使用，一下一只老鼠。',
      },
      {
        name: '全垒打',
        description: '配合平底锅使用，平底锅每一段伤害都能受到全垒打的攻击增伤，瞬间打出爆发伤害。',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '玻璃杯', '苍蝇拍', '老鼠夹'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '发怒冲刺',
        type: 'active',
        aliases: ['无敌'],
        description: '立刻解除眩晕等控制效果，然后进入一段时间的无敌，无敌结束后短暂减速。',
        detailedDescription:
          '立刻[解除眩晕等控制效果](不包括番茄减速等减速效果)，然后进入一段时间的无敌。前摇期间获得[弱霸体](不免疫虚弱和部分变身效果，且会被冰面打断)。无敌期间加速12.5%，[免疫大部分道具和技能的负面效果](包括会免疫尼宝-尼宝的朋友造成的眩晕效果（不免疫位移）；免疫仙女鼠-星星棒的8星变身效果)，但[仍会受到部分特殊技能影响](不免疫尼宝-尼宝的朋友造成的位移效果（会免疫眩晕）；不免疫仙女鼠-星星棒的1/2/4/6星的效果，且仙女鼠-星星棒的8星仍可打断交互；若在莱恩蓝图内受到仙女鼠的伤害，会变成线条猫；不免疫部分改变或创造地形类的技能)。无敌结束后减速10%，持续2秒，可被护盾抵消。汤姆在前摇和无敌期间不会被斯派克索敌。如果被斯派克抓起，可以用该技能解除眩晕，但不可免疫位移。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['道具键'],
        cancelableAftercast: '无后摇',
        cooldownTiming: '前摇前',
        videoUrl: 'https://www.bilibili.com/video/BV1KcwbeXEHL?t=127.35',
        cueRange: '随距离远近变化',
        skillLevels: [
          {
            level: 1,
            description: '',
            detailedDescription: '无敌持续3.8秒。',
            cooldown: 20,
          },
          {
            level: 2,
            description: '无敌持续时间延长。',
            detailedDescription: '无敌持续时间延长到6.8秒。',
            cooldown: 20,
          },
          {
            level: 3,
            description: '无敌期间爪刀CD缩短。',
            detailedDescription: '无敌期间爪刀CD缩短25%。',
            cooldown: 20,
          },
        ],
      },
      {
        name: '手型枪',
        type: 'weapon1',
        description:
          '释放{手型枪(衍生物)}水平飞出、飞回，对命中的老鼠造成少量伤害、将其抓回并眩晕。若拉回途中[遇到障碍](包括墙壁、叉子的阻挡、或某些高低差地形)，则额外造成高额伤害。',
        detailedDescription:
          '释放{手型枪(衍生物)}水平飞出、飞回，对[命中](飞出、飞回过程均可命中；包括因遇到护盾而提前返回的情况；至多只能抓回并眩晕一只老鼠)的老鼠造成{15*,可致伤}伤害、[将其抓回并眩晕2.5秒](本技能造成伤害与造成眩晕的时机不同，所以即便该老鼠因该次伤害而进入"铁血"状态，也仍会受到后续的拉回和眩晕影响)。若拉回过程[遇到障碍](包括墙壁、叉子的阻挡、{斜塔}或某些高低差地形)，则[额外](单次手枪可能重复产生2-3次伤害，具体成因不详，疑似与墙壁厚度及高低差有关)造成{70*,不受来源影响,不可致伤}伤害。抓回及眩晕效果对变身状态或虚弱的老鼠也生效。若手型枪命中有护盾的老鼠，则打破一层护盾并提前返回。',
        canMoveWhileUsing: false,
        canUseInAir: true,
        cancelableSkill: ['跳跃键'],
        cancelableAftercast: ['跳跃键'],
        videoUrl: 'https://www.bilibili.com/video/BV1KcwbeXEHL?t=16',
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 12,
          },
          {
            level: 2,
            description: '手型枪飞行速度增加。',
            cooldown: 12,
          },
          {
            level: 3,
            description: '可以{直接抓起}被手型枪拉回并眩晕的老鼠。',
            cooldown: 12,
          },
        ],
      },
      {
        name: '平底锅',
        type: 'weapon2',
        description:
          '挥锅攻击，打晕并致盲附近老鼠、降低其救援速度，同时会打出{煎蛋}，也能击飞道具。',
        detailedDescription:
          '挥锅攻击，对直接命中的老鼠造成{15*,不可致伤}伤害，向斜上方略微击飞对方，并附加5秒{失明}（[有特殊显示特效](特效为一块煎蛋蒙蔽双眼，与常规失明不同)）和55%救援减速效果；被平底锅直接命中并击飞的老鼠[落地](若该角色被老鼠夹夹住，则需挣脱后才会判定落地)后受到{30*,不可致伤}伤害，并眩晕1秒。\n挥锅同时会以固定角度和力度飞出一块{煎蛋}，煎蛋对命中的老鼠造成{15*,可致伤}点伤害，并附加5秒{失明}（[有特殊显示特效](特效为一块煎蛋蒙蔽双眼，与常规失明不同)）和55%救援减速效果。\n挥锅命中部分道具/衍生物（无论其是否已被投掷）时，会将其以“被汤姆投掷”向最近的老鼠(若有)的状态击飞。如果道具和老鼠位置重合，道具很可能不命中而被向上投掷。', //todo:add 会被击飞的道具列表
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['道具键'],
        cancelableAftercast: ['道具键'],
        videoUrl: 'https://www.bilibili.com/video/BV1KcwbeXEHL?t=172.85',
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 18,
          },
          {
            level: 2,
            description: '煎蛋失明持续时间延长；平底锅命中老鼠时将刷新爪刀CD。',
            detailedDescription:
              '煎蛋失明持续时间延长至7.5秒；平底锅击飞老鼠，或{煎蛋}命中[老鼠](包括虚弱等状态下的老鼠)时，刷新爪刀CD。',
            cooldown: 18,
          },
          {
            level: 3,
            description: '汤姆可以{直接抓起}被平底锅击飞落地而眩晕的老鼠。',
            cooldown: 18,
          },
        ],
      },
      {
        name: '捕鼠专家',
        type: 'passive',
        videoUrl: 'https://www.bilibili.com/video/BV1KcwbeXEHL?t=102.4',
        skillLevels: [
          {
            level: 1,
            description: '对敌方造成伤害时，短暂加速。手握老鼠时可以使用爪刀。',
            detailedDescription:
              '对敌方造成伤害时，加速10%，持续2.6秒。手握老鼠时可以使用爪刀，但[不改变惯性](即不因使用爪刀而进入下落状态)。',
          },
          {
            level: 2,
            description: '对敌方造成伤害时，回复Hp并缩短主动技能CD。',
            detailedDescription: '对敌方造成伤害时，回复25Hp(游戏原文50)并缩短主动技能3秒CD。',
          },
          {
            level: 3,
            description: '对敌方造成伤害时，短暂禁用其技能与道具，并掉落手中的道具。',
            detailedDescription: '对敌方造成伤害时，3秒内禁用其技能与道具，并掉落手中的道具。',
          },
        ],
      },
    ],
  },

  /* ----------------------------------- 布奇 ----------------------------------- */
  布奇: {
    description:
      '“流浪猫铁三角”中的老大。在街头流浪的黑猫布奇，总是喜欢和汤姆争夺千金母猫“图多盖洛”，最终成功逆袭为亿万富豪。',
    aliases: ['黑猫', '黑鼠'],
    EnglishName: 'Butch',
    catPositioningTags: [
      {
        tagName: '防守',
        level: 3,
        description: '{主动技能}可以将奶酪推离洞口；旋转桶盖可以有效守火箭或奶酪。',
        additionalDescription: '',
      },
      {
        tagName: '打架',
        level: 3,
        description: '{1级被动}快速起身和{3级旋转桶盖}的霸体提供了较强的打架能力。',
        additionalDescription: '',
      },
      {
        tagName: '进攻',
        level: 4,
        description: '自身伤害较高，且{旋转桶盖}有不错的上火箭能力',
        additionalDescription: '新增标签介绍',
      },
    ],
    skillAllocations: [
      {
        id: '垃圾盖',
        pattern: '12000[1122]',
        weaponType: 'weapon1',
        description: '利用被动的高伤害和延长控制效果提高攻击能力。点出{3级被动}后视情况进行加点。',
        additionaldescription: '',
      },
      {
        id: '旋转桶盖',
        pattern: '13(0)330011',
        weaponType: 'weapon2',
        description: '三级时可以适当留加点，如果血量告急则先点{1级被动}。',
        additionaldescription: '',
      },
    ],
    knowledgeCardGroups: [
      {
        cards: [
          'S-乘胜追击',
          'A-熊熊燃烧',
          'A-穷追猛打',
          [1, 'B-皮糙肉厚', [0, 'C-猫是液体', 'C-狡诈'], [0, 'A-心灵手巧'], [0, 'A-越挫越勇']],
        ],
        description:
          '利用{穷追猛打}刷取经验的同时在前期打出多倒以及叠加乘胜，为中后期追击和打架做准备。{熊熊燃烧}提高火箭燃烧效率，{皮糙肉厚}应对伤害较高的阵容，在管道图可以考虑替换为{猫是液体}{狡诈}；而拆火箭阵容可以考虑换为{心灵手巧}；伤害过高的阵容可以考虑{越挫越勇}。',
      },
      {
        cards: ['S-乘胜追击', 'S-屈打成招', 'A-熊熊燃烧', 'C-猫是液体'],
        description:
          '牧场或者酒店这种有七色花以及经典一小图，可以考虑不要{穷追猛打}，同时携带{屈打成招}提高拦截能力，{猫是液体}在牧场配合{屈打成招}利用好来拉扯老鼠，酒店管道利用率低可以考虑换{狡诈}。',
      },
      {
        cards: ['S-乘胜追击', 'S-知识渊博', 'A-加大火力', 'A-穷追猛打'],
        description:
          '娱乐性较高。{知识渊博}加快等级的提升，{加大火力}提高火箭燃烧效率。{知识渊博}也可以换为{暴怒}或者{乾坤一掷}，但均为娱乐卡组。',
      },
      {
        cards: ['S-乘胜追击', 'S-乾坤一掷', 'A-熊熊燃烧', 'C-猫是液体'],
        description: '速度可以，前期有一定的节奏。缺点：无皮糙，打架位容易死',
      },
    ],
    specialSkills: [
      {
        name: '绝地反击',
        description: '补充霸体和解控能力，提高打架能力。',
      },
      {
        name: '全垒打',
        description:
          '在需要高伤害的场合可酌情使用。主动和武器技能都能享受全垒打的攻击增伤；全垒打提供的移速还能提高{主动技能}的冲刺距离。',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '横冲直撞',
        type: 'active',
        aliases: ['冲刺', '冲撞'],
        description:
          '向前冲刺，冲刺期间加速并免疫控制效果，且撞飞碰到的道具（包括已放入{老鼠洞}的{奶酪}），并对撞到的老鼠造成伤害和短暂{眩晕}。冲刺过程中持有霸体且可通过方向键多次改变冲刺方向，也可以使用爪刀、道具和技能。',
        detailedDescription:
          '向前冲刺，冲刺持续1.25秒，期间加速并免疫控制效果，且撞飞碰到的道具（包括已放入{老鼠洞}的{奶酪}），并对撞到老鼠造成{1*,可致伤}伤害和0.5秒{眩晕}。如果命中老鼠或奶酪，则自身增加{20}点攻击力，持续10秒。冲刺过程中持有霸体且可通过方向键多次改变冲刺方向，也可以使用爪刀、道具和技能。',
        aftercast: 0.2,
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: '不可主动打断',
        cancelableAftercast: '不可取消',
        videoUrl: 'https://www.bilibili.com/video/BV1Eg41147Eo?t=4.8',
        skillLevels: [
          {
            level: 1,
            description: '',
            detailedDescription: '冲刺期间获得75%加速。',
            cooldown: 20,
          },
          {
            level: 2,
            description: '冲刺期间获得更高加速。',
            detailedDescription: '冲刺期间改为获得100%加速。',
            cooldown: 20,
          },
          {
            level: 3,
            description: '碰撞到的老鼠会眩晕更长时间；命中老鼠或奶酪时获得短暂加速。',
            detailedDescription:
              '碰撞到的老鼠眩晕时间延长到1.1秒；命中老鼠或奶酪时获得5秒30%加速。',
            cooldown: 20,
          },
        ],
      },
      {
        name: '垃圾盖',
        type: 'weapon1',
        description: '对附近老鼠造成伤害和眩晕。',
        detailedDescription: '对附近老鼠造成{1*,可致伤}伤害和1.3秒眩晕。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['道具键'],
        cancelableAftercast: '不可取消',
        videoUrl: 'https://www.bilibili.com/video/BV1Eg41147Eo?t=47.5',
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 15,
          },
          {
            level: 2,
            description:
              '造成的眩晕时间延长，使被命中的老鼠造成的伤害降低一段时间；[震碎](会产生命中地面后的效果，例如产生碎片等)命中的[易碎道具](玻璃杯/碗/盘子/扁盘/灰花瓶/蓝花瓶/香水瓶/胡椒瓶/冰块)。',
            detailedDescription:
              '造成的眩晕时间延长到2.4秒、使被命中的老鼠造成的伤害降低100，持续10秒；[震碎](会产生命中地面后的效果，例如产生碎片等)命中的[易碎道具](玻璃杯/碗/盘子/扁盘/灰花瓶/蓝花瓶/香水瓶/胡椒瓶/冰块)。',
            cooldown: 15,
          },
          {
            level: 3,
            description: '被命中的老鼠救援其他老鼠的速度降低一段时间。',
            detailedDescription: '被命中的老鼠救援其他老鼠的速度降低45%，持续一段时间。',
            cooldown: 15,
          },
        ],
      },
      {
        name: '旋转桶盖',
        type: 'weapon2',
        description:
          '拖拽技能向指定方向、或点按原地扔出{旋转桶盖(衍生物)}，伤害并眩晕命中的敌方；友方再次碰到桶盖时将其拾取，使自身受到的伤害降低一段时间。',
        detailedDescription:
          '拖拽技能向指定方向、或点按原地扔出{旋转桶盖(衍生物)}，对命中的敌方造成{30*,不可致伤}伤害并{眩晕}1.5秒；友方再次碰到桶盖时将其拾取，使自身受到的伤害降低20，持续6秒。桶盖被投掷时的初速度较快，会被道具和墙壁反弹。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['跳跃键', '道具键'],
        cancelableAftercast: ['跳跃键', '道具键'],
        videoUrl: 'https://www.bilibili.com/video/BV1Eg41147Eo?t=71.45',
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 20,
          },
          {
            level: 2,
            description: '命中敌方时减少本技能3秒CD（每次施放至多生效1次）。',
            cooldown: 12,
          },
          {
            level: 3,
            description: '桶盖飞行速度增加；捡到桶盖会获得{免控}。',
            cooldown: 12,

            detailedDescription: '桶盖飞行速度增加；捡到桶盖会获得{免控}。',
          },
        ],
      },
      {
        name: '力大无穷',
        type: 'passive',
        videoUrl: 'https://www.bilibili.com/video/BV1Eg41147Eo?t=83.5',
        skillLevels: [
          {
            level: 1,
            description: '虚弱时间大幅降低，虚弱期间Hp恢复速度大幅增加，起身后的无敌时间延长。',
            detailedDescription:
              '虚弱时间缩短至3.8秒，且[虚弱期间的Hp恢复速度增加至100Hp/秒](该效果保证了绝大多数情况下布奇将以满Hp状态起身)，虚弱结束后的无敌时间延长。',
          },
          {
            level: 2,
            description:
              '造成伤害后将回复Hp，同时短暂提高移速；{投掷道具}命中敌方时额外附加一段伤害。',
            detailedDescription:
              '对敌方造成伤害后将回复Hp，同时提高移速，持续5秒；{投掷道具}命中敌方时，[额外](与原伤害分为不同的两段；先结算该伤害，后结算道具本身效果)对其造成{25*,不受来源影响}伤害（道具命中护盾时不造成额外伤害）。',
          },
          {
            level: 3,
            description:
              '爪刀有一定概率额外造成极高伤害，[若同时命中多只老鼠则只会触发一次](该特性源自用户补充，暂未进行进一步测试)；技能和部分道具造成的控制时间延长1秒。',
            detailedDescription:
              '爪刀有30%概率[额外](与原伤害分为不同的两段)造成{200*,无来源}伤害（原爪刀命中护盾时不造成额外伤害），[若同时命中多只老鼠则只会触发一次](该特性源自用户补充，暂未进行进一步测试)；技能和部分道具对敌方造成的控制时间延长1秒。',
          },
        ],
      },
    ],
  },

  /* ----------------------------------- 托普斯 ----------------------------------- */
  托普斯: {
    aliases: ['托斯', '奶猫', '仓鼠', '哈基米'],
    description:
      '“流浪猫铁三角”中的一员。托普斯是一只呆萌的小灰猫，喜欢和老鼠交朋友，他智商很高，经常捣鼓出一些令人意想不到的发明。',
    EnglishName: 'Topsy',
    catPositioningTags: [
      {
        tagName: '追击',
        level: 4,
        description: '分身提供额外的视野和极强的机动性。',
        additionalDescription: '',
      },
      {
        tagName: '翻盘',
        level: 4,
        weapon: 2,
        description: '捕虫网的直接抓取提供了一定的翻盘手段。',
        additionalDescription: '',
      },
      {
        tagName: '防守',
        level: 2,
        description: '分身提供反隐和霸体，配合1级被动和击晕，可以高效守火箭或奶酪。',
        additionalDescription: '',
      },
      {
        tagName: '打架',
        level: 2,
        description: '通过换位和{3级主动}提供的霸体反制老鼠的控制。',
        additionalDescription: '但难以应对爆发输出。',
      },
      {
        tagName: '后期',
        level: 2,
        weapon: 2,
        description: '6级时{3级主动}提供霸体和续航，8级时{3级被动}还能清除老鼠增益。',
        additionalDescription: '',
      },
    ],
    skillAllocations: [
      {
        id: '泡泡棒',
        pattern: '011212200',
        weaponType: 'weapon1',
        description: '',
        additionaldescription: '',
      },
      {
        id: '捕虫网',
        pattern: '011310033',
        weaponType: 'weapon2',
        description: '',
        additionaldescription: '',
      },
    ],
    knowledgeCardGroups: [
      {
        cards: [
          'S-击晕',
          'A-穷追猛打',
          'B-皮糙肉厚',
          [CardGroupType.Or, 'A-熊熊燃烧', [CardGroupType.And, 'A-加大火力', 'C-猫是液体']],
        ],
        description:
          '利用{击晕}配合{1级被动}提高控制能力，或是配合{捕虫网}直接抓住老鼠；{皮糙肉厚}提高分身的生存能力，{穷追猛打}提高前期找节奏能力。剩下6点配{熊熊燃烧}，如果是管道图就带{猫是液体}，再带{加大火力}弥补火箭燃烧效率不足的问题。',
      },
      {
        cards: ['S-击晕', 'S-乘胜追击', 'A-熊熊燃烧'],
        description:
          '{乘胜追击}提高机动性，且能更好地配合{击晕}和{1级被动}。但缺少{皮糙肉厚}的减伤和{穷追猛打}的前期找节奏能力，所以需要更多的注意分身的状态，同时推荐在有{七色花}的地图使用，弥补前期缺少找节奏能力的问题。',
      },
      {
        cards: ['S-击晕', 'A-熊熊燃烧', 'A-长爪', 'B-皮糙肉厚'],
        description:
          '托普斯爪刀较短，{长爪}能极大幅提高爪刀范围，配合{击晕}、{1级被动}和{我生气了！}打出连续控制和爆发伤害，还能刷取经验。但{长爪}负面效果也很明显，需要权衡利弊再使用。',
      },
      {
        cards: ['S-击晕', 'S-知识渊博', 'A-熊熊燃烧', 'C-猫是液体'],
        description: '适用于管道图的另一种配卡，{知识渊博}提供的大量经验让托普斯更早进入强势期。',
      },
    ],

    specialSkills: [
      {
        name: '绝地反击',
        description: '配合捕虫网或击晕+{1级被动}，实现反击效果。', // FIXME： 这里改成{1级被动}会产生bug，不过不严重，不影响使用，下次有空修
      },
      {
        name: '我生气了！',
        description: '配合击晕和Lv.1被动，形成连续控制，以此造成高额伤害或刷取经验。',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '双重猫格',
        type: 'active',
        aliases: ['分身', '弟弟'],
        description:
          '释放一个{托普斯分身}。分身爪刀伤害提高，爪刀CD缩短，免疫碎片和老鼠夹，且[继承部分知识卡](大多数知识卡均可继承，其中部分知识卡效果还与本体叠加（如“捕鼠夹”的伤害和控制时间延长效果可以二次叠加）；但部分特殊知识卡不继承或继承后无效果（如“熊熊燃烧”等）)。分身[共享小地图视野](由于人工智能类角色具有能看到隐身角色的特性，因此分身也能在小地图上透视周围隐身的老鼠，但不会主动攻击)，但[受到的伤害增加](包括受到部分环境伤害时)。本体[获得部分增益时](包括食物、药水效果，以及部分地图道具效果（如太空堡垒-科研舱药水等）)，分身也会获得。\n\n分身存在期间本体获得额外技能，点击可指挥分身出击或跟随（有CD）。\n再次使用主动技能可与分身换位（有[单独CD](与技能原本的CD无关；不受增加/缩减冷却的效果影响)）。',
        detailedDescription:
          '释放一个{托普斯分身}，其[与自身相貌相同](装扮、昵称、Hp条显示的方式和本体完全一致)。分身爪刀伤害提高15，爪刀CD缩短至3.2秒，免疫碎片和老鼠夹，且[继承部分知识卡](大多数知识卡均可继承，其中部分知识卡效果能与本体叠加（如“捕鼠夹”的伤害和控制时间延长效果可以二次叠加）；但部分特殊知识卡不继承或继承后无效果（如“熊熊燃烧”等）)。分身[共享小地图视野](由于人工智能类角色具有能看到隐身角色的特性，因此分身也能在小地图上透视周围隐身的老鼠，但不会主动攻击)，但[受到的伤害增加20](包括受到部分环境伤害时)。本体[获得部分增益时](包括食物、药水效果，以及部分地图道具效果（如太空堡垒-科研舱药水等）)，分身也会获得。\n\n分身存在期间本体获得额外技能，点击可指挥分身出击或跟随（CD：5秒）\n出击：根据本体朝向前进，遇到障碍物会尝试跳跃过去，失败则原路返回。\n跟随：向本体跟随。\n\n分身存在期间再次使用主动技能可与分身换位（有[单独CD](与技能原本的CD无关；不受增加/缩减冷却的效果影响)，与技能等级有关）。\n\n分身成功释放后，技能本身的CD就开始倒计时；分身被击倒或消失后，技能切换回本来的CD。',
        canMoveWhileUsing: false,
        canUseInAir: false,
        cancelableSkill: '不可主动打断',
        cancelableAftercast: '无后摇',
        skillLevels: [
          {
            level: 1,
            description: '与分身换位CD为15秒；分身存在30秒或被击倒后消失。',
            cooldown: 36,
          },
          {
            level: 2,
            description: '换位CD缩短至10秒；换位时回复Hp，且移速和交互速度提高，持续6秒。',
            detailedDescription:
              '换位CD缩短至10秒；换位时，本体和分身均回复50Hp，且移速提高20%、交互速度提高25%，持续6秒。',
            cooldown: 24,
          },
          {
            level: 3,
            description:
              '换位CD缩短至5秒；分身不会主动消失；如果分身在本体附近，本体受到的[眩晕控制](包括大部分眩晕，另外还能免疫尼宝的鱼钩；不包括其它控制，如斯派克抓取、捕鼠夹、虚弱、仙女鼠8星等)和受到的一半伤害会转移给分身。',
            cooldown: 20,
          },
        ],
        forecast: 2.2,
        aftercast: 0,
      },
      {
        name: '泡泡棒',
        type: 'weapon1',
        description:
          '召唤在场景中漂浮的{泡泡}，[鼠方碰到泡泡时会被困住](若有护盾则消耗一层护盾)，需通过挣脱才能离开。[泡泡存在一段时间后消失](有老鼠在其内被困住时则不会自然消失)，可被道具砸破。破碎时，对周围造成伤害和{爆炸}眩晕。\n直接释放技能会吹出留在原地的泡泡，拖动释放技能则使吹出的泡泡向该方向缓慢漂移。',
        detailedDescription:
          '召唤在场景中漂浮的{泡泡}，[鼠方碰到泡泡时会被困住](若有护盾则消耗一层护盾)，需通过挣脱才能离开。[泡泡存在20秒后消失](有老鼠在其内被困住时则不会自然消失)，可以提前被道具砸破。泡泡被砸破或因挣脱破碎时，对周围的老鼠造成{25*,无来源}伤害和1.5秒{爆炸}眩晕。直接释放技能会吹出留在原地的泡泡，拖动释放技能则使吹出的泡泡向该方向缓慢漂移。',
        canMoveWhileUsing: false,
        canUseInAir: false,
        cancelableSkill: '不可主动打断',
        cancelableAftercast: '无后摇',
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 20,
          },
          {
            level: 2,
            description: '',
            cooldown: 12,
          },
          {
            level: 3,
            description: '每次吹出两个泡泡。',
            cooldown: 12,
          },
        ],
        aftercast: 0,
      },
      {
        name: '捕虫网',
        type: 'weapon2',
        description:
          '将面前的[一只老鼠](若有多个老鼠在网的范围内，则会网住编号最小的（编号详见角色头像），与抓取逻辑相反)$抓到网中$font-bold#，期间老鼠可挣扎挣脱；再次使用技能将老鼠扔出，其落地后会使自身及落点附近老鼠受到伤害和眩晕。扔出的老鼠[碰到火箭会被直接绑上](不会触发绑火箭立刻-10秒倒计时的效果)。',
        detailedDescription:
          '将[面前](以自身中心位置为侧边中点，长320，宽160的矩形范围)的[一只老鼠](若有多个老鼠在网的范围内，则会网住编号最小的（编号详见角色头像），与抓取逻辑相反)$抓到网中$font-bold#。若成功抓住老鼠，则激活二段技能，且期间老鼠可挣扎挣脱，或在读条30秒后自动挣脱。托普斯受到会掉落手中老鼠的状态时，也会掉落网中老鼠。\n再次使用技能将老鼠水平扔出，扔出的老鼠落地后受到{10*}伤害和2.5秒眩晕，落点中心160*160范围内的其他老鼠受到{50*}伤害和2.5秒眩晕。扔出的老鼠[碰到火箭则会被直接绑上](不会触发绑火箭立刻-10秒倒计时的效果，但可以触发相关知识卡的效果)。\n捕虫网的捕捉无视{免控}、{霸体}等状态，但会被{护盾}或{无敌}抵挡（会消耗护盾层数）。',
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 15,
          },
          {
            level: 2,
            description: '老鼠被扔出时会立即受到正比于被网中时间的伤害。',
            detailedDescription:
              '老鼠被扔出时，会立即受到($7$text-red-500#*累计在网中时间)点[$固定$font-bold#伤害](不受包括攻击增伤/减伤、受击增伤/减伤等效果在内的大多数效果的影响)。',
            cooldown: 15,
          },
          {
            level: 3,
            description: '',
            cooldown: 10,
          },
        ],
        parts: [
          {
            canUseInAir: true,
            cooldownTiming: '释放后',
            cancelableSkill: ['道具键'],
            canMoveWhileUsing: false,
            cancelableAftercast: ['道具键'],
          },
          {
            aftercast: -1,
            canUseInAir: true,
            cooldownTiming: '释放后',
            cancelableSkill: ['道具键'],
            causesWoundedState: false,
            cancelableAftercast: ['道具键'],
          },
        ],
      },
      {
        name: '元气满满',
        type: 'passive',
        skillLevels: [
          {
            level: 1,
            description: '[爪刀命中时](注意：命中虚弱的老鼠也算作爪刀命中)，大幅减少爪刀CD。',
            detailedDescription:
              '[爪刀命中时](注意：命中虚弱的老鼠也算作爪刀命中)，[减少爪刀70%的CD](即变为原本爪刀CD的30%，与部分百分比减CD效果乘算叠加)。',
          },
          {
            level: 2,
            description: '手中老鼠的挣扎速度降低。',
            detailedDescription: '手中老鼠的挣扎速度降低30%。',
          },
          {
            level: 3,
            description: '击中老鼠时，[移除其部分增益效果](包括隐身、远视等)。',
            detailedDescription:
              '[爪刀命中时](包括命中持有护盾等状态的敌方时)，[移除其部分增益状态](本项采用名单制，包括：牛奶/仙丹的加速；远视/隐身/兴奋饮料的鼠方相关状态；“鼓舞”“隐身”“二段跳”“剑与苹果”全部相关状态；“降落伞“的降落后加速；“身轻如燕”的受击加速；“闪电救援”的救援后加速；“剑舞华尔兹”对自身的加速（不包括霸体）；“牛仔吉他”的心情愉悦状态；“地狱裂隙”1/2级的传送后加速状态。本名单还包括蛋糕和鼠变身饮料的状态，但现版本可视作无法生效。随版本更新，本名单不排除有变动的可能)。',
          },
        ],
      },
    ],
  },

  /* ----------------------------------- 莱特宁 ----------------------------------- */
  莱特宁: {
    aliases: ['橘猫', '橘鼠'],
    description:
      '“流浪猫铁三角”中的一员。莱特宁是一只橙红色的猫，喜欢与汤姆争夺女主人的宠爱，他移动速度快如闪电，没有任何老鼠能逃脱他的追击。',
    EnglishName: 'Lightning',
    catPositioningTags: [
      {
        tagName: '追击',
        level: 4,
        description: '{主动技能}闪现老鼠。',
        additionalDescription: '{1级被动}还可以减速老鼠并标记视野。',
      },
      {
        tagName: '防守',
        level: 4,
        weapon: 1,
        description: '{垃圾桶}可阻止老鼠推奶酪，且能无缝衔接。',
        additionalDescription: '',
      },
    ],
    skillAllocations: [
      {
        id: '垃圾桶',
        pattern: '101212020',
        weaponType: 'weapon1',
        description: '可攻可守。',
      },
      {
        id: '咸鱼',
        pattern: '10[13][13]030',
        weaponType: 'weapon2',
        description:
          '如果需要破盾或者需要闪回原火箭，优先点出一级咸鱼；如果上火箭吃力，优先点出二级咸鱼；咸鱼总体上需要较强的意识和思路。',
      },
    ],
    knowledgeCardGroups: [
      {
        id: '击晕',
        groups: [
          {
            cards: [
              'S-击晕',
              'A-熊熊燃烧',
              'A-穷追猛打',
              [CardGroupType.Or, 'A-心灵手巧', 'B-皮糙肉厚'],
            ],
            description: '无管道用。对面伤害高就带皮糙肉厚，否则就带心灵手巧',
          },
          {
            cards: ['S-击晕', 'A-熊熊燃烧', 'B-皮糙肉厚', 'C-猫是液体', 'C-狡诈'],
            description: '管道用，若没21知识点可以去掉{狡诈}。',
          },
          {
            cards: ['S-击晕', 'A-熊熊燃烧', 'A-细心', 'B-皮糙肉厚'],
            description: '主布局，防守。',
          },
        ],
        description: '',
        defaultFolded: false,
      },
      {
        id: '咸鱼乾坤流',
        groups: [
          {
            cards: [
              'S-乾坤一掷',
              'S-猛攻',
              'B-皮糙肉厚',
              [CardGroupType.Or, 'A-熊熊燃烧', [CardGroupType.And, 'A-心灵手巧', 'C-猫是液体']],
            ],
            description: '搭配二武{咸鱼}使用，偏打架，伤害高，但对投掷与爪刀的精准度要求较高。',
          },
          {
            cards: ['S-击晕', 'S-乾坤一掷', 'A-熊熊燃烧', 'C-猫是液体'],
            description: '适合不习惯无击晕橘猫的玩家过渡，适应后可切换到前一套。',
          },
        ],
        description: '',
        defaultFolded: true,
      },
    ],
    specialSkills: [
      {
        name: '蓄力重击',
        description: '弥补缺伤害的短板。',
      },
      {
        name: '绝地反击',
        description: '弥补缺霸体的短板。',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '瞬移闪击',
        type: 'active',
        aliases: ['闪现'],
        description:
          '向前传送一段距离。如果附近有[老鼠](处于隐身状态的老鼠除外)，改为传送到老鼠身后，该范围会在小地图显示。',
        detailedDescription:
          '[向前传送1450距离](若有墙壁等障碍物阻挡，则改为传送到障碍物面前)。如果附近有[老鼠](处于隐身状态的老鼠除外)，改为传送到老鼠身后，该范围会在小地图显示。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        canHitInPipe: false,
        cancelableAftercast: '无后摇',
        forecast: 0.7,
        aftercast: 0,
        cancelableSkill: '不可主动打断',
        cueRange: '全图可见',
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 8,
          },
          {
            level: 2,
            description: '瞬移后获得8秒“疾如风”状态（移速提高、爪刀CD缩短）。',
            cooldown: 8,
            detailedDescription: '瞬移后获得8秒“疾如风”状态（移速提高10%、爪刀CD缩短50%）。',
          },
          {
            level: 3,
            description:
              '提高瞬移范围；瞬移到[交互中](包括绝大多数前摇、后摇、交互等动作)的老鼠身后时，对其造成[眩晕](可被霸体或消耗一层护盾抵挡)，期间可直接抓起。',
            detailedDescription:
              '提高瞬移范围；瞬移到[交互中](包括绝大多数前摇、后摇、交互等动作，部分列举如下：推奶酪、救队友、在捕鼠夹上挣扎、吃蛋糕，喝牛奶，喝饮料、开纸箱、技能前摇、开关门、推车、推斧头、摇钟、调药水、开监控、采花、摇三角铁、进机器鼠、自起特技)的老鼠身后时，对其造成2秒[眩晕](可被霸体或消耗一层护盾抵挡)，期间可直接抓起。',
            cooldown: 8,
          },
        ],
      },
      {
        name: '垃圾桶',
        type: 'weapon1',
        description:
          '放置{垃圾桶(衍生物)}阻挡道路，可被推动且被猫推动时的力度更大，可被爪刀打飞，受到4次攻击后会摧毁。垃圾桶的异味会对老鼠造成伤害并减少爪刀CD。',
        detailedDescription:
          '放置{垃圾桶(衍生物)}阻挡道路，可被推动且被猫推动时的力度更大，可被爪刀打飞，受到4次攻击后会摧毁。垃圾桶的异味会对老鼠造成伤害。每次伤害时减少爪刀CD，每秒只生效一次。垃圾桶造成的伤害不会使老鼠虚弱，但仍会持续减少爪刀CD。垃圾桶不会对已虚弱的老鼠造成伤害，也不会因此降低爪刀CD，在垃圾桶范围内倒地并起身的老鼠不会受到垃圾桶的伤害，但重新进入垃圾桶范围仍会受到伤害。',
        canMoveWhileUsing: false,
        canUseInAir: false,
        cancelableSkill: ['跳跃键'],
        cancelableAftercast: '无后摇',
        aftercast: 0,
        skillLevels: [
          {
            level: 1,
            description: '垃圾桶持续12秒。',
            detailedDescription:
              '垃圾桶持续12秒，老鼠进入垃圾桶范围时会受到{10*,固定,不可致伤}伤害，随后每秒受到{5*,固定,不可致伤}伤害。',
            cooldown: 18,
          },
          {
            level: 2,
            description:
              '垃圾桶持续时间延长至18秒；提高伤害。垃圾桶会对Hp降至最低的老鼠造成1秒眩晕，每5秒触发一次。',
            cooldown: 18,
            detailedDescription:
              '垃圾桶持续时间延长至18秒；进入垃圾桶范围改为造成{18.75*,固定,不可致伤}伤害，后续改为每秒受到{10*,固定,不可致伤}伤害。垃圾桶会对Hp降至最低的老鼠造成1秒眩晕，每5秒触发一次。',
          },
          {
            level: 3,
            description: '提高伤害。',
            cooldown: 18,
            detailedDescription:
              '提高减速效果；进入垃圾桶范围改为造成{31.25*,固定,不可致伤}伤害，后续改为每秒受到{15*,固定,不可致伤}伤害。',
          },
        ],
      },
      {
        name: '咸鱼',
        type: 'weapon2',
        description:
          '从垃圾桶中倒出{咸鱼(衍生物)}，鼠方踩到后会受到小幅全属性减益。爪刀命中[带有咸鱼效果的敌方](包括虚弱老鼠)时，将重置瞬移闪击CD、减少爪刀CD，并回复Hp。瞬移闪击将优先追踪带有咸鱼效果的敌方；手中有老鼠时，则优先追踪最近的咸鱼。\n使用技能后一段时间内，可通过二段技能投掷一条{咸鱼-投射物}，命中老鼠产生与咸鱼相同的效果，命中其它物体则会直接消失。\n本技能在未加点时也会进行冷却。',
        detailedDescription:
          '从垃圾桶中倒出{咸鱼(衍生物)}并标记在小地图上，咸鱼在一分钟后或被敌方踩到后会消失。敌方踩到咸鱼后会受其影响，推速降低40%，救援、治疗速度降低30%，移速降低10%，跳跃高度降低10%，同时暴露小地图位置，持续20秒。可通过吃{蛋糕}、喝{牛奶}、喝{饮料（组合）}、{应急治疗}、{2级牛仔吉他}来解除。爪刀命中[带有咸鱼效果的敌方](包括虚弱老鼠)时，将重置瞬移闪击CD，爪刀CD缩短至1.9秒，并获得50Hp/秒的恢复效果，持续1秒。瞬移闪击将优先追踪带有咸鱼效果的敌方，并大幅提高追踪范围；手中有老鼠时，则优先追踪最近的咸鱼。\n使用技能后一段时间内，可通过二段技能投掷一条{咸鱼-投射物}，命中老鼠产生与咸鱼相同的效果，命中其它物体则会直接消失。\n本技能在未加点时也会进行冷却。',
        canMoveWhileUsing: false,
        canUseInAir: true,
        cancelableSkill: ['跳跃键'],
        cancelableAftercast: '无后摇',
        cooldownTiming: '释放后',
        forecast: 0.63,
        aftercast: 0,
        canHitInPipe: false,
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 8,
            charges: 2,
          },
          {
            level: 2,
            description: '受咸鱼影响的老鼠无法对莱特宁造成眩晕。',
            cooldown: 8,
            charges: 2,
            detailedDescription:
              '受咸鱼影响的[敌方](包括猫咪)无法对莱特宁造成眩晕、且无法自然恢复Hp。',
          },
          {
            level: 3,
            description: '提高咸鱼腥味的持续时间。',
            cooldown: 8,
            charges: 2,
            detailedDescription: '咸鱼腥味的持续时间延长至30秒。',
          },
        ],
      },
      {
        name: '穷追不舍',
        type: 'passive',
        skillLevels: [
          {
            level: 1,
            description:
              '对伤害到的老鼠进行标记，使其减速并暴露小地图位置。莱特宁对被标记的老鼠造成额外伤害；击倒时获得额外经验。',
            detailedDescription:
              '对伤害到的老鼠进行标记，使其减速20%并暴露小地图位置，持续15秒。莱特宁对被标记的老鼠造成伤害时，[额外造成15伤害](可被减伤影响)。击倒被标记的老鼠可获得额外400经验。',
          },
          {
            level: 2,
            description: '提高基础移动和跳跃速度。',
            detailedDescription: '基础移速提升20%；跳跃速度提升（未测）。',
          },
          {
            level: 3,
            description: '即使受到减速，移动和跳跃速度也不会低于基础值。',
          },
        ],
      },
    ],
  },

  /* ----------------------------------- 牛仔汤姆 ----------------------------------- */
  牛仔汤姆: {
    aliases: ['牛汤', '牛肉汤', '牛唐', '农场主'],
    description:
      '牛仔汤姆身手敏捷、深藏不露，擅长使用绳索御牛，热爱自由的他，在草原上过着与世无争的生活。',
    EnglishName: 'Cowboy Tom',
    catPositioningTags: [
      {
        tagName: '进攻',
        level: 4,
        description: '牛的干扰、鞭子的减速、弹弓的射程及被动的加持使牛汤拥有较强的攻击性。',
        additionalDescription: '',
      },
      {
        tagName: '翻盘',
        level: 4,
        description: '技能的控制抓取与2、3级被动的加持使牛汤拥有极强的翻盘能力。',
        additionalDescription: '',
      },
      {
        tagName: '后期',
        level: 4,
        description: '压制力随着等级的提高呈现质的飞升（6 7 8 10级）。',
        additionalDescription: '',
        weapon: 2,
      },
      {
        tagName: '防守',
        level: 4,
        description:
          '斗牛可清理道具并对敌方眩晕，2级被动可减少技能CD，在防守时拥有较高的伤害和续航。弹弓的攻击范围很大，鞭子能够打掉老鼠手中道具。',
        additionalDescription: '',
        weapon: 2,
      },
    ],
    skillAllocations: [
      {
        id: '鞭子',
        pattern: '2[10]001122',
        weaponType: 'weapon1',
        description:
          '前期以1级被动的快爪刀为主要进攻手段，后期以3级被动为主要进攻手段。若有穷追猛打则可先点出1级斗牛，否则先点1级被动。',
      },
      {
        id: '弹弓（常规）',
        pattern: '133030011',
        weaponType: 'weapon1',
        description: '大部分地图常规加点',
      },
      {
        id: '弹弓（牧场）',
        pattern: '303030111',
        weaponType: 'weapon1',
        description: '森林牧场加点，地势平坦，斗牛作用较小',
      },
    ],
    knowledgeCardGroups: [
      {
        id: '鞭子',
        description: '',
        groups: [
          {
            cards: [
              'S-击晕',
              'A-穷追猛打',
              'B-皮糙肉厚',
              [
                CardGroupType.Or,
                'S-知识渊博',
                'A-熊熊燃烧',
                [CardGroupType.And, 'A-加大火力', 'C-猫是液体'],
              ],
            ],
            description:
              '若想更快进行等级压制，则推荐带{知识渊博}；若想追求放飞速度，则推荐携带{熊熊燃烧}；若是管道图，则可考虑{加大火力}+{猫是液体}。',
          },
          {
            cards: ['S-乘胜追击', 'S-击晕', 'S-知识渊博'],
            description: '鞭子经典776卡组，要移速有移速，要控制有控制，要经验有经验。',
          },
          {
            cards: [
              'S-击晕',
              'S-乾坤一掷',
              [CardGroupType.Or, 'A-穷追猛打', 'A-心灵手巧'],
              'B-皮糙肉厚',
            ],
            description:
              '乾坤卡组，{乾坤一掷}配合{3级被动}可一个道具瞬秒老鼠。自身找节奏能力强可把{穷追猛打}换为{心灵手巧}。缺点是牛汤不好维持{乾坤一掷}所需的血量。',
          },
        ],
        defaultFolded: false,
      },
      {
        id: '弹弓防守流',
        description:
          '若选择带{熊熊燃烧}，则有更快的放飞速度；若选择带{皮糙肉厚}+{反侦察}，则牺牲了放飞速度但更不易被击倒，且反侦察还能提供额外经验。',
        groups: [
          {
            cards: [
              'S-知识渊博',
              'A-细心',
              'A-穷追猛打',
              [CardGroupType.Or, 'A-熊熊燃烧', [CardGroupType.And, 'B-皮糙肉厚', 'B-反侦察']],
            ],
            description: '',
          },
        ],
        defaultFolded: true,
      },
      {
        id: '弹弓追击流',
        description: '',
        groups: [
          {
            cards: ['S-乘胜追击', 'S-知识渊博', 'A-加大火力', 'A-穷追猛打'],
            description: '适合鼠方伤害低控制少的阵容',
          },
          {
            cards: [
              'S-乘胜追击',
              'A-穷追猛打',
              'B-皮糙肉厚',
              [
                CardGroupType.Or,
                'A-熊熊燃烧',
                [CardGroupType.And, 'C-猫是液体', [CardGroupType.Or, 'A-加大火力', 'A-心灵手巧']],
              ],
            ],
            description:
              '面对打架队使用，如果同时是管道图，{熊熊燃烧}换成{加大火力}或{心灵手巧}（打强控制队）+{猫是液体}',
          },
        ],
        defaultFolded: true,
      },
    ],

    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '斗牛',
        type: 'active',
        aliases: ['牛哥'],
        description:
          '释放{斗牛(衍生物)}，斗牛会来回冲撞，破坏[部分道具](包括玻璃杯/碗/盘子/扁盘/灰花瓶/蓝花瓶/香水瓶/胡椒瓶，以及纸盒、吊灯、牛仔杰瑞的仙人掌等)，并对老鼠造成伤害和[眩晕](内置CD：4秒)。被牛眩晕的老鼠可以被直接抓取。斗牛每次撞墙或老鼠减少1秒持续时间，撞到墙体或插入地板的叉子会掉头，会带走已经布置的老鼠夹。最多同时召唤2头斗牛。',
        detailedDescription:
          '释放{斗牛(衍生物)}，斗牛会来回冲撞，破坏[部分道具](包括玻璃杯/碗/盘子/扁盘/灰花瓶/蓝花瓶/香水瓶/胡椒瓶，以及纸盒、吊灯、牛仔杰瑞的仙人掌等)，并对老鼠造成{25*,不受来源影响,不可致伤}伤害和1.5秒{眩晕}（内置CD：4秒），被牛眩晕的老鼠可以被直接抓取。斗牛每次撞墙或老鼠减少1秒持续时间，撞到墙体或插入地板的叉子会掉头，[会带走已经布置的老鼠夹](在某些情况下，斗牛在碰到打开的老鼠夹之后也会掉头，并弹飞老鼠夹)。每个牛仔汤姆最多同时召唤2头斗牛，超过时最先生成的斗牛会消失。\n{斗牛(衍生物)}生成时若前方存在阻挡，尝试在其上生成；若阻挡物过高，尝试生成在阻挡物后；若阻挡物过厚，斗牛生成时不朝向此方向，紧贴门且面向门时斗牛可穿门。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['跳跃键', '道具键'],
        cancelableAftercast: '无后摇',
        cooldownTiming: '释放时',
        skillLevels: [
          {
            level: 1,
            description: '斗牛持续12秒。',
            cooldown: 18,
          },
          {
            level: 2,
            description: '斗牛持续时间延长至20秒。',
            cooldown: 18,
          },
          {
            level: 3,
            description: '延长斗牛造成的眩晕时间。',
            cooldown: 18,
            detailedDescription: '斗牛造成的眩晕时间延长至2.9秒。',
          },
        ],
        cueRange: '全图可见',
        aftercast: 0,
      },
      {
        name: '鞭子',
        type: 'weapon1',
        description:
          '挥舞鞭子，对面前敌方角色造成极低伤害并减速一段时间，命中时使自身加速并减少爪刀CD一段时间。两种加成均可叠加，叠加到第2层时清除，对敌方造成伤害和{眩晕}（老鼠处于该眩晕下可被{直接抓起}）/使自身获得永久加成（可叠加3层）。\n鞭子也会破坏[易碎道具](包括玻璃杯/碗/盘子/扁盘/灰花瓶/蓝花瓶/香水瓶/胡椒瓶/番茄，以及纸盒、吊灯、牛仔杰瑞的仙人掌、朝圣者泰菲的子弹等)。\n使用技能时还能使场上的{斗牛(衍生物)}加速。。',
        detailedDescription:
          '挥舞鞭子，对面前敌方角色造成{1*,不受来源影响,不可致伤}伤害和持续7.9秒的9.5%减速，并击落老鼠持有除{金币}外的道具。命中时使自身加速并减少爪刀CD一段时间，持续8秒。两种加成均可叠加，叠加到第2层时清除，对敌方造成{40*,不受来源影响,不可致伤}伤害和2.4秒{眩晕}（老鼠处于该眩晕下可被{直接抓起}）/使自身获得永久加成（可叠加3层）。若携带{铁血}的老鼠因此伤害进入了铁血状态，眩晕不会附加。\n鞭子也会能破坏[易碎道具](包括玻璃杯/碗/盘子/扁盘/灰花瓶/蓝花瓶/香水瓶/胡椒瓶/番茄，以及纸盒、吊灯、牛仔杰瑞的仙人掌、朝圣者泰菲的木塞、面粉袋等)。\n使用技能时还能使场上的{斗牛(衍生物)}加速。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['跳跃键'],
        cancelableAftercast: ['跳跃键', '道具键'],
        aftercast: -1,
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 3.5,
          },
          {
            level: 2,
            description:
              '鞭子命中老鼠后，会使老鼠缓慢减少Hp，同时使移速降低的效果增强，持续一段时间。',
            cooldown: 3.5,
            detailedDescription:
              '鞭子命中老鼠后，会使老鼠每秒受到{3*,不受来源影响,不可致伤}伤害，同时使移速降低的效果增强到10%，持续7.9秒。',
          },
          {
            level: 3,
            description: '使用鞭子额外提升{斗牛(衍生物)}持续时间。',
            cooldown: 2.5,
            detailedDescription: '使用鞭子额外提升{斗牛(衍生物)}1秒持续时间。',
          },
        ],
        cueRange: '全图可见',
        forecast: 0.25,

        aliases: ['牛皮鞭'],
      },
      {
        name: '仙人掌弹弓',
        type: 'weapon2',
        description: '',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: '不可主动打断',
        skillLevels: [
          {
            level: 1,
            description: '向前发射三颗{小仙人掌球}，命中时造成伤害、并获得老鼠的小地图位置。',
            detailedDescription:
              '向前喇叭形发射三颗{小仙人掌球}，命中时造成{16*,不受来源和减伤影响,可致伤}伤害、获得老鼠的小地图位置4.85秒，同时自身获得持续5.85秒的12%加速。小仙人掌球最多存在1.5秒。',
            cooldown: 18,
          },
          {
            level: 2,
            description: '7秒内可进行第二次发射，向前更大角度内发射五颗{小仙人掌球}。',
            cooldown: 18,
            detailedDescription: '7秒内可进行第二次发射，向前更大角度内发射五颗{小仙人掌球}。',
          },
          {
            level: 3,
            description:
              '7秒内可进行第三次发射，发射一颗{大仙人掌球}，在碰触实体时爆炸，对周围的敌方造成伤害和眩晕，同时分裂成10颗{小仙人掌球}飞向不同方向。',
            cooldown: 18,
            detailedDescription:
              '7秒内可进行第三次发射，发射一颗{大仙人掌球}，在碰触实体时爆炸，对周围的敌方造成{50*,不受来源和减伤影响,不可致伤}伤害和3.5秒眩晕，同时分裂成10颗{小仙人掌球}飞向不同方向。',
          },
        ],
        cancelableAftercast: ['跳跃键', '移动键', '道具键'],
        cooldownTiming: '前摇前',
        aliases: ['加特林'],
        cueRange: '本房间可见',
        canHitInPipe: false,
      },
      {
        name: '游刃有余',
        type: 'passive',
        skillLevels: [
          {
            level: 1,
            description: '技能命中老鼠后，降低爪刀CD。',
            detailedDescription: '技能命中老鼠后，降低3秒爪刀CD。',
          },
          {
            level: 2,
            description: '技能额外附加{受伤}。使老鼠进入虚弱状态时，减少{主动技能}和{武器技能}CD。',
            detailedDescription:
              '主动和武器技能造成的伤害改为可以使目标{受伤}。使老鼠进入虚弱状态时（若对方携带{铁血}，则为铁血效果触发时），减少12秒{主动技能}和{武器技能}CD。',
          },
          {
            level: 3,
            description: '爪刀和道具可直接击倒{受伤}的老鼠。',
            detailedDescription:
              '爪刀和[道具](大部分投掷物，如{果子})击中{受伤}的老鼠时，[额外](与原伤害分为不同的两段)造成{200*}伤害。',
          },
        ],
      },
    ],

    specialSkills: [
      {
        name: '绝地反击',
        description: '弥补缺霸体的短板。',
      },
    ],
    characterRelationOverrides: {
      魔术师: {
        kind: 'counteredBy',
        tags: ['干扰', '无视'],
        isMinor: false,
        description:
          '魔术师的主动技能获取的红牌可对牛汤造成干扰，在红牌命中后牛汤将无法使用技能，且正在释放前摇中的技能释放将会中断。兔子大表哥能挡住仙人掌弹弓，该技能Lv.3的免疫受伤效果还能克制牛汤的Lv.3被动。但三级弹弓可以贴脸击倒兔子大表哥同时触发二级被动减CD。',
      },
    },
  },

  /* ----------------------------------- 图多盖洛 ----------------------------------- */
  图多盖洛: {
    description: '拥有惊人美貌的图多盖洛是上东区知名度最高的千金小姐，她的追求者从纽约排到了巴黎。',
    EnglishName: 'Toodles Galore',
    catPositioningTags: [
      {
        tagName: '防守',
        level: 4,
        description: '香水有强悍的后期防守强度。',
        additionalDescription: '',
        weapon: 1,
      },
      {
        tagName: '打架',
        level: 4,
        description: '指甲油的高频率霸体有强大的打架能力。',
        additionalDescription: '',
        weapon: 2,
      },
      {
        tagName: '后期',
        level: 4,
        description: '图多后期有高额伤害和打架能力。',
        additionalDescription: '',
      },
      {
        tagName: '翻盘',
        level: 2,
        description: '指甲油和被动的后期强度有一定的翻盘能力。',
        additionalDescription: '',
        weapon: 2,
      },
    ],
    skillAllocations: [
      {
        id: '魅力香水',
        pattern: '202020111',
        weaponType: 'weapon1',
        description: '',
        additionaldescription: '',
      },
      {
        id: '魅力甲油-无击晕',
        pattern: '133131000',
        weaponType: 'weapon2',
        description: '',
        additionaldescription: '无击晕常见配卡。',
      },
      {
        id: '魅力甲油-击晕',
        pattern: '033030111',
        weaponType: 'weapon1',
        description: '击晕流常见配卡。',
      },
    ],
    knowledgeCardGroups: [
      {
        cards: ['S-乘胜追击', 'A-熊熊燃烧', 'A-穷追猛打', 'A-细心'],
        description: '香水指甲油通用，常规追击卡组。',
        contributor: 'gezi',
      },
      {
        id: '魅力甲油专用',
        description: '',
        groups: [
          {
            cards: [
              'S-乘胜追击',
              'S-知识渊博',
              [
                CardGroupType.Or,
                'S-击晕',
                [CardGroupType.And, 'S-猛攻', 'B-反侦察'],
                [CardGroupType.And, 'A-熊熊燃烧', 'C-猫是液体'],
              ],
            ],
            description:
              '携带{击晕}的卡组在前中后期都有较高强度。{反侦察}提供更多经验，成型更快，后期更强势。{熊熊燃烧}+{猫是液体}适合森林牧场，太空堡垒三等管道图。',
            contributor: 'gezi',
          },
          {
            cards: ['S-猛攻', 'S-知识渊博', 'A-细心', 'A-熊熊燃烧'],
            description: '适合可以布局的图使用，后期拥有更强的防守翻盘能力。',
            contributor: 'gezi',
          },
          {
            cards: ['S-击晕', 'S-知识渊博', 'A-熊熊燃烧', 'C-猫是液体'],
            description: '小图且玩家自身找节奏能力强可用。',
            contributor: 'gezi',
          },
        ],
        defaultFolded: false,
      },
      {
        id: '魅力香水专用',
        description: '待补充',
        groups: [
          {
            cards: [
              'A-熊熊燃烧',
              'A-穷追猛打',
              'A-细心',
              'B-捕鼠夹',
              [CardGroupType.Or, 'B-皮糙肉厚', 'C-巡逻戒备'],
            ],
            description: '香水图多常规防守卡组，若无21知识点则将{皮糙肉厚}换为{巡逻戒备}。',
          },
          {
            cards: ['S-乘胜追击', 'S-屈打成招', 'A-穷追猛打', 'A-细心'],
            description: '待补充',
          },
          {
            cards: [
              'A-加大火力',
              'A-穷追猛打',
              'A-细心',
              'B-攻其不备',
              [
                CardGroupType.Or,
                'S-知识渊博',
                [CardGroupType.And, 'C-铁手', [CardGroupType.Or, 'C-狡诈', 'C-猫是液体']],
              ],
            ],
            description: '常规卡组，管道图可带铁手加猫液，非管道图则带知识渊博或铁手加狡诈。',
          },
        ],
        defaultFolded: true,
      },
    ],
    specialSkills: [
      {
        name: '蓄力重击',
        description: '绑定击晕。',
      },
      {
        name: '全垒打',
        description: '高爆发能力。',
      },
      {
        name: '我生气了！',
        description: '提高输出。',
      },
      {
        name: '急速翻滚',
        description: '提高机动性。',
      },
    ],

    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '魅惑之吻',
        type: 'active',
        description:
          '释放一个{飞吻}，可存在一段时间，会锁定并追踪附近的老鼠，命中老鼠后施加永久存在的“吻痕”，其移动、跳跃、搬动奶酪等行为期间会受到持续伤害，只有受到其他[伤害或部分控制效果](包括爪刀攻击（指甲油外刀除外）、碎片的僵直、夹子、虚弱、部分变身效果（包括变身饮料效果）等，不包括香水反向、烟雾失明、场景物-轮胎造成的击退等)才能解除。',
        detailedDescription:
          '释放一个{飞吻}，最多存在18秒，超过18秒将自动消失。飞吻将锁定半径1200范围内的老鼠，锁定后将全图追踪且不会更换目标，若追踪途中命中其他老鼠将由其他老鼠承担吻效果；飞吻可被[护盾](会消耗护盾)、无敌、虚弱抵消，也可被[部分地形](包括门、厚墙壁、地面等)阻挡。\n飞吻命中老鼠后，对其施加“吻痕”状态（有特殊特效，{隐身(状态)}时也会显示），该状态永久存在，其移动、跳跃、搬动奶酪等行为期间会受到持续伤害，通常只有受到其他[伤害或部分控制效果](包括爪刀攻击（指甲油外刀除外）、碎片的僵直、夹子、虚弱、部分变身效果（包括变身饮料效果）等，不包括香水反向、烟雾失明、场景物-轮胎造成的击退等)才能解除。\n{2级牛仔吉他}可解除吻痕状态，{2级机械身躯}可令吻痕伤害减半。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['移动键', '药水键', '道具键'],
        cancelableAftercast: ['道具键'],
        forecast: 0.35,
        aftercast: 0.8,
        cooldownTiming: '释放时',
        skillLevels: [
          {
            level: 1,
            description: '',
            detailedDescription:
              '吻痕期间，老鼠每次跳跃受到{1.3*,不受来源影响,不可致伤}伤害，移动期间以折合8.3Hp/秒的速度受到伤害（{0.55*,不受来源影响,不可致伤}/[次](该数值通过米可主动技能进行测段数，逆推计算获得。其他伤害数据参考了过往玩家的测量结果，可根据该方法测量或通过该数据推算得到单次伤害值)），搬奶酪时以折合15Hp/秒的速度受到伤害（[不包括推奶酪](此处游戏原文中的会受伤害操作包括推奶酪，但实际不包括)，下同）。',
            cooldown: 15,
          },
          {
            level: 2,
            description: '被吻命中的老鼠额外受到减速，增加吻对老鼠的伤害。',
            cooldown: 15,
            charges: 2,
            detailedDescription:
              '吻痕期间，老鼠移速降低24.6%；伤害改为每次跳跃受到{1.8*,不受来源影响,不可致伤}伤害，移动期间以折合9.8Hp/秒的速度受到伤害，搬动奶酪以折合21Hp/秒的速度受到伤害。',
          },
          {
            level: 3,
            description: '被吻命中的老鼠禁用技能，进一步增加吻对老鼠的伤害。',
            cooldown: 15,
            charges: 2,
            detailedDescription:
              '吻痕期间，老鼠禁用技能；伤害改为每次跳跃受到{2.3*,不受来源影响,不可致伤}伤害，移动期间以折合11.3Hp/秒的速度受到伤害，搬动奶酪以折合32Hp/秒的速度受到伤害。',
          },
        ],
        cueRange: '全图可见',
        aliases: ['吻'],
      },
      {
        name: '魅力香水',
        type: 'weapon1',
        description:
          '喷洒香水，随后一段时间内，间歇性在自身位置释放{香水区域}，爪刀和投掷道具命中敌方也会生成{香水区域}。图多盖洛在该区域内获得增益，敌方则受到负面状态。\n香水区域重叠时会降低持续时间。\n香水区域可被部分受力效果影响而弹飞。',
        detailedDescription:
          '喷洒香水，使香气环绕自身（有特殊特效，{隐身(状态)}时也会显示），持续一段时间，期间间歇性在自身位置释放{香水区域}，爪刀和投掷道具命中敌方时在敌方位置生成{香水区域}。图多盖洛在香水区域内获得增益，敌方接触则受到负面状态。\n香水区域重叠时会降低持续时间。\n\n香水区域可被部分受力效果影响而弹飞。\n可影响香水区域的效果：{小鞭炮}、{鞭炮束}、{火药桶}、{火箭炮}的爆炸；{魔音贯耳}的弹飞道具效果；{闪亮营救}传送落地触发的弹飞道具效果；{勇往直前}的撞飞道具效果；{滑步踢}的踢飞道具效果。另外{2级视觉干扰器}可以短暂免疫香水效果。',
        canMoveWhileUsing: false,
        canUseInAir: true,
        cancelableSkill: ['道具键'],
        cancelableAftercast: '无后摇',
        forecast: 2.36,
        aftercast: 0,
        skillLevels: [
          {
            level: 1,
            description:
              '图多盖洛在香水内将缓慢恢复健康值；敌方在香水内的移速、跳跃速度、推速、造成的伤害、Hp自然恢复速度下降。',
            cooldown: 16,
            detailedDescription:
              '香水自然释放频率为1秒/次（单次技能共能自然释放12次）。\n图多盖洛在香水内获得10Hp/秒的恢复效果；敌方在香水内移速降低25%，跳跃速度降低5%，推速降低10%，[造成的伤害降低10](最低为0)，[Hp自然恢复速度降低5/秒](最低为0，只对基础属性中的自然恢复一项生效，对因其他途径获得的恢复效果无效)。',
          },
          {
            level: 2,
            description:
              '提高香水释放次数和释放状态持续时间。图多盖洛获得的恢复效果增强，且额外提高攻击增伤、缩短爪刀CD；对敌方的减益数值增强。',
            cooldown: 16,
            detailedDescription:
              '香水自然释放频率提高至0.8秒/次（自然释放次数增加到18次）。\n图多盖洛在香水内获得的恢复效果改为15Hp/秒，且攻击增伤提高25，爪刀CD缩短30%；敌方在香水区域内移速改为降低35%，跳跃速度改为降低10%，推速改为降低40%，[造成的伤害改为降低20](最低为0)。',
          },
          {
            level: 3,
            description:
              '图多盖洛获得的所有香水增益效果数值全面增强，且额外提高爪刀范围；对敌方减益数值进一步增强，且使其禁用技能。',
            cooldown: 16,
            detailedDescription:
              '图多盖洛在香水内获得的恢复效果改为20Hp/秒，攻击增伤改为提高50，爪刀CD改为缩短70%，且爪刀范围提高到300；敌方在香水区域内移速改为降低45%，跳跃速度改为降低15%，推速改为降低70%，[造成的伤害改为降低30](最低为0)，且禁用技能。',
          },
        ],
        canHitInPipe: false,
        cooldownTiming: '释放时',
        cueRange: '全图可见',
        aliases: ['香水'],
      },
      {
        name: '魅力甲油',
        type: 'weapon2',
        description:
          '涂上指甲油，持续20秒，会在使用3次爪刀后提前结束。期间加速，且爪击会产生额外攻击区域（可生效部分知识卡），对敌方触发当前等级的被动效果并造成额外伤害；爪击命中{反向}的目标、或使用额外爪击区域命中处于[“吻痕”状态](详见主动技能)下的目标会造成额外伤害，且后者不会中断吻痕。',
        detailedDescription:
          '涂上指甲油，持续20秒，会在使用3次爪刀后提前结束。期间加速10%，且爪击会产生额外爪击区域（可生效部分知识卡），对敌方触发当前等级的被动效果并造成{30*,不受来源影响,不可致伤}伤害；[爪击](包括常规与额外爪击区域)命中{反向}的目标[额外](与原伤害分为不同的两段)造成{20*,不受来源影响,不可致伤}伤害（与{2级被动}有联动：命中目标时，会先对目标施加反向，随后再造成额外伤害）；额外爪击区域命中处于[“吻痕”状态](详见主动技能)下的目标[额外](与原伤害分为不同的两段)造成{40*,不受来源影响,不可致伤}伤害，且不会中断吻痕。\n\n额外爪击区域与相关知识卡/特技的结算关系：\n{猛攻}、{减速警告}：会对额外爪击区域命中的老鼠触发效果。\n{击晕}：会对额外爪击区域命中的老鼠触发效果（该效果先于吻痕额外伤害结算，会因此中断“吻痕”导致无法享受额外伤害）。\n{乘胜追击}：额外爪击区域命中也会积攒层数。\n{蓄势一击}：对额外爪击区域无效。\n{长爪}：额外爪击区域范围和伤害不变，且不会对已被常规爪击区域造成伤害的目标重复造成伤害。额外爪击区域范围和伤害不变。\n{长爪一击}、{勇气爪击}、{全垒打}：额外爪击区域范围和伤害不变，且不会对已被常规爪击区域造成伤害的目标重复造成伤害，无法触发全垒打的击飞道具效果和勇气爪击的减技能CD效果。当常规爪刀区域未命中但额外爪击区域命中目标时，仍触发爪刀CD返还效果。',
        canMoveWhileUsing: false,
        canUseInAir: true,
        cancelableSkill: ['道具键'],
        cancelableAftercast: ['道具键'],
        forecast: 1,
        aftercast: 0.18,
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 10,
          },
          {
            level: 2,
            description:
              '甲油期间，爪刀命中获得恢复状态（不可叠加）和神采奕奕状态（每层增加移速、跳跃速度和交互速度，可叠加3层）。',
            cooldown: 10,
            detailedDescription:
              '甲油期间，爪刀[命中敌方](包括处于护盾、霸体、虚弱等状态下的敌方)敌人时图多盖洛获得每秒恢复8Hp的恢复状态，持续10秒；同时获得神采奕奕状态，移动速度和跳跃速度将提高8%/层，交互速度将提高20%/层，可叠加3层，持续12秒，再次命中重置持续时间。',
          },
          {
            level: 3,
            description:
              '本技能恢复状态持续期间免疫控制；使用技能后的首个爪刀会将命中的老鼠黏在地面上（需保持向一个方向移动才能挣脱），使用额外爪击区域命中处于[“吻痕”状态](详见主动技能)的目标会获得满层神采奕奕状态。',
            cooldown: 10,
            detailedDescription:
              '处于因本技能2级效果而获得的恢复状态持续期间时，免疫控制；使用技能后的首个爪刀命中老鼠时，若老鼠在地面，将直接造成[黏性甲油状态](粘滞6.15s，粘滞期间禁用技能、机器鼠，跳跃速度减少为0，掉落手中的道具（能掉落道具和击晕一致）。老鼠可小范围移动，可购买、拾取、投掷道具，不持续向一个方向移动、跳跃不会减少粘滞时间，仅向一个方向持续移动0.5s将提前挣脱)，若老鼠在空中，其下次[落地](若该角色被老鼠夹夹住，则需挣脱后才会判定落地)时受到该状态；使用额外爪击区域命中处于[“吻痕”状态](详见主动技能)的目标会获得满层神采奕奕状态。',
          },
        ],
        aliases: ['指甲油'],
        cueRange: '全图可见',
      },
      {
        name: '香水美人',
        type: 'passive',
        skillLevels: [
          {
            level: 1,
            description: '受“香水”影响时，获得加速。',
            detailedDescription:
              '受到{香水瓶}/{香水烟雾}影响时不再反向，并获得21%加速。在{香水区域}内也会获得21%加速。(仙女鼠三被与魔术师黄牌无法触发)',
          },
          {
            level: 2,
            description: '爪刀和{苍蝇拍}命中额外施加{反向}。',
            detailedDescription:
              '爪刀和{苍蝇拍}命中额外施加{反向}，持续9.8秒。（与{魅力甲油}有联动：命中目标时，会先对目标施加反向，随后再造成额外伤害）',
          },
          {
            level: 3,
            description: '爪刀和{苍蝇拍}命中额外使目标在一段时间内持续减少Hp。',
            detailedDescription:
              '爪刀和{苍蝇拍}命中额外使目标每秒受到{2.5*,不受来源影响,不可致伤}伤害，持续19秒；在第19.5秒再受到{1.25*,不受来源影响,不可致伤}伤害。',
          },
        ],
      },
    ],

    aliases: ['母猫', '图多', '土豆', '土豆盖肉'],

    characterRelationOverrides: {
      泰菲: {
        kind: 'counters',
        isMinor: false,
        description:
          '泰菲可以用圆滚滚抵挡图多的吻和指甲油外刀，但图多伤害较高，技能冷却快，后期攻击手段多，三级吻可以禁用技能，让泰菲疲于应对；图多的三级指甲油赋予长时间霸体，克制泰菲的火箭炮和感应雷打控制；图多的三级香水可以禁用技能，图多在三级香水中伤害十分高，爪刀冷却快，克制泰菲被动推奶酪',
        tags: [
          {
            counters: '机制',
            counteredBy: '怕机制',
          },
          '免控',
          {
            counters: '高伤',
            counteredBy: '怕高伤',
          },
        ],
      },
    },
  },
  /* ----------------------------------- 侍卫汤姆 ----------------------------------- */
  侍卫汤姆: {
    description: '侍卫汤姆始终守护在皇宫内，负责保护国王的安全。',
    EnglishName: 'Guard Tom',
    catPositioningTags: [
      {
        tagName: '翻盘',
        level: 4,
        description:
          '3级被动提供减控和免虚弱能够一定程度上减少敌方干扰所带来的影响；3级皇家火炮的压制力能够一定程度上限制对方行动',
        additionalDescription: '',
      },
      {
        tagName: '追击',
        level: 4,
        description:
          '1级被动、皇家火炮、警戒和皇家盔甲的“旋风斧”都能提升移动速度，且警戒可以使敌方位置暴露在小地图上',
        additionalDescription: '',
      },
      {
        tagName: '后期',
        level: 4,
        description:
          '3级皇家火炮对敌方有很大的压制力；3级警戒只要警戒到敌方就可以获得全部档次的增益，且增益时长与警戒冷却时长一致，可以轻松续杯',
        additionalDescription: '',
      },
      {
        tagName: '防守',
        level: 3,
        description:
          '皇家盔甲的守火箭能力极强，墙缝期左右两盔甲人护法迫使敌方必须先击倒盔甲人或移动到墙缝面前才能造成有效输出，盾牌可以阻挡果盘；3级皇家火炮的压制力使其也有不错的防守能力',
        additionalDescription: '',
      },
    ],
    skillAllocations: [
      {
        id: '皇家火炮',
        pattern: '122020011',
        weaponType: 'weapon1',
        description:
          '用炮给的盾强上火箭，有3级炮的侍卫在防守奶酪/墙缝/火箭时候比无3级炮有2被的侍卫优势大很多(高端局一般先点警戒再点三级被动，二级警戒的触发条件比后期三被容易不少)',
        additionaldescription: '先点三级炮还是先点被动取决于炮的准度，老鼠的血量上限以及局势',
      },
      {
        id: '优先二被',
        pattern: '120022011',
        weaponType: 'weapon1',
        description:
          '优先点出二级被动，便于处理74点血量老鼠。若只剩两只老鼠，则将三级被动放置最后再点。',
      },
      {
        id: '皇家盔甲',
        pattern: '310001133',
        weaponType: 'weapon2',
        description: '',
      },
    ],
    knowledgeCardGroups: [
      {
        id: '蓄势一击',
        groups: [
          {
            cards: [
              'S-蓄势一击',
              'A-熊熊燃烧',
              'A-心灵手巧',
              [CardGroupType.Or, 'A-穷追猛打', 'A-加大火力', 'B-皮糙肉厚'],
            ],
            description:
              '{穷追猛打}适合新手入门，{加大火力}能提升放飞速度，{皮糙肉厚}适用于对抗高伤阵容，如{剑客杰瑞}、{朵朵}。',
          },
        ],
        description: '蓄势一击配合侍卫二级被动可以打死124血量的老鼠，既适用一武也适用二武。',
        detailedDescription:
          '蓄势一击配合侍卫二级被动可以打死124血量的老鼠，既适用一武也适用二武。',
        defaultFolded: false,
      },
      {
        cards: ['A-熊熊燃烧', 'A-心灵手巧', 'A-细心', 'A-加大火力', 'C-猫是液体'],
        description: '森林牧场专用卡组。',
      },
      {
        id: '击晕',
        description: '',
        groups: [
          {
            cards: [
              'S-击晕',
              'A-熊熊燃烧',
              [
                CardGroupType.Or,
                [CardGroupType.And, 'A-穷追猛打', [CardGroupType.Or, 'A-心灵手巧', 'B-皮糙肉厚']],
                [CardGroupType.And, 'A-细心', 'C-猫是液体', 'C-狡诈'],
              ],
            ],
            description: '',
          },
        ],
        defaultFolded: true,
      },
    ],
    specialSkills: [
      {
        name: '全垒打',
        description: '增伤，增加追击能力',
      },
      {
        name: '我生气了！',
        description:
          '配合{2级随机应变}、{警戒}、{乘胜追击}等减爪刀CD效果可以做到高频出刀，同时再携带{击晕}也可以造成可观的控制效果。更建议在使用二武器{皇家盔甲}时携带，但该特技并不能减少盔甲人的爪刀CD',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '警戒',
        type: 'active',
        videoUrl: 'https://www.bilibili.com/video/BV1JquQzHEyJ?t=61.8',
        aliases: ['瞪', '望', '远视'],
        description:
          '大幅提高视野范围，并警戒房间内所有老鼠。被警戒的老鼠推速下降50%、暴露小地图视野，并清除部分增益。若警戒到老鼠，额外获得加速；若未警戒到，则返还15秒CD。',
        detailedDescription:
          '提高视野范围至原先的3.7倍，并警戒房间内[所有老鼠](距离极远的除外)，持续25秒。被警戒到的老鼠推速下降50%，暴露小地图视野，并清除[部分增益](所有药水；侦探杰瑞、侦探泰菲的隐身；大部分护盾效果，如知识卡、角色技能的护盾（罗菲2被与恶魔传送门的盾不会被消除）；部分无敌效果，如无畏、舍己、国王护盾、莉莉2级被动、冰冻保鲜；米雪儿小情绪的变大；仙女鼠星星与2级被动的隐身；红花；太空药水仓的跳跃提升、变大和隐身；熊猫谷药水仓的兴奋；天宫香炉的远视)。若警戒到老鼠，额外获得20%加速；若未警戒到，则返还15秒CD。使用降落伞中的罗宾汉不会被警戒到。',
        canMoveWhileUsing: false,
        canUseInAir: false,
        cancelableSkill: ['道具键', '跳跃键'],
        cancelableAftercast: '无后摇',
        forecast: 1.31,
        aftercast: 0,
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 25,
          },
          {
            level: 2,
            description:
              '警戒到至少两只老鼠时，增加爪刀范围；\n警戒到至少三只时，减少爪刀CD；\n警戒到四只时，增加Hp上限。',
            detailedDescription:
              '警戒到至少两只老鼠时，爪刀范围增加18.7%；\n警戒到至少三只时，爪刀CD缩短50%；\n警戒到四只时，[Hp上限额外增加100点](同时会回复一些血量)。',
            cooldown: 25,
          },
          {
            level: 3,
            description: '只要警戒到老鼠就会获得全部档次的增益。',
            cooldown: 25,
          },
        ],
        canHitInPipe: true,
      },
      {
        name: '皇家火炮',
        type: 'weapon1',
        videoUrl: 'https://www.bilibili.com/video/BV1JquQzHEyJ?t=129.6',
        canMoveWhileUsing: false,
        canUseInAir: false,
        cancelableSkill: ['道具键', '跳跃键'],
        cancelableAftercast: '无后摇',
        cooldownTiming: '释放后',
        forecast: 0.9,
        description:
          '原地召唤{皇家火炮(衍生物)}，并对附近老鼠造成少量伤害和短暂眩晕，自身获得短暂的两层{护盾}。火炮存在25秒或发射数次后消失，消失后技能进入CD。火炮存在期间，可以拖动技能键远程操纵火炮发射{炮弹}，命中时对老鼠造成伤害和眩晕，同时侍卫汤姆获得短暂大幅加速和护盾状态。',
        detailedDescription:
          '原地召唤{皇家火炮(衍生物)}，并对附近老鼠造成{10*,不受来源影响,不可致伤}伤害和0.93秒眩晕，自身获得两层{护盾}，护盾持续1.95秒。火炮存在25秒或发射数次后消失，消失后技能进入CD。火炮存在期间，侍卫汤姆可以自由活动，拖动技能键远程操纵火炮发射{炮弹}（发射前摇0.5秒，后摇0.5秒），命中时对老鼠造成{50*,不受来源影响,可致伤}伤害和0.56秒眩晕、移除其[部分增益](隐身、兴奋、远视；天宫图香炉的远视；除了尼宝三级翻滚和魔术师三级卡牌以外的技能与被动隐身)；同时侍卫汤姆加速49%并获得两层护盾，状态持续2.96秒。',
        skillLevels: [
          {
            level: 1,
            description: '火炮能射击三次。',
            cooldown: 35,
          },
          {
            level: 2,
            description: '',
            cooldown: 25,
          },
          {
            level: 3,
            description: '火炮能射击七次；使命中的老鼠减速、并禁用技能与道具键一段时间。',
            cooldown: 25,
            detailedDescription: '火炮能射击七次；使命中的老鼠减速40%、并禁用技能与道具键3.5秒。',
          },
        ],
      },
      {
        name: '皇家盔甲',
        type: 'weapon2',
        description:
          '点按技能键在指定洞口部署皇家盔甲，或拖动技能键在指定位置部署皇家盔甲。盔甲会自动攻击附近老鼠。侍卫汤姆可穿戴盔甲，继承知识卡效果，并获得斧盾和旋风斧技能。盔甲免疫绝大多数控制效果，但带伤害的控制对盔甲造成的伤害会提升。',
        skillLevels: [
          {
            level: 1,
            cooldown: 50,
            description: '初始持有2次使用次数。',
            detailedDescription: '',
            charges: 2,
          },
          {
            level: 2,
            cooldown: 30,
            description: '',
            charges: 2,
          },
          {
            level: 3,
            cooldown: 30,
            description: '',
            detailedDescription: '',
            charges: 3,
          },
        ],
        detailedDescription:
          '$拖动技能$text-green-700 dark:text-green-300#选中距离自身150~1200的一处位置放置{皇家盔甲}，或[$点击技能$text-green-700 dark:text-green-300#](也可通过拖动技能选择距离小于150时释放)展开地图面板，选择一处有老鼠洞的房间并在洞旁放置盔甲。盔甲入场时有2秒无敌，但期间无法执行其它操作。在已有盔甲的房间放置新的盔甲时，最早的一具盔甲将被清除。\n\n$皇家盔甲$font-bold#：Hp上限为120；攻击CD为5秒，且有0.43秒前摇。常态持有以下状态：{免控}；{禁用道具}；{禁止购物}；仅可进行[部分交互](包括：开/关木门，抓起老鼠，使用管道（上锁的门、发射台、返回舱、站牌、装饰树大作战相关管道除外）)；受到由{眩晕}附带的伤害时，伤害变为1.25倍；免疫{面粉烟雾}造成的“消音”状态。盔甲具有“旋风斧”和“斧盾”两个子技能，可被侍卫汤姆通过交互进行穿戴并{操纵}，根据是否被穿戴分为未穿戴状态和穿戴状态。\n· $未穿戴状态$text-blue-700 dark:text-blue-300 font-bold font-bold#：每15秒进行一次$下戳攻击$text-red-700 dark:text-red-300#，对[一定范围内](身前长260，高100的矩形区域内)的敌方造成{50*,不可致伤}伤害，且使其移速降低20%，持续1.5秒。侍卫汤姆使用爪击时，皇家盔甲会[原地进行一次$攻击$text-red-700 dark:text-red-300#](盔甲有独立的攻击CD，处于CD期间无法释放攻击)，对被命中的目标造成{30*,不可致伤}伤害。\n· $穿戴状态$text-blue-700 dark:text-blue-300 font-bold font-bold#：进入该状态时，Hp上限+160，但前0.8秒无法移动。该状态下可进行移动和[$攻击$text-red-700 dark:text-red-300#](本体和对应盔甲的攻击会同步进入CD；本体手中抓着老鼠时也可操纵盔甲攻击)，攻击命中会造成{50*}伤害。被穿戴盔甲会[$继承$text-green-700 dark:text-green-300#](实际效果：侍卫汤姆已持有或新获得对应状态时，所穿戴的皇家盔甲自动获得一份剩余时间相同的同名状态的初始版本，并在侍卫汤姆解除穿戴时清除自身对应状态；侍卫汤姆已持有或新获得对应技能/知识卡时，所穿戴的皇家盔甲自动获得相同技能/知识卡)侍卫汤姆的被动技能、部分[状态](包括以下状态：“发现1/2/3/4只老鼠”（来自警戒），“加速”“变身”“兴奋”“远视”“猫隐身”“猫护盾”（来自食物或饮料），“气势如牛”“攻其不备”“狡诈”“蓄势一击”“暴怒”“穷追猛打”“乘胜追击”（来自知识卡，注意此处仅继承了知识卡提供的状态，而非知识卡本身）。其余状态无法继承)与[知识卡](包括：“猫是液体”“乘胜追击”“心灵手巧”)。侍卫汤姆可主动释放所穿戴盔甲的“旋风斧”和“斧盾”技能。\n\n· “旋风斧”：释放后进行持续25秒的旋转攻击，再次点按技能可增强技能效果，但会缩短5秒持续时间，单次技能期间最多增强3次。自身移速提高10%/20%/50%/80%，每隔1.5/1.2/0.9/0.5秒对[自身周围](以自身为中心，长630，高260的矩形区域内)的所有敌方依次施加持续15秒的警戒状态，以及{8*,固定}伤害。同一目标在5秒内累计受到3次伤害时，会被金丝雀标记，并在0.3秒后受到1.5秒眩晕，被标记后的1.4秒内和眩晕结束后的5秒内不会再次被标记。\n（[$其它皇家盔甲会协同释放本技能$text-red-700 dark:text-red-300#](点击本技能（包括在冷却时点击）时，所有本技能可用的皇家盔甲都会释放一次本技能（每个皇家盔甲独立结算。包括释放技能或增强技能效果两种情况）。被穿戴的盔甲使用常规攻击，或侍卫汤姆解除穿戴时，其它皇家盔甲会停止技能。被穿戴的盔甲使用“斧盾”时，不会中止其它盔甲的技能（由于“旋风斧”会禁用“斧盾”，该情况仅可能出现在多具皇家盔甲CD不同步时出现）)。释放该技能时无法使用交互及“斧盾”。点击攻击键可提前终止该技能）\n· “斧盾”：该技能拥有插斧和插盾两个子技能，可通过外置轮盘切换，共用冷却时间。插斧将在[身前](以自身碰撞箱中心为原点，向前320、向下90的位置)生成{斧头}，持续15秒，触碰到斧头的敌方会受到金丝雀的攻击，眩晕1.5秒，眩晕期间和结束后[$6$text-blue-500#秒](游戏内原文为5秒，与实际不符，此处进行了修正)内免疫该眩晕。插盾将在[身前](以自身碰撞箱中心为原点，向前240、向下50的位置)生成{盾牌}阻挡物体，持续25秒，可被任意角色[通过交互拆除](交互名称为“开门”。被交互后仍会有破损盾牌贴图残留，但不再产生碰撞)，被老鼠拆除后会使其移速降低20%，持续3秒。\n（斧盾前摇期间可以转向）',
        parts: [
          {
            cueRange: '随距离远近变化',
            forecast: 0.9,
            canUseInAir: false,
            cooldownTiming: '释放后',
            canMoveWhileUsing: false,
            cancelableAftercast: '无后摇',
          },
        ],
      },
      {
        name: '随机应变',
        type: 'passive',
        videoUrl: 'https://www.bilibili.com/video/BV1JquQzHEyJ?t=23.8',
        skillLevels: [
          {
            level: 1,
            description: '附近大范围内有老鼠时获得加速。',
            detailedDescription: '以自身为中心，半径范围2481内有老鼠时，自身移速增加15%。',
          },
          {
            level: 2,
            description: '附近中等范围内老鼠数量为1或2只时，增加攻击力与爪刀频率。',
            detailedDescription:
              '以自身为中心，半径范围1757内老鼠数量为1或2只时，自身增加25点攻击力，爪刀CD缩短25%。',
          },
          {
            level: 3,
            description:
              '附近较大范围内有大于2只老鼠时，自身Hp恢复速度增加，减少50%受控时间并免疫{虚弱}。',
            detailedDescription:
              '以自身为中心，半径范围2057内有大于2只老鼠时，自身Hp回复速度提升至10/秒，减少50%受控时间并免疫{虚弱}。',
          },
        ],
      },
    ],
    aliases: [],
  },

  /* ----------------------------------- 图茨 ----------------------------------- */
  图茨: {
    aliases: ['小黄'],
    description:
      '图茨拥有娇小的身材和靓丽的脸庞，因为被富养，她性格可爱温柔，广受所有猫和老鼠的喜爱。',
    EnglishName: 'Toots',
    catPositioningTags: [
      {
        tagName: '防守',
        level: 4,
        description:
          '{汽水罐}放在火箭上可以妨碍救援；{喵喵叫}大范围伤害搭配汽水可以防守最后一块奶酪',
        additionalDescription: '对打架阵容有很强的反制能力。',
      },
      {
        tagName: '进攻',
        level: 4,
        description:
          '{喵喵叫}的大范围伤害和控制是有力的进攻手段，2级{防狼锤}的沉默效果也有利于抓老鼠。',
        additionalDescription: '',
      },
      {
        tagName: '打架',
        level: 2,
        description:
          '{喵喵叫}的大范围群体伤害和控制在打团时有一定发挥，{2级防狼锤}可以有效降低敌方的干扰能力。',
        additionalDescription: '',
      },
      {
        tagName: '翻盘',
        level: 2,
        description: '鼠方一旦失误，{喵喵叫}的大范围群体伤害和控制可以对鼠方造成重创。',
        additionalDescription: '',
      },
    ],
    skillAllocations: [
      {
        id: '防狼锤',
        pattern: '121210002',
        weaponType: 'weapon1',
        description: '防狼锤综合强度较低，仅在需要利用其2级的沉默效果时才推荐使用。',
        additionaldescription: '',
      },
      {
        id: '汽水罐常规加点',
        pattern: '131313000',
        weaponType: 'weapon2',
        description: '',
        additionaldescription: '',
      },
      {
        id: '汽水罐爪刀流',
        pattern: '131010033',
        weaponType: 'weapon1',
        description: '如果节奏突然断了，5级可以先点{1级被动}而不点汽水罐，尝试找节奏。',
      },
      {
        id: '防狼锤并携带我生气了！特技及相应卡组',
        pattern: '200[21]1102',
        weaponType: 'weapon1',
        description:
          '小黄高Hp恢复的特点常常导致{2级被动}和{3级被动}不生效，而使用{防狼锤}会减少自身生命值的特点有利于发挥二三级被动，所以需要使用{我生气了！}时可以提前使用防狼锤减少Hp，且带防狼锤能一定程度上解决没霸体的问题。优先点出{2级被动}以利用{我生气了！}，5级时点出{2级防狼锤}或{1级喵喵叫}都可以。',
      },
    ],
    knowledgeCardGroups: [
      {
        cards: [
          'S-乘胜追击',
          'A-熊熊燃烧',
          'A-穷追猛打',
          [CardGroupType.Or, 'A-细心', 'B-皮糙肉厚'],
        ],
        description:
          '通用卡组。\n{细心}适合碎片多和夹子比较多的大地图，如雪夜古堡全系列，太空堡垒1、2，游轮3等，萌新可以无脑用这套\n。若将{细心}换为{皮糙肉厚}，则更需要手法，萌新不推荐。适合夹子少、碎片少、布局收益不大的大地图，如经典之家全系列，游乐场，熊猫馆，酒店，天宫。',
      },
      {
        cards: [
          'A-熊熊燃烧',
          'A-穷追猛打',
          'A-细心',
          [
            CardGroupType.Or,
            [CardGroupType.And, 'A-心灵手巧', 'B-捕鼠夹'],
            [CardGroupType.And, 'A-心灵手巧', 'C-猫是液体'],
            [CardGroupType.And, 'A-加大火力', 'B-捕鼠夹'],
          ],
        ],
        description:
          '**（1）**{心灵手巧}+{捕鼠夹}适合夹子多的图，很克{舍己}，特定地图很强，如游轮1、2，太空堡垒2、也可以考虑太空堡垒3使用。注意，如果有破局老鼠，要斟酌使用，可改用上方{乘胜追击}搭配{细心}那一套。**（2）**{心灵手巧}+{猫是液体}适合管道多的图，如太空堡垒3、森林牧场。注意太空堡垒3开局建议优先布局，森林牧场开局如果对面不给节奏也尽量布局。如果有大表哥在天宫、游乐场可以斟酌使用。**（3）**{加大火力}+{捕鼠夹}用于针对没有奶酪位的阵容。前期快速击倒一个老鼠，快速布夹子在火箭下，发挥防守优势。如果老鼠救不下来就速飞一个；由于带了捕鼠夹，老鼠{舍己}救下也大概率被夹死，一般也能速飞一个。注意，若求稳则不建议使用。',
      },
    ],

    specialSkills: [
      {
        name: '绝地反击',
        description: '弥补缺霸体的短板。',
      },
      {
        name: '我生气了！',
        description: '在带了{击晕}且{2级被动}触发的情况下，可以用爪刀无限连控并刷经验。',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '喵喵叫',
        type: 'active',
        description:
          '按住技能键持续地喵喵叫，对附近的老鼠持续施加“喵喵攻击”状态，叠加到第五层时造成伤害和眩晕，并清空层数。技能期间可以移动，也可以使用爪刀和《绝地反击(特技)》；松开技能键可提前取消技能；被打断或提前取消技能会按比例返还CD。',
        detailedDescription:
          '按住技能键持续地喵喵叫，至多3秒，期间对周围半径960范围内的老鼠持续施加“喵喵攻击”状态。技能期间可以通过按住方向键不松开的方式移动，也可以正常使用爪刀和《绝地反击(特技)》，松开技能键可提前取消技能；被打断或提前取消技能会按比例返还CD。\n\n“喵喵攻击”状态：持续6秒，可叠加并刷新剩余时间，可无视老鼠持有的护盾和无敌等状态而进行叠加。使老鼠移速降低8%，跳跃能力降低7%，并暴露小地图视野；由**喵喵叫**将“喵喵攻击”状态叠加到第五层时，对目标造成{60*,可致伤}伤害并眩晕2秒，然后清空减速层数。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        canHitInPipe: true,
        cancelableAftercast: '无后摇',
        cancelableSkill: '不可主动打断',
        forecast: 0.6,
        aftercast: 0,
        skillLevels: [
          {
            level: 1,
            description: '',
            detailedDescription: '施加减速的频率为0.5秒（单次技能期间共计可叠加5次）。',
            cooldown: 25,
          },
          {
            level: 2,
            description: '施加减速的频率提升。',
            cooldown: 15,
            detailedDescription: '施加减速的频率提升至0.4秒（单次技能期间共计可叠加6次）。',
          },
          {
            level: 3,
            description: '施加减速的频率进一步提升。',
            detailedDescription: '施加减速的频率进一步提升至0.3秒（单次技能期间共计可叠加11次）。',
            cooldown: 15,
          },
        ],
        cooldownTiming: '释放后',
      },
      {
        name: '防狼锤',
        type: 'weapon1',
        aliases: ['锤子'],
        description:
          '挥动防狼锤，对面前目标造成少量伤害和大幅度减速，并对其施加“喵喵攻击”状态，叠加到第五层时造成伤害和眩晕，并清空层数。使用该技能时，自身也会受到少量伤害。',
        detailedDescription:
          '挥动防狼锤，对前方300范围内的老鼠造成{5*,不受来源影响,可致伤}伤害，并对其施加“喵喵攻击”状态和“防狼锤额外减速”状态，但自身也会受到{10*,固定,无视护盾}伤害（且会[向前移动一小段距离](与挥锤动作配合。移动距离极短，几乎不可见)）。Hp低于10时无法使用本技能。\n\n“喵喵攻击”状态：持续6秒，可叠加并刷新剩余时间，可无视老鼠持有的护盾和无敌等状态而进行叠加。使老鼠移速降低8%，跳跃能力降低7%，并暴露小地图视野；由**防狼锤**将“喵喵攻击”状态叠加到第五层时，对目标造成{60*,不受来源影响,可致伤}伤害并眩晕2秒，然后清空减速层数。\n“防狼锤额外减速”状态：持续6.9秒，移速和跳跃高度大幅降低。', //原有描述：防狼锤减速：使老鼠移速和跳跃速度降低30%（最多降低90%），并暴露小地图视野；防狼锤减速叠加到第五层时对其造成{60}伤害并眩晕2秒，然后清空减速层数。喵喵叫减速和防狼锤减速之间的层数互通，效果类似，但数值有差异。
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['道具键'],
        cancelableAftercast: ['道具键'],
        forecast: 0.3,
        aftercast: 0.4,
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 0.5,
          },
          {
            level: 2,
            description: '防狼锤命中时，使目标在一段时间内禁用技能与道具。',
            cooldown: 0.5,
            detailedDescription:
              '“防狼锤额外减速”新增禁用[技能](包括主动、武器技能和特技等)和道具的效果。',
          },
          {
            level: 3,
            description: '',
            cooldown: 0.1,
            detailedDescription: '',
          },
        ],
        canHitInPipe: true,
      },
      {
        name: '汽水罐',
        type: 'weapon2',
        description:
          '向任意方向扔出{汽水罐(衍生物)}，汽水罐直线行进到终点后改为做旋转运动，持续20秒。盘旋的汽水罐在喵喵叫范围内时将会提高运动速度和半径。汽水罐命中老鼠或另一个汽水罐时，对小范围内所有老鼠造成少量伤害和{冰冻}。',
        detailedDescription:
          '向任意方向扔出{汽水罐(衍生物)}，汽水罐基础飞行速度1500，直线飞行1.2秒后改为做旋转运动，盘旋路线半径250，飞行速度1000，持续20秒。盘旋的汽水罐在喵喵叫范围内时运动速度每秒提升50，半径每秒增加200，喵喵叫结束后速度和半径将逐渐恢复正常。汽水罐直接命中老鼠时，对[半径175范围所有老鼠](无法被护盾、霸体、无敌抵挡；火箭上的老鼠也会受影响)造成{15*,不受来源影响,不可致伤}伤害、3秒{冰冻}和两层“喵喵攻击”状态；两个汽水罐相撞将产生更大范围的冰爆，对[半径350范围内所有老鼠](无法被护盾、霸体、无敌抵挡；火箭上的老鼠也会受影响)造成{30*,不受来源影响,不可致伤}伤害、3秒{冰冻}和四层“喵喵攻击”状态。\n\n“喵喵攻击”状态：持续6秒，可叠加并刷新剩余时间，可无视老鼠持有的护盾和无敌等状态而进行叠加。使老鼠移速降低8%，跳跃能力降低7%，并暴露小地图视野；由**汽水罐**将“喵喵攻击”状态叠加到第五层时，对目标造成{60*,不可致伤}伤害并眩晕2秒，然后清空减速层数。[由汽水罐而被施加大于五层“喵喵攻击”状态](例如在已有四层减速时被汽水罐命中，因此达到六层减速)的老鼠，[每超出一层都将额外受到](例如五层为正常的60伤害，六层总共120伤害，以此类推)一次伤害。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['道具键', '其他技能键'],
        cancelableAftercast: ['道具键'],
        forecast: 0.5,
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 8,
          },
          {
            level: 2,
            description:
              '汽水罐自然消失或相撞会形成{汽水冰面}，该冰面最多存在60秒，被踩踏3次或持续时间结束后消失，图茨踩上特殊冰面时不会中断喵喵叫，鼠滑到会进入[脆弱状态](立刻掉落手中的道具，且推速和救援队友的速度降低，并暴露小地图位置，持续8秒)，图茨滑到则会获得爆发式加速。',
            cooldown: 8,
            detailedDescription:
              '汽水罐自然消失或相撞会形成{汽水冰面}，该冰面最多存在60秒，被踩踏3次或持续时间结束后消失，图茨踩上特殊冰面时不会中断喵喵叫，鼠滑到会进入[脆弱状态](立刻掉落手中的道具，且推速降低33%，救援队友速度降低73%，并暴露小地图位置，持续8秒)，图茨滑到则会使移速提高100%，持续3秒。',
          },
          {
            level: 3,
            description: '',
            cooldown: 8,
            charges: 2,
            detailedDescription: '',
          },
        ],
      },
      {
        name: '愤怒的少女',
        type: 'passive',
        skillLevels: [
          {
            level: 1,
            description:
              '[隐藏自身在小地图上的位置](不会因被老鼠看到而出现在小地图上)；开关门不会有声音；处于同一房间时，不会使老鼠胆怯。',
            detailedDescription:
              '[隐藏自身在小地图上的位置](不会因被老鼠看到而出现在小地图上，但是老鼠喝远视饮料或图茨手握老鼠时还是会出现在小地图上)；开关门不会有声音；处于同一房间时，不会使老鼠胆怯。',
          },
          {
            level: 2,
            description: 'Hp未满时，爪刀CD缩短，且可连续挥爪三次。',
            detailedDescription:
              '当前Hp低于Hp上限时，爪刀CD缩短40%，且在连续空刀三次后才会进入空刀CD。',
          },
          {
            level: 3,
            description: 'Hp未满时，{主动技能}和{武器技能}CD缩短。',
            detailedDescription: '当前Hp低于Hp上限时，{主动技能}和{武器技能}CD缩短40%。',
          },
        ],
      },
    ],

    characterRelationOverrides: {
      莱恩: {
        kind: 'counterEachOther',
        isMinor: false,
        description:
          '图茨喵喵叫为范围伤害，不怕图形改变地形，且莱恩Hp较低，无无敌免死技能，容易被秒杀；喵喵叫减跳跃高度，莱恩无法利用方块二段跳拉开竖直距离。图茨机动性弱，莱恩可以在前期拉开避免正面接触；图茨无霸体无敌技能，上火箭能力较弱，容易被莱恩干扰导致绑不上火箭',
      },
      牛仔杰瑞: {
        kind: 'counteredBy',
        tags: ['干扰'],
        isMinor: true,
        description:
          '图茨怕干扰，不好处理火箭仙人掌，喵喵叫也会被仙人掌打断，一被减少控制时间可能导致使用{我生气了！}时无法连上控制，且二武器很恶心。',
      },
    },
  },

  /* ----------------------------------- 米特 ----------------------------------- */
  米特: {
    description:
      '米特是一只流浪猫，他的尾巴曾在一场流浪猫战争中受过伤，但他十分勇猛，从来不会向敌人认输。',
    EnglishName: 'Meathead',
    catPositioningTags: [
      {
        tagName: '防守',
        level: 4,
        description: '胡椒粉和罐头都可用于防守火箭或奶酪，尤其克制舍己救援。',
        additionalDescription: '',
      },
      {
        tagName: '进攻',
        level: 2,
        description: '由于胡椒粉和绑火箭霸体的存在，老鼠一旦被抓住很难全身而退。',
        additionalDescription: '',
      },
    ],
    skillAllocations: [
      {
        id: '常规加点',
        pattern: '10100[12]22',
        weaponType: 'weapon1',
        description:
          '正常7级点三级主动，但如果已经到了最后一块奶酪，可以考虑点饭盒防守。某些情况下饭盒不如捕鼠夹，酌情加点。',
      },
      {
        id: '马索尔对策加点',
        pattern: '101200122',
        weaponType: 'weapon1',
        description: '有{马索尔}的阵容提前点饭盒，阻止马索尔救援。',
      },
    ],
    knowledgeCardGroups: [
      {
        cards: [
          'S-击晕',
          'A-熊熊燃烧',
          'A-穷追猛打',
          [CardGroupType.Or, 'A-加大火力', 'B-皮糙肉厚'],
        ],
        description:
          '主流卡组。{熊熊燃烧}+{加大火力}为双烧卡组，放飞效率极高。若对面阵容伤害很高可携带{皮糙肉厚}。',
      },
      {
        cards: ['S-击晕', 'S-屈打成招', 'A-加大火力', 'A-穷追猛打'],
        description: '用于对抗{马索尔}或是由多名携带{幸运}的老鼠组成的车队',
      },
      {
        cards: ['S-击晕', 'A-加大火力', 'A-穷追猛打', 'A-细心', 'C-猫是液体'],
        description: '管道图可使用，携带{细心}方便在管道口布置夹子。',
      },
      {
        cards: ['S-击晕', 'S-乘胜追击', 'A-加大火力', 'C-猫是液体'],
        description: '{森林牧场}可考虑这套卡组。',
      },
    ],

    specialSkills: [
      {
        name: '应急治疗',
        description: '提高续航，防止被胡椒粉毒死。',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '胡椒粉罐头',
        type: 'active',
        description:
          '掏出{胡椒粉罐头}，自身持续受到轻微伤害，并因此获得“刺激”状态，增加移速和跳跃高度。再次使用技能将投掷胡椒粉、造成伤害并形成{胡椒罐头烟雾}，持续对范围内角色造成伤害。米特在烟雾中也会获得“刺激”状态。',
        detailedDescription:
          '掏出{胡椒粉罐头}，自身持续受到轻微伤害，并因此获得“刺激”状态，移速和跳跃高度提高20%。再次使用技能将投掷胡椒粉、直接命中会造成{30*,可致伤}伤害，命中或落地后破碎并形成{胡椒罐头烟雾}，持续20秒，每秒对范围内角色造成{5*,不受来源影响,不可致伤}伤害（对米特自身的伤害改为{5*,不受来源影响,无视护盾}）、该状态在停止接触后会残留约3秒。米特在烟雾中也会获得“刺激”状态。\n胡椒粉在掏出后立刻进入CD；技能冷却完成后，若未投掷出胡椒粉，可[双击技能](分别执行投掷胡椒粉→掏出胡椒粉操作，利用掏胡椒粉前摇打断投掷后摇)，胡椒粉会原地向下扔。\n米特在受到眩晕或进入虚弱状态时，手中的胡椒粉罐头也会掉落破碎并形成{胡椒罐头烟雾}。\n米特在掏出{胡椒粉罐头}后，技能进入长达[16分钟](由于经典奶酪赛有最大时长限制，且这个限制低于16分钟，且到达限制后会强制结束对局，所以这个数据是通过目测技能读条走过一半时的用时大约为8分钟得到的，也就是说这个数据可能并不准确)的读条状态。[目前暂不清楚读条结束后会发生什么](也是因为经典奶酪赛有最大时长限制)。',
        canMoveWhileUsing: false,
        canUseInAir: false,
        cancelableAftercast: '无后摇',
        cancelableSkill: ['跳跃键'],
        canHitInPipe: false,
        skillLevels: [
          {
            level: 1,
            description: '无法在手持老鼠时使用。',
            cooldown: 12,
          },
          {
            level: 2,
            description: '可以在手持老鼠时使用：老鼠会掉落并眩晕2秒。',
            detailedDescription:
              '可以在手持老鼠时使用：老鼠会掉落并眩晕2秒，随后会被禁用技能并大幅减速。',
            cooldown: 12,
          },
          {
            level: 3,
            description: '持续伤害频率更高。米特在“刺激”状态下获得减伤并提高绑火箭速度。',
            detailedDescription:
              '持续伤害频率提高至0.5秒/次。米特在“刺激”状态下获得30%减伤并提高绑火箭速度50%。',
            cooldown: 12,
          },
        ],
      },
      {
        name: '饭盒陷阱',
        type: 'weapon1',
        description:
          '放下装有食物的{饭盒}，被老鼠踩中或被砸中后，饭盒会爆炸，对附近所有老鼠造成伤害和眩晕，并使其暴露小地图视野、大量减少推速。',
        detailedDescription:
          '放下装有食物的{饭盒}，被老鼠踩中或被投掷物砸中后，饭盒会爆炸，对附近所有老鼠造成伤害和2s眩晕，并使其暴露小地图视野、减少50%推速，持续10s。',
        canMoveWhileUsing: false,
        canUseInAir: false,
        cancelableAftercast: '无后摇',
        cancelableSkill: ['跳跃键'],
        skillLevels: [
          {
            level: 1,
            description: '使用{老鼠夹}时，改为放置{饭盒}。',
            cooldown: 17,
            charges: 2,

            detailedDescription: '饭盒可造成{40*,可致伤}伤害；使用{老鼠夹}时，改为放置{饭盒}。',
          },
          {
            level: 2,
            description:
              '增加饭盒伤害。爆炸后留下{食物(衍生物)}，米特触碰后会获得持续Hp恢复效果。大幅提高使用{老鼠夹}的速度。', // （连招：击晕接捕鼠夹）
            detailedDescription:
              '饭盒可造成{60*,可致伤}伤害。爆炸后留下{食物(衍生物)}，米特触碰后会获得15点/s的持续Hp恢复效果，持续5s；使用{老鼠夹}的速度提高至原先的400%。',
            cooldown: 17,
            charges: 2,
          },
          {
            level: 3,
            description: '',
            cooldown: 17,
            charges: 3,
          },
        ],
      },
      {
        name: '野性迸发',
        type: 'passive',
        skillLevels: [
          {
            level: 1,
            description:
              '每次受到伤害获得1层“野性”状态，持续15秒，最多叠加10层。每层野性略微提升Hp恢复。使用爪刀时消耗全部野性，根据层数造成额外伤害。\n在7层野性及以上时，绑火箭会获得6秒{免控}（内置CD：25秒）。',
            detailedDescription:
              '每次[受到伤害](实际伤害值需大于0。例：胡椒粉对自身造成伤害可以获得“野性”，但如果该伤害被固定减伤减免至0则不获得野性)获得1层“野性”状态，持续15秒，最多叠加10层。每层野性略微提升Hp恢复。使用爪刀时消耗全部野性，若[成功对目标造成伤害](不包括被护盾等状态抵挡的情况)，[额外](与原伤害分为不同的两段，后于原伤害结算，但先于知识卡结算)对其造成{0*,不受来源影响}伤害（每消耗1层野性使基础伤害提升4，上限40）。\n持有7层及以上的“野性”时，开始[对火箭交互时](绑火箭与修火箭)会获得6秒{免控}并清除[部分状态](由道具或玛丽-香风折扇造成的反向、失明；由米可-记录美好时光造成的“被拍摄”状态)（内置CD：25秒）。',
          },
          {
            level: 2,
            description:
              '被爪刀命中的敌方20秒内无法回复Hp。此期间被绑上火箭时，需要更多时间才能救下。',
            detailedDescription:
              '被爪刀命中的[敌方](包括猫咪)20秒内无法回复Hp。若爪刀命中的老鼠在此效果生效期间被绑上火箭，则队友救援该老鼠的速度降低50%。',
          },
          {
            level: 3,
            description:
              '爪刀命中时，回复伤害等量的Hp；不论是否命中，每消耗一层野性，减少0.3秒爪刀CD。',
          },
        ],
      },
    ],
  },

  /* ----------------------------------- 塔拉 ----------------------------------- */
  塔拉: {
    description: '塔拉是西部最美丽的牛仔母猫，她拥有俏丽的脸庞和苗条的身姿，吸引了无数人的目光。',
    EnglishName: 'Tara',
    catPositioningTags: [
      {
        level: 4,
        tagName: '追击',
        description: '要移速有移速，要视野有视野，要霸体有霸体。',
        additionalDescription: '',
      },
      {
        level: 3,
        weapon: 2,
        tagName: '防守',
        description: '仙人球陷阱提供了防守能力，并且可根据实际需要变换防守策略。',
        additionalDescription: '',
      },
    ],
    skillAllocations: [
      {
        id: '常规加点',
        pattern: '02[20]01112',
        weaponType: 'weapon1',
        description:
          '开局搜刮远视药水，利用远视药水可以不急点2级被动，优先点出来2级绳索。抓到老鼠尽可能手绑火箭。',
      },
      {
        id: '二武加点',
        pattern: '030301113',
        weaponType: 'weapon1',
        description: '二武常规加点，必要时可以五级点情谊补伤害。',
      },
    ],
    knowledgeCardGroups: [
      {
        cards: ['S-蓄势一击', 'A-熊熊燃烧', 'A-细心', 'B-皮糙肉厚'],
        description: '传统蓄势流，细心可换穷追猛打或加大火力。现版本压力较大建议击晕流。',
      },
      {
        cards: [
          'S-击晕',
          'A-熊熊燃烧',
          'B-皮糙肉厚',
          [1, 'A-加大火力', 'A-穷追猛打', 'A-细心', [0, 'C-猫是液体', 'C-狡诈']],
        ],
        description:
          '击晕流：现版本主流卡组。{加大火力}可换{穷追猛打}，根据角色地图决定。{细心}用于打布局流，适合夹多的地图。{猫是液体}适用管道图。',
      },
      {
        cards: ['S-击晕', 'S-知识渊博', 'A-熊熊燃烧', 'C-猫是液体'],
        description:
          '知识渊博轻松打出等级压制，适合进攻流，顺风压死，同时适应多张地图和各种鼠阵营。不过缺少穷追和皮糙，容错低，新手慎用。',
      },
    ],
    specialSkills: [
      {
        name: '蓄力重击',
        description: '配合击晕或套索，提高伤害。',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '西部情谊',
        type: 'active',
        description:
          '向前施放爱意，根据命中角色的性别和朝向造成不同的伤害和控制效果，对男性和背对塔拉的角色效果更强。',
        detailedDescription:
          '向正前方600范围内施放爱意，根据命中角色的性别和相对塔拉的朝向而产生不同的效果:\n男性背对：对其造成{60*,不可致伤}伤害并眩晕0.4秒，之后每隔2.9秒受到0.4秒眩晕，该状态共持续6.9秒。\n男性正对：对其造成{30*,不可致伤}伤害，且使其移速减少30%，持续4.85秒。\n女性背对：对其造成{30*,不可致伤}伤害，且使其移速减少30%，持续4.85秒。\n女性正对：对其造成{30*,不可致伤}伤害，但使其移速增加20%，持续2.8秒。',
        canMoveWhileUsing: false,
        canUseInAir: true,
        cancelableSkill: ['跳跃键'],
        // cancelableAftercast: '', //FIXME
        forecast: 0.4,
        aftercast: 1,
        cooldownTiming: '释放后',
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 25,
          },
          {
            level: 2,
            description: '',
            cooldown: 10,
            detailedDescription: '',
          },
          {
            level: 3,
            description: '大幅增加生效范围。',
            cooldown: 10,
            detailedDescription: '生效范围提高至1100。',
          },
        ],
        canHitInPipe: false,
        videoUrl: 'https://nie.v.netease.com/nie/2021/0128/a9211df79cfb9d8e230ad83a90b97a0f.mp4',
      },
      {
        name: '牛仔鞭索',
        type: 'weapon1',
        description:
          '拖动技能选择面前135度范围内的一个方向，松开时甩出{套索}，若套中老鼠，对老鼠造成伤害和减速；再次点击按钮使塔拉位移向该老鼠位置。当塔拉手中抓有老鼠时，本技能改为可向任意方向扔出老鼠，老鼠碰到火箭将直接绑上，但[不减少引线时间](Lv.2被动和知识卡仍能触发)；飞行过程中的老鼠在碰到平台，墙壁，拳头盒子，火箭后停止飞行，然后获得短暂无敌和加速。',
        detailedDescription:
          '拖动技能选择面前135度范围内的一个方向，松开技能键时甩出{套索}，套索存在时间0.75秒，存在时间内最大飞行距离为1750，对套中的老鼠造成{30*,可致伤}伤害并减速20%；在使用技能后进入2.9秒技能读条（若未套中老鼠则提前结束读条），套中老鼠后可再次点击技能，塔拉将[以1850的速度位移向该老鼠位置](位移期间获得无法选中效果，位移时间最多4.9秒，超过时间将会被直接传送至老鼠旁边)。当塔拉用技能位移到老鼠旁边时或套中老鼠4.9秒后，解除[套索效果](包括老鼠受到的减速效果，以及塔拉与老鼠之间连接的套绳贴图效果)。当塔拉手中抓有老鼠时，本技能改为可向任意方向以2000速度扔出老鼠，期间老鼠无敌，碰到火箭将直接绑上，但[不减少引线时间](Lv.2被动和知识卡仍能触发)；飞行过程中的老鼠在碰到平台，墙壁，拳头盒子，火箭后停止飞行，获得无敌效果并加速20%，持续2.9秒;飞行过程中[受力不停止飞行](包括鞭炮爆炸，电风扇吹风，轮胎击飞等效果。虽然不停止飞行，但仍会受力并可能改变方向)。套索的捆绑效果不会被无敌，护盾，霸体、[机器鼠](不会破坏机器鼠)等效果抵消或免疫，但造成的伤害、减速、眩晕会被抵消或免疫。',
        canMoveWhileUsing: false,
        canUseInAir: true,
        cancelableSkill: ['跳跃键'],
        cancelableAftercast: '无后摇',
        forecast: 0.5,
        aftercast: 0,
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 12,
          },
          {
            level: 2,
            description: '套索命中敌方时，对其造成眩晕，并提高塔拉的移速。',
            cooldown: 12,
            detailedDescription:
              '套索命中敌方时，[对其造成2.9秒眩晕](本技能造成伤害与造成眩晕的时机不同，所以即便该老鼠因该次伤害而进入"铁血"状态，也仍会受到后续的眩晕影响)，并使塔拉的移速提高18.5%，持续5秒。',
          },
          {
            level: 3,
            description: '将老鼠投掷到火箭上时，恢复Hp并获得加速。',
            cooldown: 8,
            detailedDescription:
              '将老鼠投掷到火箭上时，获得5Hp/秒的恢复状态，且移速提高25%，持续10秒。',
          },
        ],
        canHitInPipe: false,
        cooldownTiming: '释放后',
        videoUrl: 'https://nie.v.netease.com/nie/2021/0128/e7bb5707361018eab342fdf2b832f510.mp4',
      },
      {
        name: '牛仔的礼物',
        type: 'weapon2',
        description:
          '向指定位置发射仙人球。同种仙人球之间会产生连线，被角色触碰后产生效果。不同种类仙人球的持续时间和最大连线距离不同。\n\n各仙人球效果如下：\n1. {爆炸仙人球}：连线被碰触后爆炸消失，同时使一定范围内的：敌方男性角色——被点燃，持续受到伤害并{暴露位置}（有内置CD）；塔拉——提高攻击增伤。\n2. {闪电仙人球}：连线被碰触后，若碰触者为：敌方男性角色——受到固定伤害，减速并降低救援速度；塔拉——移速增加，主动技能和爪刀的CD缩短，持续期间无法重复获得。\n3. {弹簧仙人球}：连线被敌方男性角色碰触后，将其{牵引}至连线中点，随后受到{眩晕}，过程期间{完全失重}；在{虚弱}时被牵引碰到{火箭}会直接绑上。',
        detailedDescription:
          '塔拉可通过外置轮盘切换仙人球种类（共3种，默认为“爆炸仙人球”）；拖动技能键选择以自身为中心半径约2200范围内的一个位置，松开时向该位置发射一个仙人球，点按技能键直接向原地发射仙人球。\n仙人球运动速度为2000；到达目标位置后，若一定范围内有未连线的同种仙人球，则[与其产生连线](有时会立刻连线，有时则有短暂延迟，具体成因暂不明确)并重置存在时间。连线可被任意角色触碰，但只会对敌方男性角色或塔拉产生效果。未连线的仙人球无法触碰。不同种类仙人球的持续时间和最大连线距离不同。仙人球从被发射时就开始计算存在时间。\n拖动技能键时，若预释放位置周围有可连线的同种仙人球，会有黄色虚线圆形UI进行提示。存在多个仙人球时，只会显示一个提示圈，且最终会[随机](可能存在确定的选取逻辑，待进一步测试。已知该逻辑不为单纯的“剩余持续时间”或“连线长度”)与其中一个仙人球连线，可能并非提示圈中的仙人球。\n\n各仙人球效果如下：\n1. {爆炸仙人球}：最大连线距离650，存在时间为12秒，连线被碰触后爆炸并提前消失，同时对以两仙人球连线为中轴、向两侧各延伸约500距离形成的矩形范围内的角色产生效果：敌方男性角色——被点燃，期间每秒受到{5*,不受来源影响,不可致伤}伤害并{暴露位置}，持续19.9秒（共计造成19次伤害；被点燃时同步获得49.9秒“点燃免疫”状态，期间不会再次被点燃）；塔拉——攻击增伤提高20，持续11.9秒。\n2. {闪电仙人球}：最大连线距离1200，存在时间为10秒，连线被碰触后，对碰触者产生影响：敌方男性角色——受到{10*,固定,不可致伤}伤害，随后移速降低10%，[救援队友速度降低25%](即救援队友所需时间延长33%，由0.96秒提高至1.27秒)，持续5秒；塔拉——移速提高21.5%，并使主动技能CD缩短至原先的40%，[爪刀CD更改](同类状态只能生效一个，因此该状态会被“变身饮料”效果覆盖)为2秒(未命中)/2.5秒(命中)，持续12秒（获得该状态时不会影响已处于CD中的主动技能/爪刀的当次CD，持续期间再次触碰连线不重置持续时间）。\n3. {弹簧仙人球}：最大连线距离2000，存在时间为16秒，连线被方男性角色碰触后，将其以约1300/秒的速度{牵引}向连线中点，到达目标位置或碰触部分平台后再对其造成0.9秒{眩晕}（被牵引时同步获得8.5秒“免疫弹簧”状态，期间不会再次被弹簧仙人球牵引；牵引及眩晕过程期间{完全失重}），牵引过程中若该角色处于{虚弱}状态，则在碰到{火箭}时会被[直接绑上](正常触发绑火箭-10秒、自身2级被动、熊熊燃烧等效果)。该仙人球对塔拉无效果。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['道具键'],
        cancelableAftercast: ['道具键'],
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 12,
            charges: 6,
          },
          {
            level: 2,
            description: '',
            cooldown: 8,
            charges: 6,
          },
          {
            level: 3,
            description: '',
            cooldown: 8,
            charges: 10,
          },
        ],
        canHitInPipe: false,
        cooldownTiming: '释放时',
      },
      {
        name: '心思缜密',
        type: 'passive',
        skillLevels: [
          {
            level: 1,
            description: '根据场上男性角色的数量提高移速和Hp上限。',
            detailedDescription:
              '场上存在1/2/3/4+名男性角色时，自身移速提高8%/16%/24%/32%，Hp上限提高20/25/30/35。',
          },
          {
            level: 2,
            description:
              '永久[扩大视野范围1.8倍](覆盖其他远视效果)；[将老鼠绑上火箭](包括用套索丢上火箭的情况)使燃烧倒计时立刻减少3.5秒。',
            detailedDescription:
              '永久[扩大视野范围1.8倍](覆盖其他远视效果)；[将老鼠绑上火箭](包括用套索丢上火箭的情况)使燃烧倒计时立刻减少3.5秒。',
          },
          {
            level: 3,
            description: '攻击男性角色将使自己获得{霸体}和Hp恢复状态。',
            detailedDescription:
              '[攻击男性角色](包括使用爪刀/道具/技能命中敌方男性角色的情况（爆炸仙人球的持续伤害除外）；不包括命中处于护盾/虚弱等状态下的角色的情况)将使自己获得{霸体}（会免疫控制、伤害和虚弱）和15Hp/秒的恢复状态，持续4.75秒。',
          },
        ],
        description: '',
      },
    ],
  },
  /* ----------------------------------- 剑客汤姆 ----------------------------------- */
  剑客汤姆: {
    description: '拥有超群剑术的大师剑客汤姆，是法国万千少女心中的偶像。',
    aliases: ['剑汤', '浅唱'],
    EnglishName: 'Musketeer Tom',
    catPositioningTags: [
      {
        level: 4,
        tagName: '进攻',
        description: '{主动技能}以及{3级被动}可打出高额伤害。',
        additionalDescription: '',
      },
      {
        level: 4,
        tagName: '防守',
        description: '[武器技能](尤其是二武)拥有极强的守火箭能力。',
        additionalDescription: '二武连无敌也能卷走，克制大多数救人位。',
      },
      {
        level: 4,
        tagName: '速通',
        description: '猫方第一的放飞速度。',
        additionalDescription: '',
      },
      {
        level: 2,
        tagName: '翻盘',
        description: '后期{3级被动}刷新{主动技能}拥有极高的上限，可能成为翻盘的点。',
        additionalDescription: '',
      },
      {
        level: 2,
        tagName: '后期',
        description: '后期3级{骑士之剑}拥有极高的上限',
        additionalDescription: '需要熟练度',
      },
    ],
    skillAllocations: [
      {
        id: '剑盾',
        pattern: '101001222',
        weaponType: 'weapon1',
        description: '',
        additionaldescription: '',
      },
      {
        id: '剑舞',
        pattern: '101300133',
        weaponType: 'weapon2',
        description: '',
        additionaldescription: '',
      },
      {
        id: '优先旋刃',
        pattern: '103100331',
        weaponType: 'weapon1',
        description: '',
      },
    ],
    knowledgeCardGroups: [
      {
        id: '常规配卡',
        groups: [
          {
            cards: [
              'S-乘胜追击',
              'S-击晕',
              [
                CardGroupType.Or,
                'A-熊熊燃烧',
                [CardGroupType.And, 'A-加大火力', 'C-猫是液体'],
                [CardGroupType.And, 'A-穷追猛打', 'C-猫是液体'],
                [CardGroupType.And, 'B-皮糙肉厚', 'C-猫是液体'],
              ],
            ],
            description:
              '不同程度舍弃放飞速度以提升其他方面性能，管道重要的地图可以考虑使用{加大火力}和{猫是液体}组合，以此类推，需要更好的前期节奏使用{穷追猛打}，敌方伤害高可以使用{皮糙肉厚}，如有21点知识量且管道不重要可以将{猫是液体}替换为其他3费知识卡（如{攻其不备}）',
          },
        ],
        description: '',
        defaultFolded: false,
        detailedDescription:
          '776是剑客汤姆的底层逻辑，在此基础上舍弃其中一张卡来衍生出不同适用场景的卡组，一般会优先考虑舍弃{熊熊燃烧}来携带其他功能的卡',
      },
      {
        id: '舍弃{击晕} **新手慎用**',
        groups: [
          {
            cards: [
              'S-乘胜追击',
              'A-穷追猛打',
              'B-皮糙肉厚',
              [CardGroupType.Or, 'A-熊熊燃烧', [CardGroupType.And, 'A-加大火力', 'C-猫是液体']],
            ],
            description:
              '无{击晕}流派的主流配卡，如果没有21点知识量又要想要携带{猫是液体}的话，可以从除了{乘胜追击}以外的卡舍弃其中一张，不建议舍弃{乘胜追击}，没有{击晕}的情况下维持较高的移动速度对于控制与攻击目标之间的距离尤为重要',
          },
        ],
        description: '无击晕，新手勿用',
        defaultFolded: true,
        detailedDescription:
          '随着游戏不断地更新，剑客汤姆在对战中越发吃力，部分玩家为了弥补角色短板而舍弃{击晕}，虽然最开始引起了许多争议，但不得不承认这确实是一种将上下限拉得更开的行为，有自信能打出更高的上限的话，无{击晕}卡组也是不二之选',
      },
      {
        id: '舍弃{乘胜追击}',
        groups: [
          {
            cards: [
              'S-击晕',
              [
                CardGroupType.Or,
                [CardGroupType.And, 'A-熊熊燃烧', 'A-穷追猛打', 'B-皮糙肉厚'],
                [CardGroupType.And, 'A-熊熊燃烧', 'B-皮糙肉厚', 'C-猫是液体'],
                [CardGroupType.And, 'A-加大火力', 'A-穷追猛打', 'B-皮糙肉厚', 'C-猫是液体'],
              ],
            ],
            description: '没有{乘胜追击}会更怕拉扯',
          },
        ],
        description: '常用，但无乘胜，怕拉扯',
        defaultFolded: true,
        detailedDescription:
          '一般对局通常不会舍弃{乘胜追击}，比起操作更重思路，某些特定场景可能会更好用',
      },
    ],
    specialSkills: [
      {
        name: '绝地反击',
        description: '弥补缺霸体的短板。',
      },
      {
        name: '急速翻滚',
        description: '配合技能打出更多连招',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '骑士连斩',
        type: 'active',
        aliases: ['冲刺'],
        description:
          '向前冲刺，期间无敌，若命中敌方将造成少量伤害、大幅降低其移速和跳跃高度，且可在短时间内使用二段技能[挑飞](无视护盾和部分无敌效果)；若挑飞老鼠，可使用三段技能追踪到老鼠位置进行[连斩](无视护盾、霸体和无敌效果)，使老鼠减少Hp且无法移动，但可以使用技能和交互。快速点击技能键可加速连斩。被连斩的老鼠被绑上火箭时，引线将额外减少10s。',
        detailedDescription:
          '向前冲刺2s，期间无敌并击飞包括老鼠夹在内的多数道具(非投掷)、移速提升75%，若命中敌方将造成{10*,可致伤}伤害、使其移速降低25%，跳跃高度降低50%，持续3s。冲刺时遇到正常、虚弱、护盾、霸体和[部分无敌效果](罗宾汉降落伞、剑杰格挡、剑菲冲刺、冰冻保鲜特技、变大)的老鼠和小黄鸭均可解锁二段技能挑飞，否则技能进入CD。使用{绝地反击(特技)}和{急速翻滚（猫特技）}第一段将终止冲刺并使技能进入CD。解锁后可在6s内使用二段技能向上[挑飞](前摇0.35s，可用道具键、其他技能键取消释放；无视护盾和除罗宾汉杰瑞的降落伞、剑客泰菲的冲刺、变大外的其他无敌效果，但无法挑飞霸体老鼠)脚下的老鼠，对老鼠造成1.9s眩晕并击飞1s。若挑飞老鼠，可在6s内使用三段技能[追踪到老鼠位置](以2000速度飞向敌方，飞行最大时间0.6s，若发生以下情形将不会释放连斩：超过最大飞行时间，被打断，被墙体、拳头盒子、嫦娥阻挡，老鼠在自己下方（泰菲家族由于模型小，若与剑汤站在同一水平面则无法连斩）)进行[连斩](无视护盾、霸体和无敌效果；期间只会受到天使泰菲反伤和可击中管道中的角色的技能伤害)。连斩持续3.1秒，会使[范围内的老鼠](不包括手中的老鼠)浮空4.2秒、每0.55秒受到{10*,不受目标影响,无视护盾,不可致伤}伤害，总共5次。连斩期间老鼠无法移动，但可以使用技能和交互。无法打爆机器鼠。[快速点击可加速连斩](每次点击使连斩持续时间缩短0.5s，同时老鼠浮空时间缩短0.5s，并且总共至多额外造成两次伤害)。连斩后摇0.8s，可用道具键取消。连斩造成两次伤害后会使老鼠受到[威慑效果](绑上火箭后消失)，被绑上火箭时，引线将额外减少10s。挑飞和连斩[在空中释放](不是跳放)将直接进入CD。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: '无前摇',
        forecast: 0,
        aftercast: 0,
        cancelableAftercast: '无后摇',
        cooldownTiming: '释放后',
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 28,
          },
          {
            level: 2,
            description: '连斩后一段时间内极大提高绑火箭速度。',
            cooldown: 18,
            detailedDescription: '连斩后绑火箭速度提升500%（只需0.29s绑火箭），持续20s。',
          },
          {
            level: 3,
            description: '增加连斩的伤害。',
            detailedDescription:
              '每段连斩改为造成{13*,不受目标影响,无视护盾,不可致伤}伤害（慢斩总伤害提高至65，快斩总伤害提高至91）。',
            cooldown: 18,
          },
        ],

        canHitInPipe: false,

        cueRange: '随距离远近变化',
      },
      {
        name: '剑盾防御',
        type: 'weapon1',
        description:
          '举起剑，扩大视野并阻挡面朝方向的道具攻击。再次点击技能，可反弹前方飞行中的道具。跳跃和落下将取消防御状态。使用该技能可以打断骑士连斩。',
        detailedDescription:
          '举起剑，7.9s内[视野扩大至原来的2倍](但移除其他远视效果)，阻挡面朝方向的[道具](包括许多技能投掷物，如泰菲的{火箭炮}、{感应雷})攻击，护盾被命中时技能键会闪烁。再次点击技能，可反弹前方250~750范围内飞行中的道具，无前摇，后摇0.9s，可用道具键取消。跳跃、落下、使用爪刀、释放骑士连斩将取消防御状态。若防御期间没有阻挡或反弹任何道具，则在取消时[返还一半CD](实际为CD缩短至10s/6s)。\n防御期间可阻挡且可以推动老鼠(无视无敌或护盾)以及一些场景物（无法推动果盘），还可以阻挡并触发一些鼠方的技能（如泰菲的地雷、魔术师的卡牌等），并使得一些道具受到挤压。\n使用该技能可以打断骑士连斩。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: '无前摇',
        cancelableAftercast: ['道具键*', '道具键'],
        forecast: 0,
        aftercast: 0.9,
        skillLevels: [
          {
            level: 1,
            description: '防御期间，移速降低30%。',
            cooldown: 20,
          },
          {
            level: 2,
            description: '防御期间不再减速。',
            cooldown: 12,
          },
          {
            level: 3,
            description: '剑盾防御无时间限制。',
            detailedDescription: '[剑盾防御无时间限制](实际为持续时间延长至16m30s)。',
            cooldown: 12,
          },
        ],
        cooldownTiming: '释放后',

        aliases: [],
      },
      {
        name: '旋刃剑舞',
        type: 'weapon2',
        description:
          '点击技能，释放三段剑舞。一段旋刃突击，旋转着向前突进，并带走[碰到的敌方](无视敌方任何状态)；二段剑刃重击，对附近的敌方造成短暂眩晕；三段剑舞劈砍，对劈砍位置周围的敌方造成伤害、击退和眩晕，命中时将减少骑士连斩的CD。每段分别可与骑士连斩相互衔接释放。',
        detailedDescription:
          '点击技能，释放三段剑舞。一段旋刃突击，前摇0.3s，旋转着向前上方突进，并带走[碰到的敌方](无视敌方任何状态)，可与{急速翻滚(猫特技）}配合；6s内可释放第二段剑刃重击（无视敌方任何状态都可触发连斩），前摇0.1s，后摇0.6s，可用道具键取消，对附近的敌方造成眩晕0.5s；6s内可释放第三段剑舞劈砍，对劈砍位置[附近](范围较小)的敌方造成{50*,不可致伤}伤害、击退和眩晕（劈砍时若不在平台或地面将不会造成效果），命中时将减少8s骑士连斩CD。技能前摇和释放期间无霸体，若[被打断](包括碎片、夹子、眩晕、其他技能键、道具、特技、爪刀等)将直接进入技能CD。\n每段分别可与骑士连斩相互衔接释放：任意技能某段命中可触发两个技能下一段；连招最后使用的技能将进入CD。',

        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 20,
          },
          {
            level: 2,
            description: '一段和三段攻击额外造成短暂减速；提高二段造成的眩晕时间',
            cooldown: 20,
            detailedDescription:
              '一段和三段攻击额外造成15%减速，持续3.5s；二段造成的眩晕时间延长至0.8s。一段突进时将跃起更高的高度。',
          },
          {
            level: 3,
            description: '释放第三段将提高移速一段时间。',
            cooldown: 12,
            detailedDescription: '释放第三段将获得12%加速，持续3.5s。',
          },
        ],

        parts: [
          {
            forecast: 0.3,
            canUseInAir: true,
            cooldownTiming: '释放后',
            cancelableSkill: ['其他技能键', '道具键'],
            canMoveWhileUsing: false,
            cancelableAftercast: ['道具键', '其他技能键'],
          },
        ],
      },
      {
        name: '骑士之剑',
        type: 'passive',
        skillLevels: [
          {
            level: 1,
            description: '爪刀带有剑气，剑气命中的敌方将受到少量伤害和短暂眩晕；剑气不视作爪刀。',
            detailedDescription:
              '爪刀会在距自身前方360~485的范围内产生“剑气”，被剑气命中的敌方将受到{30*,可致伤}伤害和1.4秒{眩晕}；剑气不会命中[已被当次常规爪击区域造成伤害的目标](若当次爪刀被“护盾”等状态抵挡，则剑气仍可命中目标，可借助该特质达到一刀击破一层护盾+造成一次伤害的效果，该技巧被称为“破盾刀”)；剑气不视作爪刀，命中敌方不会视作爪刀命中，也无法触发爪刀相关知识卡和特技；爪刀范围增大时，剑气位置不变。',
          },
          {
            level: 2,
            description: '剑气命中后，一段时间内移速增加、免疫碎片且不受减速影响。',
            detailedDescription:
              '剑气[命中敌方](注意：剑气不会命中“已被当次常规爪击造成伤害的目标”)且造成控制时，移速增加20%、免疫碎片且[不受减速影响](仍会正常受到减速相关状态，但免疫其中降低移速的效果)，持续9.9秒。',
          },
          {
            level: 3,
            description: '剑气命中时，重置{主动技能}CD。',
            detailedDescription:
              '剑气[命中敌方](注意：剑气不会命中“已被当次常规爪击造成伤害的目标”)且造成控制时，{主动技能}的CD缩短30秒。剑气攻击侦探泰菲分身等也能触发缩短CD',
          },
        ],
      },
    ],

    counterTags: ['怕拉扯'],
    characterRelationOverrides: {
      国王杰瑞: {
        kind: 'counters',
        tags: ['控制'],
        isMinor: false,
        description:
          '剑客汤姆的二武器可以直接卷走有护盾状态的国王杰瑞，使国王杰瑞救援能力大幅降低。',
      },
    },
  },

  /* ----------------------------------- 库博 ----------------------------------- */
  库博: {
    description:
      '天空列车站的站长，拥有能够看穿他人内心的力量。他博学多才，善于思考，同时也是知识的化身。',
    EnglishName: 'Cooper',
    catPositioningTags: [
      {
        tagName: '追击',
        level: 4,
        description: '库博在天堂能看到所有老鼠的位置。可以偷袭，也可以追击自保不强的老鼠。',
        additionalDescription:
          '传送点和猫开局时在各房间的出生点相同，熟记它们的具体位置是追击的关键。',
      },
      {
        tagName: '翻盘',
        level: 2,
        description:
          '库博能利用天堂强制放飞老鼠，或是快速位移将老鼠绑到难以救援的角落，挽回不利局势。',
        additionalDescription: '',
      },
      {
        tagName: '速通',
        level: 2,
        description: '在大图，库博能利用天堂将老鼠绑得非常远，让鼠方疲于奔命。',
        additionalDescription: '',
      },
    ],
    skillAllocations: [
      {
        id: '常规加点',
        pattern: '1001[01]222',
        weaponType: 'weapon1',
        description:
          '{1级主动}和{2级被动}是库博机动性的核心组成部分；{3级被动}的高额恢复与{3级主动}的减伤均能极大提高库博的生存能力。残血时先点{3级被动}；满血先点{3级主动}。',
        additionaldescription: '',
      },
      {
        id: '优先2级主动',
        pattern: '101002221',
        weaponType: 'weapon1',
        description:
          '{3级被动}的高额回复能够给库博带来不错的生存能力，所以优先点出；{3级被动}和{2级主动}能够给库博带来不错的伤害加成，对主动需求较高优先点出{2级主动}，对交互速度和更快的移速需求较高则优先点出{2级被动}。',
      },
    ],
    knowledgeCardGroups: [
      {
        id: '蓄势一击',
        description: '以乘胜+蓄势为核心，以天堂火箭为主要淘汰手段。',
        groups: [
          {
            cards: [
              'S-乘胜追击',
              'S-蓄势一击',
              'S-知识渊博',
              [CardGroupType.Or, 'C-猫是液体', 'C-狡诈'],
            ],
            description:
              '以{乘胜追击}{蓄势一击}为核心，利用提供的高移速和高攻击力快速击倒老鼠，绑上天堂火箭巩固优势。不需要{猫是液体}时可换为{狡诈}。',
          },
          {
            cards: [
              'S-乘胜追击',
              'S-蓄势一击',
              [
                CardGroupType.Or,
                [CardGroupType.And, 'A-穷追猛打', 'B-皮糙肉厚'],
                [CardGroupType.And, 'B-恐吓', 'B-皮糙肉厚'],
                [CardGroupType.And, 'A-穷追猛打', 'C-猫是液体', 'C-狡诈'],
              ],
            ],
            description:
              '卡组1：{穷追猛打}便于快速展开第一波节奏，{皮糙肉厚}用于提高自身的身板。卡组2为携带{恐吓}时的变种，拖老鼠奶酪进度来放飞天堂火箭上的老鼠。卡组3为携带{猫是液体}时的变种，适用于管道图。',
          },
        ],
        defaultFolded: false,
      },
      {
        id: '击晕',
        description: '以击晕为核心，{乘胜追击}提高机动性，以天堂火箭为主要淘汰手段。',
        groups: [
          {
            cards: [
              'S-击晕',
              'S-乘胜追击',
              [
                CardGroupType.Or,
                'S-知识渊博',
                [CardGroupType.And, 'A-穷追猛打', 'C-猫是液体'],
                [CardGroupType.And, 'A-穷追猛打', 'B-捕鼠夹'],
              ],
            ],
            description:
              '卡组1为目前较为通用的卡组，{知识渊博}能让库博更早进入强势期。卡组2为较老的卡组，前期更方便找节奏，适用于一些管道图。卡组3为携带{捕鼠夹}时的变种。在天堂口放夹老鼠几乎必踩，{捕鼠夹}能够增加老鼠挣脱的时间拖延换天堂火箭的节奏。',
          },
        ],
        defaultFolded: false,
      },
    ],
    specialSkills: [
      {
        name: '绝地反击',
        description: '弥补缺霸体的短板。',
      },
      {
        name: '蓄力重击',
        description: '搭配击晕或捕鼠夹使用，补充伤害。',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '虚幻梦影',
        type: 'active',
        aliases: ['天梯'],
        description:
          '使用时获得加速和间歇性隐身，但靠近老鼠时，对方头顶会有感叹号提示；再次使用进入天堂并留下{天空扶梯}（最多存在2个）。库博在天堂中持有强霸体，可在天堂内的{天空扶梯}获知所有老鼠的位置，并任意选择房间传送；老鼠则可通过其传送到随机洞口。天堂内有2个{天堂火箭}，能绑上老鼠的虚影，[拥有强制放飞机制](270秒倒计时，结束时直接淘汰对应老鼠)。虚影被救援时，改为绑上救援者的虚影，救援所需时间较长，救援位置较普通火箭[偏下](如果火箭下有捕鼠夹，会导致踩夹)。已被绑上天堂火箭的老鼠无法进行天堂火箭救援。在对应老鼠被绑上地面火箭或进入墙缝期后，倒计时速度会加快。',
        detailedDescription:
          '本技能分两段：\n第一段：在1.2秒前摇后，获得持续30秒的以下状态：加速7.5%；[每隔7秒获得3.5秒的隐身效果](技能释放时立刻进入隐身，隐身结束3.5秒后会再次获得；能被主动技能隐身的侦探泰菲看到；会触发遥控器召唤的机器鼠爆炸；无法被玛丽和表演者杰瑞的主动技能消除)；隐身期间在自身3秒前的位置生成[阴影](即角色脚下的影子，无效果。阴影能被其他人看到)；靠近老鼠1000范围内时，对方头顶会有感叹号提示。本段技能进入前摇后，不会因进入{禁用技能}状态而释放失败。技能释放完毕进入状态时使技能同步进入读条，再次点击技能释放第二段。\n第二段：[立刻使技能进入CD](即前摇前立刻使技能进入CD，被打断不返还)。在1.2秒前摇后，传送到天堂，并在自身原位置生成{天空扶梯}（最多存在2个，达到上限则销毁最早生成的1个）。所有角色都可以[与天梯交互并传送到天堂](该交互优先级极低)。\n“天堂”：位于常规地图外的特殊房间，通常只能经由天梯进出。库博在天堂内持有[强霸体](不免疫强制位移和变身，如仙女鼠八星、莱恩线条猫、尼宝钩子、恶魔传送门、霜月袋子吞食及拉袋子；无特效；获得霸体有一瞬间的延迟，如果进入天堂的瞬间踩中夹子则会被夹住，通常由于在入口处插叉子再在其上放夹子导致)，但无法释放主动技能。天堂入口处有一个特殊天梯，猫咪与其交互可[打开传送面板](显示所有老鼠的位置，可任意选择房间传送；该交互不打断移动)；老鼠与其交互将被传送到随机洞口。天堂内默认生成[2个蛋糕](位于入口处及右侧中部平台处)，2个天堂火箭，[1瓶神秘药水](在以下4处位置中的随机1处生成：1.天堂左侧地板；2.天堂右侧地板——被云层挡住，需走近才能发现；3.天堂右侧中部平台——几乎被列车站标签挡住，需仔细观察；4.天堂右侧顶端平台——可借助右数第2节围栏顶部的平台进行跳跃)。\n{天堂火箭}：放飞倒计时固定为270秒，绑上老鼠时改为绑上对应虚影，老鼠本体会传送到随机洞口；虚影被救援时，改为绑上救援者的虚影；[救援天堂火箭](读条显示为“破坏火箭”)的所需时间固定并且较长，救援位置较普通火箭[偏下](救援时站在地面；如果火箭下有捕鼠夹，会导致踩夹)。已被绑上天堂火箭的老鼠无法进行天堂火箭救援。兔子先生无法对天堂火箭下达救援指令。倒计时结束时，[直接淘汰虚影对应的老鼠](钻入机器鼠中的老鼠也会被放飞；钻入盔甲人或乾坤袋中的老鼠暂时无法被放飞；表演者杰瑞Lv.3被动只在同时也被绑在地面火箭时才触发；天使祝福无法祝福虚影，也无法复活因天堂火箭而被放飞的老鼠)。天堂火箭当虚影对应老鼠被绑上地面火箭时，[地面火箭倒计时停止](倒计时速度归零；仍会因老鼠被绑上火箭而减少引线时间，此时火箭引线时间降为0时也不会起飞；会因挣扎、鼓舞Lv.3等效果而增加读秒)，天堂火箭倒计时速度大幅提高；进入墙缝期后，天堂火箭倒计时速度提高到原先的2倍；若二者同时触发则取最高值。天堂火箭不受[其他绝大部分机制](会受到鼓舞Lv.3的影响（增加读秒的效果对本体和虚影分别计算，可重复计算，即同时鼓舞虚影和本体则-20秒）；除此之外不受绑火箭或火箭燃烧速度变化的影响，包括自身被动技能Lv.2，知识卡-{震慑}/{加大火力}/{熊熊燃烧}，技能-炸药桶/爱之花洒/友情庇护/兔子大表哥/侠义相助/Lv.3沙包拳头/风格骤变Lv.3/共鸣Lv.2/滑步踢/乾坤袋/蓝图/梦中乐园的影响)影响，但会影响{穷追猛打}(绑上天堂火箭时，穷追猛打效果立刻结束)。',
        canMoveWhileUsing: false,
        canUseInAir: true,
        cancelableSkill: ['道具键'],
        cancelableAftercast: '无后摇',
        cooldownTiming: '释放后',
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 30,
          },
          {
            level: 2,
            description: '技能期间获得额外的攻击增伤。',
            cooldown: 25,
            detailedDescription: '第一段技能的状态持续期间，额外获得攻击增伤。',
          },
          {
            level: 3,
            description: '技能期间获得减伤。',
            detailedDescription: '第一段技能的状态持续期间，额外获得固定25减伤。',
            cooldown: 25,
          },
        ],
        cueRange: '全图可见',
        forecast: 1.2,
        aftercast: 0,
      },
      {
        name: '白日梦',
        type: 'weapon1',
        description:
          '在由不同道具组成的愿望中选定并获得1个道具，然后从愿望里去除它。愿望中没有道具时使用技能会失败，需前往天堂补充新愿望。',
        detailedDescription:
          '本技能分两段：\n第一段：头顶前上方浮现气泡框，显示愿望中的1个道具，每秒[按顺序切换](每次使用技能时的道具顺序固定，但下次使用前会被打乱)至下个道具；同时技能进入读条，再次点击或读条结束时释放第二段。\n第二段：立刻获得气泡框中的道具，并在当组愿望中去除1个该道具。\n“愿望”：每次加点时立刻生成或刷新一组愿望。每次进入天堂时，若愿望中没有道具，则生成一组愿望。愿望中没有道具时[使用技能会失败](提示“愿望储量不足，回到天堂将自动补给”，不进入CD)。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: '无前摇',
        cancelableAftercast: '无后摇',
        skillLevels: [
          {
            level: 1,
            description: '每组愿望由随机3个不重复道具组成。',
            cooldown: 12,
            detailedDescription:
              '每组愿望由{灰花瓶}、{蓝花瓶}、{小鞭炮}、{鞭炮束}、{玩具枪}、{遥控器}、{老鼠夹}中的随机3个不重复道具组成，各道具生成概率权重相同。',
          },
          {
            level: 2,
            description: '每组愿望改为4个道具，其中必然包含1个{苍蝇拍}。',
            detailedDescription: '每组愿望固定生成1个{苍蝇拍}，随后抽取其它道具，总共生成4个道具。',
            cooldown: 12,
          },
          {
            level: 3,
            description:
              '每组愿望改为5个道具，其中必然包含1个{苍蝇拍}与1瓶{神秘饮料}，且有概率出现{金锤子}（全局限3把）与额外的{苍蝇拍}。',
            cooldown: 8,
            detailedDescription:
              '每组愿望固定生成1个{苍蝇拍}与1瓶{神秘饮料}，随后在原有7种道具与{苍蝇拍}（可与原苍蝇拍重复）、{金锤子}（每局至多3把）中随机抽取3个不重复道具，总共生成5个道具。\n除金锤子外的8种道具生成概率权重相同，金锤子的权重约为其它单一道具的1/3，且局内累计通过该技能获得3把金锤子后权重降至0。',
          },
        ],
        cooldownTiming: '释放后',
        cueRange: '全图可见',
        forecast: 0,
        aftercast: 0,
      },
      {
        name: '身体素质',
        type: 'passive',
        skillLevels: [
          {
            level: 1,
            description: '爪刀范围提高。',
            detailedDescription:
              '[爪刀范围提高至约253](使用了他人数据。目前爪刀范围测试方法较老，有一定误差，仅供参考)。',
          },
          {
            level: 2,
            description: '移速和绑火箭速度提高。',
            detailedDescription: '移速提高20%，绑火箭速度提高80%。',
          },
          {
            level: 3,
            description: '攻击力和恢复速度提高。',
            detailedDescription: '额外获得15攻击力，每秒额外恢复20Hp。',
          },
        ],
      },
    ],
  },

  /* ----------------------------------- 凯特 ----------------------------------- */
  凯特: {
    description:
      '她是博学多才的都市美少女，冷静知性，是智慧与美貌并存的化身。她是校园中靓丽的风景线，也是学生眼中博学多识的师长。拥有无限魅力她，其爱慕者多如过江之鲫。',
    EnglishName: 'Kate',
    catPositioningTags: [
      {
        tagName: '进攻',
        level: 4,
        description: '主动被动武器技能都是伤害性技能，在对局中可造成大量伤害。',
        additionalDescription:
          '{主动技能}可以对一条直线内的敌人造成伤害；{武器技能}可以单独造成伤害或者夹住老鼠，也可以配合{主动技能}造成多段伤害；{1级被动}可以对老鼠造成更多伤害。',
      },
      {
        tagName: '打架',
        level: 4,
        description: '{2级被动}可以减少被控时间；{主动技能}为范围伤害，打架时命中率高。',
        additionalDescription: '{3级被动}命中破绽可减少技能CD，进一步提高打架优势。',
      },
      {
        tagName: '翻盘',
        level: 2,
        description: '在墙缝期混战中{主动技能}在小范围内的命中率高，更大概率造成多倒。',
        additionalDescription: '',
      },
    ],
    skillAllocations: [
      {
        id: '常规加点',
        pattern: '100112022',
        weaponType: 'weapon1',
        description: '常规加点。',
      },
      {
        id: '脆血加点',
        pattern: '100211022',
        weaponType: 'weapon1',
        description: '适合应对血量低的老鼠。',
      },
    ],
    knowledgeCardGroups: [
      {
        cards: [
          'S-乘胜追击',
          'A-熊熊燃烧',
          'A-穷追猛打',
          [
            CardGroupType.Or,
            'B-皮糙肉厚',
            'A-加大火力',
            [CardGroupType.And, 'C-猫是液体', 'C-狡诈'],
          ],
        ],
        description:
          '携带{皮糙肉厚}的卡组为常规卡组，面对剑杰等高伤老鼠或管道不重要时使用。{加大火力}适用鼠方打架能力较弱和无管道图。{猫是液体}+{狡诈}适合打管道图或者打架能力不高的队伍。',
      },
      {
        cards: ['S-乾坤一掷', 'A-熊熊燃烧', 'A-穷追猛打', 'B-皮糙肉厚'],
        description: '20点卡组，乾坤一掷提供常驻移速与增伤，提高上限。',
      },
    ],
    specialSkills: [
      {
        name: '绝地反击',
        description: '弥补缺霸体的短板。',
      },
      {
        name: '全垒打',
        description: '两个技能都能享受攻击力加成，大幅提高伤害。',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '追求者出击',
        type: 'active',
        aliases: ['舔狗'],
        description:
          '召唤{追求者}从远处冲至面前，对触碰的敌方造成伤害；随后可使追求者向指定方向再度出击。\n当{百科全书}在凯特附近闭合时，追求者会快速冲向书籍将其捡起并送还凯特。',
        detailedDescription:
          '从远处召唤{追求者}冲至面前距离200的位置，[随后](当凯特本身位置不变时，追求者将在后摇结束后0.2秒停下)停下并原地待命。追求者的出击速度为2000/秒，被召唤后可存在15秒，运动期间会对触碰的敌方造成[一定伤害](与技能等级相关)，待命期间则不造成伤害。\n追求者被召唤后，技能同步进入15秒读条，但初始禁用，在追求者结束首次冲刺0.63秒后解禁。释放二段技能将使追求者向[指定方向](点按技能键为凯特面朝方向，拖动技能键则为指向方向)再度出击，直至飞出场外（该操作有0.35秒前摇与0.35秒后摇，均可被道具键取消）。\n当场上存在待命状态的追求者时，若{百科全书}闭合时与凯特距离小于1650，则追求者会冲向书籍、将其捡起并回到凯特身边，此时凯特可通过交互键拾取书籍。若被追求者拾取的书籍上有老鼠，则追求者在消失/因二段技能出击时会放下该老鼠（该老鼠会直接解除被书籍夹住状态）。\n追求者在非待命状态下无法执行主动出击指令（包括拾取书籍/二段技能出击）。\n{追求者}可以被{滑步踢}、{勇往直前}等技能或{小鞭炮}、{大鞭炮}的爆炸等效果击飞，若放任不管将径直飞出场外，可通过执行主动出击指令来中断该移动。',
        canMoveWhileUsing: false,
        canUseInAir: false,
        cancelableSkill: ['道具键'],
        cancelableAftercast: ['道具键'],
        cooldownTiming: '释放后',
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 18,
            detailedDescription: '追求者的伤害为{30*,可致伤}。',
          },
          {
            level: 2,
            description:
              '[无任何效果](游戏内原文为“追求者的速度更快”，但实测速度并未发现显著变化)。',
            cooldown: 18,
          },
          {
            level: 3,
            description: '追求者会造成更高伤害和额外的{爆炸}眩晕。',
            detailedDescription: '追求者改为对命中目标造成{50*,可致伤}伤害和2秒{爆炸}眩晕。',
            cooldown: 18,
          },
        ],
        canHitInPipe: false,
        cueRange: '本房间可见',
        videoUrl: 'https://b23.tv/uBonj7M',
      },
      {
        name: '知识即力量',
        type: 'weapon1',
        description:
          '投掷{百科全书}，命中时造成伤害；落地后书籍会打开，一段时间后或再次施放技能会让书籍闭合，造成伤害并将老鼠夹住。书籍闭合后存在一定时间，凯特可以通过交互键捡起书籍，返还部分CD、回复一定Hp、提高绑火箭和放置{老鼠夹}的速度、将被夹住的老鼠{直接抓起}在手中。\n当书籍在凯特附近闭合时，{追求者}会快速冲向书籍将其捡起并送还凯特。',
        detailedDescription:
          '向[指定方向](点按技能键为凯特面朝方向，拖动技能键则为指向方向)投掷{百科全书}。书籍以1500/秒的速度飞行，对直接命中的敌方造成{30*,可致伤}伤害；书籍碰触[其它物体](包括平台、地面、墙壁、角色等)后会打开，[一定时间](与技能等级相关)或施放二段技能后闭合，对位于上方的敌方老鼠造成{30*,可致伤}伤害并将老鼠夹住（夹住10秒后自动挣脱；也可通过手动挣扎12次来提前挣脱，大约需3.8秒）；书籍闭合后技能进入CD。书籍闭合后存在10秒。\n凯特可通过交互捡起闭合的书籍，随后减少本技能5秒CD、回复自身50Hp、使绑火箭及放置{老鼠夹}的[交互速度提高约100%](绑火箭时间1.73秒→0.87秒，放置鼠夹时间1.53秒→0.73秒)（持续14.9秒）、将被夹住的老鼠{直接抓起}在手中。（该交互动作不影响角色行动）\n当场上存在待命状态的{追求者}时，若书籍闭合时与凯特距离小于1650，则{追求者}会冲向书籍、将其捡起并回到凯特身边，此时凯特可通过交互键拾取书籍。若被追求者拾取的书籍上有老鼠，则追求者在消失/主动出击时会放下该老鼠（该老鼠会直接解除被书籍夹住状态）。\n二段技能初始禁用，在书籍完全展开（即在碰触其它物体的0.63秒后）解禁。\n本技能前摇期间可照常移动、跳跃，可被投掷道具或使用技能的前摇打断；后摇期间无法移动及释放技能，可以跳跃但不取消后摇，可用道具键取消后摇。\n\n书籍的命中老鼠逻辑与道具类似：碰触物体后再次碰撞敌方仍可造成伤害，只在自身完全静止后才会结束伤害判定。书籍无法触发{乾坤一掷}。\n书籍与{老鼠夹}不同，无法触发相关知识卡（包括{捕鼠夹}、{夹不住我}、{狡诈}等），其挣脱速度也不会受“挣脱老鼠夹速度”的影响。若老鼠因被书籍夹中而触发{铁血}效果，会立即挣脱书籍。若书籍闭合时有多只老鼠处于判定范围内，只会命中[角色编号](该编号可在头像栏查看)最小的一只。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['本技能键', '其他技能键'],
        cancelableAftercast: ['道具键'],
        skillLevels: [
          {
            level: 1,
            description: '',
            detailedDescription: '书籍完全展开5秒后会自动闭合。',
            cooldown: 20,
          },
          {
            level: 2,
            description: '',
            cooldown: 15,
          },
          {
            level: 3,
            description: '被书籍砸中会被添加3层“破绽”；书籍自动闭合的时间延后。',
            cooldown: 15,
            detailedDescription:
              '被书籍[直接砸中](即在书籍未碰触其它物体的情况下被率先砸中)的敌方会被添加3层“破绽”；书籍自动闭合的时间延后至10秒。（注：[老鼠挣脱所需时间不变](游戏内原文为“夹住老鼠的时间获得提升”，但老鼠挣脱所需时间实际上无变化)）',
          },
        ],
        aliases: ['书', '书籍'],
        canHitInPipe: false,
        cooldownTiming: '释放后',
        cueRange: '本房间可见',
        forecast: 0.3,
        aftercast: 0.2,
        videoUrl: 'https://b23.tv/uBonj7M',
      },
      {
        name: '骄傲的学霸',
        type: 'passive',
        description:
          '凯特能为敌方添加“破绽”状态，持续10秒，可叠加5层。对敌方造成伤害时，击破“破绽”造成额外伤害并获得额外经验。',
        detailedDescription:
          '凯特可通过本技能或{3级武器}为敌方添加“破绽”状态，持续10秒，可叠加5层（会在敌方头顶显示当前层数），重复获得刷新持续时间，达到上限后仍可继续获得。\n[学习本技能后](未学习本技能也可通过3级武器技能为敌方添加“破绽”，但无法将其击破)，由凯特对敌方造成伤害时，击破敌方全部“破绽”层数，每击破一层破绽就对其造成{6*}伤害并使凯特获得100经验。\n“破绽”不会对{虚弱}、{隐身(状态)}等状态下的敌方施加。',
        skillLevels: [
          {
            level: 1,
            description: '持续为附近敌方添加“破绽”状态。',
            detailedDescription:
              '以凯特为中心、半径约1750的圆形范围内，所有敌方[每1.8秒](游戏内原文为1.5秒，有误)获得一层“破绽”状态。',
          },
          {
            level: 2,
            description:
              '敌方使用技能、投掷道具、从火箭上救下队友时，会获得“破绽”，且使凯特增加移速、减少被控制时间（包括虚弱）、加快绑火箭速度。',
            detailedDescription:
              '1级被动生效范围内，未{隐身(状态)}的敌方使用技能、投掷道具、从火箭上救下队友时，会获得1层“破绽”，且使凯特移速增加19.5％、受到的眩晕等控制减少50%（对{猫虚弱}改为固定减少2秒）、[绑火箭速度提高92%](绑火箭时间1.73秒→0.9秒)，该加成持续7.9秒，重复获得可刷新持续时间。', //原：移速增加16.5%
          },
          {
            level: 3,
            description: '击破破绽会减少技能CD。',
            detailedDescription: '每击破一层破绽都会减少{主动技能}和{武器技能}2秒CD。',
          },
        ],
        videoUrl: 'https://b23.tv/uBonj7M',
      },
    ],
  },

  /* ----------------------------------- 苏蕊 ----------------------------------- */
  苏蕊: {
    aliases: ['苏三心'],
    counterTags: ['怕拉扯'],
    description:
      '苏蕊是最受欢迎的啦啦队队长，充满活力的她，脸上时时刻刻都洋溢着灿烂的笑容。她热爱生活，享受美食，认识她的猫和老鼠都会被她吸引，和她成为朋友。',
    specialClawKnifeCdHit: 8,
    specialClawKnifeCdUnhit: 4,
    EnglishName: 'Zuri',
    catPositioningTags: [
      {
        tagName: '进攻',
        level: 4,
        description: '律动时间提供增伤和更大的爪刀范围，瑜伽球提供了强力的控制。',
        additionalDescription: '',
      },
      {
        tagName: '速通',
        level: 4,
        description: '律动时间使多个老鼠跟随提供了在前期杀穿老鼠的可能。',
        additionalDescription: '',
      },
      {
        tagName: '翻盘',
        level: 2,
        description: '律动时间使多个老鼠跟随提供了一定的翻盘手段。',
        additionalDescription: '',
      },
    ],
    skillAllocations: [
      {
        id: '常规加点',
        pattern: '12000122-1',
        weaponType: 'weapon1',
        description: '',
        additionaldescription: '',
      },
    ],
    knowledgeCardGroups: [
      {
        id: '蓄势一击',
        description: '{蓄势一击}使苏蕊通过球接爪刀可以轻松打死124Hp老鼠。',
        groups: [
          {
            cards: [
              'S-蓄势一击',
              'A-穷追猛打',
              [CardGroupType.Or, 'S-屈打成招', 'A-熊熊燃烧'],
              [
                CardGroupType.Or,
                'A-加大火力',
                'A-细心',
                'B-皮糙肉厚',
                [CardGroupType.And, 'B-攻其不备', 'C-猫是液体'],
              ],
            ],
            description:
              '以{蓄势一击}为主的卡组，可用于大部分情况，{穷追猛打}开局找节奏，{蓄势一击}补伤害。{熊熊燃烧}提高火箭燃烧效率，也可以替换为{屈打成招}，牺牲火箭燃烧效率换取更强的拦截能力，也能提供滚雪球能力，但容错较低，一方面可能导致火箭燃烧太慢拖慢节奏，另一方面鼠方支援快或者两边支援会让{屈打成招}效果大打折扣。剩下4/5费可以选择性的换{加大火力}进一步提高火箭燃烧效率；换{皮糙肉厚}应对高频伤害的阵容；换{猫是液体}应对管道较多的地图；若是习惯{细心}也可以换上。',
          },
        ],
        defaultFolded: false,
      },
      {
        id: '击晕',
        description:
          '{击晕}卡组比较适合新手，还能提供一定干扰。但可能会出现跳舞爪刀伤害不够的情况，且跳舞爪刀CD较长，需要及时地衔接瑜伽球和道具。',
        groups: [
          {
            cards: ['S-击晕', 'A-熊熊燃烧', 'A-穷追猛打', 'A-加大火力'],
            description: '{熊熊燃烧}提高火箭燃烧效率。剩余4费仍然可以根据个人情况自由选择。',
          },
          {
            cards: ['S-击晕', 'S-屈打成招', 'A-穷追猛打', 'A-加大火力'],
            description: '{屈打成招}替换{熊熊燃烧}，优劣同上。',
          },
          {
            cards: ['S-击晕', 'A-熊熊燃烧', 'A-穷追猛打', 'C-狡诈', 'C-猫是液体'],
            description: '{猫是液体}应对管道较多的地图。',
          },
        ],
        defaultFolded: true,
      },
      {
        id: '乘胜追击',
        description:
          '{乘胜追击}卡组有着较高的门槛，但不怕拉扯。不过一方面既有缺伤害的问题，另一方面也有控制缺少的问题。同时苏蕊血量低，容易造成层数大量流失，所以并不太推荐萌新使用。',
        groups: [
          {
            cards: ['S-乘胜追击', 'A-熊熊燃烧', 'A-穷追猛打', 'B-皮糙肉厚'],
            description:
              '{乘胜追击}提高机动性，{穷追猛打}开局找节奏，{熊熊燃烧}提高火箭燃烧效率。剩下费用自由选择，同上。',
          },
          {
            cards: ['S-乘胜追击', 'S-蓄势一击', 'A-熊熊燃烧', 'C-猫是液体'],
            description:
              '{乘胜追击}加{蓄势一击}，解决单一{乘胜追击}缺少伤害的问题，但没有{穷追猛打}，开局不太好找节奏，对于猫方找节奏能力有一定要求。比较推荐有七色花或者其他有增益的地图使用。',
          },
          {
            cards: ['S-乘胜追击', 'S-蓄势一击', 'A-加大火力', 'B-皮糙肉厚'],
            description:
              '{加大火力}替换{熊熊燃烧}，随后{乘胜追击}和{蓄势一击}一起携带，这样还能再带一张4费卡。但同上一样需要更多找节奏能力。',
          },
        ],
        defaultFolded: true,
      },
      {
        id: '守株待鼠',
        description: '对战{恶魔泰菲}的卡组',
        groups: [
          {
            cards: ['S-蓄势一击', 'A-穷追猛打', 'A-越挫越勇', 'B-守株待鼠', 'B-皮糙肉厚'],
            description:
              '恶魔泰菲的二武器“小淘气”的{绿色小淘气}可对苏蕊造成高额伤害，带上这套卡后老鼠如果被绑上火箭，绿色小恶魔的伤害将降低至0',
          },
        ],
        defaultFolded: true,
      },
      {
        id: '乾坤一掷',
        groups: [
          {
            cards: [
              'S-乾坤一掷',
              'A-穷追猛打',
              [CardGroupType.Or, 'S-屈打成招', 'A-熊熊燃烧'],
              [
                CardGroupType.Or,
                'A-加大火力',
                'A-细心',
                'B-皮糙肉厚',
                [CardGroupType.And, 'B-攻其不备', 'C-猫是液体'],
              ],
            ],
            description:
              '用{乾坤一掷}代替{蓄势一击}的卡组。上限更高，但容错低，需要更高的角色熟练度和道具精准度。',
          },
        ],
        description:
          '{乾坤一掷}使苏蕊通过球接破碎道具可以轻松打死124Hp老鼠，还能给苏蕊加速，利于追击。',
        defaultFolded: true,
      },
    ],

    specialSkills: [
      {
        name: '急速翻滚',
        description:
          '主动技能全程霸体，所以对于特技霸体的需求较低。翻滚能弥补机动性不足的短板，也能用于快速控位出刀。',
      },
      {
        name: '绝地反击',
        description: '适配乘胜追击和乾坤一掷。但苏蕊不缺霸体，较不推荐。',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '律动时间',
        type: 'active',
        aliases: ['跳舞'],
        description:
          '苏蕊开始舞动，持续40秒。舞动开始时立刻回复Hp，放下手中老鼠并使其自主跟随。舞动期间免疫敌方老鼠的绝大部分控制，以及冰块和鞭炮的控制，爪刀变为“舞动亮相”。舞动时每13秒出现爱心提示，期间点击技能按钮将回复Hp且加速，爱心消失后开始冷却。舞动时接触虚弱老鼠将使其自主跟随苏蕊30秒，期间遇到火箭立刻绑上。\n“舞动亮相”：CD大幅增加，但伤害提高，且范围改为[以苏蕊为中心的圆形区域](半径相比普通爪刀的攻击距离有所增加)。{苍蝇拍}范围和效果也随之改变。',
        detailedDescription:
          '苏蕊开始舞动，持续40秒。舞动开始时立刻回复50Hp，若手中有老鼠，则放下老鼠并使其自主跟随30秒。舞动期间进入{跳舞免控}，爪刀变为“舞动亮相”。舞动时[每13秒出现爱心提示](第一次爱心提示在开始跳舞时开始计时，13秒后出现；\n第二次爱心提示在点击第一次爱心提示时或第一次爱心提示破碎时开始计时，13秒后出现；\n第三次爱心提示在点击第二次爱心提示时或第二次爱心提示破碎时开始计时，13秒后出现。)，持续3秒，[提示期间点击技能按钮](类似技能，处于交互、被控制等状态时无法点击；若提示期间未及时点击按钮则爱心提示破碎，不会获得增益效果)将回复30Hp、加速10%。爱心消失后开始冷却。舞动时接触虚弱老鼠（被{打开的老鼠夹}夹住的老鼠除外）或[刚被击倒的老鼠](包括刚进入知识卡铁血、表演者•杰瑞一级被动、佩克斯三级被动状态的老鼠)，将使其自主跟随30秒，在此状态下老鼠[不受控制地跟随苏蕊](若老鼠身上有反向效果，则在跟随时会朝远离苏蕊的方向移动，这可能导致苏蕊难以将老鼠拉上平地的火箭)，期间解除并免疫虚弱、禁用技能与道具、无法自主移动和交互、[无法对技能加点](对技能加点后会短暂生效，之后恢复到原本的加点)、移速增加，但仍能受到伤害和[部分来自猫方控制效果](不包含冰块、鞭炮、老鼠夹造成的控制)，且遇到火箭会[立刻绑上](会触发绑火箭-10秒的机制)。老鼠跟随期间与苏蕊距离较远时，会立即传送到苏蕊身边；但若[老鼠与苏蕊距离极远](通常仅在苏蕊因其它效果而传送时才会出现此情况，例如钻管道)，则老鼠会提前解除跟随。\n“舞动亮相”：与爪刀类似，但[CD改为{:specialClawKnifeCdUnhit}秒（未命中）和{:specialClawKnifeCdHit}秒（命中）](未命中CD本质上是命中CD返还一定百分比后的结果，对于苏蕊来说是返还50%；无视其他改变CD的效果（包括变身饮料改变基础CD的效果，及乘胜追击等百分比减少CD的效果）)，伤害变为{50*,可致伤}，范围改为[以苏蕊为中心的圆形区域](半径相比普通爪刀的攻击距离有所增加)，且{长爪}失效；如果携带了{乘胜追击}和{蓄势一击}且[造成了蓄势一击的伤害效果](若敌方受到蓄势伤害/亮相攻击伤害后就进入了虚弱状态，则不算作造成效果)，则会[在原本的基础上额外叠加一层乘胜效果](即使爪刀命中多名老鼠，也只会额外叠加一层)。{苍蝇拍}范围也随之改变，且直接抓起时的效果改为[使老鼠立刻自主跟随](包括触发三级被动后灵体状态的表演者•杰瑞)。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: '无前摇',
        cancelableAftercast: '无后摇',
        cooldownTiming: '释放后',
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 40,
          },
          {
            level: 2,
            description: '舞动时受到的伤害减少。',
            detailedDescription: '舞动时受到的伤害降低10。',
            cooldown: 40,
          },
          {
            level: 3,
            description: '每次成功点击爱心将延长舞动时间。',
            detailedDescription: '每次成功点击爱心将[延长舞动时间5秒](总舞动时间至多为60秒)。',
            cooldown: 40,
          },
        ],
        forecast: 0,
        aftercast: 0,
        cueRange: '随距离远近变化',
      },
      {
        name: '瑜伽球',
        type: 'weapon1',
        description:
          '扔出{瑜伽球(衍生物)}，落地后沿指定方向滑动。再次使用技能使其膨胀，膨胀的瞬间对周围的敌方造成少量伤害和短暂{眩晕}，并弹飞对方。',
        detailedDescription:
          '扔出{瑜伽球(衍生物)}，同时技能进入读条；瑜伽球落地后沿指定方向滑动，期间苏蕊可再次点击技能键使其膨胀，膨胀的瞬间对周围的敌方造成[少量伤害和一定时间](与技能等级有关)的{眩晕}，[眩晕期间对方会被弹飞](弹飞距离取决于眩晕时间)。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['本技能键'],
        cancelableAftercast: '无后摇',
        skillLevels: [
          {
            level: 1,
            description: '',
            detailedDescription: '瑜伽球的伤害为{50*,不受来源影响,可致伤}、造成的眩晕持续1.5秒。',
            cooldown: 20,
            charges: 2,
          },
          {
            level: 2,
            description: '',
            cooldown: 15,
            charges: 2,
          },
          {
            level: 3,
            description: '瑜伽球造成的眩晕持续时间延长。',
            detailedDescription:
              '瑜伽球造成的眩晕持续时间延长至2.5秒、伤害提高至{55*,不受来源影响,可致伤}。',
            cooldown: 15,
            charges: 2,
          },
        ],
      },
      {
        name: '少女心',
        type: 'passive',
        skillLevels: [
          {
            level: 1,
            description: '爪刀或舞动亮相命中敌方时将重置{武器技能}CD。',
            detailedDescription:
              '爪刀或舞动亮相命中敌方时将重置{武器技能}CD，击中多个敌方可重复触发该效果。',
          },
          {
            level: 2,
            description: '虚弱时间缩短至2秒。',
            detailedDescription:
              '[虚弱时间缩短至2秒](但通常起身时只有100Hp。这是因为虚弱本质上会附带高额Hp恢复，该恢复时间被缩短了)。',
          },
          {
            level: 3,
            description:
              '[易碎道具](玻璃杯/碗/盘子/扁盘/灰花瓶/蓝花瓶/香水瓶/胡椒瓶/冰块)击中[目标](包括老鼠，虚弱老鼠，大鸭子NPC等)时将重置{主动技能}CD。',
            detailedDescription:
              '[易碎道具](玻璃杯/碗/盘子/扁盘/灰花瓶/蓝花瓶/香水瓶/胡椒瓶/冰块)击中[目标](包括老鼠，虚弱老鼠，大鸭子NPC等)时将减少{主动技能}100秒CD。',
          },
        ],
      },
    ],
  },
  /* ----------------------------------- 天使汤姆 ----------------------------------- */
  天使汤姆: {
    description:
      '天使汤姆乘坐库博的天国火车，从神秘的天堂中而来。身穿纯白色长袍，头戴天使光环的他认为猫和老鼠都应该有快乐的空间，温柔善良的他脸上始终带着一抹浅浅的微笑，手持小竖琴时不时传来悠扬的乐声，让猫猫鼠鼠们忍不住靠近。',
    EnglishName: 'Angel Tom',
    catPositioningTags: [
      {
        tagName: '打架',
        level: 2,
        description: '伤害高应对高Hp老鼠，{2级被动}为打架提高霸体和回血。',
        additionalDescription: '对打架阵容有很强的反制能力。',
      },
      {
        tagName: '追击',
        level: 4,
        description: '飞行状态速度快，追击能力强。',
        additionalDescription: '',
      },
      {
        tagName: '速通',
        level: 4,
        description: '前期压制力强，很容易抓住机会打多倒。',
        additionalDescription: '',
      },
      {
        tagName: '进攻',
        level: 4,
        description:
          '伤害高，很容易处理124Hp老鼠；{2级被动}提供霸体以及飞行吸火箭，上火箭能力较强。',
        additionalDescription: '',
      },
      {
        tagName: '翻盘',
        level: 2,
        description: '抓住机会打多倒，飞行快速吸火箭，逆转劣势。',
        additionalDescription: '',
      },
    ],
    skillAllocations: [
      {
        id: '优先二级被动',
        pattern: '12200[1102]',
        weaponType: 'weapon1',
        description:
          '优先二级被动提供霸体和回血，但容易被断飞行。三个技能的Lv.3提升幅度都较为一般，因此后期加点顺序随意。',
      },
      {
        id: '优先二级飞行',
        pattern: '12210[0012]',
        weaponType: 'weapon1',
        description:
          '霸体会晚一点点出来，手绑火箭能力可能较差，但不容易被干扰断飞行，但吸火箭范围大砍后，长时间飞行可能会罚站。三个技能的Lv.3提升幅度都较为一般，因此后期加点顺序随意。',
      },
    ],
    knowledgeCardGroups: [
      {
        cards: ['S-屈打成招', 'A-熊熊燃烧', 'A-穷追猛打', 'A-细心'],
        description:
          '可以作为入门卡组使用，穷追前期也有更多的压制力，屈打提供更多拦截能力。熟悉后可以选择性把穷追换成皮糙应对高伤阵容，也可以穷追换加大提高更多火箭收益。',
      },
      {
        cards: [
          'A-熊熊燃烧',
          'A-加大火力',
          'A-细心',
          'B-皮糙肉厚',
          [CardGroupType.Or, 'B-捕鼠夹', 'B-反侦察', 'C-猫是液体'],
        ],
        description:
          '面对支援能力快的队伍，屈打收益较低，可以换成其他卡。一般可带{捕鼠夹}，也可以选择性的换成反侦察，例如夹子比较少的地图。在牧场天宫等其他管道图使用{猫是液体}。',
      },
    ],
    specialSkills: [
      {
        name: '蓄力重击',
        description: '配合飞行爪刀眩晕补伤害。',
      },
      {
        name: '绝地反击',
        description: '用于前期过渡至2级被动，手绑能力提高。',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
      {
        items: ['盘子', '玻璃杯', '老鼠夹', '苍蝇拍'],
        description: '小道具方便补伤害。',
      },
    ],
    skills: [
      {
        name: '自由翱翔',
        type: 'active',
        aliases: [],
        description:
          '开始{飞行}，期间爪刀CD缩短、并附带眩晕。\n在飞行时对虚弱的老鼠再次释放，可以吸引距离最近的一个火箭并将该老鼠直接绑到火箭上，同时提高燃烧速度25%。\n飞行过程中无法将老鼠抓到手中，当手中有老鼠时，飞行会导致老鼠掉落。',
        detailedDescription:
          '开始{飞行}，期间{完全失重}，水平方向基础速度变为1310/秒，竖直方向为600/秒，强制切换到摇杆操作，可以穿过部分平台，[爪刀CD更改](同类状态只能生效一个，因此该状态会被“变身饮料”效果覆盖)为2秒(未命中)/4秒(命中)、并附带1.1秒{眩晕}。\n飞行期间技能同步进入读条，可在身边有{虚弱}老鼠时再次使用技能，吸引以天使汤姆为中心、半径4350范围内最靠近的一个火箭到该老鼠位置，并将其直接绑到火箭上，使当次火箭燃烧速度提高25%，但没有绑老鼠减10秒的效果。（吸取动作前摇0.45秒，后摇0.45秒，可保持移动，可被转向打断，无法使用技能与道具；无法在周围没有[合适目标](包括虚弱老鼠或可吸取的火箭，其中缺少火箭会提示“范围内没有可吸取的火箭”)时释放；[可对正在钻管道的老鼠释放](火箭将生成在老鼠钻管道前消失的位置)；若前摇结束后范围内已没有虚弱老鼠则无效）\n飞行期间可以看到所有火箭位置，且靠近虚弱老鼠时会在小地图上出现特殊UI，用于指示可吸取火箭的范围。\n飞行过程中无法将老鼠抓到手中，当手中有老鼠时，飞行会导致老鼠掉落。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['跳跃键', '移动键', '道具键'],
        cancelableAftercast: '无后摇',
        cooldownTiming: '释放后',
        videoUrl: 'https://www.bilibili.com/video/BV1KcwbeXEHL?t=127.35',
        skillLevels: [
          {
            level: 1,
            description: '飞行持续15秒，受到{眩晕}或虚弱后将解除飞行状态。',
            cooldown: 16,
            detailedDescription:
              '飞行持续15秒，受到{眩晕}（包括使用管道造成的眩晕）或{猫虚弱}后将解除飞行状态。',
          },
          {
            level: 2,
            description: '受到{眩晕}将不会解除飞行状态（眩晕时仍然可以上下飞行）。',
            cooldown: 16,
            detailedDescription: '受到{眩晕}将不会解除飞行状态（眩晕时仍然可以上下飞行）。',
          },
          {
            level: 3,
            description: '提高飞行时间至25秒。',
            detailedDescription: '提高飞行时间至25秒。',
            cooldown: 16,
          },
        ],
        cueRange: '本房间可见',
      },
      {
        name: '万有引力',
        type: 'weapon1',
        description:
          '吸引一定范围内的三个[指定类型的道具](玻璃杯/碗/盘子/扁盘/灰花瓶/香水瓶/冰块)，再次拖拽技能可以瞄准投掷出去，也可自动消耗道具抵挡一部分伤害。',
        detailedDescription:
          '吸引2500范围内最近的三个指定类型的道具在周围围绕，持续30秒，再次拖拽技能可以瞄准投掷出去，点按则自动瞄准并投掷。（动作前摇0.2秒，可移动，可被转向/跳跃打断，无法使用道具）\n受到伤害时，将自动消耗一个道具使受到的伤害降低20。\n被投掷的道具无视部分平台，但也无法触发{乾坤一掷}。\n\n可吸取道具包括：{玻璃杯}、{碗}、{盘子}、{扁盘}、{灰花瓶}、{香水瓶}、{冰块}。',
        canMoveWhileUsing: false,
        canUseInAir: true,
        cancelableSkill: ['跳跃键', '道具键*', '移动键'],
        cancelableAftercast: ['跳跃键', '道具键*', '移动键'],
        videoUrl: 'https://www.bilibili.com/video/BV1KcwbeXEHL?t=16',
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 12,
            detailedDescription: '',
          },
          {
            level: 2,
            description: '范围内道具不足时，会自行补充至三个。',
            cooldown: 12,
            detailedDescription:
              '范围内道具不足时，会自行补充至三个。\n补充概率参考：玻璃杯/碗/盘子/扁盘50%，灰花瓶20%，冰块20%，香水瓶10%。',
          },
          {
            level: 3,
            description: '有道具围绕自身时，免疫{猫虚弱}。',
            cooldown: 12,
          },
        ],
        cooldownTiming: '释放后',
        cueRange: '本房间可见',
      },
      {
        name: '天使强化',
        type: 'passive',
        videoUrl: 'https://www.bilibili.com/video/BV1KcwbeXEHL?t=102.4',
        skillLevels: [
          {
            level: 1,
            description: '投掷命中后降低其被救援速度。',
            detailedDescription: '投掷命中后降低其被救援速度20%，持续60秒。',
          },
          {
            level: 2,
            description: '投掷命中后获得霸体和回血。',
            detailedDescription: '投掷命中后获得弱霸体和35Hp/秒的恢复状态，持续3秒。',
          },
          {
            level: 3,
            description: '一定范围内有敌方投掷道具时，自身移速提高。',
            detailedDescription: '900范围内有敌方投掷道具时，自身移速提高20%，持续8秒。',
          },
        ],
      },
    ],

    aliases: ['天汤'],
  },
  /* ----------------------------------- 斯飞 ----------------------------------- */
  斯飞: {
    aliases: [],
    description:
      '因为与众不同的花色，斯飞在其他猫的眼里是个十足的怪猫。习惯独来独往的他从不和其他猫交流，独自一人住在城市的最中心，充满了神秘感。[夜深人静的时候，他总会拿着一个挂坠，似乎在思念着谁](猫鼠动画里毛色相似的小猫是他妹妹)。',
    EnglishName: 'Syrus',
    catPositioningTags: [
      {
        tagName: '追击',
        level: 4,
        description: '{1级被动}和{2级被动}的加速使追击老鼠较为轻松。',
        additionalDescription: '',
      },
      {
        tagName: '进攻',
        level: 4,
        description:
          '{主动技能}和{武器技能}均有伤害和控制，轻松击倒老鼠；{1级被动}的感电增强上火箭能力。',
        additionalDescription: '',
      },
      {
        tagName: '翻盘',
        level: 2,
        description: '{3级武器}命中刷新CD，有一定翻盘能力。',
        additionalDescription: '',
      },
    ],
    skillAllocations: [
      {
        id: '新手',
        pattern: '0101[02]221',
        weaponType: 'weapon1',
        description: '初步接触的加点，六级时如果血量健康可以优先点出{武器技能}。',
      },
      {
        id: '熟练',
        pattern: '010202211',
        weaponType: 'weapon1',
        description: '熟练后的推荐加点，要求对武器技能的熟练度。',
      },
    ],
    knowledgeCardGroups: [
      {
        cards: ['S-乘胜追击', 'S-击晕', 'A-熊熊燃烧'],
        description: '经典776卡组，击晕依赖玩家选择，略有过时。',
      },
      {
        cards: [
          'S-乘胜追击',
          'A-熊熊燃烧',
          'A-穷追猛打',
          [CardGroupType.Or, 'B-皮糙肉厚', [CardGroupType.And, 'C-猫是液体', 'C-狡诈']],
        ],
        description:
          '主流卡组，穷追猛打可以提供第一波节奏，皮糙肉厚可以提高前期容错。管道图则带{猫是液体}。',
      },
      {
        cards: ['S-乘胜追击', 'A-熊熊燃烧', 'A-心灵手巧', 'A-加大火力'],
        description:
          '主流卡组，心灵手巧可以使感电效果几乎持续到绑完火箭。可将最后两张其一换为《穷追猛打》，快速打开前期节奏；如遇打架队则可换为《皮糙肉厚》。',
      },
      {
        cards: [
          'S-乘胜追击',
          [CardGroupType.Or, 'S-屈打成招', 'A-熊熊燃烧'],
          'S-乾坤一掷',
          'C-猫是液体',
        ],
        description:
          '可以一定程度上反制减速，但是可能会牺牲放飞速度，建议有一定基本功再考虑带{屈打成招}，若不适应可换为{熊熊燃烧}。',
      },
      {
        cards: ['S-乘胜追击', 'S-蓄势一击', 'A-熊熊燃烧', 'C-猫是液体'],
        description: '蓄势一击可以弥补斯飞在削弱后缺失的伤害。',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '狂',
        type: 'active',
        aliases: ['牙通牙', '旋转'],
        description:
          '向前方连续挥爪3次，造成伤害；疾冲状态下，改为向前穿刺，造成伤害和{眩晕}，穿刺期间免疫控制。',
        detailedDescription:
          '常规：向前方连续挥爪3次，前摇分别为0.35、0.35、0.55秒，每次命中敌方均造成[一定伤害](与技能等级有关)，范围均为300。（无法在空中释放；技能期间无法移动、跳跃、交互、使用道具或其它技能）\n疾冲状态下或{武器技能}飞行中：[向前穿刺640距离（共0.45秒）](在武器技能飞行期间释放时，自身被牵引速度不变)，并对沿途碰到的敌方老鼠造成{40*,不可致伤}伤害和2秒{眩晕}，穿刺期间免疫控制。（可以在空中释放；技能期间无法转向、跳跃、交互、使用道具或其它技能；技能判定范围较大，可以隔门造成伤害）',

        skillLevels: [
          {
            level: 1,
            description: '每次挥爪造成{30*,不可致伤}伤害。',
            cooldown: 18,
          },
          {
            level: 2,
            description: '挥爪期间免疫控制。',
            cooldown: 12,
          },
          {
            level: 3,
            description: '连续挥爪的伤害提升；穿刺攻击会将老鼠拉至终点位置。',
            detailedDescription:
              '每次挥爪改为造成{40*,不可致伤}伤害；穿刺攻击会将老鼠拉至终点位置。',
            cooldown: 12,
          },
        ],

        parts: [
          {
            cueRange: '本房间可见',
            forecast: 0,
            aftercast: 1.25,
            canUseInAir: false,
            canHitInPipe: true,
            cancelableSkill: '无前摇',
            canMoveWhileUsing: false,
            causesWoundedState: true,
            cancelableAftercast: '不可取消',
          },
          {
            cueRange: '本房间可见',
            forecast: 0,
            aftercast: 0.45,
            canUseInAir: true,
            canHitInPipe: true,
            cancelableSkill: '无前摇',
            canMoveWhileUsing: true,
            causesWoundedState: true,
            cancelableAftercast: '不可取消',
          },
        ],
      },
      {
        name: '猎',
        type: 'weapon1',
        description:
          '扔出{项坠}，随后斯飞向项坠飞去，对碰到的老鼠造成[电击伤害](电击伤害会使目标感电，每层感电使受到的电击伤害增加15，可叠加)和短暂眩晕。',
        detailedDescription:
          '扔出{项坠}，0.75秒后或项坠碰撞到地面/墙壁后，斯飞以2560的速度向项坠飞去，对沿途碰到的敌方老鼠造成{50*,电击,不可致伤}伤害和0.7秒眩晕（对{电免疫}期间的目标照常造成伤害和眩晕，但不触发{感电}）。释放瞬间如果角色方向改变，将同时改变项坠方向。技能判定范围较大，可以隔门造成伤害。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['跳跃键'],
        cancelableAftercast: '无后摇',
        canHitInPipe: true,
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 20,
          },
          {
            level: 2,
            description: '飞行结束后8秒内，降低进入疾冲姿态所需的奔跑时间和速度。',
            cooldown: 20,
            detailedDescription:
              '飞行结束后8秒内，进入$疾冲$text-blue-700 dark:text-blue-300 font-bold#姿态所需的奔跑时间降低1.2秒、所需的速度降低200点。',
          },
          {
            level: 3,
            description: '飞行期间每对一个敌人造成控制，减少20秒本技能CD。',
            cooldown: 20,
            detailedDescription: '飞行期间伤害每对一个敌人造成控制，减少20秒本技能CD。',
          },
        ],
        forecast: 0.45,
      },
      {
        name: '迅',
        type: 'passive',
        description:
          '斯飞能进入“疾冲”姿态，该姿态下获得“迅捷”状态。\n“疾冲”姿态： 触碰到老鼠时对其造成[电击伤害](电击伤害会使目标感电，每层感电使受到的电击伤害增加15，可叠加)和眩晕（同目标有内置CD）；爪刀强化为扑击；{主动技能}变为穿刺攻击。使用爪刀、施放技能或移速降到一定阈值以下后将退出疾冲姿态。\n“迅捷”状态：获得加速，无视{碎片}、{反向}、{失明}、烫伤、{感电}、{打开的老鼠夹}，提高部分交互速度。',
        detailedDescription:
          '斯飞能进入$疾冲$text-blue-700 dark:text-blue-300 font-bold#姿态，该姿态下获得$迅捷$text-blue-700 dark:text-blue-300 font-bold#状态。\n$疾冲$text-blue-700 dark:text-blue-300 font-bold#姿态： 触碰到老鼠时对其造成{15*,电击,不受来源影响,不可致伤}伤害和0.7秒{电击}眩晕（对{电免疫}期间的目标照常造成伤害和电击，但不触发{感电}），同目标7秒内不会重复触发；爪刀强化为向前扑击320距离（共0.15秒）；{主动技能}变为穿刺攻击。使用爪刀、施放技能或[实际移速](指角色当前实际的位移速度，而非角色基础属性中的移速属性)降到一定阈值以下0.5秒后将退出疾冲姿态。\n$迅捷$text-blue-700 dark:text-blue-300 font-bold#状态：获得加速；免疫{碎片}、{反向}、{失明}、烫伤、{感电}、{打开的老鼠夹}；绑火箭速度提高80%，布置老鼠夹和拔叉子速度提高50%。（获得迅捷状态不会同时清除身上负面状态）',
        skillLevels: [
          {
            level: 1,
            description: '斯飞以一定移速奔跑1.5秒后进入疾冲姿态。退出疾冲姿态时也会失去迅捷状态。',

            detailedDescription:
              '斯飞以不小于720点移速奔跑1.5秒后进入$疾冲$text-blue-700 dark:text-blue-300 font-bold#姿态；[实际移速](指角色当前实际的位移速度，而非角色基础属性中的移速属性)降低至640以下0.5秒后退出该姿态；退出该姿态时也会失去$迅捷$text-blue-700 dark:text-blue-300 font-bold#状态状态。',
          },
          {
            level: 2,
            description: '退出疾冲姿态后，迅捷状态继续保持10秒。',
            detailedDescription:
              '退出$疾冲$text-blue-700 dark:text-blue-300 font-bold#姿态后，$迅捷$text-blue-700 dark:text-blue-300 font-bold#状态状态继续保持10秒。',
          },
          {
            level: 3,
            description: '迅捷状态额外持续恢复Hp，退出疾冲状态的速度阈值降低。',
            detailedDescription:
              '$迅捷$text-blue-700 dark:text-blue-300 font-bold#状态状态额外获得30Hp/秒的恢复；退出$疾冲$text-blue-700 dark:text-blue-300 font-bold#姿态的速度阈值降低至600。',
          },
        ],
      },
    ],

    specialSkills: [
      {
        name: '绝地反击',
        description: '弥补缺霸体的短板。',
      },
      {
        name: '全垒打',
        description: '斯飞可以利用全垒打的加速和增伤buff',
      },
    ],
  },
  /* ----------------------------------- 恶魔汤姆 ----------------------------------- */
  恶魔汤姆: {
    description:
      '恶魔汤姆驾驶着列车从深渊呼啸而来。他通体火红，脑袋上有一对略显狡黠的小触角，手持三叉戟的他一直鼓动着汤姆在老鼠面前找回场子。狡黠的恶魔汤姆身边还有一群忠诚的仆从，他们会不遗余力地完成主人的任何指令。',
    EnglishName: 'Devil Tom',
    catPositioningTags: [
      {
        tagName: '防守',
        weapon: 1,
        level: 4,
        description: '列车可用于守火箭和上火箭，并且列车可以为恶魔汤姆提供护盾效果。',
        additionalDescription: '',
      },
      {
        tagName: '打架',
        level: 4,
        description: '前期可利用穷追猛打刷出优势，鼠方没稳救很难打。',
        additionalDescription: '',
      },
    ],
    skillAllocations: [
      {
        id: '通用加点',
        pattern: '1220(2)0011',
        weaponType: 'weapon1',
        description: '新版恶汤加点不变',
      },
    ],
    knowledgeCardGroups: [
      {
        cards: ['S-蓄势一击', 'A-熊熊燃烧', 'A-穷追猛打', 'B-皮糙肉厚'],
        description: '主流卡组',
      },
      {
        cards: ['A-加大火力', 'A-穷追猛打', 'A-熊熊燃烧', 'C-猫是液体', 'B-皮糙肉厚'],
        description: '双烧猫液卡组',
      },
      {
        cards: ['S-屈打成招', 'A-穷追猛打', 'A-熊熊燃烧', 'B-皮糙肉厚'],
        description: '屈打成招流，前期抓到鼠后不着急绑机会合适可以刷一下经验。',
      },
    ],
    specialSkills: [
      {
        name: '全垒打',
        description: '全垒打可以提供额外的攻击力加成和移速加成。',
      },
      {
        name: '绝地反击',
        description: '提高恶魔汤姆对控制效果的容错。但恶汤不缺护盾和霸体，因此该技能较不推荐。',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '狂欢时刻',
        type: 'active',
        aliases: ['打碟'],
        description:
          '开始狂欢，移速增加、免疫部分控制状态（不包括虚弱），持续9.9秒。技能期间对附近的敌方持续造成伤害和减速。恶魔汤姆头顶会依次出现2条舞步指令（向左移动/向右移动/跳跃），正确执行全部指令会随机获得{护盾}/恢复/{增伤}状态中的一种，并强化{武器技能}。',
        detailedDescription:
          '开始狂欢，移速增加11%、免疫[部分控制状态](包括眩晕、仙女鼠八星的变身，但不包括虚弱、减速、反向、尼宝鱼钩拽取等。技能期间被莱恩变身为线条猫时，技能不中断)，持续9.9秒。技能期间，自身350范围内的敌方进入“被迫狂欢”状态（可被{护盾}免疫），移速降低15%、每秒受到[一定伤害](与技能等级有关)，[持续到狂欢结束或离开该范围](该状态本身也有9.9秒的持续时间，等同于狂欢持续时间，因此通常无意义)。\n\n狂欢进行到第2秒时，恶魔汤姆会获得一条舞步指令（向左移动/向右移动/跳跃），正确执行该指令后会在2秒后再次获得一条指令，全部执行正确后会随机获得持续7.9秒的增益状态（从以下三项中抽取一个：1层{护盾}；回复80Hp并获得9Hp/秒的恢复状态，总计回复152Hp；25{增伤}），同时获得持续19.9秒的“列车狂欢”状态（期间{武器技能}会一次性召唤2条{轨道}&{列车}）。\n舞步指令出现前有2秒预警期，期间角色头顶会出现黄色感叹号。每条指令有2秒执行期，期间未执行/执行错误指令均会判定为失败。角色“保持移动”不会视作执行指令，而“开始移动”、“转向”、“跳跃”会被视作执行指令。{反向}期间，指令以角色实际移动方向为判定标准（例如“向左移动”指令需角色向左移动，实际为按向右移动键）。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: '无前摇',
        cancelableAftercast: '无后摇',
        forecast: 0,
        aftercast: 0,
        cooldownTiming: '释放后',
        skillLevels: [
          {
            level: 1,
            description: '',
            detailedDescription: '每次造成{5*,不受来源影响,不可致伤}伤害。',
            cooldown: 30,
          },
          {
            level: 2,
            description: '持续伤害提升。',
            detailedDescription: '改为每次造成{8*,不受来源影响,不可致伤}伤害。',
            cooldown: 30,
          },
          {
            level: 3,
            description: '',
            detailedDescription: '',
            cooldown: 20,
          },
        ],
        cueRange: '本房间可见',
      },
      {
        name: '迷乱列车',
        type: 'weapon1',
        description:
          '在指定位置生成{轨道}，随后会有{列车}沿轨道冲撞，对被撞击的敌方施加伤害，眩晕和击退效果，同一目标短时间内被列车命中两次后会受到{易伤}状态（期间不会重复获得）。\n被{主动技能}强化期间，本技能会一次性召唤2条轨道&列车。',
        detailedDescription:
          '[在自身650范围内选取一个位置](点按技能键为自身位置，拖动技能键则为指定位置；实际释放位置会根据前摇后自身的位置发生相对变化)生成{轨道}，轨道需0.9秒完全生成，会向恶魔汤姆面朝方向伸展，角度在水平、水平偏斜上/斜下27°三者内随机；轨道开始生成的第0.3秒时召唤{列车}，沿轨道进行持续0.95秒的冲撞，对被撞击的敌方造成{30*,不受来源影响,不可致伤}伤害、1秒{眩晕}及[小幅度](具体距离取决于眩晕时间，方向取决于列车撞击方向){击退}，同一目标在眩晕期间不会重复被命中、短时间内被列车命中两次后额外获得使受到的伤害提高70的{易伤}状态，持续8秒（持续期间不会再次获得，对当次伤害不生效）。\n“列车狂欢”期间，本技能会一次性召唤2条角度不相同的轨道&列车。\n技能动作不会被跳跃中断；期间可以使用爪刀攻击；可以拾取道具/饮用饮料但会使技能失效（仍执行完整技能动作，不消耗储存次数）。\n\n列车的贴图长度约1200，但实际伤害判定范围略小于贴图范围；列车的实际有效冲击范围约为从技能释放处始，向两侧各延伸3000；轨道的贴图中点与技能释放位置并不重合；列车贴图相较于轨道贴图偏上，且冲撞起始端会超出轨道贴图一段距离。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        forecast: 0.6,
        cancelableSkill: ['本技能键', '药水键'],
        aftercast: 0.15,
        cancelableAftercast: ['本技能键', '药水键'],
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 12,
            charges: 3,
            detailedDescription: '',
          },
          {
            level: 2,
            description: '释放列车后短暂获得一层{护盾}。列车经过恶魔汤姆时刷新该护盾。',
            detailedDescription:
              '释放列车后获得一层{护盾}，持续2.5秒。列车经过恶魔汤姆时刷新该护盾。',
            cooldown: 8,
            charges: 3,
          },
          {
            level: 3,
            description: '',
            cooldown: 8,
            charges: 5,
          },
        ],
        cooldownTiming: '释放后',
        cueRange: '本房间可见',
      },
      {
        name: '感同身受',
        type: 'passive',
        skillLevels: [
          {
            level: 1,
            description: '恶魔汤姆对处于部分异常状态的敌人造成的伤害提高，可叠加。',
            detailedDescription:
              '恶魔汤姆对处于{眩晕}、{冰冻}、{爆炸}、{反向}、{失明}、{感电}、“被迫狂欢”（详见{主动技能}）状态下的敌人造成的伤害额外提高5，可叠加。（注意：伤害提高效果仅作用于会被{增伤}影响的伤害）',
          },
          {
            level: 2,
            description:
              '每隔一段时间对周围敌方造成{反向}或{失明}，每第3次触发该效果时改为{冰冻}眩晕或{爆炸}眩晕；随后将该状态扩散给敌方周围的队友。',
            detailedDescription:
              '每隔5秒进行一次判定：若自身附近500范围内存在敌方，则对该范围内所有敌方随机造成3秒{反向}或3秒{失明}，每第3次触发该效果时改为造成{1*,不受来源影响,不可致伤}伤害以及2.3秒{冰冻}眩晕或2.1秒{爆炸}眩晕；随后会使所有目标各自250范围内的队友也受到相同状态。\n本技能效果会被大部分护盾免疫和抵消。',
          },
          {
            level: 3,
            description: '{2级被动}触发时，自身根据周围陷入异常状态的敌方数量获得额外增益。',
            detailedDescription:
              '{2级被动}触发时，自身根据周围陷入异常状态的敌方数量获得额外增益，持续5秒：\n1个及以上：加速20%，获得2.5Hp/秒的恢复状态；\n2个及以上：视野范围提高至原先的约3.58倍；\n3个及以上：获得一层护盾；\n4个及以上：获得100{增伤}。',
          },
        ],
        description:
          '恶魔汤姆绑火箭拥有特殊机制：第一段为[恶魔汤姆对其仆从小恶魔施加指令](可被道具键打断)，约1.2秒，第二段为小恶魔将老鼠绑上火箭，约1.7秒，期间老鼠[脱离恶魔汤姆本体](不会因恶魔汤姆眩晕或挣扎进度条充满而挣脱，但如果火箭在此期间被毁则不会被绑上，且恶魔汤姆在此期间无法抓取其他老鼠)。',
        detailedDescription:
          '恶魔汤姆绑火箭拥有特殊机制：第一段为[恶魔汤姆对其仆从小恶魔施加指令](可被道具键打断)，约1.2秒，第二段为小恶魔将老鼠绑上火箭，约1.7秒，期间老鼠[脱离恶魔汤姆本体](不会因恶魔汤姆眩晕或挣扎进度条充满而挣脱，但如果火箭在此期间被毁则不会被绑上，且恶魔汤姆在此期间无法抓取其他老鼠)。',
      },
    ],

    aliases: ['恶汤', '红薯'],

    characterRelationOverrides: {
      朵朵: {
        kind: 'counteredBy',
        tags: ['高伤', '无视'],
        isMinor: false,
        description:
          '恶魔汤姆血量较低，且打碟是弱霸体，可被击倒；朵朵充能状态下伤害极高，恶汤很可能无法通过打碟的霸体强绑上火箭，而是直接被充能状态下朵朵的道具秒杀。',
      },
    },
  },
  /* ----------------------------------- 兔八哥 ----------------------------------- */
  兔八哥: {
    description:
      '身为一只疯狂又理智的免子，免八哥在每个紧要关头都能凭借自己的勇气和智慧战胜对手，获得胜利。闲暇之余的他，一边啃着造型和口味都堪称完美的胡萝卜，一边到处挖洞为自己寻找满意的小窝。',
    EnglishName: 'Bugs Bunny',
    catPositioningTags: [
      {
        tagName: '防守',
        level: 2,
        description: '兔子技能真空期短，爆发高，相对不怕强推',
        additionalDescription: '现版本防守能力不错但还是有角色可以克制。',
      },
      {
        tagName: '打架',
        level: 4,
        description: '萝卜爆发高且有续航，除了控死以外很难杀死',
        additionalDescription: '你知道这意味着宣战！',
      },
    ],
    skillAllocations: [
      {
        id: '主点萝卜',
        pattern: '201022110',
        weaponType: 'weapon1',
        description: '兔子现在主流加点之一，什么卡组都可使用',
      },
      {
        id: '主点钻地',
        pattern: '201011220',
        weaponType: 'weapon1',
        description:
          '兔子主流加点之一，在对面打架能力强时推荐使用，当对面前期就爱打架可以5级点二级洞。',
      },
    ],
    knowledgeCardGroups: [
      {
        cards: ['A-熊熊燃烧', 'A-穷追猛打', 'S-屈打成招', 'A-加大火力'],
        description: '无21点知识量时的卡组。',
      },
      {
        cards: ['S-猛攻', 'A-加大火力', 'A-熊熊燃烧', 'A-穷追猛打', 'C-猫是液体'],
        description: '专门打管道图的一个卡组。',
      },
      {
        id: '对方拆位多时候可用',
        groups: [
          {
            cards: ['A-熊熊燃烧', 'A-心灵手巧', 'A-加大火力', 'A-穷追猛打', 'B-反侦察'],
            description: '对方拆位多时候可用',
          },
          {
            cards: ['S-击晕', 'A-熊熊燃烧', 'A-心灵手巧', 'A-穷追猛打'],
            description: '携带击晕的备选卡组。',
          },
        ],
        description: '对方拆位多时候可用',
        defaultFolded: true,
      },
      {
        cards: ['S-击晕', 'A-熊熊燃烧', 'A-心灵手巧', 'A-加大火力'],
        description: '酒店卡组',
      },
      {
        cards: ['S-击晕', 'A-熊熊燃烧', 'A-加大火力', 'A-穷追猛打'],
        description: '通用卡组',
      },
    ],
    specialSkills: [
      {
        name: '绝地反击',
        description: '弥补缺霸体的短板。',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '玻璃杯'],
        description: '兼顾控场、追击。',
      },
    ],
    skills: [
      {
        name: '狡兔三窟',
        type: 'active',
        aliases: ['钻地'],
        description:
          '兔八哥[尝试钻入地面](若所处平面空间不足将无法钻地，改为在原地留下2个洞穴，技能仍然进入读条，但同时也直接进入CD)，原地留下{洞穴}并在地下行进（可穿越{木门}），期间持续恢复Hp，碰撞敌方造成伤害及{眩晕}和{击飞}但减少钻地时间，时间结束或再次使用技能时钻出，移速增加且原地留下{洞穴}。敌方触碰洞穴会受到伤害和{眩晕}，随后洞穴消失。地下行进期间有概率全程{反向}。“胜利”状态可增加地下行进时间和降低迷路概率。',
        detailedDescription:
          '兔八哥跳起并尝试钻入地面。使用技能后，[若技能不在读条期间](读条与冷却互相独立。本技能可能因“未成功钻地/在钻地期间因受力而意外中止”而出现“技能未使用但已在读条”的情况)，则进入(10+“胜利”状态层数×5)秒读条；读条结束时，[若技能不在冷却期间](读条与冷却互相独立。本技能可能因 未成功钻地/在钻地期间因受力而意外中止 而出现“技能同时在冷却和读条”的情况)，则会进入CD。\n钻地：原地留下一个{洞穴}；立即清除{隐身}；若自身处于水平平台/地面上，且不位于边缘，则开始在所处平台/地面进行“地下行进”，反之则跳过行进过程立即“钻出”。\n地下行进：行进开始时，有(20%-“胜利”状态层数×4%)的概率进入{反向}，持续至本次行进结束；行进期间，自身模型暂时被替换为“地洞”贴图，隐藏昵称和Hp条，不会受到伤害，不会被大多数道具/技能命中，但仍会被受力类效果影响且会中断行进；行进时速度固定且额外持续恢复Hp（数值与技能等级有关），但只能在[所处平台/地面的范围内](可活动范围与边缘存在一定距离，行进期间无法过于靠近边缘，会被阻挡)左右移动，可穿越关闭的{木门}，可正常购买道具、可使用“胡萝卜飞镖”与“美味胡萝卜”（详见{武器技能}），无法进行跳跃、交互，无法使用道具、饮料、“巨大胡萝卜”（详见{武器技能}）；行进过程中每隔1秒进行一次判定，对此时自身接触的所有敌方造成{25*,不受来源影响,不可致伤}伤害、0.7秒{击飞}和1.5秒{眩晕}，同目标3秒内只触发一次，每攻击到一个敌方就使技能读条减少3秒；技能读条结束时/再次使用技能时/被受力效果影响时，钻出地面。\n钻出：原地留下一个{洞穴}；移速增加15%，持续9.9秒；技能立即进入CD（[不会主动中止读条](因“读条结束/再次使用技能”而钻出时，会自然中止读条；而因“未成功钻地/在钻地期间因受力而意外中止”导致钻出时，就可能出现“技能未使用但已在读条”或“技能同时在冷却和读条”的情况)）。\n洞穴：持续11.5秒（出现的第1秒没有贴图），敌方触碰洞穴时会受到{25*,不受来源影响,不可致伤}伤害和1.5秒{眩晕}，随后洞穴消失。\n\n部分可影响“钻地”状态的受力效果列举：{小鞭炮}、{鞭炮束}、{比萨斜塔(技能)}、{2级滑步踢}、{勇往直前}。', //原描述：“再次使用技能会提前钻出地面，若上方有老鼠将造成40伤害”。未测到该伤害，暂时移除相关描述。
        forecast: 0.5,
        aftercast: 1,
        canMoveWhileUsing: false,
        canUseInAir: false,
        cancelableSkill: ['道具键'],
        cancelableAftercast: '无后摇',
        cooldownTiming: '释放后',
        skillLevels: [
          {
            level: 1,
            description: '',
            detailedDescription: '钻地行进速度固定为800，每秒额外恢复10Hp。',
            cooldown: 20,
          },
          {
            level: 2,
            description: '钻出后，获得{减伤}且绑火箭速度提高。',
            detailedDescription:
              '从洞中钻出后，受到的伤害减少50%、[绑火箭速度提高55%](1.75秒→1.13秒)，持续10秒。',
            cooldown: 20,
          },
          {
            level: 3,
            description: '钻地行进速度更快，持续恢复更多Hp。',
            detailedDescription: '钻地行进速度提高至1120，改为每秒额外恢复20Hp。',
            cooldown: 10,
          },
        ],
        cueRange: '本房间可见',
      },
      {
        name: '胡萝卜',
        type: 'weapon1',
        description:
          '从三种形态的胡萝卜中选择一种，其效果和CD各不相同。\n\n[1.胡萝卜飞镖](可移动释放，可空中释放，前摇可被道具键打断，后摇为动画后摇)\n可连续释放3次。投掷{胡萝卜飞镖(衍生物)}造成伤害并减速，并自动锁定附近的宣战目标发射额外的{胡萝卜飞镖-追踪}，可消耗1层“胜利”额外投掷1根普通飞镖。\n\n[2.美味胡萝卜](可移动释放，可空中释放，前摇可被药水键、本技能键、其他技能键、捡起道具、使用有使用过程的道具打断，不可取消后摇)\n拿出胡萝卜吃掉，回复一定Hp，并获得恢复和加速，可消耗1层“胜利”提高回复量并获得{增伤}，且减少{主动技能}的CD。\n\n[3.巨型胡萝卜](不可移动释放，不可空中释放，前摇可被道具键打断，不可取消后摇)\n将{巨型胡萝卜(衍生物)}插入地面，造成范围伤害和{眩晕}，随后降低附近老鼠移速和推奶酪速度且阻碍奶酪推进，老鼠可通过交互吃掉巨型胡萝卜。可消耗1层“胜利”提高伤害并将奶酪冲出洞口（最后一块奶酪只能被冲出一次）。',
        detailedDescription:
          '兔八哥可以通过轮盘选择不同的胡萝卜（默认为“胡萝卜飞镖”），每种胡萝卜的效果和CD各不相同，使用任意胡萝卜将[统一进入该胡萝卜的CD](该技能在进入时的CD数值固定为对应胡萝卜的数值，不会受到更改CD的效果影响，但CD期间仍可受到加快/减慢CD的效果影响)。\n\n1.胡萝卜飞镖\n特性：可移动释放，可空中释放；前摇0.35秒、可被道具键打断；后摇0.2秒、不影响行动。[该技能可连续释放3次](只有释放最后一次时才会进入胡萝卜飞镖的CD，每次冷却完毕后会将飞镖数补至3发)。\n作用：选中自身前方90°范围内的一个方向，投掷{胡萝卜飞镖(衍生物)}，并自动锁定自身半径10000范围内的每个宣战目标发射一枚额外的{胡萝卜飞镖-追踪}。普通胡萝卜飞镖飞行速度2000/秒，可穿墙，命中目标造成{40*,不受来源影响,可致伤}伤害并使其移速降低20%，持续2.6秒；追踪胡萝卜飞镖飞行速度1750/秒，不受重力影响，当目标不与飞行轨迹处于同一直线时，会以100°/秒的速度绕半径350的圆弧调整飞行方向，可穿墙，追击3秒后消失，命中造成{40*,不受来源影响,不可致伤}伤害。存在“胜利”时消耗1层并在0.65秒后向同一方向再投掷1根普通胡萝卜飞镖。\n\n2.美味胡萝卜\n特性：可移动释放，可空中释放；前摇0.5秒、可被药水键、本技能键、其他技能键、捡起道具、使用(有使用过程的)道具打断；后摇0.25秒、不可主动取消。\n作用：拿出胡萝卜吃掉，回复100Hp，获得4Hp/秒的恢复且移速提升20%，持续10秒。存在“胜利”时自动消耗1层，额外回复20Hp并减少狡免三窟剩余CD的20%，后续恢复期间额外获得15{增伤}。\n\n3.巨型胡萝卜\n特性：不可移动释放，不可空中释放；前摇0.35秒、可被道具键打断；后摇0.2秒、不可主动取消。\n作用：在前方放置{巨型胡萝卜(衍生物)}，巨型胡萝卜存在9秒，生成时对命中的敌方造成{25*,不受来源影响,不可致伤}伤害和1.6秒{眩晕}，以巨型胡萝卜为中心周围450×350范围内的敌方移速降低10%，推速降低15%，在洞口附近时[敌方无法进行推奶酪交互](会提示"有物体遮挡"；已经在进行的推奶酪交互不会中断)，老鼠可以通过交互吃掉巨型胡萝卜，吃掉巨型胡萝卜共需2秒（部分角色可通过技能直接移除巨型胡萝卜而不需要进行食用交互，如霜月的滑步踢、佩克斯的魔音贯耳）。存在“胜利”时，将消耗1层状态[额外](与原伤害分为不同的两段，且后于原伤害结算)造成{50*,不受来源影响,不可致伤}伤害并[将奶酪冲出洞口](将已丢入洞口但暂未推入的奶酪以固定角度和初速度弹出，但会保留该洞口的推入进度)（最后一块奶酪只能被冲出一次）。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['道具键'],
        // cancelableAftercast: '无后摇', // FIXME
        forecast: 0.35,
        aftercast: 0.2,
        skillLevels: [
          {
            level: 1,
            description: '初始CD：\n胡萝卜飞镖：15秒；\n美味胡萝卜：12秒；\n巨型胡萝卜：20秒。',
            cooldown: 0,
          },
          {
            level: 2,
            description: 'CD缩短至：\n胡萝卜飞镖：10秒；\n美味胡萝卜：8秒；\n巨型胡萝卜：15秒。',
            cooldown: 0,
          },
          {
            level: 3,
            description:
              '追加新的效果：\n胡萝卜飞镖：消耗“胜利”时投掷数量提升1个。\n美味胡萝卜：食用后增加交互速度并重置爪刀CD。\n巨型胡萝卜：减少奶酪进度，但不会低于0。',
            cooldown: 0,
            detailedDescription:
              '追加新的效果：\n胡萝卜飞镖：消耗“胜利”时在投掷第二个胡萝卜飞镖0.5秒后向同一方向再投掷1根胡萝卜飞镖。\n美味胡萝卜：食用后增加交互速度50%，持续10秒，重置爪刀CD。\n巨型胡萝卜：减少奶酪现有进度的10%，但不会低于0。',
          },
        ],
        cueRange: '本房间可见',
      },
      {
        name: '我，兔八哥',
        type: 'passive',
        description:
          '兔八哥可在特定条件下对敌方施加“宣战”状态，或使自身获得“胜利”状态。\n["宣战"](可被护盾免疫，不消耗层数)：使目标{暴露位置}，持续10秒；附近有宣战目标时，自身移速提高，解除并免疫{反向}和{失明}；目标在状态期间虚弱时，自身获得3层“胜利”；持续期间无法再次宣战。\n"胜利"：提升Hp上跟，可叠加5层，在虚弱后失去一半层数。"胜利"还能强化其他技能。',
        detailedDescription:
          '兔八哥可在特定条件下对敌方施加“宣战”状态，或使自身获得“胜利”状态。\n["宣战"](可被护盾免疫，不消耗层数)：使目标{暴露位置}，持续10秒；以兔八哥自身为中心1300×250范围内有被宣战的目标时，自身移速提高22%，解除并免疫部分{反向}和{失明}状态（特效与效果和{牛奶}类似，但并无Hp恢复）；目标在"宣战"持续期间[进入虚弱](某些免死效果实际为先进入虚弱后解除并触发效果（例如知识卡-铁血本质是解除虚弱并在数秒后再度虚弱），这类效果触发时有可能会多次触发获得“胜利”的效果（例如击倒被宣战的有铁血的老鼠将获得3×2层“胜利”状态）)时，自身会获得3层“胜利”状态；“宣战”状态持续期间不会再次被宣战。\n"胜利"：每层“胜利”状态将提升20Hp上跟，最多叠加5层，在虚弱后失去一半层数（向上取整）。"胜利"还能强化其他技能。\n\n本技能在未加点时，兔八哥通过技能对敌方造成伤害也会对其“宣战”，但只有加点后才能触发该宣战的相关效果（包括暴露视野、靠近加速、击倒获得“胜利”等）。',
        skillLevels: [
          {
            level: 1,
            description: '兔八哥通过技能对敌方造成伤害，或受到来自敌方的伤害时，对其"宣战"。',
          },
          {
            level: 2,
            description:
              '每隔一段时间，兔八哥[完全闪避](使该投掷物接触自身碰撞箱时视作未接触，继续进行飞行；离开自身碰撞箱后恢复正常判定)下一次[投掷攻击](不免疫知识卡和技能附带异常状态)。闪避成功获得一层“胜利”状态。',
            detailedDescription:
              '每隔12秒，兔八哥[完全闪避](使该投掷物接触自身碰撞箱时视作未接触，继续进行飞行；离开自身碰撞箱后恢复正常判定)下一次[投掷攻击](不免疫知识卡和技能附带异常状态)。闪避成功获得一层“胜利”状态，闪避不会打断交互，自身眩晕时也可触发闪避效果。\n能闪避的道具：除{电风扇}/{小鞭炮}/{鞭炮束}外的所有投掷道具；{果子}、{子弹}，{激光}，{鸟哨鞭炮}，{金币(衍生物)}，{火箭炮}，{红色卡牌}，{黄色卡牌}，{蓝色卡牌}，{战矛}，{小电球}、{大电球}、{电池}，{乾坤袋-投射物(衍生物)}，{定身符}、{金币符}，{蓝图-投射物(衍生物)}。\n通常误认为能闪避实则不能的道具：{长枪}，{弓箭}/{蓄力箭}，{闪耀足球}，{剑气}，{星星}。',
          },
          {
            level: 3,
            description:
              '免八哥会观察附近的目标，观察3秒后根据其当前状态造成不同效果，至少满足一项时额外对其"宣战"：\n1.在推奶酪：降低推速；\n2.手持道具：掉落并禁用道具；\n3.在移动：降低移速。\n\n可同时生效，观察同一目标有内置CD。',
            detailedDescription:
              '免八哥会观察以自身为中心，长1700宽250的矩形范围内的目标，[累计观察3秒后](在观察期间敌方离开判定范围，倒计时将会暂停，若离开5秒后还未重新进入判定范围，则本次观察被打断，可立刻进行下一次观察)会对其“问候”，根据目标当前状态造成不同效果，若满足至少一项则同时会对目标“宣战”：\n目标在推奶酪：推速降低15%，持续5秒；\n目标有手持道具：掉落手中道具，并禁用道具键5秒；\n目标在移动中：移速降低15%，持续5秒。\n\n满足多种情况时同时生效，同一目标被“问候”后15秒内不会再次被观察。',
          },
        ],
      },
    ],

    aliases: ['兔子', '兔bug'],

    characterRelationOverrides: {
      泰菲: {
        kind: 'counters',
        tags: [
          {
            counters: '无视',
            counteredBy: '怕无视',
          },
          {
            counters: '高伤',
            counteredBy: '怕高伤',
          },
        ],
        isMinor: true,
        description:
          '兔八哥的{胡萝卜飞镖}在敌方被宣战时伤害持续，容易压制血量少的泰菲；Lv.2{我，兔八哥}可以闪避泰菲的{火箭弹}；{巨型胡萝卜}能够能有效克制泰菲利用Lv.2{茁壮成长}推奶酪，兔八哥的{狡兔三窟}可以躲避泰菲的{地雷}锁定',
      },
      巴特: null,
      恶魔杰瑞: null,
      魔术师: {
        kind: 'counteredBy',
        tags: ['机制', '干扰'],
        isMinor: false,
        description:
          '兔子大表哥的体型较大可以挡住胡萝卜飞镖并且也能被宣战，挡住大部分火力。另外红牌的沉默效果使兔八哥的防守和进攻能力都大打折扣。但需注意，在道具缺乏的情况下，兔八哥的二被能躲掉卡牌。',
      },
      天使杰瑞: {
        kind: 'counteredBy',
        isMinor: false,
        description: '可以防止前期减少人数',
      },
      鲍姆: {
        kind: 'counteredBy',
        isMinor: false,
        description: '救援强，而爆炸眩晕兔子不会被宣战',
      },
      音乐家杰瑞: {
        kind: 'counteredBy',
        isMinor: false,
        description: '超强拆火箭、拦截和救援能力。',
      },
    },
    counterTags: ['怕拉扯'],
  },

  /* ----------------------------------- 追风汤姆 ----------------------------------- */
  追风汤姆: {
    description:
      '因为一场神秘的实验意外而降落于猫鼠五周年特别纪念展的不速之客，天生充满了对蓝天的向往，热爱钻研新奇的发明，脑袋里充满稀奇古怪的创意，立志成为猫咪界第一位飞行员，在汤姆和杰瑞的陪伴下被纪念展的内容所打动，来到这里继续进行新的创意发明。',
    EnglishName: 'Wind Chaser Tom',
    catPositioningTags: [
      {
        tagName: '速通',
        level: 4,
        description:
          '追风三级成型，在前期对鼠方的压制力很大。同时追风等级提升很小，因此需要快速减员，尽早赢下比赛。',
        additionalDescription: '',
      },
      {
        tagName: '追击',
        level: 4,
        description: '飞行时不受常规地形约束且移速快，提供很好的追击手段。',
        additionalDescription: '',
      },
      {
        tagName: '防守',
        level: 3,
        description:
          '守火箭能力强，风的范围大，易命中并击退前来救援的老鼠，且CD短；飞行时自身的碰撞箱可以打断老鼠跳救使其踩夹。',
        additionalDescription: '',
      },
      {
        tagName: '进攻',
        level: 3,
        description: '追风两个技能都能补伤害和先手控制，且冷却短，配合蓄势一击可以稳定击倒老鼠',
        additionalDescription: '无卡时进攻评分降为2',
      },
    ],
    skillAllocations: [
      {
        id: '最优',
        pattern: '212000211',
        weaponType: 'weapon1',
        description:
          '先点出2级武器，提高守火箭能力；3级被动提高容错和赶路能力；3级武器增加的伤害可以稍微削减不屈增加的血量带来的反制能力',
      },
      {
        id: '适合萌新',
        pattern: '122112000',
        weaponType: 'weapon1',
        description:
          '点出2级武器之后，点出3级俯冲。俯冲的自动索敌对萌新比较友好，而且3级时减少CD，大大提高容错率。',
      },
    ],
    knowledgeCardGroups: [
      {
        cards: ['S-蓄势一击', 'S-屈打成招', 'A-熊熊燃烧', 'C-猫是液体'],
        description:
          '上限极高。{屈打成招}用于拦截救人和换绑进行拉扯，不怕隐身救援，找节奏能力很强，管道图效果更佳。缺点是续航较差，容错率极低，对熟练度要求很高。',
        contributor: 'rumengif',
      },
      {
        cards: [[CardGroupType.Or, 'S-击晕', 'S-蓄势一击'], 'A-熊熊燃烧', 'A-细心', 'B-皮糙肉厚'],
        description:
          '有{击晕}{蓄势一击}两个变种，下限较高。开局提前布局放夹子，可以有效克制{幸运}，同时提高守火箭能力。对面选出多个破夹能力强的角色时慎用。',
      },
      {
        cards: ['S-蓄势一击', 'A-熊熊燃烧', 'A-加大火力', 'B-皮糙肉厚'],
        description: '适用地图和阵容最广，万金油卡组，上限也不错。但不推荐在牧场、酒店图带。',
      },
      {
        cards: [
          'S-蓄势一击',
          'A-熊熊燃烧',
          [1, 'A-加大火力', 'A-细心', 'B-皮糙肉厚'],
          [1, 'C-狡诈', 'B-攻其不备', 'B-捕鼠夹'],
          'C-猫是液体',
        ],
        description:
          '牧场、酒店图推荐带这套。一直采花可以弥补移速和续航的不足(亦可将{加大火力}替换为{细心}，对面有高伤或角色莱恩则换为{皮糙肉厚})。管道较多的图也适合。若有21知识点，可将{狡诈}换为{攻其不备}或{捕鼠夹}。',
      },
      {
        cards: ['S-蓄势一击', 'A-熊熊燃烧', 'A-加大火力', 'A-穷追猛打'],
        description: '推荐在游乐场及部分非管道大图带，方便开节奏保下限，面对打架队慎用。',
      },
    ],

    specialSkills: [
      {
        name: '蓄力重击',
        description:
          '推荐在对面选出魔术师时带，用于秒杀兔子大表哥，防止因为缺伤害导致处理不了兔子举秒飞而无法及时减员。',
      },
      {
        name: '应急治疗',
        description: '推荐新手带，保下限。',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '战术机动',
        type: 'active',
        description: 'Lv.0: 仅处于空中时才可释放。进入{飞行}状态。',
        detailedDescription:
          'Lv.0: 仅处于空中时才可释放。进入{飞行}状态，移动方式强制切换为[摇杆操作](仅支持四向移动：左上、右上、左下、右下)。“进入飞行状态”无cd，但飞行状态下无法俯冲。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: '无前摇',
        cancelableAftercast: '无后摇',
        canHitInPipe: false,
        aliases: ['冲刺', '俯冲'],
        cueRange: '本房间可见',
        skillLevels: [
          {
            level: 1,
            description:
              '解锁俯冲技能。飞行时点击技能可向正前方俯冲、拖动技能可向斜前方俯冲，对碰到的敌方造成短暂{眩晕}和伤害。长按技能可蓄力，略微提升俯冲效果和距离。',
            cooldown: 8,
            detailedDescription:
              '解锁俯冲技能。飞行时点击技能可向正前方俯冲，拖动技能可向斜前方俯冲，瞄准范围为自身正前方至正下方的90度角，附近有老鼠则会自动瞄向附近的老鼠俯冲。俯冲速度2000；长按技能可蓄力，期间水平移速降至550且不可转向，可点击道具键停止蓄力并保存蓄力效果。点击/蓄力0.5～1秒/蓄力1秒以上，冲刺时间为0.45/0.6/0.75秒，命中老鼠造成0.8秒{眩晕}和{35*,固定,不可致伤}/{37.5*,固定,不可致伤}/{40*,固定,不可致伤}伤害。俯冲期间可使用爪刀、技能和取消飞行。',
          },
          {
            level: 2,
            description: '提高蓄力期间的移速。',
            cooldown: 8,
            detailedDescription: '蓄力期间水平移速提升至850。',
          },
          {
            level: 3,
            description: '略微增加蓄力提升的伤害和{眩晕}时间',
            cooldown: 5,
            detailedDescription:
              '点击/蓄力0.5～1.0秒/蓄力1秒以上，伤害提升至{35*,固定,不可致伤}/{40*,固定,不可致伤}/{45*,固定,不可致伤}，{眩晕}时间延长至0.8/0.9/1.1秒',
          },
        ],
        videoUrl: 'https://b23.tv/LoKzcZf',
        forecast: 0,
        aftercast: 0,
      },
      {
        name: '追风双翼',
        type: 'weapon1',
        description:
          '未处于飞行状态时，向前释放{飓风}，对敌方造成伤害和{击退}。击退期间对触碰到的[敌方单位](过去版本曾经也会对追风汤姆本身造成伤害，现已修复)造成伤害和{眩晕}。\n处于飞行状态时，向正下方扔出{铁砧}，砸中敌方造成伤害和{眩晕}。\n当手中有老鼠时，会同时扔出老鼠并自动绑上碰到的火箭，但会被其他敌方单位阻挡。',
        detailedDescription:
          '未处于飞行状态时，向前释放{飓风}，前摇0.5秒，后摇0.75秒。飓风速度1000，存在2秒，[可推动沿途的道具和部分场景物](但飓风也会因此减速)，可被墙体阻挡，多个飓风也会互相挤压碰撞。飓风命中敌方将消失并对对方造成{20*,不可致伤}伤害和2秒{击退}，击退速度为550。被击退期间对触碰到的[敌方单位](过去版本曾经也会对追风汤姆本身造成伤害，现已修复)造成{35*,不可致伤}伤害和1.5秒{眩晕}。若同时撞击多个敌方单位，则均会受到飓风效果。飓风会被部分可被攻击的[中立生物](如森林牧场的鸭爸爸、鸭妈妈)阻挡。\n处于飞行状态时，向正下方扔出{铁砧}（无前后摇）。铁砧下落1.6秒或命中后将消失并对附近小范围敌方造成[一定伤害](与技能等级相关)和1.2秒{眩晕}（老鼠被铁砧眩晕期间及其效果结束后1秒内不会再受到铁砧效果）。铁砧可穿越平台，会被部分可被攻击的[中立生物](如森林牧场的鸭爸爸、鸭妈妈)阻挡。\n\n当手中有老鼠时，会[一同扔出老鼠](该操作会正常消耗一次技能)，老鼠将回复60Hp且随着被扔出的飓风/铁砧一同移动，自动绑上碰到的火箭；当该飓风/铁砧命中敌方或部分可被攻击的[中立生物](如森林牧场的鸭爸爸、鸭妈妈)后，被带走的老鼠才能正常行动；若以铁砧的形式扔出老鼠，则在铁砧命中或提前结束时同样会给予老鼠铁砧效果；老鼠在被扔出期间可使用技能、道具、进行交互，[免疫大多数伤害](追风的俯冲伤害、猫携带知识卡-长爪造成的普攻伤害除外)但不免疫控制，且[不可逃离](无法离开该范围，部分技能效果或被狗抓除外)。',
        canMoveWhileUsing: false,
        canUseInAir: true,
        cancelableSkill: ['道具键'],
        skillLevels: [
          {
            level: 1,
            description: '',
            detailedDescription: '铁砧造成{18*,固定,不可致伤}伤害。',
            cooldown: 9,
            charges: 2,
          },
          {
            level: 2,
            description: '提高飓风的持续时间。',
            cooldown: 9,
            detailedDescription: '提高飓风的持续时间至3.5秒。',
            charges: 3,
          },
          {
            level: 3,
            description: '提高铁砧的伤害。',
            cooldown: 9,
            detailedDescription: '铁砧改为造成{30*,固定,不可致伤}伤害。',
            charges: 3,
          },
        ],
        aliases: ['飓风', '铁砧'],
        cancelableAftercast: ['道具键'],
        canHitInPipe: false,
        cooldownTiming: '释放后',
        cueRange: '全图可见',
        forecast: 0.5,
        aftercast: 0.75,
        videoUrl: 'https://b23.tv/LoKzcZf',
      },
      {
        name: '追风状态',
        type: 'passive',
        skillLevels: [
          {
            level: 1,
            description: '无任何效果。',
          },
          {
            level: 2,
            description: '飞行状态下，Hp恢复略微提升。',
            detailedDescription: '飞行状态下，Hp恢复提升至5/s。',
          },
          {
            level: 3,
            description: '[走地状态下](不处于空中时)，飞行时间的累积速度提升；最大飞行时间延长。',
            detailedDescription:
              '[走地状态下](不处于空中时)，每秒增加1.5秒飞行时间，最多储存15秒。',
          },
        ],
        description:
          'Lv.0: [走地状态下](不处于空中时，即不包括处于跳跃，坠落等状态中)，逐渐累积飞行时间。未处于飞行状态时爪刀CD缩短。飞行状态下视野增大，可托起其他角色，并提高移速。飞行时[免疫控制](同时不会被米可采访锁定；不免疫虚弱)，但无法拾取道具、使用商店或进行交互（抓起老鼠除外）；受到伤害会减少飞行时间。飞行状态可随时退出，但会清空剩余飞行时间。飞行被[强制打断](如被变形、被打死)会暂时禁用{主动技能}。',
        detailedDescription:
          'Lv.0: [走地状态下](不处于空中时，即不包括处于跳跃，坠落等状态中)，每秒获得1秒飞行时间，最多储存10秒。未处于飞行状态时爪刀CD缩短35%；飞行状态下[视野范围增加55%](覆盖其他大部分远视效果，但可以和天宫-香炉远视效果叠加)，[可托起鼠单位](机器鼠、乾坤袋除外)，无视小平台阻挡，并提高移速至水平1015、竖直840。悬停时角色会自动向前以水平350、竖直30的速度下落。飞行时[免疫控制](不免疫虚弱)，但无法拾取道具、使用商店或进行交互（抓起老鼠除外）；受到伤害会减少2秒飞行时间。飞行状态可随时退出，但会清空剩余飞行时间。“退出飞行状态”这一操作无cd。飞行被[强制打断](如被变形、被打死)会使{主动技能}进入10秒CD。该CD不可通过吃蛋糕回复。',
        videoUrl: 'https://b23.tv/LoKzcZf',
      },
    ],
    aliases: ['猫头鹰', '追汤', '坠机汤姆', '蝙蝠'],
  },

  /* ----------------------------------- 如玉 ----------------------------------- */
  如玉: {
    description:
      '畅音阁的当家旦角如玉，身段灵动优雅，唱腔娴熟婉转，在多年苦练后，终于如愿在戏台上展现自己的风姿。作为一只猫，优秀的柔韧性，使得如玉的青旦角色身姿优雅，更将水袖与扇子舞动的如天外来仙。极佳的弹跳能力，更是帮助她的刀马旦角色在戏台上下翻飞，如同一位除暴安良的侠女。怀揣着心中的正义与对金城的眷恋，如玉手中常持一杆花枪。尽管没有法力，可她依旧尝试保卫自己的家园，守护金城的和平和安定。',
    EnglishName: 'Jade',
    catPositioningTags: [
      {
        tagName: '打架',
        level: 4,
        description: '{主动技能}提供解控，被动技能提供免疫眩晕和延迟虚弱，使如玉有很强的打架能力。',
        additionalDescription:
          '注意“舞花枪"期间没有霸体，可被敌方禁用技能类效果封锁而无法释放反击；"花枪反击"落地时没有霸体，可能被敌方道具或技能打断。',
      },
      {
        tagName: '进攻',
        level: 4,
        description:
          '技能和特殊爪刀均能造成伤害，前刺回马枪同时命中更是能造成极高额伤害。手中有老鼠时也能攻击。此外自身还拥有10攻击增伤。',
        additionalDescription: '',
      },
      {
        tagName: '翻盘',
        level: 3,
        description: '如玉的知识卡适配暴怒，且墙缝期道具多，容易触发花枪反击。',
        additionalDescription: '',
      },
    ],
    skillAllocations: [
      {
        id: '主点掷枪',
        pattern: '120220(0)11',
        weaponType: 'weapon1',
        description:
          '被动技能“戏剧转折”提供的“坚毅”效果能免疫眩晕并延迟虚弱，是如玉的核心。掷花枪升级能大幅减少CD，提高主动进攻的能力。{3级被动}会提高进入“坚毅”状态的回血量，可能不利于连续触发“坚毅”状态或{暴怒}，可视情况决定加点与否。',
      },
      {
        id: '主点被动',
        pattern: '120022(0)11',
        weaponType: 'weapon1',
        description:
          '提前加点被动技能能更早享受到免疫眩晕及{2级被动}的反击效果，提高被动打架能力，但一定程度上降低了主动进攻能力。',
      },
    ],
    knowledgeCardGroups: [
      {
        cards: ['S-暴怒', 'A-熊熊燃烧', 'A-穷追猛打', 'B-反侦察', 'C-猫是液体'],
        contributor: 'xiaotian',
        description:
          '在管道多的地图中可以使用。如玉较难找节奏，可以等机器鼠出洞后再选择房间，带{反侦察}打爆一只机器鼠后立刻升级，防止因缺少被动而导致找不到节奏。',
      },
      {
        cards: ['S-乘胜追击', 'S-暴怒', 'A-熊熊燃烧', [CardGroupType.Or, 'C-猫是液体', 'C-狡诈']],
        contributor: 'xiaotian',
        description:
          '推荐在森林牧场使用。也可把{猫是液体}换为{狡诈}，在御门酒店使用。{乘胜追击}增加移速，防止被拉扯。本卡组缺点在于开局节奏不好找，不过在森林牧场中可以采七色花弥补这点。',
      },
      {
        cards: ['S-暴怒', 'A-熊熊燃烧', 'A-细心', 'B-捕鼠夹', 'C-狡诈'],
        contributor: 'xiaotian',
        description: '推荐在夏日游轮I或II，以及太空堡垒中使用。',
      },
      {
        cards: [
          'S-暴怒',
          'A-熊熊燃烧',
          'A-穷追猛打',
          [CardGroupType.Or, 'A-加大火力', 'A-细心', 'A-心灵手巧'],
        ],
        description:
          '如玉的基础卡组。如玉被动提供的“坚毅”状态使她无需虚弱即可享受{暴怒}效果，{暴怒}提供的可观攻击增伤又能让如玉更容易造成敌方虚弱，从而退出“坚毅”状态，适配性不错。可根据需要将{加大火力}换为其他知识卡，例如{细心}或{心灵手巧}。',
      },
      {
        cards: ['S-暴怒', 'S-屈打成招', 'A-穷追猛打', 'A-加大火力'],
        description:
          '主打守火箭与墙缝期压制：{屈打成招}在手握老鼠或有老鼠在火箭上时提供其他老鼠视野，{加大火力}加速火箭燃烧，{暴怒}配合如玉被动在墙缝期提供高额攻击加成，{穷追猛打}提升前期追击与压制能力。',
      },
    ],
    specialSkills: [
      { name: '急速翻滚', description: '增强如玉的机动性。' },
      {
        name: '我生气了！',
        description: '大幅缩短特殊爪刀CD，配合跳跃劈枪的超大攻击范围能产生不错的效果。',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '玻璃杯', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '舞花枪',
        type: 'active',
        aliases: [],
        description:
          '舞起花枪，提高移速并免疫{碎片}、但无法使用道具和交互；间歇性对碰触的敌方造成伤害和[命中状态](该状态可叠加且特效与“减速”相同，但敌方移速实际无变化；游戏内原文中提到可对敌方造成“可叠加的减速”，亦有误)；受到来自敌方的伤害时，可触发“花枪反击”，若在技能释放1秒内受击会立刻自动反击。\n\n“花枪反击”：解除控制，减少{主动技能}CD，然后进行一次扫击，造成伤害和{眩晕}；若目标距离较远，则会{传送(状态)}到对方身后扫击。敌方因此虚弱时，会尝试将其击飞到附近的火箭上。',
        detailedDescription:
          '舞起花枪，持续5秒；使用技能瞬间如玉获得10%的加速，持续3.5秒；舞枪期间免疫碎片、可移动跳跃但无法使用道具和交互，每隔一段时间对碰触的敌方造成{8*,不受来源影响,不可致伤}伤害和1层[“花枪命中”状态](其特效与“减速”相同，但敌方移速实际无变化；游戏内原文中提到可对敌方造成“可叠加的减速”，亦有误)（无减速效果），该状态持续2.9秒且最高叠加4层。技能期间受到来自敌方的伤害时，可在1秒内点按["花枪反击"键](该按键位置和大小可进行调整)对其触发“花枪反击”。技能开启1秒内受击会立刻自动反击。\n\n“花枪反击”：立刻解除控制，结束技能并减少{主动技能}4秒CD；[若目标距离较近](处于以如玉模型中心为圆心，半径480的圆内)，则直接对前方[大范围内](推测：长752、高352，判定中心相对自身有约176、96的偏移)进行一次扫击(可移动释放)，对所有命中的目标造成{40*,不可致伤}和1.9秒{眩晕}，该扫击前摇0.3秒，后摇0.6秒，可通过跳跃劈枪取消释放；[若目标距离较远](不处于以如玉模型中心为圆心，半径480的圆内)，则会{传送}到目标正上方距离224处，并在0.3秒后再度{传送}到目标身后，然后对前方[大范围内](推测：长752、高352，判定中心相对自身有约176、96的偏移)进行一次扫击，对所有命中的目标造成{40*,不可致伤}伤害和1.9秒{眩晕}，该扫击前摇0.4秒，后摇0.55秒，无法主动取消。（传送前后摇期间无法主动取消动作，但失重落地的瞬间可以通过爪刀强制中止技能，这会吞掉技能的伤害和控制效果；扫击期间不可移动，但可通过方向键转向）\n[任意敌方](包括在特定模式下的“敌方猫咪”，不过对猫咪只有击飞而没有绑火箭效果)[因扫击伤害虚弱](包括进入“铁血”等状态)，且[扫击方向上有火箭](以如玉为半圆的圆心，半径约800的半圆内有空置火箭)时，则会[将其向火箭方向以3600的速度击飞](将其向火箭方向上直线击飞，击飞期间失重；该效果的瞄准有一定问题，可能出现多只虚弱敌方向同一个火箭方向扫击的情况，并且距离火箭过近时可能会出现向上击飞而未击飞到火箭上的情况)，碰到火箭时[自动绑上](正常触发绑火箭的-10秒引线效果及相关知识卡)。花枪反击可命中管道中的敌方。\n特别地，如果一次性击飞多只敌方，所有被击飞的老鼠会沿相同的轨迹向最近的同一个火箭飞行。没有被绑上火箭的敌方会在一段时间内做匀速直线运动，直到受到阻挡。该特性可用于在天宫、森林牧场等地图防守时流放敌方。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: '无前摇',
        forecast: 0,
        cooldownTiming: '释放时',
        skillLevels: [
          {
            level: 1,
            description: '[每0.8秒](游戏内原文为“每秒”，与实际情况不符)造成一次伤害。',
            cooldown: 12,
            detailedDescription:
              '技能释放时立刻造成一次伤害，随后[每0.8秒](游戏内原文为“每秒”，与实际情况不符)造成一次伤害，共7次。',
          },
          {
            level: 2,
            description: '改为每0.5秒造成一次伤害。',
            cooldown: 12,
            detailedDescription: '改为每0.5秒造成一次伤害，共10次。',
          },
          {
            level: 3,
            description:
              '命中状态叠加到第4层时清空，并使目标受到{眩晕}和伤害，该眩晕期间免疫舞花枪的效果。',
            detailedDescription:
              '“花枪命中”状态每叠加到第4层时清空，并使目标受到2.4秒{眩晕}和{20*,不可致伤}伤害，但该眩晕期间不会受到来自舞花枪的伤害和“花枪命中”状态。',
            cooldown: 12,
          },
        ],
        cueRange: '本房间可见',
        cancelableAftercast: ['其他技能键'],
      },
      {
        name: '掷花枪',
        type: 'weapon1',
        description:
          '掷出{花枪}，花枪飞行期间如玉移速增加；花枪会对碰到的敌方造成伤害；一段时间或再次使用技能时折返，命中折返前命中过的目标时，如玉可对其发动“花枪反击”。\n\n“花枪反击”：解除控制，减少{主动技能}CD，然后进行一次扫击，造成伤害和{眩晕}；若目标距离较远，则会{传送(状态)}到对方身后扫击。敌方因此虚弱时，会尝试将其击飞到附近的火箭上。',
        detailedDescription:
          '如玉向[指定方向](点按释放为面朝方向且略微偏上，拖动释放为指向方向)掷出{花枪}，同时技能进入1.5秒读条；花枪飞行期间如玉移速增加10%，[持续到花枪返回](当同时有多柄花枪被掷出时，任意一柄花枪返回都会结束该加速)；花枪沿直线飞行，飞行速度约1900，对[碰到](碰撞面积为圆形，半径约150)的敌方造成{20*,不受来源影响,不可致伤}伤害；花枪飞行1.7秒或读条期间再次使用技能时[折返回如玉身边](改为向如玉方向飞行，碰到如玉或累计飞行8.1秒后消失)，折返期间[碰到](碰撞面积为圆形，半径约150；敌方进入花枪范围至离开前只会受到一次伤害，因此折返开始时恰好处于花枪范围内的敌方不会受到二次伤害)敌方也会造成同等伤害，且当花枪折返[命中](包括命中持有护盾、无敌，或是虚弱的目标，甚至包括火箭起飞时待复活的目标——这会导致如玉瞬移到对方的复活位置进行花枪反击)折返前命中过的目标时，如玉可在1秒内点按["花枪反击"键](该按键位置和大小可进行调整)对其发动“花枪反击”。\n\n“花枪反击”：立刻解除控制，结束技能并减少{主动技能}4秒CD；[若目标距离较近](处于以如玉模型中心为圆心，半径480的圆内)，则直接对前方[大范围内](推测：长752、高352，判定中心相对自身有约176、96的偏移)进行一次扫击(可移动释放)，对所有命中的目标造成{40*,不可致伤}和1.9秒{眩晕}，该扫击前摇0.3秒，后摇0.6秒，可通过跳跃劈枪取消释放；[若目标距离较远](不处于以如玉模型中心为圆心，半径480的圆内)，则会{传送}到目标正上方距离224处，并在0.3秒后再度{传送}到目标身后，然后对前方[大范围内](推测：长752、高352，判定中心相对自身有约176、96的偏移)进行一次扫击，对所有命中的目标造成{40*,不可致伤}伤害和1.9秒{眩晕}，该扫击前摇0.4秒，后摇0.55秒，无法主动取消。（传送前后摇期间无法主动取消动作，但失重落地的瞬间可以通过爪刀强制中止技能，这会吞掉技能的伤害和控制效果；扫击期间不可移动，但可通过方向键转向）\n[任意敌方](包括在特定模式下的“敌方猫咪”，不过对猫咪只有击飞而没有绑火箭效果)[因扫击伤害虚弱](包括进入“铁血”等状态)，且[扫击方向上有火箭](以如玉为半圆的圆心，半径约800的半圆内有空置火箭)时，则会[将其向火箭方向以3600的速度击飞](将其向火箭方向上直线击飞，击飞期间失重；该效果的瞄准有一定问题，可能出现多只虚弱敌方向同一个火箭方向扫击的情况，并且距离火箭过近时可能会出现向上击飞而未击飞到火箭上的情况)，碰到火箭时[自动绑上](正常触发绑火箭的-10秒引线效果及相关知识卡)。花枪反击可命中管道中的敌方。\n特别地，如果一次性击飞多只敌方，所有被击飞的老鼠会沿相同的轨迹向最近的同一个火箭飞行。没有被绑上火箭的敌方会在一段时间内做匀速直线运动，直到受到阻挡。该特性可用于在天宫、森林牧场等地图防守时流放敌方。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['道具键'],
        cancelableAftercast: ['道具键'],
        skillLevels: [
          {
            level: 1,
            description: '',
            cooldown: 10,
          },
          {
            level: 2,
            description: '',
            cooldown: 7,
          },
          {
            level: 3,
            description: '',
            charges: 2,
            cooldown: 7,
          },
        ],
        cueRange: '本房间可见',
        cooldownTiming: '释放后',
      },
      {
        name: '戏剧转折',
        type: 'passive',
        description:
          '如玉只能使用特殊爪刀：可在手中有老鼠时释放，[无法直接抓起老鼠](即无法抓起被拍子控制的老鼠)，[不受爪刀相关效果影响](无法受到知识卡-击晕、猛攻、蓄势一击、长爪；特技-全垒打，长爪一击，勇气爪刀影响，无法为知识卡-乘胜追击叠加层数；不受缴械及其它禁用爪刀效果影响)，两种爪刀共用CD。\n1.前刺回马枪：在地面时释放，分为2段：前刺枪对身前敌方造成伤害，命中时获得加速；回马枪对身后敌方造成伤害和{击退}，若两枪命中相同目标，则改为造成{眩晕}并[额外](与原伤害分为不同的两段，且后于原伤害结算)造成极高伤害。\n2.跳跃劈枪：在空中时释放，对身前大范围内的敌方造成伤害，命中时获得加速。',
        detailedDescription:
          '如玉无法释放常规爪刀，但拥有两种特殊爪刀，特殊爪刀可在手中有老鼠时释放，[无法触发常规爪刀效果](无法直接抓起被拍子控制的老鼠，无法破坏莱恩-蘸水笔创造的方块)，[不受爪刀相关效果影响](无法受到知识卡-击晕、猛攻、蓄势一击、长爪；特技-全垒打，长爪一击，勇气爪刀影响，无法为知识卡-乘胜追击叠加层数；不受缴械及其它禁用爪刀效果影响)，[CD计算规则与爪刀相同](可被影响爪刀CD的效果影响，如变身药水及特技-“我生气了！”)，且[不会被封锁](既不会被“禁用爪刀”相关状态禁用，也不会被“禁用技能”相关状态禁用)；可打断{主动技能}；[两种特殊爪刀共用CD](共用爪刀CD，释放跳跃劈枪时会重置前刺回马枪的状态)。\n\n1.前刺回马枪：[在地面时可释放](可利用“跳放”技巧进行空中释放，详见机制相关文章)，分为2段：\n前刺枪（[前摇0.35秒，后摇0.1秒](可移动释放，不可空中释放，可被道具键取消前后摇（取消前摇会直接进入CD）)）：对身前约450范围内的敌方造成{35*,可致伤}伤害，命中非虚弱敌方时获得20%加速，持续3.5秒；\n回马枪（[前摇0.35秒，后摇0.35秒](可移动释放，不可空中释放，可被道具键取消前后摇（取消前摇会直接进入CD）)）：对身后约450范围内的敌方造成{35*,可致伤}伤害，并{击退}对方约100距离，若命中[被前刺枪命中过的目标](指被同一轮前刺回马枪的第一段命中过的目标，包括初次命中时处于虚弱状态的目标，或是再次命中时持有护盾的目标，但不包括再次命中时已虚弱的目标)，则[额外](与原伤害分为不同的两段，且后于原伤害结算)造成{100*,可致伤}伤害和0.5秒{眩晕}（[与常规眩晕略有区别](该状态实际效果与眩晕类似，但角色头顶并未出现“眩晕”图标；动作与击退类似，但击退距离为0，且会中断回马枪原本的击退效果)），且不再造成{击退}。\n\n2.跳跃劈枪（[前摇0.1秒，后摇0.45秒](可移动释放，可被移动、跳跃、道具键取消前后摇（取消前摇会直接进入CD）)）：在空中时可释放，对身前[约500范围内](500指横向判定范围。该攻击的纵向判定范围远大于常规爪刀)的敌方造成{35*,可致伤}伤害，命中非虚弱敌方时获得20%加速，持续3.5秒。跳跃劈枪有概率出现丢伤害bug（出现命中判定但不造成伤害），[触发条件暂不明确](根据目前的触发情况来看，可能与“过快地取消后摇”和/或“目标与如玉距离过远”有关)。\n\n如玉变为粉笔猫/大星星后释放常规爪刀，且该常规爪刀也不受缴械影响。',
        skillLevels: [
          {
            level: 1,
            description:
              '被[击倒](即即将进入虚弱时)时改为进入10秒“坚毅”状态：解除并免疫控制、回复Hp、移速提高；状态结束时进入{猫虚弱}，击倒敌方则提前解除状态并避免后续虚弱。',
            detailedDescription:
              '[因其他原因虚弱时](即：不因本技能提供的“坚毅”导致虚弱时)[改为进入10秒“坚毅”状态](仍会触发以虚弱为判定条件的效果，如鼠方的击倒敌方获得金钱效果及终结赏金，和知识卡-越挫越勇，暴怒，乘胜追击（失去层数）等)：立即解除控制并回复100Hp、移速提高15%、免疫{眩晕}和{猫虚弱}，期间对任意敌方造成虚弱则提前解除该状态。“坚毅”状态正常结束时，如玉进入{猫虚弱}。',
          },
          {
            level: 2,
            description:
              '[击倒如玉](包括通过攻击使如玉Hp恰好为零，但未进入“坚毅”状态的情况)的敌方在30秒内无法对如玉造成{眩晕}和{猫虚弱}。如玉在{眩晕}期间受到敌方攻击可触发“花枪反击”。',
            detailedDescription:
              '[使如玉Hp归零](包括通过攻击使如玉Hp恰好为零，但未进入“坚毅”状态的情况)的敌方在30秒内无法对如玉造成{眩晕}和{猫虚弱}（敌方被抓起时提前解除该状态）。如玉在{眩晕}期间再次受到敌方攻击可触发“花枪反击”。',
          },
          {
            level: 3,
            description:
              '“坚毅”会回复更多Hp，且对敌方造成{眩晕}即可解除。{2级被动}效果的持续时间延长为60秒。',
            detailedDescription:
              '“坚毅”改为回复200Hp，且对敌方造成{眩晕}即可解除。{2级被动}效果的持续时间延长为60秒。',
          },
        ],
      },
    ],

    characterRelationOverrides: {
      巴特: {
        kind: 'counteredBy',
        tags: ['拉扯', '自保'],
        isMinor: false,
        description:
          '巴特的自保能力较强。飞行时无法通过前刺回马枪击倒如玉，跳跃劈枪伤害不足，花枪反击又难以命中；同时，如玉的特殊爪刀机制使其无法打破巴特的蛛丝茧。<无内容>',
      },
      音乐家杰瑞: {
        kind: 'counterEachOther',
        isMinor: false,
        description:
          '音乐家杰瑞可以通过位移/冰冻保鲜来骗如玉花枪反击从而打断技能，但音乐家杰瑞狂想状态和残血携带绝地反击知识卡下拥有较高伤害，容易触发如玉坚毅。同时音乐家的位移是连续控制，会触发如玉2级被动造成反击。',
      },
    },
  },

  /* ----------------------------------- 侦探汤姆 ----------------------------------- */
  侦探汤姆: {
    description:
      '夜幕笼罩时，神秘侦探社悄然营业。这里活跃着两位声名远播的侦探：侦探汤姆与侦探杰瑞。每当夜色降临，他们便压低帽檐，调试好随身设备，静候那些光怪陆离的案件上门。',
    aliases: ['侦汤'],
    EnglishName: 'Detective Tom',
    catPositioningTags: [
      {
        tagName: '追击',
        level: 4,
        description:
          '{主动技能}可锁定老鼠侦查/追击，{武器技能}能对目标造成强力负面状态，轮椅能避免因自身虚弱导致被拉开距离，此外10线索值提供的主动轮椅也能用于拉进距离或躲避关键控制。',
        additionalDescription: '',
      },
      {
        tagName: '翻盘',
        level: 4,
        description: '积累50点线索值后，第二次绑同一老鼠可直接被放飞，一旦鼠方出现失误即可翻盘。',
        additionalDescription: '',
      },
    ],
    skillAllocations: [
      {
        id: '放大镜',
        pattern: '202121100',
        weaponType: 'weapon1',
        description: '前期更快收集线索，点出二级放大镜并增加击倒能力，后期通过锁定来增加追击能力',
      },
      {
        id: '锁定',
        pattern: '10[02]22110',
        weaponType: 'weapon1',
        description: '更适合针对三保一阵容',
      },
    ],
    knowledgeCardGroups: [
      {
        cards: ['S-乘胜追击', 'S-击晕', 'B-恐吓', 'C-猫是液体'],
        description:
          '乘胜追击使其拥有更好的追击能力，击晕使其更好补伤害，恐吓增加对局时长使其更好发挥，猫是液体凑费用，并且更好面对管道图',
      },
      {
        cards: ['S-乘胜追击', 'S-猛攻', 'A-穷追猛打', 'B-恐吓'],
        description:
          '利用猛攻和放大镜来处理，很多依赖技能并且棘手的角色，穷追弥补了前期没击晕没二级放大镜，不好补伤害',
      },
      {
        cards: ['S-蓄势一击', 'S-乾坤一掷', 'A-心灵手巧', 'A-穷追猛打'],
        description:
          '蓄势一击和乾坤一掷用来补伤害，心灵手巧提高绑火箭速度，穷追猛打用来起第一波节奏。',
      },
      {
        cards: ['S-乘胜追击', 'B-恐吓', 'A-穷追猛打', 'C-猫是液体', 'B-攻其不备'],
        description:
          '乘胜穷追和攻其不备可以快速跑图，打死一只老鼠之后利用穷追猛打去别处拾取线索的同时利用恐吓控住奶酪进度，可以使前期获得相当可观的线索数量。',
      },
    ],
    specialSkills: [
      {
        name: '蓄力重击',
        description: '侦探汤姆缺伤害，蓄力重击可补充伤害。',
      },
      {
        name: '我生气了！',
        description: '侦探汤姆依赖爪刀造成伤害，{我生气了！}能提高容错。',
      },
      {
        name: '全垒打',
        description: '进一步的提高移速和伤害，并且与道具产生的反应，实战中利用好，能打出不错的效果',
      },
    ],
    recommendedStorePlans: [
      {
        items: ['盘子', '苍蝇拍', '老鼠夹', '护盾饮料'],
        description: '兼顾控场、追击与自保。',
      },
    ],
    skills: [
      {
        name: '侦探锁定',
        type: 'active',
        description:
          '选择一只敌方老鼠进行锁定。锁定期间：在小地图上展示该老鼠的位置；其移动时会留下踪迹，自身接触踪迹会获得加速；自身对非锁定的老鼠造成的伤害降低，受到非被锁定目标对自身造成的伤害和{眩晕}大幅降低。',
        detailedDescription:
          '侦探汤姆通过外置轮盘[选择一只敌方老鼠](被{绑上火箭}或{放飞}的老鼠除外)进行锁定，对目标赋予“被锁定”状态，移除其护盾和部分变身效果，并对自身赋予“锁定”状态，持续一段时间。\n\n“锁定”：侦探汤姆对非“被锁定”目标造成的伤害变为原先的0.6倍；非“被锁定”目标对侦探汤姆造成的伤害和{眩晕}状态时长变为原先的0.2倍。\n“被锁定”：持续在敌方小地图上显示位置；每移动约100距离，会生成1片“踪迹”。\n“踪迹”：[侦探汤姆](包括侦探汤姆的队友)接触后{移速}×1.2，重复触碰仅刷新持续时间；场上最多同时存在25片“踪迹”，超出上限后最先生成的“踪迹”会消失；“锁定”与“被锁定”状态结束时，所有“踪迹”统一消失。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        cancelableSkill: ['跳跃键', '道具键'],
        cancelableAftercast: ['移动键', '跳跃键', '道具键'], // TODO: 一说无后摇
        cooldownTiming: '释放时',
        cueRange: '随距离远近变化',
        forecast: 1,
        skillLevels: [
          {
            level: 1,
            description: '“锁定”持续7秒。',
            detailedDescription: '“锁定”与“被锁定”持续7秒。',
            cooldown: 10,
          },
          {
            level: 2,
            description: '“锁定”的持续时间延长至10秒。',
            detailedDescription: '“锁定”与“被锁定”的持续时间延长至10秒。',
            cooldown: 10,
          },
          {
            level: 3,
            description: '“锁定”期间，增加自身爪刀攻击范围。',
            detailedDescription: '“锁定”期间，增加30%自身爪刀攻击范围。',
            cooldown: 10,
          },
        ],
      },
      {
        name: '侦探放大镜',
        type: 'weapon1',
        aliases: ['放大镜'],
        description:
          '举起放大镜释放射线照射敌方，射线[每0.3秒对敌方叠加一层“$被照射$text-orange-500#”状态](会被{隐身}状态免疫)，使其减速，叠满6层后转化为“被看穿”状态，使敌方反向、禁用技能与道具、受到的伤害增加、[体型变大](对于受击范围来说，仅纵向变大，横向不变)。侦探汤姆对该敌方造成伤害后6秒内自身爪刀CD减半、[免疫禁用爪刀效果](包括知识卡-{缴械}、天使杰瑞-{神之惩戒}、玛丽-{贵族礼仪})。',
        detailedDescription:
          '长按并拖动技能键，持续[释放一道射线照射指定位置](有最远距离限制，范围为圆形；\n射线会被天花板、{墙壁}、{地面}阻挡)，[当照射的位置有目标时视为命中目标](除非目标隐身)。射线每0.3秒对命中的目标施加1层“被照射”状态；松开技能键结束释放；若技能释放后1.9秒内[主动](因受控制而被动取消时，无减免CD效果)取消，则下一次使用CD变为1秒；放大镜可使用两次时，1.9秒内连续点击两次会导致可使用次数被吞掉一次；若持续长按不取消，则技能最长持续20秒；手中有老鼠时无法使用。\n技能释放期间，侦探汤姆可照常移动、跳跃、使用爪刀或主动技能，且以上行为不会中断技能；[但无法拾取或使用道具](若此时点击或拖动道具键，则射线照射的位置不再随技能键的拖动而移动)。\n\n“被照射”：可叠加，4秒内未继续叠加时清空层数，最高可叠加6层；减少5%移速与2%跳跃高度，减速与减跳效果各自不可叠加。叠加至6层后，目标失去“被照射”状态，并获得“被看穿”状态与持续6秒的{反向}状态。\n\n“被看穿”：持续3秒；禁用技能与道具；受到的伤害提高；免疫“被照射”状态；被猫抓住时，使抓住自身的猫绑火箭速度×2，持续10秒；[自身体型变大](仅纵向变大，横向不变)。\n侦探汤姆对“被看穿”的敌方造成伤害后，自身爪刀CD减半，且[免疫禁用爪刀效果](包括知识卡-{缴械}、天使杰瑞-{神之惩戒}、玛丽-{贵族礼仪})，持续6秒\n\n“被照射”与“被看穿”均无视{无敌}、{护盾}、{霸体}状态，但{无敌}、{护盾}状态不会受到减速效果影响；两种状态不会同时存在于同一目标。处于{鼠虚弱}状态中的老鼠不会被添加“被看穿”状态。\n\n手动拖动放大镜射线命中敌方后（无论是否成功施加“被照射”），将触发“光线自动锁定”；当拖动技能按键角度超过240°或目标离开范围时，将退出“光线自动锁定”。\n侦探汤姆对处于“被锁定”状态的目标使用放大镜射线时，若目标位于技能最大范围略小范围内，则会触发“联动自动锁定”；“联动自动锁定”状态下无法通过拖动角度取消，仅能通过目标离开范围解除。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        forecast: 0,
        aftercast: 0,
        cancelableSkill: '无前摇',
        cancelableAftercast: '无后摇',
        cooldownTiming: '释放后',
        cueRange: '随距离远近变化',
        skillLevels: [
          {
            level: 1,
            description: '处于“被看穿”状态下的目标受到的来自侦探汤姆的伤害增加{30,固定}',
            detailedDescription:
              'CD为10秒。处于“被看穿”状态下的目标每次受到来自侦探汤姆的伤害时，额外受到{30,固定}',
            cooldown: 10,
            charges: 2,
          },
          {
            level: 2,
            description: '处于“被看穿”状态下的目标受到的来自侦探汤姆的伤害增加{50,固定}',
            detailedDescription:
              '处于“被看穿”状态下的目标每次受到来自侦探汤姆的伤害时，额外受到{50,固定}',
            cooldown: 10,
            charges: 2,
          },
          {
            level: 3,
            description: '',
            cooldown: 8,
            charges: 2,
          },
        ],
      },
      {
        name: '明察秋毫',
        type: 'passive',
        description:
          '自身虚弱时间大幅降低，但起身后会坐上轮椅，期间仅可移动和跳跃（本效果无需升级被动即会生效）。\n本技能升级后，敌方进行部分行为时会掉落{线索}。侦探汤姆可以拾取线索并逐步强化自身，每收集10线索$依次$font-bold#获得以下能力：⒈可主动坐上轮椅，快速移动并获得{隐身（状态）}；⒉受击会[获得{隐身（状态）}效果](使用道具或进行任意交互后会显形)；⒊[受击获得的隐身效果强化](不再会因为使用道具或进行任意交互而显形)；⒋每15秒获得全局透视；⒌将「已被绑上火箭至少一次的老鼠」绑上火箭时，直接放飞该老鼠。\n线索值上限为50点。进入墙缝期后，失去20线索值。',
        detailedDescription:
          '进入{猫虚弱}状态时，2秒后将自动起身，并获得“侦探汤姆虚弱状态”：持续5秒；{无敌}；可进行移动与跳跃；无法进行交互、捡起道具、使用爪刀、使用主动技能或特技。（本效果无需升级被动即会生效）\n\n侦探汤姆拥有“线索值”机制。本技能升级后，敌方进行部分行为时会掉落{线索}。\n“线索”：侦探汤姆靠近后自动拾取，并增加自身“线索值”；[同类行为产生的线索有生成数量上限](该改动具体数值机制待测试)。\n“线索值”仅可通过拾取“线索”增加，上限为50点；进入墙缝期后，自身“线索值”减少20。\n达到不同“线索值”时，将获得额外能力：\n$达到10点$text-blue-700 dark:text-blue-300 font-bold#：获得技能“轮椅”，CD为6.5秒。释放后进入持续3秒的“轮椅状态”，期间移速增加35%，跳跃能力提高40%，并获得持续2秒的{隐身}；释放后每秒恢复10Hp，持续10秒。\n$达到20点$text-blue-700 dark:text-blue-300 font-bold#：健康值降低时，进入“侦探汤姆隐身”：{隐身}，持续4秒，使用道具或进行任意交互后显形。\n$达到30点$text-blue-700 dark:text-blue-300 font-bold#：“侦探汤姆隐身”不再会因为使用道具或进行任意交互而显形，隐身期间移速不会低于正常移速。\n$达到40点$text-blue-700 dark:text-blue-300 font-bold#：每15秒对自身施加“发现”状态，并对敌方施加“被发现”状态。“发现”：显示敌方在地图上的位置，无视部分[隐藏小地图效果](如侦探杰瑞Lv.2被动、机器鼠状态)，持续3秒，会被{降落伞}免疫。“被发现”：无实际效果，仅对鼠方提示。\n$达到50点$text-blue-700 dark:text-blue-300 font-bold#：侦探汤姆在同一局内第2次及以上绑上同一只敌方老鼠时，直接放飞该老鼠。',
        canMoveWhileUsing: true,
        canUseInAir: true,
        skillLevels: [
          {
            level: 1,
            description:
              '敌方老鼠喝药水、拾取道具、推奶酪、救援队友、造成或受到伤害时，会生成“线索”。',
            detailedDescription:
              '敌方老鼠喝药水、拾取道具、推奶酪、救援队友时，或侦探汤姆对敌方造成伤害、受到敌方伤害时，将在目标附近约150范围内生成“线索”；敌方进行推奶酪或救援队友成功时，额外生成1个“线索”。不同行为间掉落的线索不会互相顶替消失。',
          },
          {
            level: 2,
            description: '被{侦探锁定}锁定的目标每次掉落“线索”时，额外生成1个“线索”。',
          },
          {
            level: 3,
            description: '自身虚弱后坐上轮椅期间移速提高20%。',
            detailedDescription: '自身虚弱后进入的“侦探汤姆虚弱状态”期间移速提高20%。',
          },
        ],
      },
    ],
  },
} as const satisfies Readonly<Record<string, CharacterDefinition | PartialCharacterDefinition>>;

// Process character definitions to assign IDs and process skills
const catCharacters = processCharacters(catCharacterDefinitions, 'cat');

// Generate character image URLs in bulk
const pristineCatCharactersWithImages = Object.fromEntries(
  Object.entries(catCharacters).map(([characterId, character]) => [
    characterId,
    {
      ...character,
      imageUrl: AssetManager.getCharacterImageUrl(characterId, 'cat'),
      skills: AssetManager.addSkillImageUrls(characterId, character.skills, 'cat'),
    },
  ])
);

export function createCatCharactersWithImages() {
  return structuredClone(pristineCatCharactersWithImages);
}

export const catCharactersWithImages = createCatCharactersWithImages();
