import type { Trait } from './types';

export const createTraitsData = (): Record<string, Trait> => ({
  /**
   * 格式说明：
   * 一条特性包括group，description和isMinor（可选）。其中group由若干个singleItem（即{name,type,factionId?}）组成
   * 可以用[]框选数个singleItem形成singleItem[]，代表"或"，也就是"其中之一"。[]最多嵌套一层。
   * type='itemGroup'时，代表加入组合，组合会在索引时进行拆解并对每个内容单独判断归属（与[]嵌套类似），在显示时只显示名称。组合可与[]进行嵌套，最多一层
   * 现已支持对type='buff'的拆解，会拆解其来源，逻辑与itemGroup类似
   * 附加格式1：spacialCase可添加特例，用于覆盖itemGroup或buff拆解而来的对象的文本。显示规则为：特例的相关文本会优先被匹配，若成功匹配中特例，则在后续匹配本体时不会拆解itemGroup和buff，反之则正常拆解。
   * 附加格式2：excludeFactionId用于在拆解itemGroup和buff时针对性删除'cat'或'mouse'阵营的拆解结果
   *
   * 填写说明：
   * singleItem的name不要用别名，否则会出现索引问题
   * factionId仅用于区分特技里的两个急速翻滚/应急治疗，平时不需要填写
   * */
  //------------------以下特性填写时间较早，采用主体命名；新填写的特性采用录入时间命名------------------/
  汤姆5: {
    group: [
      { name: '手型枪', type: 'entity' },
      [
        { name: '铁血', type: 'knowledgeCard' },
        { name: '喜剧之王', type: 'skill' },
      ],
    ],
    description: '老鼠因手型枪伤害而进入铁血或1级喜剧之王的状态时，仍会受到后续眩晕。',
  },
  汤姆6: {
    group: [
      { name: '手型枪', type: 'entity' },
      { name: '鼠虚弱', type: 'buff' },
    ],
    description:
      '手型枪可以抓回虚弱的老鼠，且会正常生效眩晕及[3级的直接抓起效果](效果持续期间，汤姆爪刀命中虚弱老鼠时会将其直接抓起)。',
  },
  汤姆7: {
    group: [
      { name: '手型枪', type: 'entity' },
      [
        { name: '比利鼠', type: 'entity' },
        { name: '巨型比利鼠', type: 'entity' },
      ],
    ],
    description:
      '手型枪可以抓回比利鼠，且比利鼠会受到眩晕。若手型枪已满3级且比利鼠在受手型枪眩晕期间解除变身状态，则可将该老鼠直接抓起。',
  },
  布奇1: {
    group: [
      { name: '垃圾盖', type: 'skill' },
      { name: '可破碎道具', type: 'itemGroup' },
    ],
    description:
      '2级垃圾盖可以直接震碎可破碎道具（{番茄}除外）。被垃圾盖震碎的道具会产生投掷命中墙壁/地面时的破碎效果。',
  },
  布奇2: {
    group: [
      { name: '垃圾盖', type: 'skill' },
      [
        { name: '纸盒', type: 'itemGroup' },
        { name: '面粉袋', type: 'item' },
      ],
    ],
    description: '2级垃圾盖无法震碎纸盒或面粉袋。',
  },
  托普斯1: {
    group: [{ name: '托普斯分身', type: 'entity' }, [{ name: '捕鼠夹', type: 'knowledgeCard' }]],
    description: '托普斯分身继承的捕鼠夹等知识卡效果可以与托普斯自身叠加，效果因此翻倍。',
  },
  托普斯2: {
    group: [
      { name: '托普斯分身', type: 'entity' },
      [
        { name: '知识渊博', type: 'knowledgeCard' },
        { name: '熊熊燃烧', type: 'knowledgeCard' },
      ],
    ],
    description: '托普斯分身无法继承知识渊博、熊熊燃烧等知识卡的效果。',
  },
  托普斯3: {
    group: [
      { name: '托普斯分身', type: 'entity' },
      { name: '托普斯', type: 'character' },
      [{ name: '打开的老鼠夹', type: 'entity' }], //todo：修正buff的显示逻辑，然后在此处重新添加“虚弱”
    ],
    description: '3级托普斯分身无法转移由老鼠夹或虚弱导致的控制效果。',
  },
  托普斯4: {
    group: [
      { name: '托普斯分身', type: 'entity' },
      { name: '格挡之剑', type: 'skill' },
    ],
    description: '格挡之剑的主动戳击无法命中托普斯分身，只有被动反击才能命中。',
  },
  托普斯5: {
    group: [
      { name: '捕虫网', type: 'skill' },
      [
        { name: '免控', type: 'buff' },
        { name: '霸体', type: 'buff' },
        { name: '绝对霸体', type: 'buff' },
      ],
    ],
    description: `捕虫网可以网住处于免控、霸体状态的老鼠。`,
    spacialCase: [
      {
        group: [
          { name: '捕虫网', type: 'skill' },
          { name: '降落伞', type: 'skill' },
        ],
        description: '捕虫网无法网住降落伞期间的罗宾汉杰瑞。',
      },
      {
        group: [
          { name: '捕虫网', type: 'skill' },
          { name: '格挡之剑', type: 'skill' },
        ],
        description: '捕虫网无法网住格挡期间的剑客杰瑞。',
      },
    ],
    excludeFactionId: 'cat',
  },
  托普斯6: {
    group: [
      { name: '捕虫网', type: 'skill' },
      { name: '鼠方变身效果', type: 'itemGroup' },
    ],
    description: `捕虫网无法网住变身期间的老鼠。`,
  },
  托普斯7: {
    group: [
      { name: '捕虫网', type: 'skill' },
      { name: '兔子先生', type: 'entity' },
    ],
    description: '捕虫网无法网住兔子先生。',
  },
  莱特宁1: {
    group: [
      { name: '瞬移闪击', type: 'skill' },
      { name: '牛仔吉他', type: 'skill' },
    ],
    description: `莱特宁使用3级瞬移闪击瞬移到正在弹奏吉他的牛仔杰瑞身后时，牛仔杰瑞会先眩晕，因此莱特宁不会陷入眩晕（除非牛仔杰瑞有霸体/护盾等效果）。`,
  },
  莱特宁2: {
    group: [
      [
        { name: '咸鱼', type: 'entity' },
        { name: '穷追不舍', type: 'skill' },
      ],
      [
        { name: '应急治疗', type: 'specialSkill', factionId: 'mouse' },
        { name: '牛仔吉他', type: 'skill' },
      ],
    ],
    description:
      '应急治疗和2级牛仔吉他可以解除咸鱼附加的腥味debuff，也可以解除1级穷追不舍附加的debuff。',
  },
  牛仔汤姆1: {
    group: [
      { name: '斗牛', type: 'entity' },
      [
        { name: '可破碎道具', type: 'itemGroup' },
        { name: '纸盒', type: 'itemGroup' },
        { name: '面粉袋', type: 'item' },
        { name: '仙人掌', type: 'itemGroup' },
      ],
    ],
    description:
      '斗牛可以破坏可破碎道具（{冰块}和{番茄}除外），以及纸盒、面粉袋、吊灯、牛仔杰瑞的仙人掌等。被破坏的可破碎道具会产生投掷命中墙壁/地面时的破碎效果，而纸盒、面粉袋、仙人掌会直接消失。',
  },
  牛仔汤姆2: {
    group: [
      { name: '斗牛', type: 'entity' },
      { name: '格挡之剑', type: 'skill' },
    ],
    description: '剑客杰瑞格挡期间，可以使碰撞自身的斗牛立即消失。',
  },
  牛仔汤姆3: {
    group: [
      { name: '斗牛', type: 'entity' },
      [
        { name: '方块', type: 'entity' },
        { name: '强化方块', type: 'entity' },
      ],
    ],
    description: '方块可以阻挡斗牛，使其折返。',
  },
  牛仔汤姆4: {
    group: [
      { name: '鞭子', type: 'skill' },
      [
        { name: '可破碎道具', type: 'itemGroup' },
        { name: '纸盒', type: 'itemGroup' },
        { name: '面粉袋', type: 'item' },
        { name: '仙人掌', type: 'itemGroup' },
      ],
    ],
    description:
      '鞭子可以破坏可破碎道具（{冰块}和{番茄}除外），以及纸盒、面粉袋、吊灯、牛仔杰瑞的仙人掌等。被破坏的可破碎道具会产生投掷命中墙壁/地面时的破碎效果，而纸盒、面粉袋、仙人掌会直接消失。',
  },
  牛仔汤姆5: {
    group: [
      { name: '说出你的故事', type: 'skill' },
      { name: '仙人掌弹弓', type: 'skill' },
    ],
    description:
      '牛仔汤姆位于米可采访范围内时，每射出1颗仙人掌球均会额外叠加1层素材（与其它素材叠加方式不冲突）。',
  },
  牛仔汤姆6: {
    group: [
      { name: '游刃有余', type: 'skill' },
      [
        { name: '兔子先生', type: 'entity' },
        { name: '侦探泰菲分身', type: 'entity' },
        { name: '饮料分身', type: 'entity' },
      ],
    ],
    description: '牛仔汤姆击倒部分NPC类衍生物也能触发2级游刃有余效果，如兔子先生，侦探泰菲分身等。',
  },
  牛仔汤姆7: {
    group: [
      { name: '游刃有余', type: 'skill' },
      [
        { name: '大星星', type: 'entity' },
        { name: '星星-敌方', type: 'entity' },
      ],
    ],
    description: '牛仔汤姆变身为大星星时，吐出的星星可以触发3级游刃有余的效果。',
  },
  图多盖洛1: {
    group: [
      { name: '飞吻', type: 'entity' },
      { name: '牛仔吉他', type: 'skill' },
    ],
    description: '2级牛仔吉他可以解除飞吻造成的吻痕效果。',
  },
  图多盖洛2: {
    group: [
      { name: '香水区域', type: 'entity' },
      { name: '干扰器', type: 'entity' },
    ],
    description: '2级干扰器生效期间可以暂时无视香水区域的负面效果。',
  },
  图多盖洛3: {
    group: [
      { name: '香水区域', type: 'entity' },
      [
        { name: '鞭炮', type: 'itemGroup' },
        { name: '火药桶', type: 'entity' },
        { name: '火箭炮', type: 'entity' },
      ],
    ],
    description:
      '爆炸带有受力效果，因此鞭炮、火药桶、火箭炮的爆炸效果可以将香水区域炸飞（沿直线飞出场外）。',
  },
  图多盖洛4: {
    group: [
      { name: '香水区域', type: 'entity' },
      [
        { name: '魔音穿耳', type: 'skill' },
        { name: '香风折扇', type: 'skill' },
        { name: '闪亮营救', type: 'skill' },
        { name: '勇往直前', type: 'skill' },
        { name: '滑步踢', type: 'skill' },
      ],
    ],
    description:
      '魔音穿耳、3级香风折扇、闪亮营救（满怒落地）、勇往直前、滑步踢的技能效果可以将香水区域弹飞（沿直线飞出场外）。',
  },
  图多盖洛5: {
    group: [
      { name: '魅力甲油', type: 'skill' },
      [
        { name: '击晕', type: 'knowledgeCard' },
        { name: '猛攻', type: 'knowledgeCard' },
        { name: '乘胜追击', type: 'knowledgeCard' },
      ],
    ],
    description: '[部分](具体生效范围待补充)与爪刀有关的知识卡、特技能对甲油额外爪击区域生效。',
  },
  侍卫汤姆1: {
    group: [
      { name: '警戒', type: 'skill' },
      { name: '远视饮料', type: 'item' },
    ],
    description: '警戒能清除由远视饮料提供的远视。',
  },
  侍卫汤姆2: {
    group: [
      { name: '警戒', type: 'skill' },
      { name: '必备专业素养', type: 'skill' },
    ],
    description: '警戒无法清除部分永久类远视效果，包括：必备专业素养提供的远视。',
  },
  侍卫汤姆3: {
    group: [
      { name: '警戒', type: 'skill' },
      [
        { name: '隐身饮料', type: 'item' },
        { name: '隐身', type: 'skill' },
        { name: '分身大师', type: 'skill' },
        { name: '星星', type: 'entity' },
        { name: '魔咒强身', type: 'skill' },
      ],
    ],
    description:
      '警戒能清除大部分隐身效果，包括：隐身饮料、太空堡垒科研舱、部分技能（隐身、分身大师、星星（1星）、2级魔咒强身）提供的隐身。',
  },
  侍卫汤姆4: {
    group: [
      { name: '警戒', type: 'skill' },
      [
        { name: '护盾', type: 'buff' },
        { name: '无敌', type: 'buff' },
      ],
    ],
    description: '警戒能清除大部分护盾效果，以及有"护盾"特效的无敌效果。',
    spacialCase: [
      {
        group: [
          { name: '警戒', type: 'skill' },
          [
            { name: '恶魔之门', type: 'entity' },
            { name: '野生体格', type: 'skill' },
          ],
        ],
        description: '警戒无法清除由2级野生体格或恶魔之门（友方使用时）提供的护盾。',
      },
    ],
    excludeFactionId: 'cat',
  },
  侍卫汤姆5: {
    group: [
      { name: '警戒', type: 'skill' },
      { name: '兴奋饮料', type: 'item' },
    ],
    description: '警戒能清除由兴奋饮料提供的兴奋效果。',
  },
  侍卫汤姆6: {
    group: [
      { name: '警戒', type: 'skill' },
      { name: '比利鼠', type: 'entity' },
    ],
    description: '警戒能清除所有比利鼠变身效果。',
  },
  侍卫汤姆7: {
    group: [
      { name: '警戒', type: 'skill' },
      { name: '超级变！变！变！', type: 'skill' },
    ],
    description: '警戒会直接解除米雪儿的变身效果。',
  },
  侍卫汤姆8: {
    group: [
      { name: '警戒', type: 'skill' },
      { name: '降落伞', type: 'skill' },
    ],
    description: '降落伞降落期间不会被警戒影响。',
  },
  侍卫汤姆9: {
    group: [
      { name: '炮弹', type: 'entity' },
      { name: '远视饮料', type: 'item' },
    ],
    description: '炮弹命中敌方时，会清除由远视饮料提供的远视。',
  },
  侍卫汤姆10: {
    group: [
      { name: '炮弹', type: 'entity' },
      { name: '隐身', type: 'buff' },
    ],
    description:
      '炮弹命中敌方时，会清除大部分隐身效果，包括：隐身饮料、太空堡垒科研舱、部分技能（隐身、分身大师、星星（1星）、2级魔咒强身）提供的隐身。',
    spacialCase: [
      {
        group: [
          { name: '炮弹', type: 'entity' },
          { name: '黄色卡牌', type: 'entity' },
        ],
        description: '炮弹命中不会清除由3级的黄色卡牌提供的隐身。',
      },
      {
        group: [
          { name: '炮弹', type: 'entity' },
          { name: '灵活跳跃', type: 'skill' },
        ],
        description: '炮弹命中不会清由3级灵活跳跃提供的隐身。',
      },
    ],
    excludeFactionId: 'cat',
  },
  侍卫汤姆11: {
    group: [
      { name: '炮弹', type: 'entity' },
      { name: '兴奋饮料', type: 'item' },
    ],
    description: '炮弹命中敌方时，会清除由兴奋饮料提供的兴奋效果。',
  },
  米特1: {
    group: [
      { name: '胡椒粉罐头', type: 'entity' },
      { name: '鼠虚弱', type: 'buff' },
      [
        { name: '无畏', type: 'knowledgeCard' },
        { name: '舍己', type: 'knowledgeCard' },
      ],
    ],
    description:
      '胡椒粉罐头导致的持续伤害不会因进入虚弱状态或被抓起而清除，此时老鼠可能因被抓起后再次受到伤害而在猫手中或火箭上进入虚弱状态。火箭上的老鼠在虚弱持续期间被救下时，仍会继续处于虚弱状态，且无畏和舍己无法令其获得护盾或恢复Hp。',
  },
  塔拉1: {
    group: [
      { name: '西部情谊', type: 'skill' },
      { name: '乾坤袋', type: 'entity' },
    ],
    description: '西部情谊无法命中乾坤袋。',
  },
  塔拉2: {
    group: [
      { name: '牛仔鞭索', type: 'skill' },
      { name: '拳套盒', type: 'item' },
    ],
    description:
      '被塔拉抓住并通过牛仔鞭索丢出的老鼠，碰到拳套盒时会停止飞行（与碰到墙壁的效果类似）。',
  },
  塔拉3: {
    group: [
      { name: '牛仔鞭索', type: 'skill' },
      [
        { name: '鞭炮', type: 'itemGroup' },
        { name: '电风扇', type: 'item' },
      ],
    ],
    description:
      '被塔拉抓住并通过牛仔鞭索丢出的老鼠，因部分原因（如鞭炮爆炸，电风扇吹风，经典之家轮胎命中）导致受力时，不会停止飞行，但可能改变运动方向。',
  },
  塔拉4: {
    group: [
      { name: '套索', type: 'entity' },
      [
        { name: '铁血', type: 'knowledgeCard' },
        { name: '喜剧之王', type: 'skill' },
      ],
    ],
    description: '老鼠因2级套索伤害而进入铁血或1级喜剧之王的状态时，仍会受到后续眩晕。',
  },
  塔拉5: {
    group: [
      { name: '套索', type: 'entity' },
      { name: '机器鼠', type: 'entity' },
    ],
    description:
      '套索可以命中机器鼠，会将其套中（塔拉可释放二段技能飞向对方），但无法将其打爆，且机器鼠免疫套索的控制效果。',
  },
  塔拉6: {
    group: [
      { name: '心思缜密', type: 'skill' },
      { name: '远视饮料', type: 'item' },
    ],
    description: '2级心思缜密生效期间会移除其它大部分远视效果。',
  },
  塔拉7: {
    group: [
      { name: '心思缜密', type: 'skill' },
      { name: '乾坤袋', type: 'entity' },
    ],
    description: '命中乾坤袋也可以触发3级心思缜密的效果。',
  },
  剑客汤姆1: {
    group: [
      { name: '骑士连斩', type: 'skill' },
      { name: '泰菲类角色', type: 'itemGroup' },
    ],
    description:
      '泰菲类角色体型比正常角色小一些，所以剑客汤姆与他们处于同一平台时，骑士连斩第三段会因碰撞到平台/地面而连斩失败。剑客汤姆可通过[高低差](剑客汤姆在下方，泰菲在上方)或在泰菲因第二段挑飞而未落地前进行连斩，以避免这种情况。',
  },
  剑客汤姆2: {
    group: [
      { name: '骑士连斩', type: 'skill' },
      { name: '拳套盒', type: 'item' },
    ],
    description: '骑士连斩第三段会被拳套盒阻挡，导致释放失败（与碰撞到墙壁的效果类似）。',
  },
  剑客汤姆3: {
    group: [
      { name: '骑士连斩', type: 'skill' },
      { name: '鼠虚弱', type: 'buff' },
    ],
    description: `骑士连斩冲刺命中虚弱老鼠能解锁第二段，且能无视虚弱将其挑飞并连斩。`,
  },
  剑客汤姆4: {
    group: [
      { name: '骑士连斩', type: 'skill' },
      { name: '护盾', type: 'buff' },
    ],
    description: `骑士连斩冲刺命中持有护盾的老鼠能解锁第二段，且能无视护盾将其挑飞并连斩，连斩伤害无视护盾直接对角色本身造成伤害，若角色因此虚弱则消耗1层护盾免疫此次虚弱。`,
    excludeFactionId: 'cat',
  },
  剑客汤姆5: {
    group: [
      { name: '骑士连斩', type: 'skill' },
      { name: '无敌', type: 'buff' },
    ],
    description: `骑士连斩冲刺命中无敌期间的老鼠无法解锁第二段，但可借助命中其它目标解锁的二段技能将其挑飞，连斩伤害无视无敌直接对角色本身造成伤害，但无敌持续期间角色不会因此虚弱。`,
    spacialCase: [
      {
        group: [
          { name: '骑士连斩', type: 'skill' },
          { name: '冰冻保鲜', type: 'specialSkill' },
        ],
        description: `骑士连斩冲刺命中冰冻保鲜期间的老鼠能解锁第二段，但无法将其挑飞。`,
      },
    ],
    excludeFactionId: 'cat',
  },
  剑客汤姆6: {
    group: [
      { name: '骑士连斩', type: 'skill' },
      [
        { name: '免控', type: 'buff' },
        { name: '霸体', type: 'buff' },
        { name: '绝对霸体', type: 'buff' },
      ],
    ],
    description: `骑士连斩冲刺命中持有霸体的老鼠能解锁第二段，但无法将其挑飞。`,
    excludeFactionId: 'cat',
  },
  剑客汤姆7: {
    group: [
      { name: '骑士连斩', type: 'skill' },
      { name: '鼠方变身效果', type: 'itemGroup' },
    ],
    description: `骑士连斩冲刺命中变身期间的老鼠能解锁第二段，但无法将其挑飞。`,
  },
  剑客汤姆8: {
    group: [
      { name: '剑盾防御', type: 'skill' },
      { name: '远视饮料', type: 'item' },
    ],
    description: '剑盾防御生效期间会移除其它大部分远视效果。',
  },
  剑客汤姆9: {
    group: [
      { name: '旋刃剑舞', type: 'skill' },
      [
        { name: '免控相关效果', type: 'itemGroup' },
        { name: '捣蛋鬼', type: 'skill' },
        { name: '超级变！变！变！', type: 'skill' },
        { name: '香甜梦境', type: 'skill' },
      ],
    ],
    description: `旋刃剑舞第一段无法被任何状态免疫。`,
    excludeFactionId: 'cat',
  },
  库博1: {
    group: [
      { name: '虚幻梦影', type: 'skill' },
      { name: '遥控器', type: 'item' },
    ],
    description: '虚幻梦影隐身期间依然会被遥控器召唤的机器鼠索敌和控制。',
  },
  库博2: {
    group: [
      { name: '虚幻梦影', type: 'skill' },
      { name: '暗中观察', type: 'skill' },
    ],
    description: '隐身的侦探泰菲能通过1级暗中观察的效果看到处于虚幻梦影隐身期间的库博。',
  },
  库博3: {
    group: [
      { name: '虚幻梦影', type: 'skill' },
      [
        { name: '贵族礼仪', type: 'skill' },
        { name: '梦幻舞步', type: 'skill' },
      ],
    ],
    description: '虚幻梦影提供的隐身状态不会被贵族礼仪或梦幻舞步清除。',
  },
  库博4: {
    group: [
      { name: '天堂火箭', type: 'entity' },
      { name: '老鼠夹', type: 'item' },
    ],
    description:
      '救援天堂火箭上的老鼠时，若火箭下方有夹子则必定会踩夹，无法"跳救"。这是因为天堂火箭的救援位置与普通火箭不同。',
  },
  库博5: {
    group: [
      { name: '天堂火箭', type: 'entity' },
      { name: '兔子先生', type: 'skill' },
    ],
    description: '魔术师无法对天堂火箭下达救援指令。',
  },
  库博6: {
    group: [
      { name: '天堂火箭', type: 'entity' },
      { name: '兔子大表哥', type: 'skill' },
    ],
    description: '魔术师无法对天堂火箭下达举火箭指令。',
  },
  库博7: {
    group: [
      { name: '天堂火箭', type: 'entity' },
      { name: '机器鼠', type: 'entity' },
    ],
    description: '钻入机器鼠中的老鼠依然会因天堂火箭效果而被放飞。',
  },
  库博8: {
    group: [
      { name: '天堂火箭', type: 'entity' },
      { name: '乾坤袋', type: 'entity' },
    ],
    description: '与乾坤袋融合的老鼠暂时不会因天堂火箭效果而被放飞，但在解除该状态的瞬间会被放飞。',
  },
  库博9: {
    group: [
      { name: '天堂火箭', type: 'entity' },
      { name: '火箭', type: 'item' },
      { name: '喜剧之王', type: 'skill' },
    ],
    description:
      '表演者•杰瑞因天堂火箭倒计时归零而被放飞时，若自身同时被绑在普通火箭上，则会正常触发3级喜剧之王的复活效果；若自身没有被绑在普通火箭上，则会被直接放飞，无法触发3级喜剧之王的复活效果。',
  },
  库博10: {
    group: [
      { name: '天堂火箭', type: 'entity' },
      { name: '天使祝福', type: 'skill' },
    ],
    description:
      '天使祝福无法祝福被绑在天堂火箭上的老鼠虚影，也无法复活因天堂火箭倒计时归零而被放飞的老鼠。',
  },
  库博11: {
    group: [
      { name: '天堂火箭', type: 'entity' },
      { name: '火箭', type: 'item' },
      { name: '鼓舞', type: 'skill' },
    ],
    description:
      '3级鼓舞的增加火箭读秒效果对普通火箭和天堂火箭分别生效，对角色和虚影分别生效，可叠加。例：杰瑞对被同时绑上天堂和普通火箭的罗宾汉杰瑞进行鼓舞，则地面和天堂火箭的读秒均增加；杰瑞同时鼓舞自身和被绑在天堂火箭上的自己的虚影，则天堂火箭增加双倍读秒。',
  },
  库博12: {
    group: [
      { name: '天堂火箭', type: 'entity' },
      [
        { name: '身体素质', type: 'skill' },
        { name: '心灵手巧', type: 'knowledgeCard' },
        { name: '闪耀足球', type: 'entity' },
        { name: '三角', type: 'entity' },
        { name: '强化三角', type: 'entity' },
      ],
    ],
    description: '绑上天堂火箭所需的时间固定，不受绑火箭加/减速影响（包括自身的2级被动）。',
  },
  库博13: {
    group: [
      { name: '天堂火箭', type: 'entity' },
      [
        { name: '加大火力', type: 'knowledgeCard' },
        { name: '熊熊燃烧', type: 'knowledgeCard' },
        { name: '友情庇护', type: 'skill' },
        { name: '侠义相助', type: 'skill' },
        { name: '风格骤变', type: 'skill' },
        { name: '蓝图', type: 'entity' },
        { name: '梦中乐园', type: 'skill' },
      ],
    ],
    description: '天堂火箭的燃烧速度固定，同时免受部分改变引线长度效果的影响。',
  },
  库博14: {
    group: [
      { name: '天堂火箭', type: 'entity' },
      [
        { name: '火药桶', type: 'entity' },
        { name: '共鸣', type: 'skill' },
      ],
    ],
    description: '天堂火箭无法被炸毁。',
  },
  库博15: {
    group: [
      { name: '天堂火箭', type: 'entity' },
      [
        { name: '花洒', type: 'entity' },
        { name: '沙包拳头', type: 'skill' },
        { name: '滑步踢', type: 'skill' },
        { name: '乾坤袋', type: 'entity' },
      ],
    ],
    description: '天堂火箭无法熄灭，也不会移动。',
  },
  库博16: {
    group: [
      { name: '天堂火箭', type: 'entity' },
      { name: '穷追猛打', type: 'knowledgeCard' },
    ],
    description: '绑上天堂火箭也会导致穷追猛打失效。',
  },
  航海士杰瑞1: {
    group: [
      { name: '飞翔金币', type: 'skill' },
      { name: '鼠虚弱', type: 'buff' },
    ],
    description: '航海士杰瑞持有金币时，进入虚弱状态后，金币不会掉落。',
  },
  魔术师1: {
    group: [
      { name: '奇思妙想', type: 'skill' },
      { name: '鼠虚弱', type: 'buff' },
    ],
    description: '魔术师持有任意卡牌时，进入虚弱状态后，卡牌不会掉落。',
  },
  尼宝1: {
    group: [
      [
        { name: '尼宝的朋友', type: 'entity' },
        { name: '鱼钩', type: 'entity' },
      ],
      { name: '免控相关效果', type: 'itemGroup' },
    ],
    description: '鱼钩的控制和掉落老鼠的效果无视绝大多数的护盾、无敌、霸体等效果。',
    spacialCase: [
      {
        group: [
          { name: '发怒冲刺', type: 'skill' },
          [
            { name: '尼宝的朋友', type: 'entity' },
            { name: '鱼钩', type: 'entity' },
          ],
        ],
        description: '发怒冲刺[生效](不包括前摇)期间依然会被鱼钩牵引，但不会掉落手中老鼠。',
      },
    ],
    excludeFactionId: 'mouse',
  },
  仙女鼠1: {
    group: [
      [
        { name: '星星', type: 'entity' },
        { name: '大星星', type: 'entity' },
      ],
      [
        { name: '护盾', type: 'buff' },
        { name: '无敌', type: 'buff' },
      ],
    ],
    description: '护盾效果无法免疫星星的伤害或变身效果。',
    spacialCase: [
      {
        group: [
          [
            { name: '星星', type: 'entity' },
            { name: '大星星', type: 'entity' },
          ],
          { name: '发怒冲刺', type: 'skill' },
        ],
        description: '发怒冲刺期间不会变身为大星星，但仍会受到被1/2/4/6星命中导致的伤害。',
      },
      {
        group: [
          [
            { name: '星星', type: 'entity' },
            { name: '大星星', type: 'entity' },
          ],
          { name: '狂欢时刻', type: 'skill' },
        ],
        description: '狂欢时刻期间不会变身为大星星，但仍会受到被1/2/4/6星命中导致的伤害。',
      },
    ],
    excludeFactionId: 'mouse',
  },
  其它特性1: {
    group: [
      { name: '灰花瓶', type: 'item' },
      { name: '蓝花瓶', type: 'item' },
      { name: '冰块', type: 'item' },
      { name: '小鞭炮', type: 'item' },
      { name: '鞭炮束', type: 'item' },
      { name: '狗骨头', type: 'item' },
      { name: '长枪', type: 'entity' },
      { name: '沙包拳头', type: 'skill' },
    ],
    description:
      '此类道具/技能造成的眩晕无法共存，角色处于由这些来源导致的眩晕时，免疫其它来自这些来源的眩晕。（注："长枪"指2级长枪蓄力超过2/3但未到最大值时的眩晕，"沙包拳头"指游龙拳击退撞到道具导致的额外眩晕）',
  },
  //------------------以下特性采用录入时间命名------------------/
  '20251207-01': {
    description: '米雪儿可以变身为绿色小淘气，但被恶魔泰菲投掷命中时会消耗恶魔泰菲的3级被动。',
    group: [
      { name: '超级变！变！变！', type: 'skill' },
      { name: '黑暗印记', type: 'skill' },
      { name: '绿色小淘气', type: 'entity' },
    ],
  },
  '20251207-02': {
    description: '瑜伽球的伤害和控制不会触发恶魔杰瑞3级被动，亦无法被其免疫。',
    group: [{ name: '瑜伽球', type: 'entity' }, [{ name: '捣蛋鬼', type: 'skill' }]],
  },
  '20251220-01': {
    description: '在高级学业以下地图中，汤姆使用经典之家阁楼-庭院管道时，有一定概率变身为管道猫。',
    group: [{ name: '汤姆', type: 'character' }, [{ name: '管道猫', type: 'entity' }]],
  },

  '20251220-02': {
    description:
      '在高级学业以下地图中，布奇被经典之家-挡板或雪夜古堡-长柄斧砸中时，有一定概率变身为板凳猫。',
    group: [{ name: '布奇', type: 'character' }, [{ name: '板凳猫', type: 'entity' }]],
  },

  '20251220-03': {
    description:
      '在高级学业以下地图中，莱特宁被经典之家-挡板或雪夜古堡-长柄斧砸中时，有一定概率变身为弹簧猫。',
    group: [{ name: '莱特宁', type: 'character' }, [{ name: '弹簧猫', type: 'entity' }]],
  },

  '20251220-04': {
    description: '在高级学业以下地图中，杰瑞被{苍蝇拍}命中时，有一定概率变身为鼠片。',
    group: [{ name: '杰瑞', type: 'character' }, [{ name: '鼠片', type: 'entity' }]],
  },

  '20251220-05': {
    description: '在高级学业以下地图中，泰菲类角色饮用{牛奶}后，有极低概率变身为泰菲球。',
    group: [{ name: '泰菲类角色', type: 'itemGroup' }, [{ name: '泰菲球', type: 'character' }]],
  },

  '20251220-06': {
    description:
      '变身比利鼠时，所有{泰菲类角色}会改为变身为对应形象的大泰菲，有着圆滚滚的大肚子，攻击时使用肚皮撞击敌方。',
    group: [{ name: '泰菲类角色', type: 'itemGroup' }, [{ name: '比利鼠', type: 'entity' }]],
  },

  '20251220-07': {
    description:
      '当且仅当场上存在恶魔杰瑞和皮肤为"神秘博士（未染色）"的恶魔汤姆时，恶魔杰瑞会改为变身为绿色比利鼠，在原本比利鼠的基础上变得通体发绿，且有一对恶魔犄角。',
    group: [
      { name: '恶魔杰瑞', type: 'character' },
      [{ name: '恶魔汤姆', type: 'character' }],
      [{ name: '比利鼠', type: 'entity' }],
    ],
  },

  '20251220-08': {
    description: '仙女鼠1星提供的隐身效果可以使电量条立即充满。',
    group: [{ name: '星星', type: 'entity' }, [{ name: '能源装置', type: 'skill' }]],
  },

  '20251220-09': {
    description: '西部风情无法命中部分衍生物类角色。',
    group: [
      { name: '西部风情', type: 'skill' },
      [
        { name: '乾坤袋', type: 'entity' },
        { name: '兔子先生', type: 'entity' },
        { name: '兔子大表哥', type: 'entity' },
        { name: '机器鼠', type: 'entity' },
      ],
    ],
  },

  '20251220-10': {
    description: '爆炸/闪电/弹簧仙人球无法命中部分衍生物类角色。',
    group: [
      { name: '牛仔的礼物', type: 'skill' },
      [
        { name: '乾坤袋', type: 'entity' },
        { name: '兔子先生', type: 'entity' },
        { name: '兔子大表哥', type: 'entity' },
        { name: '机器鼠', type: 'entity' },
      ],
    ],
  },

  '20260207-01': {
    description:
      '如果老鼠在携带无畏完成救援时身上具有护盾效果，在老鼠获得“无畏”后，护盾不会被击破，伤害、负面效果等均会由”无畏”承担，在“无畏”结束时，若护盾没有超时消失，会消耗一层护盾抵消“无畏”的眩晕效果',
    group: [
      { name: '无畏', type: 'knowledgeCard' },
      { name: '护盾', type: 'buff' },
    ],
  },

  '20260210-01': {
    description: '遁地中的兔八哥不受恶魔传送门影响。',
    group: [{ name: '狡兔三窟', type: 'skill' }, [{ name: '恶魔之门', type: 'entity' }]],
  },

  '20260210-02': {
    description:
      '猫咪处于大星星/粉笔猫变身期间会免疫其它变身效果。仙女鼠8星命中粉笔猫时仍会正常获得星星返还。',
    group: [
      [
        { name: '大星星', type: 'entity' },
        { name: '星星', type: 'entity' },
      ],
      { name: '线条猫', type: 'entity' },
    ],
  },

  '20260210-03': {
    description: '长枪无法对被老鼠夹夹住的猫咪造成伤害。',
    group: [
      { name: '打开的老鼠夹', type: 'entity' },
      { name: '长枪', type: 'entity' },
    ],
  },

  '20260210-04': {
    description: '旋刃剑舞第1段释放期间，被风墙挤开时会被“反弹”，向反方向运动。',
    group: [
      { name: '旋刃剑舞', type: 'skill' },
      { name: '风之屏障', type: 'entity' },
    ],
  },

  '20260210-05': {
    description: '果子已无法被恶魔之门传送。',
    group: [
      { name: '果子', type: 'entity' },
      { name: '恶魔之门', type: 'entity' },
    ],
  },

  '20260210-06': {
    description:
      '比利鼠仍会受到手型枪的控制效果。若比利鼠被3级手型枪命中，随后在眩晕期间被小泰克命中，则小泰克会将比利鼠抓起（与正常抓起虚弱老鼠的表现类似）。',
    group: [
      { name: '比利鼠', type: 'entity' },
      { name: '手型枪', type: 'entity' },
      { name: '泰克', type: 'entity' },
    ],
  },

  '20260218-01': {
    description: '兔子先生可触发捣蛋鬼Lv.1的效果。',
    group: [
      { name: '捣蛋鬼', type: 'skill' },
      { name: '兔子先生', type: 'entity' },
    ],
  },

  '20260220-01': {
    description:
      '当角色被斯派克抓住并丢出时，若角色被丢到碎片上可受到来自碎片的僵直而免疫斯派克的丢出造成的眩晕。',
    group: [
      { name: '斯派克', type: 'fixture' },
      { name: '碎片', type: 'entity' },
    ],
  },

  '20260220-02': {
    description:
      '被塔拉抓住并通过牛仔鞭索丢出的老鼠，碰到斜塔、方块或圆形时会停止飞行（与碰到墙壁的效果类似）。',
    group: [
      { name: '牛仔鞭索', type: 'skill' },
      [
        { name: '斜塔', type: 'entity' },
        { name: '方块', type: 'entity' },
        { name: '强化方块', type: 'entity' },
        { name: '圆形', type: 'entity' },
        { name: '强化圆形', type: 'entity' },
      ],
    ],
  },

  '20260309-02': {
    description: '梦游杰瑞扔出毛线球后钻管道/进入乾坤袋会使毛线球消失。',
    group: [
      { name: '梦游杰瑞', type: 'character' },
      [
        { name: '乾坤袋', type: 'entity' },
        { name: '管道', type: 'fixture' },
      ],
    ],
  },

  '20260309-03': {
    description: '罗宾汉泰菲在圆球弹跳过程中，碰到小黄鸭也会反弹。',
    group: [
      { name: '罗宾汉泰菲', type: 'character' },
      { name: '小黄鸭', type: 'fixture' },
    ],
  },
  '20260328-01': {
    description: '感应雷会与旋转桶盖发生碰撞，且不会被旋转桶盖触发。',
    group: [
      { name: '感应雷', type: 'entity' },
      { name: '旋转桶盖', type: 'entity' },
    ],
  },

  '20260328-03': {
    description: '感应雷可与百科全书发生碰撞，且会被百科全书触发。',
    group: [
      { name: '感应雷', type: 'entity' },
      { name: '百科全书', type: 'entity' },
    ],
  },

  '20260328-04': {
    description: '感应雷可与大仙人掌球发生碰撞，且会被大仙人掌球触发。',
    group: [
      { name: '感应雷', type: 'entity' },
      { name: '大仙人掌球', type: 'entity' },
    ],
  },

  '20260328-05': {
    description: '感应雷爆炸时产生的推力可以助推漂浮，使漂浮获得较大的上升速度（比鞭炮略小）。',
    group: [
      { name: '感应雷', type: 'entity' },
      { name: '魔术漂浮', type: 'specialSkill' },
    ],
  },

  '20260328-06': {
    description: '感应雷可与地图中刷新的投掷道具发生碰撞，且会被触发。',
    group: [
      { name: '感应雷', type: 'entity' },
      { name: '投掷道具', type: 'itemGroup' },
    ],
  },

  '20260328-07': {
    description: '圆滚滚可被任何形式产生的受力效果改变其运动状态（鞭炮、平底锅、地雷等）。',
    group: [
      { name: '圆滚滚', type: 'skill' },
      [
        { name: '击飞', type: 'buff' },
        { name: '击退', type: 'buff' },
      ],
    ],
    excludeFactionId: 'mouse',
  },

  /*'20260328-08': {
    description: '圆滚滚无法解除三角铃造成的控制效果',
  },*/

  '20260328-11': {
    description: '火箭炮可被滑步踢改变运动状态。',
    group: [
      { name: '火箭炮', type: 'entity' },
      { name: '滑步踢', type: 'skill' },
    ],
  },

  '20260328-12': {
    description: '火箭炮可被长枪携带，触碰敌方也会造成投掷效果。',
    group: [
      { name: '火箭炮', type: 'entity' },
      { name: '长枪', type: 'entity' },
    ],
  },

  '20260328-13': {
    description: '超级变！变！变！可以火箭炮将火箭炮记录，并进行变身。',
    group: [
      { name: '火箭炮', type: 'entity' },
      { name: '超级变！变！变！', type: 'skill' },
    ],
  },

  '20260328-14': {
    description: '火箭炮可以被平底锅反弹。',
    group: [
      { name: '火箭炮', type: 'entity' },
      { name: '平底锅', type: 'skill' },
    ],
  },

  '20260328-15': {
    description: '火箭炮触碰已沟通两地的恶魔之门会被传送。',
    group: [
      { name: '火箭炮', type: 'entity' },
      { name: '恶魔之门', type: 'entity' },
    ],
  },

  '20260328-16': {
    description: '兔八哥的二级被动会被火箭炮触发，完全闪避火箭炮',
    group: [
      { name: '火箭炮', type: 'entity' },
      { name: '我，兔八哥', type: 'skill' },
    ],
  },

  '20260328-17': {
    description: '火箭炮可以被鱼钩携带，碰到敌方会产生投掷效果。',
    group: [
      { name: '火箭炮', type: 'entity' },
      { name: '鱼钩', type: 'entity' },
    ],
  },

  '20260504-03': {
    description:
      '如玉在舞花枪时可点燃初始拿在手上或是从商店直接买到手上的鞭炮，无法点燃通过拾取获得的鞭炮；如玉可投掷点燃的鞭炮打断舞花枪。',
    group: [
      { name: '舞花枪', type: 'skill' },
      { name: '鞭炮', type: 'itemGroup' },
    ],
  },
  '20260502-01': {
    description:
      '剑客莉莉在使用幻影剑气传送时，会重置国王怒吼和图茨喵喵叫技能层数从而规避眩晕和伤害',
    group: [
      { name: '幻影剑气', type: 'skill' },
      [
        { name: '国王', type: 'itemGroup' },
        { name: '喵喵叫', type: 'skill' },
      ],
    ],
  },
  '如玉-变身': {
    description: '如玉在变成线条猫或大星星时可释放正常爪刀。',
    group: [
      { name: '戏剧转折', type: 'skill' },
      [
        { name: '线条猫', type: 'entity' },
        { name: '大星星', type: 'entity' },
      ],
    ],
  },
  '20260802-01': {
    description: '泰克可以直接抓起持有“可直接抓起”效果的鼠角色。',
    group: [
      { name: '泰克', type: 'entity' },
      { name: '可直接抓起', type: 'buff' },
    ],
  },
  '如玉-唤猫铃': {
    description: '如玉在受到唤猫铃的影响时仍可以释放特殊爪刀。',
    group: [
      { name: '戏剧转折', type: 'skill' },
      { name: '唤猫铃', type: 'fixture' },
    ],
  },
  '20260803-02': {
    description: '圆滚滚不能解除唤猫铃的控制。',
    group: [
      { name: '圆滚滚', type: 'skill' },
      { name: '唤猫铃', type: 'fixture' },
    ],
  },
  '20260804-01': {
    description: '火箭炮的伤害和爆炸眩晕会被目标身上已存在的共鸣冲击僵直伤害抑制，无法生效',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '共鸣冲击', type: 'buff', factionId: 'mouse' },
    ],
  },

  '20260805-01': {
    description: '火箭炮与莱恩的图形会发生碰撞，碰撞后火箭炮会爆炸',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      [{ name: '图形', type: 'itemGroup' }],
    ],
  },

  '20260805-02': {
    description: '火箭炮与斜塔会发生碰撞，碰撞后火箭炮会爆炸',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '斜塔', type: 'entity', factionId: 'mouse' },
    ],
  },

  '20260805-03': {
    description: '火箭炮与火药桶会发生碰撞，碰撞后火箭炮会爆炸，火药桶的引线会减少',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '火药桶', type: 'entity', factionId: 'mouse' },
    ],
  },

  '20260805-04': {
    description: '火箭炮爆炸时产生的冲击波可击飞战旗',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '战旗', type: 'itemGroup' },
    ],
  },

  '20260805-05': {
    description: '火箭炮与小恶魔会发生碰撞，碰撞后火箭炮会爆炸',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '小淘气', type: 'itemGroup' },
    ],
  },

  '20260805-06': {
    description: '火箭炮不会被魔音贯耳产生的音波改变运动状态',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '魔音贯耳', type: 'skill', factionId: 'mouse' },
    ],
  },

  '20260805-07': {
    description: '火箭炮与闪耀足球会发生碰撞，碰撞后火箭炮会爆炸',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '闪耀足球', type: 'entity', factionId: 'mouse' },
    ],
  },

  /* '20260805-08': {
    description: '火箭炮可被任何形式的受力改变其运动状态',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '受力', type: 'buff' },
    ],
  },*/ //当前受力已不是一个对道具施加的buff，先跳过

  '20260805-09': {
    description: '火箭炮的爆炸眩晕会被目标身上已存在的滑步踢眩晕抑制，无法生效',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '滑步踢', type: 'skill', factionId: 'mouse' },
    ],
  },

  '20260805-10': {
    description: '火箭炮无法被意念控制吸附',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '意念控制', type: 'skill', factionId: 'mouse' },
    ],
  },

  '20260805-11': {
    description: '火箭炮无法被恶魔之角复制',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '恶魔之角', type: 'skill', factionId: 'mouse' },
    ],
  },

  '20260805-12': {
    description: '火箭炮无法被Lv.3香风折扇吹飞',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '香风折扇', type: 'skill', factionId: 'mouse' },
    ],
  },

  '20260805-13': {
    description:
      '火箭炮与漂浮的泡泡会发生碰撞，碰撞后火箭炮和泡泡会同时爆炸；火箭炮爆炸产生的冲击波会击飞漂浮的泡泡',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '泡泡', type: 'entity', factionId: 'cat' },
    ],
  },

  '20260805-14': {
    description: '火箭炮会被斗牛销毁并爆炸',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '斗牛', type: 'entity', factionId: 'cat' },
    ],
  },

  '20260805-15': {
    description: '火箭炮会被鞭子销毁并爆炸',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '鞭子', type: 'skill', factionId: 'cat' },
    ],
  },

  '20260805-16': {
    description: '火箭炮与胡椒粉罐头会发生碰撞，碰撞后火箭炮爆炸，胡椒粉罐头破碎',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '胡椒粉罐头', type: 'entity', factionId: 'cat' },
    ],
  },

  '20260805-17': {
    description:
      '火箭炮与饭盒会发生碰撞，碰撞后火箭炮和饭盒同时爆炸，火箭炮爆炸产生的冲击波会击飞饭盒',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '饭盒', type: 'entity', factionId: 'cat' },
    ],
  },

  '20260805-18': {
    description: '火箭炮会被剑盾反弹',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '剑盾防御', type: 'skill', factionId: 'cat' },
    ],
  },

  '20260805-19': {
    description: '火箭炮与百科全书会发生碰撞，碰撞后火箭炮爆炸',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '百科全书', type: 'entity', factionId: 'cat' },
    ],
  },

  '20260805-20': {
    description: '火箭炮与旋转桶盖会发生碰撞，碰撞后火箭炮会爆炸',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '旋转桶盖', type: 'entity', factionId: 'cat' },
    ],
  },

  '20260805-21': {
    description: '火箭炮与大仙人掌球会发生碰撞，碰撞后火箭炮会爆炸，大仙人掌球会碎裂',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '大仙人掌球', type: 'entity', factionId: 'cat' },
    ],
  },

  '20260805-23': {
    description: '火箭炮爆炸产生的冲击波会击飞巨型胡萝卜',
    group: [
      { name: '火箭炮', type: 'entity', factionId: 'mouse' },
      { name: '巨型胡萝卜', type: 'entity', factionId: 'cat' },
    ],
  },

  '20260805-24': {
    description: '感应雷与胡椒粉罐头会发生碰撞；感应雷会被胡椒粉罐头触发',
    group: [
      { name: '感应雷', type: 'entity', factionId: 'mouse' },
      { name: '胡椒粉罐头', type: 'entity', factionId: 'cat' },
    ],
  },

  '20260805-22': {
    description: '感应雷与饭盒会发生碰撞；感应雷不会被饭盒触发，饭盒不会被感应雷触发',
    group: [
      { name: '感应雷', type: 'entity', factionId: 'mouse' },
      { name: '饭盒', type: 'entity', factionId: 'cat' },
    ],
  },

  '20260805-25': {
    description: '感应雷的爆炸眩晕会被目标身上已存在的滑步踢眩晕抑制，无法生效',
    group: [
      { name: '感应雷', type: 'entity', factionId: 'mouse' },
      { name: '滑步踢', type: 'skill', factionId: 'mouse' },
    ],
  },
  '20260813-01': {
    description:
      '被天使祝福复活的老鼠可以前往天堂换下天堂火箭上的队友，并且换下后会进入天堂火箭的读秒，但在读秒结束前因为虚弱被放飞后扔会继续读秒，并且在读秒到1s时会卡死。',
    group: [
      { name: '天使祝福', type: 'skill' },
      { name: '天堂火箭', type: 'entity' },
    ],
  },
  '20260906-01': {
    group: [
      { name: '天堂火箭', type: 'entity' },
      { name: '盔甲人', type: 'entity' },
    ],
    description:
      '老鼠在将被天堂火箭放飞时进入雪夜古堡系列地图的盔甲人可以免疫被天堂火箭放飞，但如果盔甲人消失或退出盔甲人则会在约0.3秒左右后被放飞(不是瞬间放飞)，所以可以利用这段时间进墙缝，对手速要求极高。',
  },
  '20261004-01': {
    description: '超级变！变！变！可以将电池记录并变身',
    group: [
      { name: '超级变！变！变！', type: 'skill', factionId: 'mouse' },
      { name: '电池', type: 'entity', factionId: 'mouse' },
    ],
  },
  '20261005-01': {
    description: '冰箱可对机械鼠造成伤害',
    group: [
      { name: '冰箱', type: 'fixture' },
      { name: '机器鼠', type: 'entity', factionId: 'mouse' },
    ],
  },
  '20261005-02': {
    description: '蓝图可随传送带或移动平台移动',
    group: [
      { name: '蓝图', type: 'entity', factionId: 'mouse' },
      [
        { name: '移动平台', type: 'fixture' },
        { name: '传送带', type: 'fixture' },
      ],
    ],
  },
  '20261005-03': {
    description: '旋刃剑舞第一段可打断头盔的释放',
    group: [
      { name: '旋刃剑舞', type: 'skill', factionId: 'cat' },
      { name: '头盔', type: 'skill', factionId: 'mouse' },
    ],
  },
  '20261005-04': {
    description: '旋刃剑舞第一段可打断火箭筒的释放',
    group: [
      { name: '旋刃剑舞', type: 'skill', factionId: 'cat' },
      { name: '火箭筒', type: 'skill', factionId: 'mouse' },
    ],
  },
  '20261005-05': {
    description: '旋刃剑舞可打断国王权杖的释放',
    group: [
      { name: '旋刃剑舞', type: 'skill', factionId: 'cat' },
      { name: '国王权杖', type: 'skill', factionId: 'mouse' },
    ],
  },
  '20261005-06': {
    description: '果子可触发Lv.3游刃有余',
    group: [
      { name: '果子', type: 'entity' },
      { name: '游刃有余', type: 'skill', factionId: 'cat' },
    ],
  },
  '20261005-07': {
    description: '通过恶魔之角复制的绿色小淘气会消耗黑暗印记',
    group: [
      { name: '恶魔之角', type: 'skill', factionId: 'mouse' },
      { name: '绿色小淘气', type: 'entity', factionId: 'mouse' },
      { name: '黑暗印记', type: 'skill', factionId: 'mouse' },
    ],
  },
  '20261005-08': {
    description: '友情庇护可以转移乾坤袋的虚弱',
    group: [
      { name: '友情庇护', type: 'skill', factionId: 'mouse' },
      { name: '乾坤袋', type: 'entity', factionId: 'mouse' },
    ],
  },
  '20261005-09': {
    description: '意念控制可将毛线球吸附并导致收回毛线球技能失效',
    group: [
      { name: '意念控制', type: 'skill', factionId: 'mouse' },
      { name: '毛线球', type: 'entity', factionId: 'mouse' },
    ],
  },
  '20261005-10': {
    description: '剑客莉莉的剑气会被由侦探锁定技能生成的踪迹阻挡并消失',
    group: [
      { name: '剑气', type: 'entity', factionId: 'mouse' },
      { name: '侦探锁定', type: 'skill', factionId: 'cat' },
    ],
  },
  '20261005-11': {
    description: '长爪知识卡可无视爱神羁绊，对在爱神羁绊状态下的角色造成伤害',
    group: [
      { name: '长爪', type: 'knowledgeCard', factionId: 'cat' },
      { name: '丘比特之箭', type: 'skill', factionId: 'mouse' },
    ],
  },

  '恶魔之门-铁血': {
    group: [
      {
        name: '恶魔之门',
        type: 'entity',
      },
      {
        name: '铁血',
        type: 'knowledgeCard',
      },
    ],
    description:
      '角色在铁血期间仍可使用地狱之门，且仍可因此获得护盾状态。该护盾可以抵消铁血结束时对自身造成的伤害。',
  },

  '仙人掌-机器鼠': {
    group: [
      {
        name: '大仙人掌',
        type: 'entity',
      },
      {
        name: '机器鼠',
        type: 'entity',
      },
    ],
    description: '机器鼠的踩踏也会使大仙人掌消失。',
  },

  '牛仔吉他-护盾': {
    group: [
      {
        name: '牛仔吉他',
        type: 'skill',
      },
      [
        {
          name: '护盾',
          type: 'buff',
        },
        {
          name: '无敌',
          type: 'buff',
        },
      ],
    ],
    description:
      '护盾及无敌等状态可抵消/免疫吉他相关负面状态，但若已进入相关负面状态，则后续获得护盾等状态也不会解除。',
    excludeFactionId: 'mouse',
  },

  '仙人掌-猫咪泡泡': {
    group: [
      [
        {
          name: '大仙人掌',
          type: 'entity',
        },
        {
          name: '小仙人掌',
          type: 'entity',
        },
      ],
      {
        name: '猫咪泡泡',
        type: 'entity',
      },
    ],
    description:
      '持有{猫咪泡泡}的猫咪不会受到仙人掌相关负面状态，但已进入的相关状态不会因后续获得的泡泡而解除。',
  },

  '迅捷-魔术师黄牌': {
    group: [
      [
        {
          name: '黄色卡牌',
          type: 'entity',
        },
        {
          name: '魔术戏法',
          type: 'skill',
        },
      ],
      {
        name: '迅',
        type: 'skill',
      },
    ],
    description: '迅捷状态仍会正常获得黄色卡牌状态，但免疫由该状态带来的反向及急剧加速状态。',
  },

  侦探泰菲失明免疫: {
    group: [
      [
        {
          name: '侦探泰菲分身',
          type: 'entity',
        },
        {
          name: '饮料分身',
          type: 'entity',
        },
      ],
      {
        name: '失明',
        type: 'buff',
      },
      {
        name: '迅',
        type: 'skill',
      },
    ],
    description:
      '由侦探泰菲分身（包括饮料分身）造成的失明较为特殊，无法被部分单独免疫“失明”状态的状态免疫。',
  },

  '香风折扇-迅捷': {
    group: [
      {
        name: '迅',
        type: 'skill',
      },
      [
        {
          name: '反向',
          type: 'buff',
        },
        {
          name: '失明',
          type: 'buff',
        },
      ],
      {
        name: '香风折扇',
        type: 'skill',
      },
    ],
    description: '迅捷状态可以免疫香风折扇造成的反向/失明。',
  },

  '足球-知识卡': {
    group: [
      {
        name: '闪耀足球',
        type: 'entity',
      },
      [
        {
          name: '缴械',
          type: 'knowledgeCard',
        },
        {
          name: '投手',
          type: 'knowledgeCard',
        },
      ],
    ],
    description: '闪耀足球可以触发缴械/投手。',
  },

  '20261101-01': {
    group: [
      {
        name: '侠义相助',
        type: 'skill',
      },
      {
        name: '仙丹',
        type: 'fixture',
      },
    ],
    description: '仙丹可以触发侠义相助的1级减CD效果。',
  },

  '魅惑之吻-神之惩戒': {
    group: [
      {
        name: '魅惑之吻',
        type: 'skill',
      },
      {
        name: '神之惩戒',
        type: 'skill',
      },
    ],
    description: '魅惑之吻造成的伤害不会触发神之惩戒。',
  },

  '弓箭-挡板': {
    group: [
      [
        {
          name: '弓箭',
          type: 'entity',
        },
        {
          name: '蓄力箭',
          type: 'entity',
        },
      ],
      {
        name: '挡板',
        type: 'fixture',
      },
    ],
    description: '弓箭会被挡板挡住，并会因此消失。',
  },

  '弓箭-机器鼠': {
    group: [
      [
        {
          name: '弓箭',
          type: 'entity',
        },
        {
          name: '蓄力箭',
          type: 'entity',
        },
      ],
      {
        name: '机器鼠',
        type: 'entity',
      },
    ],
    description: '弓箭可以命中机器鼠（包括准备间的未激活机器鼠）。',
  },

  '弓箭-鞭炮': {
    group: [
      [
        {
          name: '弓箭',
          type: 'entity',
        },
        {
          name: '蓄力箭',
          type: 'entity',
        },
      ],
      {
        name: '鞭炮',
        type: 'itemGroup',
      },
    ],
    description: '弓箭可被鞭炮影响而改变轨迹。',
  },

  '蓄力箭-跳舞霸体': {
    group: [
      {
        name: '蓄力箭',
        type: 'entity',
      },
      {
        name: '跳舞免控',
        type: 'buff',
      },
    ],
    description: '蓄力箭无视跳舞免控效果，可正常对敌方造成眩晕与伤害。',
  },

  '天使祝福-免疫虚弱': {
    group: [
      {
        name: '天使祝福',
        type: 'skill',
      },
      [
        {
          name: '友情庇护',
          type: 'skill',
        },
        {
          name: '最佳表演',
          type: 'skill',
        },
        {
          name: '灵活跳跃',
          type: 'skill',
        },
        {
          name: '梦幻舞步',
          type: 'skill',
        },
      ],
    ],
    description: '复活体在Hp为零时也会淘汰，这意味着免疫虚弱的效果并不能避免复活体被淘汰。',
  },

  '天使祝福-喜剧之王': {
    group: [
      {
        name: '喜剧之王',
        type: 'skill',
      },
      {
        name: '天使祝福',
        type: 'skill',
      },
    ],
    description: '喜剧之王3级的复活效果优先于天使祝福生效。',
  },

  '天使祝福-机器鼠': {
    group: [
      {
        name: '天使祝福',
        type: 'skill',
      },
      {
        name: '机器鼠',
        type: 'entity',
      },
    ],
    description:
      '复活体的暴露位置效果可以通过进入机器鼠的方式进行暂时规避；复活体在进入机器鼠后仍会因持续伤害等状态而受到伤害，若因此导致Hp≤0也会被淘汰，并在原地留下机器鼠（不会移动，可被打爆）。',
  },

  '铁血-天使祝福': {
    group: [
      {
        name: '天使祝福',
        type: 'skill',
      },
      {
        name: '铁血',
        type: 'knowledgeCard',
      },
    ],
    description:
      '复活不会清除铁血状态。若老鼠在铁血状态下被放飞并复活，将在铁血结束时因受到高额伤害而被淘汰。',
  },

  '爱心之吻-恶魔之门': {
    group: [
      {
        name: '爱心之吻',
        type: 'skill',
      },
      {
        name: '恶魔之门',
        type: 'entity',
      },
    ],
    description:
      '由恶魔之门提供的隐身在通过爱心之吻效果共享至队友时，队友获得的状态持续时长只有1秒。',
  },

  '勇气冲刺-NPC': {
    group: [
      {
        name: '勇气冲刺',
        type: 'skill',
      },
      [
        {
          name: '小黄鸭',
          type: 'character',
        },
        {
          name: '鸭爸爸',
          type: 'character',
        },
        {
          name: '鸭妈妈',
          type: 'character',
        },
      ],
    ],
    description: '勇气冲刺途径小黄鸭等NPC时也会消耗勇气。',
  },

  '小情绪-铁血': {
    group: [
      {
        name: '小情绪',
        type: 'skill',
      },
      {
        name: '铁血',
        type: 'knowledgeCard',
      },
    ],
    description:
      '小情绪提供的护盾不会因铁血状态而免疫，可用于帮助米雪儿的队友抵消铁血结束后的高额单次伤害，避免虚弱。',
  },

  '飘浮气球-小情绪': {
    group: [
      {
        name: '飘浮气球',
        type: 'skill',
      },
      {
        name: '小情绪',
        type: 'skill',
      },
    ],
    description:
      '米雪儿使用飘浮气球跟随角色期间仍可使用小情绪，且在此期间仍可使用跳跃键中断跟随（直接原地解除跟随，不进行跳起，不中断小情绪）。',
    spacialCase: [
      {
        group: [
          {
            name: '飘浮气球',
            type: 'skill',
          },
          {
            name: '小情绪',
            type: 'skill',
          },
          {
            name: '铁血',
            type: 'knowledgeCard',
          },
        ],
        description:
          '米雪儿在跟随情况下先使用小情绪再解除跟随，原先被跟随对象此次仍无法在铁血期间安抚米雪儿。',
      },
    ],
  },

  '超级变！变！变！-金钥匙': {
    group: [
      {
        name: '超级变！变！变！',
        type: 'skill',
      },
      {
        name: '金钥匙',
        type: 'item',
      },
    ],
    description:
      '米雪儿无法直接扫描和变形为金钥匙，但可以扫描伪装成盒子的金钥匙；米雪儿由此变形为的盒子被打开时也会掉落金钥匙，这会导致场上出现多把金钥匙。',
  },

  '超级变！变！变！-礼物盒/礼物袋': {
    group: [
      {
        name: '超级变！变！变！',
        type: 'skill',
      },
      [
        {
          name: '礼物盒',
          type: 'item',
        },
        {
          name: '礼物袋',
          type: 'item',
        },
      ],
    ],
    description:
      '承装有 奶酪/火箭/果盘 的 礼物盒/礼物袋 的生成物品是固定的，米雪儿在扫描时会同步记录其内容物信息；由此变形的盒子在被打开时，会掉落相同的物品。',
  },

  '超级变！变！变！-拳套盒': {
    group: [
      {
        name: '超级变！变！变！',
        type: 'skill',
      },
      {
        name: '拳套盒',
        type: 'item',
      },
    ],
    description: '米雪儿变形为拳套盒后，该拳套盒在出拳时也会攻击到米雪儿自身。',
  },

  '超级变！变！变！-桶': {
    group: [
      {
        name: '超级变！变！变！',
        type: 'skill',
      },
      {
        name: '桶',
        type: 'fixture',
      },
    ],
    description: '米雪儿可以扫描各种桶，但最终都会以“水桶”的外观进行变形。',
  },

  '超级变！变！变！-蓝花瓶': {
    group: [
      {
        name: '超级变！变！变！',
        type: 'skill',
      },
      {
        name: '蓝花瓶',
        type: 'item',
      },
    ],
    description:
      '超级变！变！变！扫描时不会记录蓝花瓶的内容物；若变形为蓝花瓶时被填入道具，这些道具会在米雪儿解除变身时以被投掷状态掉出。',
  },

  '超级变！变！变！-御门酒店-花朵': {
    group: [
      {
        name: '超级变！变！变！',
        type: 'skill',
      },
      {
        name: '御门酒店',
        type: 'map',
      },
      [
        {
          name: '红色花',
          type: 'fixture',
        },
        {
          name: '黄色花',
          type: 'fixture',
        },
        {
          name: '青色花',
          type: 'fixture',
        },
        {
          name: '蓝色花',
          type: 'fixture',
        },
        {
          name: '银色花',
          type: 'fixture',
        },
        {
          name: '金色花',
          type: 'fixture',
        },
        {
          name: '紫色花',
          type: 'fixture',
        },
      ],
    ],
    description: '米雪儿可以正常扫描并变形为御门酒店的瓶装花，但变形后将无法移动。',
  },

  '意念控制-小推车-经典之家': {
    group: [
      {
        name: '意念控制',
        type: 'skill',
      },
      [
        {
          name: '经典之家I',
          type: 'map',
        },
        {
          name: '经典之家II',
          type: 'map',
        },
        {
          name: '经典之家III',
          type: 'map',
        },
      ],
      {
        name: '小推车',
        type: 'fixture',
      },
    ],
    description: '意念控制可以吸附正常的小推车，但无法吸附 经典之家-樱花 等地图中的换皮小推车。',
  },

  '意念控制-乾坤袋-食物': {
    group: [
      {
        name: '意念控制',
        type: 'skill',
      },
      {
        name: '乾坤袋',
        type: 'entity',
      },
      [
        {
          name: '牛奶',
          type: 'item',
        },
        {
          name: '蛋糕',
          type: 'item',
        },
      ],
    ],
    description: '被乾坤袋吐出的牛奶/蛋糕可以被恶魔泰菲吸附（与投掷物类似）。',
  },

  '恶魔之角-蓝花瓶': {
    group: [
      {
        name: '蓝花瓶',
        type: 'item',
      },
      {
        name: '恶魔之角',
        type: 'skill',
      },
    ],
    description: '蓝花瓶被恶魔之角复制时，其内部已填充的道具不会一同复制。',
  },

  '恶魔之角-鞭炮': {
    group: [
      {
        name: '鞭炮',
        type: 'itemGroup',
      },
      {
        name: '恶魔之角',
        type: 'skill',
      },
    ],
    description: '已点燃的鞭炮也可被复制。复制后会生成一份未点燃的鞭炮。',
  },

  喜剧之王1: {
    group: [
      {
        name: '喜剧之王',
        type: 'skill',
      },
      [
        {
          name: '小情绪',
          type: 'skill',
        },
        {
          name: '飘浮气球',
          type: 'skill',
        },
      ],
    ],
    description: '被米雪儿跟随的表演者•杰瑞在喜剧之王1级效果触发期间仍可安抚米雪儿。',
  },

  '足球-迅捷': {
    group: [
      {
        name: '闪耀足球',
        type: 'entity',
      },
      {
        name: '迅',
        type: 'skill',
      },
    ],
    description: '迅捷状态可以免疫“强光耀眼”，这同时会导致拿坡里鼠无法依靠足球造成眩晕。',
  },
  小牛桩1: {
    group: [
      { name: '小牛', type: 'entity' },
      [
        { name: '装饰树大作战', type: 'mode' },
        { name: '5V5经典奶酪赛', type: 'mode' },
      ],
    ],
    description: '在可抱起队友的模式中，牛仔杰瑞的其他队友也能抱起小牛。',
  },
  小牛桩2: {
    group: [
      { name: '小牛', type: 'entity' },
      { name: '克隆大作战', type: 'mode' },
    ],
    description: '在克隆大作战中，牛仔杰瑞无法抱起小牛。',
  },
  小牛桩3: {
    group: [
      { name: '小牛', type: 'entity' },
      { name: '斗牛', type: 'entity' },
    ],
    description: '小牛与斗牛相遇时，会彼此调转方向。',
  },
  蓝图1: {
    group: [
      { name: '蓝图-投射物', type: 'entity' },
      [
        { name: '护盾', type: 'buff' },
        { name: '无敌', type: 'buff' },
      ],
    ],
    description: '护盾/无敌可以抵消被3级蓝图直接命中时的变身线条猫效果。',
    excludeFactionId: 'mouse',
  },
  蓝图2: {
    group: [
      { name: '蓝图', type: 'entity' },
      [
        { name: '护盾', type: 'buff' },
        { name: '无敌', type: 'buff' },
      ],
      { name: '星星', type: 'entity' },
    ],
    description:
      '持有护盾/无敌期间，在蓝图内受到无视护盾的伤害（例如被1/2/4/6星命中）时，依然会变身为线条猫。',
    excludeFactionId: 'mouse',
  },
  皇家盔甲5: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '蓝图-投射物', type: 'entity' },
    ],
    description: '皇家盔甲被3级蓝图命中不会变成粉笔猫。',
  },
  皇家盔甲3: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '心灵手巧', type: 'knowledgeCard' },
    ],
    description:
      '被穿戴的皇家盔甲可以继承侍卫汤姆的心灵手巧，但盔甲无法进行相关交互，所以实际上无效果。',
  },
  皇家盔甲4: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '蓝图', type: 'entity' },
    ],
    description:
      '皇家盔甲在蓝图内受到伤害会变成粉笔猫；侍卫汤姆手中抓着老鼠进入皇家盔甲并被变成粉笔猫时，手中的老鼠不会掉落，且此时无法退出盔甲。',
  },
  皇家盔甲1: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '护盾饮料', type: 'item' },
    ],
    description:
      '持有猫护盾状态的侍卫汤姆穿戴皇家盔甲时，盔甲总是获得2层猫护盾状态（无论侍卫汤姆原本剩余几层护盾）。',
  },
  皇家盔甲2: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '乘胜追击', type: 'knowledgeCard' },
    ],
    description:
      '被穿戴的皇家盔甲可以继承侍卫汤姆的乘胜追击，但由于该知识卡提供的状态也会被继承，因此会造成覆盖，导致皇家盔甲至多获得1层乘胜追击状态（本体的状态仍能正常叠加）。',
  },
  皇家盔甲6: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '恶魔之门', type: 'entity' },
    ],
    description: '恶魔之门可以传送穿戴状态下的皇家盔甲，无法传送未穿戴状态下的皇家盔甲。',
  },
  皇家盔甲7: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '风之屏障', type: 'entity' },
    ],
    description: '皇家盔甲无视风之屏障。',
  },
  皇家盔甲8: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      [
        { name: '能源装置', type: 'skill' },
        { name: '机械身躯', type: 'skill' },
      ],
    ],
    description: '朵朵释放电流可无视皇家盔甲对盔甲里的猫造成伤害，也可以救下队友。',
  },
  皇家盔甲12: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '蓝色小淘气', type: 'entity' },
    ],
    description: '皇家盔甲不会被蓝色小淘气追踪，但能被其命中。',
  },
  皇家盔甲11: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '木塞子', type: 'entity' },
    ],
    description: '皇家盔甲被朝圣者泰菲的木塞子命中头部后不会有免疫木塞子的效果。',
  },
  皇家盔甲9: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '星星', type: 'entity' },
    ],
    description: '皇家盔甲无视仙女鼠的星星（直接穿过皇家盔甲）。',
  },
  皇家盔甲10: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '卡牌', type: 'itemGroup' },
    ],
    description: '皇家盔甲无视魔术师的卡牌效果（三种卡牌均不触发效果）。',
  },
  皇家盔甲14: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      [
        { name: '牛仔吉他', type: 'skill' },
        { name: '大仙人掌', type: 'entity' },
        { name: '小仙人掌', type: 'entity' },
        { name: '小牛', type: 'entity' },
      ],
    ],
    description: '牛仔杰瑞的技能对皇家盔甲无效。',
  },
  皇家盔甲13: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '鱼钩', type: 'entity' },
    ],
    description: '尼宝的钩子无法钩下穿着皇家盔甲的猫手里的老鼠，但可以打断“旋风斧”。',
  },
  皇家盔甲15: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '滑步踢', type: 'skill' },
    ],
    description: '皇家盔甲免疫滑步踢。',
  },
  皇家盔甲18: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '说出你的故事', type: 'skill' },
    ],
    description: '米可无法为皇家盔甲添加素材状态。',
  },
  皇家盔甲17: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '勇往直前', type: 'skill' },
    ],
    description: '皇家盔甲免疫勇往直前。',
  },
  皇家盔甲19: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '记录美好瞬间', type: 'skill' },
    ],
    description: '相机可以给盔甲拍照并造成伤害，但盔甲无法被回溯。',
  },
  皇家盔甲16: {
    group: [
      { name: '皇家盔甲', type: 'entity' },
      { name: '乾坤袋', type: 'entity' },
    ],
    description: '乾坤袋可以将皇家盔甲吞掉。',
  },
  皇家盔甲20: {
    group: [
      { name: '斧头', type: 'entity' },
      { name: '盾牌', type: 'entity' },
    ],
    description: '处于初始下落状态的斧头/盾牌可以以对方的顶部为落点。',
  },
  老牛仔1: {
    group: [
      { name: '老牛仔', type: 'skill' },
      { name: '铁血', type: 'knowledgeCard' },
    ],
    description:
      '3级老牛仔及铁血会在受到虚弱时一同触发，但随后3级老牛仔状态会清除铁血状态，导致铁血无效且进入CD。若在铁血期间激活3级老牛仔，则会在铁血结束后直接触发3级老牛仔效果。',
  },
  毛线球3: {
    group: [
      { name: '梦游杰瑞', type: 'character' },
      [
        { name: '乾坤袋', type: 'entity' },
        { name: '管道', type: 'fixture' },
      ],
    ],
    description: '梦游杰瑞扔出毛线球后钻管道/进入乾坤袋会使毛线球消失。',
  },
  毛线球2: {
    group: [
      { name: '毛线球', type: 'skill' },
      { name: '小星星', type: 'entity' },
    ],
    description: '梦游杰瑞在扔出毛线球期间变身为小星星，毛线不会消失。',
  },
  毛线球1: {
    group: [
      { name: '毛线球', type: 'skill' },
      { name: '比利鼠', type: 'entity' },
    ],
    description: '梦游杰瑞在扔出毛线球期间变身为比利鼠，毛线不会消失。',
  },
  '20261213-01': {
    group: [
      { name: '自爆行动', type: 'skill', factionId: 'mouse' },
      { name: '火箭', type: 'item', factionId: 'cat' },
    ],
    description: '鲍姆被绑在在火箭上时，如果处于虚弱状态，则自爆行动倒计时结束后可炸毁火箭',
  },
});

const traits = createTraitsData();

export default traits;
