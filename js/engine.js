/* ==========================================================================
   RMB FX RADAR — Quantitative Thermometer Engine & Knowledge Models
   Mirrors scripts/fetch_data.py mathematics for instant client-side recalculation
   and interactive What-If stress testing.
   ========================================================================== */

window.FXEngine = (function () {
  'use strict';

  function clip(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function round(v, d = 1) {
    const m = Math.pow(10, d);
    return Math.round(v * m) / m;
  }

  const FACTOR_SPECS = {
    dxy:        { dim: 'T1', w: 0.50, d: -1, mu: 102.0,   sd: 3.8 },
    spread10y:  { dim: 'T1', w: 0.35, d: +1, mu: -2.40,   sd: 0.60 },
    usdjpy:     { dim: 'T1', w: 0.15, d: -1, mu: 152.0,   sd: 7.0 },
    fx_settle:  { dim: 'T2', w: 0.55, d: +1, mu: 150.0,   sd: 350.0 },
    settle_gap: { dim: 'T2', w: 0.45, d: +1, mu: 0.0,     sd: 6.5 },
    fixing_dev: { dim: 'T3', w: 0.45, d: -1, mu: 150.0,   sd: 550.0 },
    cnh_cny_bp: { dim: 'T3', w: 0.25, d: -1, mu: 50.0,    sd: 220.0 },
    hibor_3m:   { dim: 'T3', w: 0.15, d: -1, mu: 2.10,    sd: 0.70 },
    hk_dep_yoy: { dim: 'T3', w: 0.15, d: +1, mu: 5.0,     sd: 10.0 },
    cfets:      { dim: 'T4', w: 0.35, d: +1, mu: 100.0,   sd: 3.0 },
    swap_1y:    { dim: 'T4', w: 0.20, d: +1, mu: -2000.0, sd: 450.0 },
    news_score: { dim: 'T4', w: 0.45, d: +1, mu: 0.0,     sd: 1.0 },
  };

  function computeThermometer(inp) {
    const dimSum = { T1: 0, T2: 0, T3: 0, T4: 0 };
    const zScores = {};
    for (const [k, sp] of Object.entries(FACTOR_SPECS)) {
      const val = Number(inp[k] ?? sp.mu);
      const z = clip(sp.d * (val - sp.mu) / sp.sd, -2.5, 2.5);
      zScores[k] = round(z, 3);
      dimSum[sp.dim] += sp.w * z;
    }

    const dimensions = {
      T1: round(clip(50 + 20 * dimSum.T1, 0, 100), 1),
      T2: round(clip(50 + 20 * dimSum.T2, 0, 100), 1),
      T3: round(clip(50 + 20 * dimSum.T3, 0, 100), 1),
      T4: round(clip(50 + 20 * dimSum.T4, 0, 100), 1),
    };

    const avgSettle = Number(inp.avg_3m_settlement ?? inp.fx_settle ?? 485);
    const beta = Number(inp.beta_180d ?? 0.22);
    const dev = Number(inp.fixing_dev ?? 65);

    const internalRegime = avgSettle >= 400 && (beta < 0.30 || dev <= 200);
    const weights = internalRegime
      ? { T1: 0.15, T2: 0.45, T3: 0.25, T4: 0.15 }
      : { T1: 0.35, T2: 0.30, T3: 0.20, T4: 0.15 };

    const regime_code = internalRegime ? 'internal_flow' : 'external_spread';
    const regime_name = internalRegime ? '内部供求主导体制' : '外部利差主导体制';
    const regime_desc = internalRegime
      ? '近3月结售汇顺差 ≥400亿美元且对美元Beta低位，结汇实盘权重大幅抬升（45%），外部利差权重降至15%。'
      : '结售汇顺差回落或外部冲击放大，定价切换回“外部强美元与中美利差主导”（外部权重35%）。';

    const rert = round(
      weights.T1 * dimensions.T1 +
      weights.T2 * dimensions.T2 +
      weights.T3 * dimensions.T3 +
      weights.T4 * dimensions.T4,
      1
    );
    const rert_static = round(
      0.25 * dimensions.T1 + 0.35 * dimensions.T2 + 0.25 * dimensions.T3 + 0.15 * dimensions.T4,
      1
    );
    const scissor = round(dimensions.T2 - dimensions.T1, 1);

    const phi_fix = dev >= 0 ? -clip(dev / 1400, 0, 1) : clip(-dev / 350, 0, 1);
    const hibor3 = Number(inp.hibor_3m ?? 1.7);
    const phi_hibor = hibor3 >= 2.10 ? -clip((hibor3 - 2.10) / 2.0, 0, 1) : clip((2.10 - hibor3) / 1.0, 0, 0.6);
    const cfets = Number(inp.cfets ?? 106.2);
    const phi_cfets = clip((cfets - 100.0) / 6.0, -1, 1);

    const pit = round(clip(100 * (0.60 * phi_fix + 0.20 * phi_hibor + 0.20 * phi_cfets), -100, 100), 1);

    let zone;
    if (rert < 25 || pit <= -55) {
      zone = { code: 'extreme_cold', label: '红色极寒 · 防贬值底线预警', color: '#e85560', summary: '政策托底趋近极限，单边追空赔率恶化，政策反弹窗口开启。' };
    } else if (rert > 75 || pit >= 55) {
      zone = { code: 'overheat', label: '橙色过热 · 防升值踩刹车预警', color: '#f09436', summary: '单边升值与结汇顺周期过热，央行高概率动用外汇存准率/跨境参数/偏弱中间价降温。' };
    } else if (rert < 42) {
      zone = { code: 'cool', label: '蓝色偏冷 · 温和贬值承压区', color: '#5ba4e5', summary: '强美元与负利差占优，汇价双向偏弱，出口企业可把握优质结汇锁价窗口。' };
    } else if (rert <= 58) {
      zone = { code: 'balanced', label: '绿色常温 · 高位双向均衡区', color: '#26c485', summary: '内外力量高位紧平衡，严守风险中性与多资产分散，忌情绪化裸换汇。' };
    } else {
      zone = { code: 'warm', label: '黄色偏暖 · 温和升值动能区', color: '#d9a84e', summary: '实盘结汇与贸易顺差托底，人民币温和偏强，留意 PIT 逼近 +55 减速带。' };
    }

    const contributions = {
      T1: round(weights.T1 * (dimensions.T1 - 50), 2),
      T2: round(weights.T2 * (dimensions.T2 - 50), 2),
      T3: round(weights.T3 * (dimensions.T3 - 50), 2),
      T4: round(weights.T4 * (dimensions.T4 - 50), 2),
    };

    return {
      rert, rert_static, pit, scissor,
      regime_code, regime_name, regime_desc,
      weights, dimensions, contributions, zScores, zone,
    };
  }

  // Panama Canal 4-Level Financial Engineering Components
  function getCanalNodes(d) {
    const q = d.quotes;
    const a = d.official_anchors;
    return {
      lake: {
        title: '01 · 在岸内陆湖（银行间在岸市场 CNY）',
        desc: '承接中国 1.16 万亿美元级贸易顺差与企业实盘结汇的“主蓄水湖”。2026年结汇率（63.1%）高于售汇率（61.1%），湖水充沛，成为对抗外部 -3.50% 深负利差的底层压舱石。',
        metrics: [
          { k: '在岸即期 USD/CNY', v: q.usd_cny_spot.toFixed(4) },
          { k: '1–11月银行结售汇顺差', v: `+${a.fx_settlement_ytd_usd_bn.toLocaleString()} 亿美元` },
          { k: '境内金融机构外币存款', v: `${a.onshore_fx_deposits_usd_trillion} 万亿美元 (+17.1%)` },
          { k: '11月单月结售汇顺差', v: `+${a.fx_settlement_monthly_usd_bn} 亿美元` },
        ],
      },
      dam: {
        title: '02 · 防波堤坝与水位标尺（外汇管理 + 中间价锚）',
        desc: '依托资本项目实需管理阻隔无序跨境热钱套利，使中国免于日本式“本国居民大规模资本外逃”。央行以每日 09:15 中间价（±2%日内波幅）与宏观审慎参数锚定市场预期。',
        metrics: [
          { k: '今日官方中间价', v: `${q.usd_cny_parity.toFixed(4)} (${q.usd_cny_parity_bp >= 0 ? '+' : ''}${q.usd_cny_parity_bp}bp)` },
          { k: '外汇存款准备金率', v: `${a.fx_deposit_rrr_pct.toFixed(1)}% (2026.11上调)` },
          { k: '远期售汇风险准备金', v: `${a.forward_risk_rrr_pct.toFixed(1)}% (中性)` },
          { k: '跨境融资宏观审慎参数', v: `${a.cross_border_param}` },
        ],
      },
      lock: {
        title: '03 · 香港离岸闸室（香港 CNH 枢纽：抽水阀 vs 注水阀）',
        desc: '香港是全球最大离岸人民币大本营。2026年离岸央票已从“2025年初高息危机抽水”升级为常态化收益率曲线维护（12/23招标600亿），并与香港金管局 5,000 亿 RBF 注水阀双向平抑波动。',
        metrics: [
          { k: '离岸即期 USD/CNH', v: q.usd_cnh_spot.toFixed(4) },
          { k: '离在岸水位差 CNH-CNY', v: `${q.cnh_cny_bp >= 0 ? '+' : ''}${q.cnh_cny_bp} bp` },
          { k: '隔夜 / 3M CNH HIBOR', v: `${q.hibor_on.toFixed(2)}% / ${q.hibor_3m.toFixed(2)}%` },
          { k: '香港人民币客户存款', v: `${q.hk_cny_dep_yi.toLocaleString()} 亿 (${q.hk_cny_dep_yoy >= 0 ? '+' : ''}${q.hk_cny_dep_yoy}%)` },
        ],
      },
      tunnel: {
        title: '04 · 地下循环暗渠（商业银行 NFA 与外汇掉期）',
        desc: '自2017年央行基本退出常态化直接购汇干预后，国有大行与商业银行承接了庞大结汇顺差（2025年存款类银行净海外资产 NFA 激增 3,670 亿美元），通过外汇掉期与境外债券投资将美元平滑回流全球大洋。',
        metrics: [
          { k: '1年期 USD/CNY 掉期点', v: `${a.swap_1y_pips} pips` },
          { k: '境内银行国外资产占比', v: '2.54% (远低于日本6%)' },
          { k: '银行外汇敞口/资本净额', v: '1.53% (上限20%)' },
          { k: '点心债年内发行规模', v: '> 2.05 万亿元 (+74%)' },
        ],
      },
    };
  }

  // 4-Tier Reserve Coverage Quantitative Stress Test
  const RESERVE_STRESS_TIERS = [
    {
      name: '一、窄口径：全球主要离岸人民币存款与 CD 资金池',
      exposure: '约 2.12 万亿元人民币（折合 3,161 亿美元）',
      multiple: 10.70,
      pctWidth: 100,
      color: '#26c485',
      verdict: '压倒性优势：《汇率.docx》“外储轻松压制离岸现货空头”在此口径高度成立。',
    },
    {
      name: '二、境内美元蓄水池：境内金融机构外币存款余额',
      exposure: '1.24 万亿美元（同比 +17.1%，PBOC 2026.11）',
      multiple: 2.73,
      pctWidth: 68,
      color: '#5ba4e5',
      verdict: '缓冲充沛：外储覆盖近 2.7 倍，且央行可通过外汇存款准备金率直接锁住流动性。',
    },
    {
      name: '三、中口径：离岸池 + 点心债存量 + 境外持有在岸股债',
      exposure: '约 16.02 万亿元人民币（折合 23,889 亿美元）',
      multiple: 1.42,
      pctWidth: 46,
      color: '#d9a84e',
      verdict: '紧平衡边界：一旦外资全面撤离在岸股债，单靠外储硬顶进入紧平衡，需顺差与宏观审慎协同。',
    },
    {
      name: '四、IMF ARA 基准：含资本管制折减 vs 无资本管制',
      exposure: '含管制 100%–105% (充足下沿) ｜ 无管制 M2 361万亿口径需求 5.94万亿美元',
      multiple: 0.57,
      pctWidth: 24,
      color: '#e85560',
      verdict: '核心警示：无资本管制下外储覆盖率仅 57%——外汇管理堤坝本身才是控盘力的真正前提。',
    },
  ];

  // Empirical Audit of 汇率.docx
  const DOC_AUDIT_ITEMS = [
    {
      title: '1. 结汇率偏低与资本外流案例（富途/老虎、492亿缺口、住户存款减1.2万亿）',
      badge: '时间断代校准',
      cls: 'fix',
      detail: '经历史档案交叉核验，这三组案例均发生于 2023 年春季人民币贬值期。2025年4月至今格局已彻底逆转：银行结售汇由 2024 全年逆差 1,103 亿美元翻转为 2025 顺差 1,966 亿、2026 年 1–11 月扩张至顺差 5,023 亿美元。',
    },
    {
      title: '2. 蒙代尔不可能三角与中日模式对照',
      badge: '2026高度印证',
      cls: 'ok',
      detail: '日本2026年连续加息至 1.50%（31年新高）且单日干预 7.98 万亿日元，USD/JPY 仍徘徊 161 一线，雄辩印证了资本完全自由流动下本国资金套息外流的巨大汇率代价。',
    },
    {
      title: '3. 巴拿马运河（离在岸水闸）与香港枢纽角色',
      badge: '机制迭代升级',
      cls: 'up',
      detail: '隐喻极其传神，但 2026 年有三项新演化：离岸央票转为常态化收益率曲线维护、香港金管局 RBF 扩容至 5,000 亿形成“注水阀”、商业银行 NFA 与掉期成为新的“地下蓄水暗渠”。',
    },
    {
      title: '4. “人民币全球支付占比约 2%”',
      badge: '三标尺口径更新',
      cls: 'up',
      detail: '不可混用三套统计标尺：① SWIFT 占比已升至 3.10%（全球第五）；② 补入 CIPS（覆盖192国）与清算行后实际占比 6%–7%（全球第三）；③ 中国自身跨境收支中人民币结算占比高达 52.9%。',
    },
    {
      title: '5. “外储大于海外流通人民币即可随时控盘反弹”',
      badge: '边界定量修正',
      cls: 'up',
      detail: '离岸窄口径（10.70x）高度成立；但纳入境外持有的 11.3 万亿在岸股债与 2.6 万亿点心债后覆盖降至 1.42x，无资本管制 IMF ARA 仅 0.57x，必须叠加 PIT 政策张力仪监测边界。',
    },
    {
      title: '6. 九因子公式与利差静态关系',
      badge: '体制自适应升级',
      cls: 'ok',
      detail: '2026年中美利差深度倒挂至 -3.50% 人民币反而升值超 5%，纯外部模型相关性反转为 r = -0.852；故本看板采用体制自适应权重，动态切换外部利差期与内部供求期。',
    },
  ];

  // 6-Stage Causal Chain Reaction for FX Deposit RRR (Hike vs Cut)
  const FX_RRR_CHAINS = {
    hike: [
      {
        step: 'STAGE 01',
        short: '央行公告上调',
        sub: '4%→6% (2026.11)',
        title: '第一级：央行释放强逆周期“踩刹车”信号',
        mechanism: '2026年11月3日央行宣布自11月15日起上调外汇存款准备金率2个百分点至6%（近五年首次上调），官方措辞“加强金融机构外汇流动性管理”与2021年两次上调完全一致，意在打断“结汇→升值→再加速结汇”的单边羊群效应。',
        metrics: '历史规律：2021年5月与12月上调后，人民币单边急升斜率均在1–4周内明显钝化，但并不逆转由贸易顺差决定的中期中枢。',
        assets: [
          { name: '政策信号强度', impact: '★★★★★ 明确防升值超调红线' },
          { name: 'PIT 政策张力', impact: '由 +76.1 过热峰值显著回落至 +25' },
        ],
      },
      {
        step: 'STAGE 02',
        short: '冻结境内美元',
        sub: '抽水 ~240亿美元',
        title: '第二级：商业银行可贷/可售美元流动性直接收缩',
        mechanism: '商业银行必须将更多吸收到的企业/居民外币存款上缴央行无息或低息冻结。按2026年末约 1.24 万亿美元境内金融机构外币存款测算，每上调 2 个百分点直接冻结约 240–248 亿美元流动性（若后续再上调至 8%，将再锁住约 250 亿美元）。',
        metrics: '效果类比：相当于在不直接消耗官方外汇储备、不引发“操纵汇率”争议的前提下，从境内金融体系抽走过剩美元供给。',
        assets: [
          { name: '境内银行美元头寸', impact: '由极度宽裕转为边际收敛' },
          { name: '央行资产负债表', impact: '零外储消耗·纯商业银行准备金调整' },
        ],
      },
      {
        step: 'STAGE 03',
        short: '掉期与美元拆借',
        sub: 'CIROR上行·贴水收窄',
        title: '第三级：境内美元利率（CIROR）上行与 1Y 掉期点修复',
        mechanism: '境内美元供给收紧推升境内美元同业拆借利率（CIROR），缩小其与境外 SOFR 的倒挂幅度；同时通过抛补利率平价（CIP）传导，边际缓和 1年期 USD/CNY 掉期点（-1,880 pips 附近）的深度贴水压力，降低企业远期锁汇的贴水损耗。',
        metrics: '银行端反应：部分银行可能小幅稳住境内美元存款挂牌利率，减缓企业将美元存款匆忙转结汇的迫切度。',
        assets: [
          { name: '1Y USD/CNY 掉期点', impact: '深度贴水边际修复，利好远期锁汇' },
          { name: '境内美元定存利率', impact: '下行斜率趋缓，但仍难敌高波动' },
        ],
      },
      {
        step: 'STAGE 04',
        short: '离在岸基差与结汇',
        sub: '踩踏结汇降温',
        title: '第四级：离在岸价差再定价与企业结汇节奏重排',
        mechanism: '公告当日离在岸人民币双双回撤（2026年11月3日在岸即期单日回落 0.37% 至 6.67 上方，创6个月最大单日跌幅）。前期恐慌性排队结汇的出口商看到政策底线后改为“逢高分批结汇”，缓解年末季节性结汇潮的瞬时踩踏。',
        metrics: '验证指标：11月结汇率回稳至 63.1%，单月结售汇顺差虽仍有 +532 亿美元，但单边加速态势已受控。',
        assets: [
          { name: 'USD/CNY & CNH', impact: '短期回撤 500–1000bp 后转入双向宽幅震荡' },
          { name: '企业外汇套保率', impact: '提升至 35.9%+，风险中性意识增强' },
        ],
      },
      {
        step: 'STAGE 05',
        short: 'CFETS与出口盈利',
        sub: '缓释一篮子挤压',
        title: '第五级：压平 CFETS 指数过快冲高，保护实体出口毛利',
        mechanism: '2026年人民币在强美元下走强，推动 CFETS 飙至 106.19、BIS 篮子创 113.94 历史新高。对中低端传统制造出口商而言，汇率每急升 1% 即直接吞噬 0.4–0.6% 净利率。央行上调外汇存准率为出口产业链留出利润缓冲与调价窗口。',
        metrics: '宏观平衡：兼顾 AI 硬件高毛利链条与传统机电轻工出口的汇率承受力，防止国内通缩压力通过汇兑渠道加剧。',
        assets: [
          { name: '出口链/机电家电', impact: '汇兑损益预期改善，盈利稳定性回升' },
          { name: '国内宽松空间', impact: '为渐进降息/隔夜逆回购腾挪空间' },
        ],
      },
      {
        step: 'STAGE 06',
        short: '大类资产定价',
        sub: 'A/港/美QDII/金',
        title: '第六级：跨市场大类资产重定价与配置策略映射',
        mechanism: '政策踩刹车消除“升值失控”与“出口失速”担忧，同时明确 6.60–6.65 短期阻力带，使大类资产回归基本面 ROE 与全球流动性定价，而非单边赌汇率。',
        metrics: '核心启示：不追高裸多人民币，也不在结汇顺差未逆转前因一次政策微调就盲目重仓换美元。',
        assets: [
          { name: 'A股 / 港股权益', impact: '中性偏多：缓释出口利润忧虑 + 外资回流不改' },
          { name: '美股 QDII (人民币计价)', impact: '短期汇兑拖累减轻，优选汇率对冲或分批定投' },
          { name: '黄金 (沪金 vs 伦敦金)', impact: '汇率回撤微幅增厚人民币计价沪金弹性' },
          { name: '美元存款 / 美债', impact: '仍需警惕 2027Q2 强美元见顶后的汇兑吞噬' },
        ],
      },
    ],
    cut: [
      {
        step: 'STAGE 01',
        short: '央行公告下调',
        sub: '6%→4% (稳汇率)',
        title: '第一级：央行释放稳汇率托底信号（防贬值超调）',
        mechanism: '当外部强美元冲破 109 或贸易顺差骤降导致人民币急贬、PIT 跌破 -55 极寒警报线时，央行迅速逆向切换工具箱，下调外汇存款准备金率（如 6%→4%），往往配合重启 20% 远期售汇风险准备金率与高息离岸央票。',
        metrics: '历史实证：2022.04、2022.09、2023.09 三次下调均出现在贬值加速窗口，精准构筑政策铁底。',
        assets: [
          { name: '政策信号强度', impact: '★★★★★ 明确防贬值底线护盘' },
          { name: 'PIT 政策张力', impact: '处于 -55 至 -75 极寒底线区' },
        ],
      },
      {
        step: 'STAGE 02',
        short: '释放境内美元',
        sub: '注水 ~240亿美元',
        title: '第二级：直接向银行间释放约 240 亿美元可用流动性',
        mechanism: '每下调 2 个百分点，商业银行上缴央行的外币准备金即刻解冻回流境内美元市场，增加境内美元供给，直接平抑购汇恐慌带来的美元荒。',
        metrics: '立竿见影：缓解境内企业进口购汇、外债还本付息的短期美元紧张。',
        assets: [
          { name: '境内银行美元供给', impact: '显著增加，缓和美元流动性紧缺' },
          { name: '企业购汇恐慌', impact: '边际降温，遏制顺周期囤汇' },
        ],
      },
      {
        step: 'STAGE 03',
        short: '压低境内美元息',
        sub: '掉期与锁汇变化',
        title: '第三级：压低境内美元拆借利率，降低持汇吸引力',
        mechanism: '境内美元流动性转松压低境内美元存款与拆借利率，叠加重启远期售汇 20% 风险准备金（若同步启用）直接抬高投机性远期购汇成本，形成“降美元收益 + 提做空成本”双钳制。',
        metrics: '协同效应：往往同步出现香港隔夜 CNH HIBOR 跳升（离岸抽水），彻底挤压空头套利空间。',
        assets: [
          { name: '做空人民币成本', impact: '隔夜拆息与远期成本同步陡升' },
          { name: '境内美元定存利率', impact: '面临下调压力' },
        ],
      },
      {
        step: 'STAGE 04',
        short: '构筑底部与反弹',
        sub: '空头回补窗口',
        title: '第四级：离在岸基差收敛，空头止损触发阶段性反弹',
        mechanism: '历史回测显示，每当 RERT < 25℃ 且 PIT ≤ -55 双指标共振后，随后 1–3 个月内人民币平均迎来 1.0%–2.5% 的政策修复反弹（如 2023.09 下调至 4% 后由 7.30 回升至 7.14）。',
        metrics: '交易纪律：此时追空人民币或盲目高价换汇买美元，胜率与赔率处于全周期最差区间。',
        assets: [
          { name: 'USD/CNY & CNH', impact: '贬值动能衰竭，步入磨底反弹期' },
          { name: '出口商结汇窗口', impact: '极佳的高汇价锁汇黄金期' },
        ],
      },
      {
        step: 'STAGE 05',
        short: '稳住信心与资本',
        sub: '阻断资本外流',
        title: '第五级：稳住境内资产预期，防范股汇负反馈螺旋',
        mechanism: '通过稳定汇率预期，打断外资因担忧汇兑损失而被动减持中国股债的负反馈链条，稳定金融市场风险偏好。',
        metrics: '宏观底线：坚守“三个坚决”与不发生系统性金融风险的底线思维。',
        assets: [
          { name: '境外债券/股票托管', impact: '减持斜率收窄，企稳筑底' },
          { name: '货币政策独立性', impact: '稳住汇率后国内降准降息掣肘解除' },
        ],
      },
      {
        step: 'STAGE 06',
        short: '资产防御与逆向',
        sub: '股债金汇再平衡',
        title: '第六级：底部逆向配置窗口与防御性资产切换',
        mechanism: '当政策底确立、极端悲观情绪计价充分时，人民币计价核心红利/科技龙头与沪金往往具备较高的安全边际，而高位美元资产则面临回撤风险。',
        metrics: '核心纪律：底部不割肉换汇，善用跨资产逆向再平衡。',
        assets: [
          { name: 'A股 / 港股核心资产', impact: '汇率企稳后往往迎来外资回补弹性' },
          { name: '高息美元定存', impact: '高汇价换汇风险极大，严防“赚息亏汇”' },
          { name: '国内中长债', impact: '稳汇率窗口期或短暂震荡，中期仍看基本面' },
          { name: '黄金资产', impact: '兼具对冲汇率波动与地缘风险双重护盾' },
        ],
      },
    ],
  };

  // PBOC 6-Tool Counter-Cyclical Toolbox
  function getToolbox(d) {
    const a = d.official_anchors;
    const q = d.quotes;
    return [
      {
        name: '1. 外汇存款准备金率',
        val: `${a.fx_deposit_rrr_pct.toFixed(1)}%`,
        tag: '防升值激活',
        desc: '2026年11月15日起由 4% 上调至 6%，冻结约 240 亿美元流动性；历史区间 4%–9%，后续若升破 6.50 可再调至 8%。',
      },
      {
        name: '2. 远期售汇外汇风险准备金率',
        val: `${a.forward_risk_rrr_pct.toFixed(1)}%`,
        tag: '回归中性',
        desc: '2026年3月由 20% 归零，降低企业远期购汇锁汇成本；若 2027 年跌向 6.95+ 极寒区可一键重启 20%。',
      },
      {
        name: '3. 跨境融资宏观审慎调节参数',
        val: `${a.cross_border_param}`,
        tag: '偏宽松留存',
        desc: '2025年1月由 1.50 调升至 1.75 以鼓励美元流入；若 2027 年升值过热，下调至 1.50/1.25 是首选减速工具。',
      },
      {
        name: '4. 香港离岸人民币央票',
        val: `${a.offshore_pboc_bill_latest_yi} 亿`,
        tag: '常态化曲线',
        desc: `2026-12-23 在港招标 600 亿元；中标利率已由2025年初 3.40% 降至 1.32%–1.41%，当前属跨年流动性常态对冲。`,
      },
      {
        name: '5. 债券通“南向通”年度额度',
        val: `${a.southbound_bond_quota_yi.toLocaleString()} 亿`,
        tag: '扩大流出池',
        desc: '2026年7月由 5,000 亿扩容至 8,000 亿元并扩大至非银机构，有序引导境内资金配置海外资产平滑顺差。',
      },
      {
        name: '6. 中间价逆周期调节锚',
        val: `${q.usd_cny_parity.toFixed(4)}`,
        tag: '双向弹性',
        desc: '2025年末至2026年11月持续偏弱引导缓和升值；12月中旬强美元冲击时微幅偏强定盘稳预期，展现双向平衡艺术。',
      },
    ];
  }

  // 2027 3-Scenario Matrix
  const SCENARIOS_2027 = [
    {
      id: 'base',
      name: '基准情景：强美元 Q2 温和退坡 + 高顺差韧性',
      prob: '55%',
      range: 'USD/CNY 6.55 – 6.80',
      cfetsRange: 'CFETS 102 – 106',
      rert: '57.6℃ (常温偏暖)',
      pit: '+36.0 (温和可控)',
      simParams: { dxy: 102.5, spread10y: -3.10, fx_settle: 380, fixing_dev: -80, cfets: 104.2 },
      detail: '美联储年初小幅收紧后转入平台期，DXY 回落至 102.5，中美利差收窄至 -3.10%，月均结售汇保持 +380 亿美元。人民币高位双向宽幅震荡、中枢微抬，央行以常态离岸央票与弹性中间价自主平衡。',
    },
    {
      id: 'bull',
      name: '升值情景（高盛路径）：美元估值回归 + 1.24万亿外币存款结汇潮',
      prob: '25%',
      range: 'USD/CNY 6.30 – 6.55',
      cfetsRange: 'CFETS 106 – 108+',
      rert: '71.6℃ (偏暖逼近过热)',
      pit: '+89.3 (极度过热警报)',
      simParams: { dxy: 97.5, spread10y: -2.50, fx_settle: 650, fixing_dev: -300, cfets: 107.6 },
      detail: '若美国通胀超预期降温、DXY 跌破 100 至 97.5，境内 1.24 万亿美元外币存款共振结汇（月均 +650 亿）。央行高概率打出减速组合拳：跨境融资参数 1.75→1.50/1.25、外汇存准率续调 6%→8%、扩大南向通。',
    },
    {
      id: 'bear',
      name: '下行风险情景：美联储再激进加息 + AI退潮与关税升级',
      prob: '20%',
      range: 'USD/CNY 6.85 – 7.15',
      cfetsRange: 'CFETS 97 – 101',
      rert: '22.1℃ (红色极寒)',
      pit: '-56.7 (触发托底红线)',
      simParams: { dxy: 109.0, spread10y: -3.80, fx_settle: -150, fixing_dev: 850, cfets: 98.5 },
      detail: '美国二次通胀迫使联储继续加息、DXY 冲 109，AI 资本开支放缓叠加新关税使结售汇逆转为 -150 亿美元。系统自动切回外部主导体制，央行迅速重启远期售汇 20% 风险准备金、外汇存准率 6%→4% 并高息发央票托底。',
    },
  ];

  // Role-Based Investment Playbooks (dynamically keyed to current temperature zone)
  function getPlaybook(role, thermo) {
    const rert = thermo.rert;
    const pit = thermo.pit;
    const scissor = thermo.scissor;

    if (role === 'personal') {
      const isOverheat = rert > 75 || pit >= 55;
      const isCold = rert < 42 || pit <= -55;
      return {
        headline: isOverheat
          ? '升值过热/刹车带：严禁追涨杀跌，有刚需换汇可分批落袋'
          : isCold
          ? '贬值承压/极寒区：严防高价追买美元，人民币核心资产性价比浮现'
          : '高位双向均衡区（外部冰点+内部偏暖）：警惕“高息美元陷阱”，以多元对冲取代单边押汇',
        allocations: [
          { name: '中国权益 (A股AI链/高红利+港股)', pct: isCold ? '30–35%' : '25–30%', note: '紧扣AI硬件与高竞争力制造ROE修复，享受“盈利+汇率韧性”双收益。' },
          { name: '黄金资产 (沪金ETF/积存金)', pct: '15–20%', note: '对冲美国40万亿债务信用透支、地缘能源冲击与 +40℃ 剪刀差收敛风险。' },
          { name: '人民币稳健固收/现金垫', pct: '30–35%', note: '保持家庭流动性安全垫，规避盲目裸换汇带来的 8%–9% 汇兑本金回撤。' },
          { name: '全球权益 QDII (美股/日欧)', pct: '15–20%', note: '优先选人民币计价、带对冲份额或宽基定投，避免一次性在高位裸换美元。' },
        ],
        bullets: [
          `【拒绝“高息美元陷阱”】中债 1.52% vs 美债 5.02% 极富诱惑，但 2025–2026 年在 7.3 换汇买美元的储蓄者已被 8%+ 汇兑亏损吃光两年利息；当前 RERT=${rert}℃ 且结汇顺差强劲，无刚性留学/消费需求切勿裸换美元存定期。`,
          `【留学/境外刚需换汇节奏】若未来 6–12 个月有明确用汇刚需，当前处于 6.70 附近常温区可采用“每月定投分批换汇”；若 PIT 冲破 +55 触发央行踩刹车，可暂缓 2–4 周待回调后再换。`,
          `【剪刀差尾部保护】当前内外剪刀差高达 ${scissor >= 0 ? '+' : ''}${scissor}℃，天平紧绷，通过 15%–20% 黄金 + 跨市场股债平衡，比押注单一货币方向稳健得多。`,
        ],
      };
    }

    if (role === 'enterprise') {
      return {
        headline: '外贸出口企业：严守“风险中性”，彻底摒弃赌回 7.2 再结汇的滞后惯性',
        allocations: [
          { name: '基础外汇套保比例', pct: '40%–55%', note: '2026年前8月全行业套保率已升至35.9%，建议高于行业均值锁定毛利。' },
          { name: '首选对冲组合', pct: '即期分批+期权', note: '用“分批即期结汇 + 零成本风险逆转期权”规避 -1,880点远期贴水折扣。' },
          { name: 'PIT ≥ +55 刹车期', pct: '延后2–4周', note: '一旦央行踩刹车切忌恐慌踩踏结汇，可等待政策纠偏释放回调空间。' },
          { name: 'RERT < 35℃ 优选窗', pct: '提至65%+', note: '若强美元冲击将 USD/CNY 推回 6.80+ 且温标转冷，果断锁定高额结汇利润。' },
        ],
        bullets: [
          '【算清囤汇亏本账】境内主流银行美元存款利率已降至 3% 以下，若人民币温和爬行升值 3%–5%，继续囤积美元将从“吃利差”翻转为确定性慢性亏损。',
          '【善用远期风险准备金 0% 红利】目前远期售汇风险准备金率处于 0% 中性低位，进口型企业锁汇成本处于近三年最优区间，可逢低锁定未来 3–6 个月付汇成本。',
        ],
      };
    }

    return {
      headline: '跨境资产配置机构：以 CIP 掉期平价、点心债低息融资与 ROE 主线取代裸多空博弈',
      allocations: [
        { name: '固收与融资负债端', pct: '点心债 2.73%', note: '善用低息点心债（较美元债低近300bp）优化外币负债，或用掉期锁定抛补平价收益。' },
        { name: '权益配置主线', pct: '中国AI硬件+制造', note: '以实体资本回报率（ROE）对冲约 -2.4%/年 负 Carry，获取盈利与汇率双 Alpha。' },
        { name: '尾部波动率保护', pct: '低IV USD/CNH Call', note: `内外剪刀差 ${scissor >= 0 ? '+' : ''}${scissor}℃ 处历史高位，可低成本配置短期虚值看涨期权防极端反转。` },
        { name: '南向通与多币种', pct: '8,000亿额度', note: '结合 2027Q2 强美元可能见顶窗口，提前布局欧/日货币估值修复与亚太资产轮动。' },
      ],
      bullets: [
        '【杜绝裸仓硬扛负 Carry】在 -3.50% 深负利差下裸多人民币时间损耗显著，而裸多美元则暴露于中国 5,000 亿级结汇顺差与 2027Q2 联储周期见顶的回撤风险。',
        '【紧盯体制切换开关】重点跟踪“3个月均结售汇顺差是否跌破 400 亿美元”及“180日 Beta 是否重上 0.30”，一旦双触发即切换至外部利差防御框架。',
      ],
    };
  }

  const RISK_REDLINES = [
    {
      title: '红线一：严防“高息美元定存陷阱”（赚了3.5%利息，亏了8%汇率）',
      desc: '名义高利率绝不等于实际高回报。2025–2026年在 7.30–7.40 盲目换汇追逐美元理财的资金，汇兑回撤叠加双向点差已吞噬近两年利息。',
    },
    {
      title: '红线二：警惕 +40℃ 级“内外剪刀差”突发单向收敛风险',
      desc: '当前高位平衡建立在“强劲出口结汇对抗深度负利差”的紧绷天平之上，若全球 AI 资本开支骤降或关税突发升级，天平可能在数周内快速重定价。',
    },
    {
      title: '红线三：绝不逆央行“PIT 极值红线”加杠杆单边押注',
      desc: '无论 PIT ≤ -55（防贬值底线）还是 PIT ≥ +55（防升值踩刹车），央行逆周期工具箱（外汇存准率、远期风险准备金、离岸央票、中间价）均具备极强瞬时纠偏威力，高杠杆极易双向爆仓。',
    },
    {
      title: '红线四：看清数据口径与月频滞后边界',
      desc: '结售汇、外储与香港存款为月频官方公布（滞后 7–30 天），北向资金日频净流入已停更；温度计读数是概率框架而非水晶球，须结合最新公告核验。',
    },
    {
      title: '红线五：合规换汇与流动性匹配原则',
      desc: '个人外汇管理实行年度便利化额度与实需原则，切勿轻信地下换汇或违规跨境杠杆通道；任何外币配置都应匹配自身真实现金流期限。',
    },
  ];

  // USD Deposit vs RMB Breakeven Calculator
  function calcFxBreakeven({ amountWan, spot, usdRatePct, rmbRatePct, spreadCostPct, targetSpot }) {
    const principalRmb = amountWan * 10000;
    const rmbEnd = principalRmb * (1 + rmbRatePct / 100);
    const rmbGain = rmbEnd - principalRmb;

    // Effective USD purchased after half-spread on entry, converted back with half-spread on exit
    const netFactor = 1 - spreadCostPct / 100;
    const usdPrincipal = principalRmb / spot;
    const usdEnd = usdPrincipal * (1 + usdRatePct / 100);
    const usdBackToRmb = usdEnd * targetSpot * netFactor;
    const usdNetGain = usdBackToRmb - principalRmb;
    const diffRmb = usdNetGain - rmbGain;

    // Breakeven exit spot where usdEnd * breakevenSpot * netFactor == rmbEnd
    const breakevenSpot = rmbEnd / (usdEnd * netFactor);
    const maxAppreciationPct = ((spot - breakevenSpot) / spot) * 100;
    const maxAppreciationPips = Math.round((spot - breakevenSpot) * 10000);

    return {
      rmbGain: Math.round(rmbGain),
      usdNetGain: Math.round(usdNetGain),
      diffRmb: Math.round(diffRmb),
      breakevenSpot: round(breakevenSpot, 4),
      maxAppreciationPct: round(maxAppreciationPct, 2),
      maxAppreciationPips,
    };
  }

  // Plain-Chinese Thermometer Interpreter (answers "what does 56.9°C mean?" & "does falling temp mean depreciation?")
  const FIVE_ZONES = [
    { code: 'extreme_cold', range: '0–25°', name: '极寒贬压', desc: '贬值恐慌·央行托底反弹窗', color: '#e85560' },
    { code: 'cool',         range: '25–42°', name: '偏冷走弱', desc: '强美元占优·温和贬值通道', color: '#5ba4e5' },
    { code: 'balanced',     range: '42–58°', name: '常温均衡', desc: '50°中轴·多空高位拉锯',   color: '#26c485' },
    { code: 'warm',         range: '58–75°', name: '偏暖走强', desc: '结汇托举·温和升值趋势',   color: '#d9a84e' },
    { code: 'overheat',     range: '75–100°', name: '过热刹车', desc: '单边急升·防央行踩刹车',  color: '#f09436' },
  ];

  function explainThermometer(thermo) {
    const r = thermo.rert;
    const t1 = thermo.dimensions.T1;
    const t2 = thermo.dimensions.T2;
    const pit = thermo.pit;

    let headline = '';
    let meaning = '';
    if (r < 25 || pit <= -55) {
      headline = `当前 ${r.toFixed(1)}℃（极寒贬压区）：人民币承压显著，但已逼近政策托底红线`;
      meaning = `温度远低于 50℃ 多空分水岭，说明外部强美元或资金外流压力沉重；但正因为已触发极寒/PIT底线，央行随时动用离岸央票、降外汇存准或强中间价稳盘，此时不宜盲目追空或高价换美元。`;
    } else if (r < 42) {
      headline = `当前 ${r.toFixed(1)}℃（偏冷走弱区）：人民币处于温和贬值承压通道`;
      meaning = `温度已明显低于 50℃ 分水岭，意味着强美元与中美负利差压过了国内结汇力量，人民币短期呈现偏弱/贬值倾向；出口企业可趁汇价回升分批锁定高价结汇。`;
    } else if (r <= 58) {
      const side = r >= 50
        ? `略高于 50℃ 中轴（偏强一侧，逼近 58℃ 偏暖线）`
        : `略低于 50℃ 中轴（微偏承压一侧）`;
      headline = `当前 ${r.toFixed(1)}℃ 怎么看？不是“毫无方向”，而是【${r >= 50 ? '温和偏强 · 高位拉锯' : '温和偏弱 · 双向震荡'}】`;
      meaning = `温度计以 <strong>50℃ 为多空分水岭</strong>：数值越高=升值动能越强，越低=贬值压力越大。目前 ${r.toFixed(1)}℃ 处于${side}，底盘受 <strong>${t2.toFixed(1)}℃ 强劲结汇顺差</strong> 支撑仍偏强；之所以没冲上 70℃+ 狂飙，是被外部 <strong>${t1.toFixed(1)}℃ 极寒利差</strong> 与 11 月央行上调外汇存准率（4%→6%）踩刹车共同压住。`;
    } else if (r <= 75 && pit < 55) {
      headline = `当前 ${r.toFixed(1)}℃（偏暖走强区）：人民币处于温和升值趋势通道`;
      meaning = `温度显著站上 50℃ 中轴并进入偏暖带，表明出口结汇与基本面动能主导盘面、人民币偏强升值；重点观察上方 PIT 政策张力是否逼近 +55 减速带。`;
    } else {
      headline = `当前 ${r.toFixed(1)}℃（过热踩刹车区）：升值过快，防央行逆周期降温`;
      meaning = `温度冲入过热区间或 PIT ≥ +55，表明单边升值预期过热；央行高概率通过上调外汇存准率、下调跨境融资参数或偏弱中间价给升值斜率踩刹车，切忌恐慌踩踏结汇。`;
    }

    const slideRule =
      '<strong>温度持续下滑 = 贬值趋势吗？是的！</strong>若后续温度从 57℃ 附近<strong>持续下滑并跌破 50℃ → 42℃</strong>，明确暗示内部结汇托不住强美元、人民币转入贬值通道（但跌破 25℃ 反而防政策托底反弹）；反之若<strong>持续升温突破 58℃ → 75℃</strong>，则代表人民币重拾升值动能。';

    return { headline, meaning, slideRule, zones: FIVE_ZONES };
  }

  function diagnoseTrends(trends, thermo) {
    if (!trends || !trends.w1 || !trends.w2) return '';
    const d1 = trends.w1.delta_rert;
    const d2 = trends.w2.delta_rert;
    const dm = trends.mom.delta_rert;
    const dy = trends.yoy.delta_rert;
    const rmbYoy = trends.yoy.rmb_chg_pct;

    let shortTerm = '';
    if (d2 <= -2.0) {
      shortTerm = `近两周温度连续回落 ${Math.abs(d2).toFixed(1)}℃，降温斜率偏陡，需警惕汇价试探 50℃ 多空分界线`;
    } else if (d2 >= 2.0) {
      shortTerm = `近两周温度回升 +${d2.toFixed(1)}℃，升值动能重新聚集，留意 PIT 是否再逼近 +55 刹车线`;
    } else {
      shortTerm = `近1周（${d1 >= 0 ? '+' : ''}${d1.toFixed(1)}℃）与近2周（${d2 >= 0 ? '+' : ''}${d2.toFixed(1)}℃）温度高位微幅降温后企稳，属“美联储12月加息冲击下的韧性横盘”，尚未跌破 50℃ 转入贬值通道`;
    }

    const momWord = dm >= 0 ? `升温 +${dm.toFixed(1)}℃` : `降温 ${Math.abs(dm).toFixed(1)}℃`;
    const macroPart = `环比上月${momWord}（且 PIT 变化 ${trends.mom.delta_pit >= 0 ? '+' : ''}${trends.mom.delta_pit.toFixed(1)} 点）印证 11 月外汇存准率上调已有效释压；同比去年底温度低 ${Math.abs(dy).toFixed(1)}℃ 是因美债重破 5% 拖累外部 T1，而同期人民币兑美元实际已累计升值 ${rmbYoy >= 0 ? '+' : ''}${rmbYoy.toFixed(2)}%。`;
    return `${shortTerm}。${macroPart}`;
  }

  function getDailyVerdict(thermo, quotes) {
    const r = thermo.rert;
    const pit = thermo.pit;
    const spot = quotes?.usd_cny_spot ? quotes.usd_cny_spot.toFixed(2) : '6.71';

    if (r < 25 || pit <= -55) {
      return {
        tone: 'danger',
        tag: '防贬值底线',
        title: '贬压极寒已逼近政策托底线，切忌恐慌换美元',
        action: `当前汇价 ${spot} 附近空头赔率恶化，央行随时强力稳盘；家庭无刚需勿追高换汇，出口企业可分批锁定高汇价。`,
      };
    }
    if (r > 75 || pit >= 55) {
      return {
        tone: 'warn',
        tag: '升值减速带',
        title: '升值过热已触发政策刹车警戒，防短期回调',
        action: `央行高概率通过外汇存准率或偏弱中间价降温；有留学/出境换汇刚需者可分批换汇，出口结汇可暂缓 2–4 周待回调。`,
      };
    }
    if (r < 42) {
      return {
        tone: 'cool',
        tag: '温和承压',
        title: '强美元占优、人民币偏弱震荡，注意锁汇纪律',
        action: `温度已跌破 50℃ 多空线，外部利差压制明显；无刚需不追买高息美元，保持黄金与多资产分散。`,
      };
    }
    if (r <= 58) {
      return {
        tone: 'balanced',
        tag: r >= 50 ? '偏强均衡' : '微弱均衡',
        title: r >= 50 ? '底盘偏强但上有政策刹车：无刚需暂不换美元' : '多空高位拉锯：按兵不动、静待突破信号',
        action: `内部结汇托举力强于外部利差压制；留人民币稳健资产+黄金+人民币计价QDII更稳妥。若后续温度跌破 50℃ 再转防御。`,
      };
    }
    return {
      tone: 'warm',
      tag: '温和走强',
      title: '结汇动能占优、人民币稳步偏强，紧盯 +55 刹车线',
      action: `无刚需勿裸换美元吃表面高息（防汇兑倒亏）；有刚需用汇可按月定投分批换汇，留意 PIT 政策张力变化。`,
    };
  }

  function describePit(pit) {
    if (pit >= 55) return { text: '防升值过热 · 随时踩刹车', cls: 'text-amber' };
    if (pit >= 20) return { text: '偏稳微防升值（+55触发刹车）', cls: 'text-gold' };
    if (pit > -20) return { text: '政策中性 · 双向自主波动', cls: 'text-jade' };
    if (pit > -55) return { text: '温和托底（-55触发强护盘）', cls: 'text-ice' };
    return { text: '防贬值极限 · 强力托底护盘', cls: 'text-crimson' };
  }

  function describeScissor(scissor) {
    if (scissor >= 35) return { text: '历史极高分歧 · 内热外冷紧平衡', cls: 'text-amber' };
    if (scissor >= 15) return { text: '内强外弱 · 结汇托举占优', cls: 'text-jade' };
    if (scissor <= -20) return { text: '外暖内冷 · 关注基本面修复', cls: 'text-ice' };
    return { text: '内外步调基本一致', cls: 'text-jade' };
  }

  function describeNlp(m) {
    const s = m?.s_bar ?? 0;
    const ai = m?.ai_t ?? 0;
    const sig = m?.sigma_t ?? 0;
    return {
      sentimentLabel: s >= 0.12 ? '整体偏利好人民币' : s <= -0.12 ? '整体偏承压' : '多空均衡偏中性',
      impactLabel: Math.abs(ai) >= 0.6 ? '重大共识冲击' : Math.abs(ai) >= 0.2 ? '中等事件驱动' : '温和常态流',
      dispersionLabel: sig >= 0.45 ? '观点分歧剧烈' : sig >= 0.25 ? '存在温和分歧' : '市场预期一致',
    };
  }

  return {
    computeThermometer,
    explainThermometer,
    diagnoseTrends,
    getDailyVerdict,
    describePit,
    describeScissor,
    describeNlp,
    getCanalNodes,
    RESERVE_STRESS_TIERS,
    DOC_AUDIT_ITEMS,
    FX_RRR_CHAINS,
    getToolbox,
    SCENARIOS_2027,
    getPlaybook,
    RISK_REDLINES,
    calcFxBreakeven,
  };
})();
