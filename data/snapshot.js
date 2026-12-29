window.__INITIAL_DASHBOARD__ = {
  "meta": {
    "app_name": "人民币汇率全景监测与决策终端",
    "repo": "ppqaf/rmb-fx-radar",
    "generated_utc": "2026-12-29 11:23:19 UTC",
    "generated_cst": "2026-12-29 19:23 CST",
    "live_sources_ok": 9,
    "live_sources_total": 10
  },
  "quotes": {
    "usd_cny_parity": 6.7002,
    "usd_cny_parity_bp": -15.0,
    "usd_cny_parity_date": "2026-12-29 9:15",
    "usd_cny_spot": 6.6716,
    "usd_cny_chg_pct": -0.501,
    "usd_cnh_spot": 6.6744,
    "usd_cnh_chg_pct": -0.1,
    "cnh_cny_bp": 28.0,
    "dxy": 106.33,
    "dxy_chg_pct": -0.063,
    "usdjpy": 162.72,
    "usdjpy_chg_pct": 0.499,
    "eurusd": 1.0685,
    "cn10y": 1.5456,
    "us10y": 5.04,
    "cn2y": 1.117,
    "us2y": 4.85,
    "spread10y": -3.49,
    "cfets": 106.17,
    "cfets_chg": 0.02,
    "cfets_date": "2026-12-25",
    "bis_index": 114.04,
    "sdr_index": 101.0,
    "bis_daily_neer": null,
    "bis_daily_neer_date": null,
    "hibor_on": 1.43,
    "hibor_on_chg_bp": 5.54,
    "hibor_3m": 1.685,
    "hibor_3m_chg_bp": 0.88,
    "hibor_date": "2026-12-28",
    "hk_cny_dep_yi": 11385.2,
    "hk_cny_dep_yoy": 14.28,
    "hk_cny_dep_month": "2026-10",
    "gold_usd": 3606.9,
    "gold_chg_pct": 0.105,
    "fxi": 31.42,
    "fxi_chg_pct": -1.102,
    "hsi": 22496.09,
    "hsi_chg_pct": 0.503,
    "ssec": 3562.5017,
    "ssec_chg_pct": 0.249,
    "beta_180d": 0.07
  },
  "official_anchors": {
    "fx_settlement_monthly_usd_bn": 532.0,
    "fx_settlement_ytd_usd_bn": 5023.0,
    "avg_3m_settlement_usd_bn": 485.0,
    "settlement_ratio_pct": 63.1,
    "sales_ratio_pct": 61.1,
    "settle_minus_sales_pct": 2.0,
    "fx_reserves_usd_bn": 33841.0,
    "gold_reserves_万盎司": 7894.0,
    "onshore_fx_deposits_usd_trillion": 1.24,
    "china_m2_rmb_trillion": 361.04,
    "trade_surplus_ytd_usd_trillion": 1.16,
    "swap_1y_pips": -1880.0,
    "fx_deposit_rrr_pct": 6.0,
    "forward_risk_rrr_pct": 0.0,
    "cross_border_param": 1.75,
    "southbound_bond_quota_yi": 8000,
    "hkma_rbf_quota_yi": 5000,
    "offshore_pboc_bill_latest_yi": 600,
    "offshore_pboc_bill_3m_yield": 1.32,
    "fed_rate_range": "4.00%–4.25%",
    "boj_rate": "1.50%",
    "pboc_lpr_1y": "3.00%",
    "pboc_on_repo": "1.25%"
  },
  "model_inputs": {
    "dxy": 106.333,
    "spread10y": -3.494,
    "usdjpy": 162.715,
    "fx_settle": 532.0,
    "settle_gap": 2.0,
    "fixing_dev": -286.0,
    "cnh_cny_bp": 28.0,
    "hibor_3m": 1.685,
    "hk_dep_yoy": 14.28,
    "cfets": 106.17,
    "swap_1y": -1880.0,
    "news_score": 0.312,
    "avg_3m_settlement": 485.0,
    "beta_180d": 0.07
  },
  "thermometer": {
    "rert": 58.1,
    "rert_static": 53.8,
    "pit": 77.3,
    "scissor": 43.6,
    "regime_code": "internal_flow",
    "regime_name": "内部供求主导体制",
    "regime_desc": "近3月结售汇顺差 ≥400亿美元且对美元Beta低位，结汇实盘权重大幅抬升（45%），外部利差权重降至15%。",
    "weights": {
      "T1": 0.15,
      "T2": 0.45,
      "T3": 0.25,
      "T4": 0.15
    },
    "dimensions": {
      "T1": 21.2,
      "T2": 64.8,
      "T3": 62.2,
      "T4": 68.3
    },
    "contributions": {
      "T1": -4.32,
      "T2": 6.66,
      "T3": 3.05,
      "T4": 2.74
    },
    "z_scores": {
      "dxy": -1.14,
      "spread10y": -1.823,
      "usdjpy": -1.531,
      "fx_settle": 1.091,
      "settle_gap": 0.308,
      "fixing_dev": 0.793,
      "cnh_cny_bp": 0.1,
      "hibor_3m": 0.593,
      "hk_dep_yoy": 0.928,
      "cfets": 2.057,
      "swap_1y": 0.267,
      "news_score": 0.312
    },
    "pit_components": {
      "phi_fix": 0.817,
      "phi_hibor": 0.415,
      "phi_cfets": 1.0
    },
    "zone": {
      "code": "overheat",
      "label": "橙色过热 · 防升值踩刹车预警",
      "color": "#ff9f2e",
      "summary": "单边升值与结汇顺周期过热，央行随时动用外汇存准率/跨境参数/偏弱中间价降温。"
    }
  },
  "thermometer_trends": {
    "daily_14d": [
      {
        "date": "2026-12-09",
        "rert": 59.1,
        "pit": 77.6,
        "t1": 27.8,
        "t2": 64.8,
        "scissor": 37.0,
        "usdcny": 6.6743,
        "dxy": 104.65,
        "spread10y": -3.38
      },
      {
        "date": "2026-12-10",
        "rert": 58.7,
        "pit": 77.6,
        "t1": 24.7,
        "t2": 64.8,
        "scissor": 40.1,
        "usdcny": 6.6739,
        "dxy": 105.67,
        "spread10y": -3.41
      },
      {
        "date": "2026-12-11",
        "rert": 58.8,
        "pit": 77.6,
        "t1": 25.4,
        "t2": 64.8,
        "scissor": 39.4,
        "usdcny": 6.6781,
        "dxy": 105.51,
        "spread10y": -3.36
      },
      {
        "date": "2026-12-14",
        "rert": 58.6,
        "pit": 77.3,
        "t1": 24.5,
        "t2": 64.8,
        "scissor": 40.3,
        "usdcny": 6.6781,
        "dxy": 105.92,
        "spread10y": -3.35
      },
      {
        "date": "2026-12-15",
        "rert": 58.7,
        "pit": 77.3,
        "t1": 25.1,
        "t2": 64.8,
        "scissor": 39.7,
        "usdcny": 6.6781,
        "dxy": 105.72,
        "spread10y": -3.34
      },
      {
        "date": "2026-12-16",
        "rert": 58.3,
        "pit": 77.3,
        "t1": 22.0,
        "t2": 64.8,
        "scissor": 42.8,
        "usdcny": 6.7004,
        "dxy": 106.62,
        "spread10y": -3.4
      },
      {
        "date": "2026-12-17",
        "rert": 58.3,
        "pit": 77.3,
        "t1": 22.2,
        "t2": 64.8,
        "scissor": 42.6,
        "usdcny": 6.711,
        "dxy": 106.05,
        "spread10y": -3.5
      },
      {
        "date": "2026-12-18",
        "rert": 58.3,
        "pit": 77.3,
        "t1": 22.1,
        "t2": 64.8,
        "scissor": 42.7,
        "usdcny": 6.7052,
        "dxy": 106.29,
        "spread10y": -3.47
      },
      {
        "date": "2026-12-21",
        "rert": 58.3,
        "pit": 77.3,
        "t1": 22.0,
        "t2": 64.8,
        "scissor": 42.8,
        "usdcny": 6.7052,
        "dxy": 106.16,
        "spread10y": -3.5
      },
      {
        "date": "2026-12-22",
        "rert": 58.3,
        "pit": 77.3,
        "t1": 22.2,
        "t2": 64.8,
        "scissor": 42.6,
        "usdcny": 6.7052,
        "dxy": 106.11,
        "spread10y": -3.5
      },
      {
        "date": "2026-12-23",
        "rert": 58.2,
        "pit": 77.3,
        "t1": 21.4,
        "t2": 64.8,
        "scissor": 43.4,
        "usdcny": 6.7052,
        "dxy": 106.37,
        "spread10y": -3.51
      },
      {
        "date": "2026-12-24",
        "rert": 58.3,
        "pit": 77.5,
        "t1": 22.2,
        "t2": 64.8,
        "scissor": 42.6,
        "usdcny": 6.7052,
        "dxy": 106.06,
        "spread10y": -3.5
      },
      {
        "date": "2026-12-28",
        "rert": 58.2,
        "pit": 77.3,
        "t1": 21.4,
        "t2": 64.8,
        "scissor": 43.4,
        "usdcny": 6.7052,
        "dxy": 106.4,
        "spread10y": -3.49
      },
      {
        "date": "2026-12-29",
        "rert": 58.1,
        "pit": 77.3,
        "t1": 21.2,
        "t2": 64.8,
        "scissor": 43.6,
        "usdcny": 6.6716,
        "dxy": 106.33,
        "spread10y": -3.49
      }
    ],
    "w1": {
      "label": "近1周 (5交易日)",
      "base_date": "2026-12-21",
      "base_rert": 58.3,
      "delta_rert": -0.2,
      "base_pit": 77.3,
      "delta_pit": 0.0,
      "base_usdcny": 6.7052,
      "delta_usdcny_pips": -336,
      "rmb_chg_pct": 0.5
    },
    "w2": {
      "label": "近2周 (10交易日)",
      "base_date": "2026-12-14",
      "base_rert": 58.6,
      "delta_rert": -0.5,
      "base_pit": 77.3,
      "delta_pit": 0.0,
      "base_usdcny": 6.6781,
      "delta_usdcny_pips": -65,
      "rmb_chg_pct": 0.1
    },
    "mom": {
      "label": "环比 (较2026-11)",
      "base_date": "2026-11",
      "base_rert": 58.0,
      "delta_rert": 0.1,
      "base_pit": 76.1,
      "delta_pit": 1.2,
      "base_usdcny": 6.65,
      "delta_usdcny_pips": 216,
      "rmb_chg_pct": -0.32
    },
    "yoy": {
      "label": "同比 (较2025-12)",
      "base_date": "2025-12",
      "base_rert": 65.4,
      "delta_rert": -7.3,
      "base_pit": 28.4,
      "delta_pit": 48.9,
      "base_usdcny": 6.98,
      "delta_usdcny_pips": -3084,
      "rmb_chg_pct": 4.42
    }
  },
  "alerts": [
    {
      "id": "fixing_dev",
      "title": "中间价影子偏离告警",
      "rule": "|影子偏离度| 连续3日 > ±200 bp",
      "current": "-286 bp",
      "triggered": true,
      "severity": "warn"
    },
    {
      "id": "cnh_cny_basis",
      "title": "离在岸水位差告警",
      "rule": "|USD/CNH - USD/CNY| > ±300 bp",
      "current": "+28 bp",
      "triggered": false,
      "severity": "ok"
    },
    {
      "id": "hibor_squeeze",
      "title": "离岸抽水紧绷告警",
      "rule": "隔夜 CNH HIBOR > 3.5% 或单日跳升 > 150 bp",
      "current": "1.43% (+5.5bp)",
      "triggered": false,
      "severity": "ok"
    },
    {
      "id": "pit_extreme",
      "title": "政策张力 PIT 极值告警",
      "rule": "PIT ≥ +55（防升值踩刹车）或 ≤ -55（防贬值托底）",
      "current": "PIT +77.3",
      "triggered": true,
      "severity": "warn"
    },
    {
      "id": "macro_prudential",
      "title": "宏观审慎与内外剪刀差监测",
      "rule": "外汇存准率/风险准备金变动 或 |剪刀差| ≥ 35℃",
      "current": "外汇存准率 6% · 剪刀差 +43.6℃",
      "triggered": true,
      "severity": "warn"
    }
  ],
  "backtest_14": [
    {
      "date": "2024-03",
      "usdcny": 7.22,
      "rert": 38.2,
      "t1": 36.5,
      "pit": -34.0,
      "event": "P1 强美元承压初期"
    },
    {
      "date": "2024-06",
      "usdcny": 7.27,
      "rert": 33.4,
      "t1": 32.1,
      "pit": -48.2,
      "event": "结汇率低迷、利差倒挂"
    },
    {
      "date": "2024-09",
      "usdcny": 7.02,
      "rert": 56.8,
      "t1": 54.0,
      "pit": -8.5,
      "event": "“924”增量政策脉冲 (+482亿结汇)"
    },
    {
      "date": "2024-12",
      "usdcny": 7.3,
      "rert": 28.9,
      "t1": 24.5,
      "pit": -54.0,
      "event": "特朗普交易 & Q4重申“三个坚决”"
    },
    {
      "date": "2025-01",
      "usdcny": 7.33,
      "rert": 20.6,
      "t1": 21.8,
      "pit": -72.5,
      "event": "★拐点1：1200亿央票抽水防贬值极寒"
    },
    {
      "date": "2025-03",
      "usdcny": 7.26,
      "rert": 36.2,
      "t1": 39.0,
      "pit": -41.0,
      "event": "防贬值初见成效，汇价企稳反弹"
    },
    {
      "date": "2025-04",
      "usdcny": 7.35,
      "rert": 37.3,
      "t1": 55.2,
      "pit": -72.7,
      "event": "★拐点2：对等关税冲击7.4263，PIT极值托底"
    },
    {
      "date": "2025-07",
      "usdcny": 7.16,
      "rert": 54.1,
      "t1": 62.5,
      "pit": -10.2,
      "event": "P3 弱美元+日内瓦共识估值修复"
    },
    {
      "date": "2025-10",
      "usdcny": 7.09,
      "rert": 58.6,
      "t1": 59.8,
      "pit": 12.5,
      "event": "Q3删去“三个坚决”，结汇转顺差"
    },
    {
      "date": "2025-12",
      "usdcny": 6.98,
      "rert": 65.4,
      "t1": 57.1,
      "pit": 28.4,
      "event": "大行单月购汇1000亿，全年顺差1966亿"
    },
    {
      "date": "2026-03",
      "usdcny": 6.84,
      "rert": 66.8,
      "t1": 49.0,
      "pit": 41.2,
      "event": "远期售汇风险准备金率 20%→0%"
    },
    {
      "date": "2026-07",
      "usdcny": 6.76,
      "rert": 64.9,
      "t1": 38.4,
      "pit": 49.8,
      "event": "P4 低Beta独立慢牛，南向通扩至8000亿"
    },
    {
      "date": "2026-09",
      "usdcny": 6.69,
      "rert": 62.2,
      "t1": 31.2,
      "pit": 58.7,
      "event": "PIT首破+55警戒线，美联储重启加息"
    },
    {
      "date": "2026-11",
      "usdcny": 6.65,
      "rert": 58.0,
      "t1": 28.4,
      "pit": 76.1,
      "event": "★拐点3：11/3上调外汇存准率4%→6%踩刹车"
    },
    {
      "date": "2026-12",
      "usdcny": 6.7,
      "rert": 58.1,
      "t1": 21.2,
      "pit": 77.3,
      "event": "当前截点：外部冰点内部偏暖高位均衡"
    }
  ],
  "fx_rrr_history": [
    {
      "announce": "2021-05-31",
      "effective": "2021-06-15",
      "from": 5.0,
      "to": 7.0,
      "delta": "+2%",
      "direction": "hike",
      "usdcny_before": 6.36,
      "usdcny_1m": 6.47,
      "usdcny_3m": 6.46,
      "liquidity_usd_bn": -200,
      "context": "疫后出口暴涨人民币升破6.36，央行14年来首次上调外汇存准率，成功打断单边急升斜率。",
      "url": "http://www.xinhuanet.com/fortune/2021-05/31/c_1127514497.htm"
    },
    {
      "announce": "2021-12-09",
      "effective": "2021-12-15",
      "from": 7.0,
      "to": 9.0,
      "delta": "+2%",
      "direction": "hike",
      "usdcny_before": 6.34,
      "usdcny_1m": 6.37,
      "usdcny_3m": 6.35,
      "liquidity_usd_bn": -204,
      "context": "年末结汇高峰推动汇价逼近6.34，年内第二次上调至历史峰值9%，锁定顶部震荡中枢。",
      "url": "https://www.cls.cn/detail/892027"
    },
    {
      "announce": "2022-04-25",
      "effective": "2022-05-15",
      "from": 9.0,
      "to": 8.0,
      "delta": "-1%",
      "direction": "cut",
      "usdcny_before": 6.56,
      "usdcny_1m": 6.72,
      "usdcny_3m": 6.75,
      "liquidity_usd_bn": 105,
      "context": "美联储激进加息叠加疫情扰动，人民币急贬，央行首次下调释放美元流动性稳预期。",
      "url": "https://en.macromicro.me/time_line?id=19"
    },
    {
      "announce": "2022-09-05",
      "effective": "2022-09-15",
      "from": 8.0,
      "to": 6.0,
      "delta": "-2%",
      "direction": "cut",
      "usdcny_before": 6.93,
      "usdcny_1m": 7.11,
      "usdcny_3m": 6.97,
      "liquidity_usd_bn": 190,
      "context": "破7前夕再度大幅下调2个百分点并随后恢复20%远期售汇风险准备金，缓释单边贬值恐慌。",
      "url": "https://www.equalocean.com/briefing/20220907230148273"
    },
    {
      "announce": "2023-09-01",
      "effective": "2023-09-15",
      "from": 6.0,
      "to": 4.0,
      "delta": "-2%",
      "direction": "cut",
      "usdcny_before": 7.26,
      "usdcny_1m": 7.3,
      "usdcny_3m": 7.14,
      "liquidity_usd_bn": 164,
      "context": "中美利差走阔施压汇市，下调至4%低位释放约164亿美元流动性，构筑7.30政策铁底。",
      "url": "https://www.sohu.com/a/1096845593_122014422"
    },
    {
      "announce": "2026-11-03",
      "effective": "2026-11-15",
      "from": 4.0,
      "to": 6.0,
      "delta": "+2%",
      "direction": "hike",
      "usdcny_before": 6.65,
      "usdcny_1m": 6.71,
      "usdcny_3m": 6.7,
      "liquidity_usd_bn": -240,
      "context": "★近五年首次上调：2026年人民币逆利差升超5%破6.65且年末结汇高峰临近，按1.24万亿外币存款测算冻结约240亿美元，精准缓释单边升值超调。",
      "url": "https://www.xinhuanet.com/20261103/151977e732564511826116c971eb5171/c.html"
    }
  ],
  "series": {
    "usdcny": [
      {
        "date": "2026-10-05",
        "value": 6.7045
      },
      {
        "date": "2026-10-06",
        "value": 6.7045
      },
      {
        "date": "2026-10-07",
        "value": 6.7045
      },
      {
        "date": "2026-10-08",
        "value": 6.7021
      },
      {
        "date": "2026-10-11",
        "value": 6.692
      },
      {
        "date": "2026-10-12",
        "value": 6.692
      },
      {
        "date": "2026-10-13",
        "value": 6.692
      },
      {
        "date": "2026-10-14",
        "value": 6.6926
      },
      {
        "date": "2026-10-15",
        "value": 6.6909
      },
      {
        "date": "2026-10-18",
        "value": 6.6909
      },
      {
        "date": "2026-10-19",
        "value": 6.6909
      },
      {
        "date": "2026-10-20",
        "value": 6.6779
      },
      {
        "date": "2026-10-21",
        "value": 6.6779
      },
      {
        "date": "2026-10-22",
        "value": 6.6779
      },
      {
        "date": "2026-10-26",
        "value": 6.6779
      },
      {
        "date": "2026-10-27",
        "value": 6.67
      },
      {
        "date": "2026-10-28",
        "value": 6.668
      },
      {
        "date": "2026-10-29",
        "value": 6.666
      },
      {
        "date": "2026-10-30",
        "value": 6.661
      },
      {
        "date": "2026-11-02",
        "value": 6.661
      },
      {
        "date": "2026-11-03",
        "value": 6.648
      },
      {
        "date": "2026-11-04",
        "value": 6.6701
      },
      {
        "date": "2026-11-05",
        "value": 6.6731
      },
      {
        "date": "2026-11-06",
        "value": 6.688
      },
      {
        "date": "2026-11-09",
        "value": 6.676
      },
      {
        "date": "2026-11-10",
        "value": 6.6727
      },
      {
        "date": "2026-11-11",
        "value": 6.6703
      },
      {
        "date": "2026-11-12",
        "value": 6.6703
      },
      {
        "date": "2026-11-13",
        "value": 6.6704
      },
      {
        "date": "2026-11-16",
        "value": 6.671
      },
      {
        "date": "2026-11-17",
        "value": 6.6642
      },
      {
        "date": "2026-11-18",
        "value": 6.6659
      },
      {
        "date": "2026-11-19",
        "value": 6.6676
      },
      {
        "date": "2026-11-20",
        "value": 6.6665
      },
      {
        "date": "2026-11-23",
        "value": 6.677
      },
      {
        "date": "2026-11-24",
        "value": 6.6643
      },
      {
        "date": "2026-11-25",
        "value": 6.664
      },
      {
        "date": "2026-11-26",
        "value": 6.664
      },
      {
        "date": "2026-11-27",
        "value": 6.664
      },
      {
        "date": "2026-11-30",
        "value": 6.664
      },
      {
        "date": "2026-12-01",
        "value": 6.664
      },
      {
        "date": "2026-12-02",
        "value": 6.6633
      },
      {
        "date": "2026-12-03",
        "value": 6.6606
      },
      {
        "date": "2026-12-04",
        "value": 6.66
      },
      {
        "date": "2026-12-07",
        "value": 6.6701
      },
      {
        "date": "2026-12-08",
        "value": 6.6661
      },
      {
        "date": "2026-12-09",
        "value": 6.6743
      },
      {
        "date": "2026-12-10",
        "value": 6.6739
      },
      {
        "date": "2026-12-11",
        "value": 6.6781
      },
      {
        "date": "2026-12-14",
        "value": 6.6781
      },
      {
        "date": "2026-12-15",
        "value": 6.6781
      },
      {
        "date": "2026-12-16",
        "value": 6.7004
      },
      {
        "date": "2026-12-17",
        "value": 6.711
      },
      {
        "date": "2026-12-18",
        "value": 6.7052
      },
      {
        "date": "2026-12-21",
        "value": 6.7052
      },
      {
        "date": "2026-12-22",
        "value": 6.7052
      },
      {
        "date": "2026-12-23",
        "value": 6.7052
      },
      {
        "date": "2026-12-24",
        "value": 6.7052
      },
      {
        "date": "2026-12-28",
        "value": 6.7052
      },
      {
        "date": "2026-12-29",
        "value": 6.6716
      }
    ],
    "usdcnh": [
      {
        "date": "2026-12-29",
        "value": 6.67439
      }
    ],
    "dxy": [
      {
        "date": "2026-10-05",
        "value": 102.17
      },
      {
        "date": "2026-10-06",
        "value": 101.83
      },
      {
        "date": "2026-10-07",
        "value": 102.24
      },
      {
        "date": "2026-10-08",
        "value": 102.14
      },
      {
        "date": "2026-10-09",
        "value": 102.21
      },
      {
        "date": "2026-10-12",
        "value": 102.58
      },
      {
        "date": "2026-10-13",
        "value": 102.18
      },
      {
        "date": "2026-10-14",
        "value": 102.55
      },
      {
        "date": "2026-10-15",
        "value": 102.0
      },
      {
        "date": "2026-10-16",
        "value": 101.84
      },
      {
        "date": "2026-10-19",
        "value": 101.98
      },
      {
        "date": "2026-10-20",
        "value": 101.73
      },
      {
        "date": "2026-10-21",
        "value": 101.78
      },
      {
        "date": "2026-10-22",
        "value": 101.61
      },
      {
        "date": "2026-10-23",
        "value": 101.81
      },
      {
        "date": "2026-10-26",
        "value": 101.96
      },
      {
        "date": "2026-10-27",
        "value": 102.32
      },
      {
        "date": "2026-10-28",
        "value": 102.19
      },
      {
        "date": "2026-10-29",
        "value": 102.04
      },
      {
        "date": "2026-10-30",
        "value": 101.88
      },
      {
        "date": "2026-11-02",
        "value": 101.75
      },
      {
        "date": "2026-11-03",
        "value": 101.87
      },
      {
        "date": "2026-11-04",
        "value": 101.51
      },
      {
        "date": "2026-11-05",
        "value": 101.55
      },
      {
        "date": "2026-11-06",
        "value": 102.3
      },
      {
        "date": "2026-11-09",
        "value": 101.65
      },
      {
        "date": "2026-11-10",
        "value": 102.23
      },
      {
        "date": "2026-11-11",
        "value": 102.91
      },
      {
        "date": "2026-11-12",
        "value": 103.17
      },
      {
        "date": "2026-11-13",
        "value": 103.41
      },
      {
        "date": "2026-11-16",
        "value": 103.55
      },
      {
        "date": "2026-11-17",
        "value": 103.49
      },
      {
        "date": "2026-11-18",
        "value": 103.86
      },
      {
        "date": "2026-11-19",
        "value": 103.9
      },
      {
        "date": "2026-11-20",
        "value": 103.81
      },
      {
        "date": "2026-11-23",
        "value": 104.32
      },
      {
        "date": "2026-11-24",
        "value": 103.81
      },
      {
        "date": "2026-11-25",
        "value": 103.67
      },
      {
        "date": "2026-11-27",
        "value": 104.01
      },
      {
        "date": "2026-11-30",
        "value": 104.39
      },
      {
        "date": "2026-12-01",
        "value": 104.72
      },
      {
        "date": "2026-12-02",
        "value": 104.84
      },
      {
        "date": "2026-12-03",
        "value": 105.04
      },
      {
        "date": "2026-12-04",
        "value": 104.9
      },
      {
        "date": "2026-12-07",
        "value": 104.64
      },
      {
        "date": "2026-12-08",
        "value": 104.74
      },
      {
        "date": "2026-12-09",
        "value": 104.65
      },
      {
        "date": "2026-12-10",
        "value": 105.67
      },
      {
        "date": "2026-12-11",
        "value": 105.51
      },
      {
        "date": "2026-12-14",
        "value": 105.92
      },
      {
        "date": "2026-12-15",
        "value": 105.72
      },
      {
        "date": "2026-12-16",
        "value": 106.62
      },
      {
        "date": "2026-12-17",
        "value": 106.05
      },
      {
        "date": "2026-12-18",
        "value": 106.29
      },
      {
        "date": "2026-12-21",
        "value": 106.16
      },
      {
        "date": "2026-12-22",
        "value": 106.11
      },
      {
        "date": "2026-12-23",
        "value": 106.37
      },
      {
        "date": "2026-12-24",
        "value": 106.06
      },
      {
        "date": "2026-12-28",
        "value": 106.4
      },
      {
        "date": "2026-12-29",
        "value": 106.333
      }
    ],
    "yields": [
      {
        "date": "2026-11-13",
        "cn10y": 1.6123,
        "us10y": 5.15,
        "spread10y": -3.5377,
        "cn2y": 1.2319,
        "us2y": 4.88
      },
      {
        "date": "2026-11-16",
        "cn10y": 1.6285,
        "us10y": 5.12,
        "spread10y": -3.4915,
        "cn2y": 1.2406,
        "us2y": 4.83
      },
      {
        "date": "2026-11-17",
        "cn10y": 1.6055,
        "us10y": 5.1,
        "spread10y": -3.4945,
        "cn2y": 1.2303,
        "us2y": 4.8
      },
      {
        "date": "2026-11-18",
        "cn10y": 1.5892,
        "us10y": 5.07,
        "spread10y": -3.4808,
        "cn2y": 1.2301,
        "us2y": 4.8
      },
      {
        "date": "2026-11-19",
        "cn10y": 1.5755,
        "us10y": 5.04,
        "spread10y": -3.4645,
        "cn2y": 1.2276,
        "us2y": 4.76
      },
      {
        "date": "2026-11-20",
        "cn10y": 1.5803,
        "us10y": 4.92,
        "spread10y": -3.3397,
        "cn2y": 1.233,
        "us2y": 4.63
      },
      {
        "date": "2026-11-23",
        "cn10y": 1.5861,
        "us10y": 4.92,
        "spread10y": -3.3339,
        "cn2y": 1.2351,
        "us2y": 4.63
      },
      {
        "date": "2026-11-24",
        "cn10y": 1.5853,
        "us10y": 4.91,
        "spread10y": -3.3247,
        "cn2y": 1.2304,
        "us2y": 4.63
      },
      {
        "date": "2026-11-25",
        "cn10y": 1.5914,
        "us10y": 4.85,
        "spread10y": -3.2586,
        "cn2y": 1.2244,
        "us2y": 4.61
      },
      {
        "date": "2026-11-27",
        "cn10y": 1.5972,
        "us10y": 4.94,
        "spread10y": -3.3428,
        "cn2y": 1.2094,
        "us2y": 4.69
      },
      {
        "date": "2026-11-30",
        "cn10y": 1.584,
        "us10y": 4.93,
        "spread10y": -3.346,
        "cn2y": 1.2021,
        "us2y": 4.74
      },
      {
        "date": "2026-12-01",
        "cn10y": 1.5626,
        "us10y": 5.06,
        "spread10y": -3.4974,
        "cn2y": 1.176,
        "us2y": 4.84
      },
      {
        "date": "2026-12-02",
        "cn10y": 1.5509,
        "us10y": 5.07,
        "spread10y": -3.5191,
        "cn2y": 1.1688,
        "us2y": 4.86
      },
      {
        "date": "2026-12-03",
        "cn10y": 1.5578,
        "us10y": 5.08,
        "spread10y": -3.5222,
        "cn2y": 1.1723,
        "us2y": 4.86
      },
      {
        "date": "2026-12-04",
        "cn10y": 1.558,
        "us10y": 5.01,
        "spread10y": -3.452,
        "cn2y": 1.168,
        "us2y": 4.79
      },
      {
        "date": "2026-12-07",
        "cn10y": 1.5484,
        "us10y": 5.01,
        "spread10y": -3.4616,
        "cn2y": 1.1637,
        "us2y": 4.79
      },
      {
        "date": "2026-12-08",
        "cn10y": 1.5461,
        "us10y": 5.01,
        "spread10y": -3.4639,
        "cn2y": 1.1628,
        "us2y": 4.83
      },
      {
        "date": "2026-12-09",
        "cn10y": 1.5368,
        "us10y": 4.92,
        "spread10y": -3.3832,
        "cn2y": 1.1378,
        "us2y": 4.78
      },
      {
        "date": "2026-12-10",
        "cn10y": 1.5245,
        "us10y": 4.93,
        "spread10y": -3.4055,
        "cn2y": 1.1218,
        "us2y": 4.78
      },
      {
        "date": "2026-12-11",
        "cn10y": 1.5173,
        "us10y": 4.88,
        "spread10y": -3.3627,
        "cn2y": 1.1093,
        "us2y": 4.74
      },
      {
        "date": "2026-12-14",
        "cn10y": 1.5077,
        "us10y": 4.86,
        "spread10y": -3.3523,
        "cn2y": 1.0995,
        "us2y": 4.72
      },
      {
        "date": "2026-12-15",
        "cn10y": 1.501,
        "us10y": 4.84,
        "spread10y": -3.339,
        "cn2y": 1.0778,
        "us2y": 4.67
      },
      {
        "date": "2026-12-16",
        "cn10y": 1.5018,
        "us10y": 4.9,
        "spread10y": -3.3982,
        "cn2y": 1.0698,
        "us2y": 4.71
      },
      {
        "date": "2026-12-17",
        "cn10y": 1.4908,
        "us10y": 4.99,
        "spread10y": -3.4992,
        "cn2y": 1.0551,
        "us2y": 4.81
      },
      {
        "date": "2026-12-18",
        "cn10y": 1.5054,
        "us10y": 4.98,
        "spread10y": -3.4746,
        "cn2y": 1.0632,
        "us2y": 4.81
      },
      {
        "date": "2026-12-21",
        "cn10y": 1.515,
        "us10y": 5.02,
        "spread10y": -3.505,
        "cn2y": 1.0962,
        "us2y": 4.86
      },
      {
        "date": "2026-12-22",
        "cn10y": 1.5207,
        "us10y": 5.02,
        "spread10y": -3.4993,
        "cn2y": 1.1031,
        "us2y": 4.85
      },
      {
        "date": "2026-12-23",
        "cn10y": 1.5211,
        "us10y": 5.03,
        "spread10y": -3.5089,
        "cn2y": 1.1054,
        "us2y": 4.86
      },
      {
        "date": "2026-12-24",
        "cn10y": 1.5367,
        "us10y": 5.04,
        "spread10y": -3.5033,
        "cn2y": 1.1195,
        "us2y": 4.85
      },
      {
        "date": "2026-12-28",
        "cn10y": 1.5456,
        "us10y": 5.04,
        "spread10y": -3.4944,
        "cn2y": 1.117,
        "us2y": 4.85
      }
    ],
    "hk_cny_deposits": [
      {
        "month": "2025-09",
        "total_bn_rmb": 10017.71
      },
      {
        "month": "2025-10",
        "total_bn_rmb": 9962.23
      },
      {
        "month": "2025-11",
        "total_bn_rmb": 10020.11
      },
      {
        "month": "2025-12",
        "total_bn_rmb": 9600.53
      },
      {
        "month": "2026-01",
        "total_bn_rmb": 9938.76
      },
      {
        "month": "2026-02",
        "total_bn_rmb": 10292.55
      },
      {
        "month": "2026-03",
        "total_bn_rmb": 10351.99
      },
      {
        "month": "2026-04",
        "total_bn_rmb": 10772.83
      },
      {
        "month": "2026-05",
        "total_bn_rmb": 11346.59
      },
      {
        "month": "2026-06",
        "total_bn_rmb": 10935.23
      },
      {
        "month": "2026-07",
        "total_bn_rmb": 11253.6
      },
      {
        "month": "2026-08",
        "total_bn_rmb": 11014.96
      },
      {
        "month": "2026-09",
        "total_bn_rmb": 11299.17
      },
      {
        "month": "2026-10",
        "total_bn_rmb": 11385.16
      }
    ],
    "bis_neer": []
  },
  "provenance": {
    "usd_cny_parity": {
      "label": "美元/人民币中间价",
      "value": "6.7002",
      "cutoff": "2026-12-29 9:15",
      "mode": "Actions 自动抓取",
      "agency": "中国外汇交易中心 (CFETS)",
      "endpoint": "https://www.chinamoney.org.cn/r/cms/www/chinamoney/data/fx/ccpr.json",
      "verify_url": "https://www.chinamoney.org.cn/chinese/bkccpr/",
      "note": "每日北京时间 09:15 公布官方定盘价，在岸即期交易日内围绕中间价 ±2% 区间浮动。"
    },
    "usd_cny_spot": {
      "label": "在岸即期 USD/CNY",
      "value": "6.6716",
      "cutoff": "2026-12-29 11:23 UTC",
      "mode": "实时直连 + Actions 自动",
      "agency": "Yahoo Finance / ECB Frankfurter 公开行情",
      "endpoint": "https://query1.finance.yahoo.com/v8/finance/chart/CNY%3DX?range=6mo&interval=1d",
      "verify_url": "https://finance.yahoo.com/quote/CNY=X/",
      "note": "浏览器端点击「一键实时刷新」同时直连 Frankfurter/Open-ER 公开 CORS 接口实时刷新并重算温度计。"
    },
    "usd_cnh_spot": {
      "label": "离岸即期 USD/CNH",
      "value": "6.6744",
      "cutoff": "2026-12-29 11:23 UTC",
      "mode": "Actions 自动抓取",
      "agency": "Yahoo Finance 离岸人民币行情 (CNH=X)",
      "endpoint": "https://query1.finance.yahoo.com/v8/finance/chart/CNH%3DX?range=6mo&interval=1d",
      "verify_url": "https://finance.yahoo.com/quote/CNH=X/",
      "note": "香港离岸市场24小时连续报价，与在岸价差 CNH-CNY 是衡量离岸情绪溢价的领先风向标。"
    },
    "dxy": {
      "label": "美元指数 DXY",
      "value": "106.33",
      "cutoff": "2026-12-29 11:13 UTC",
      "mode": "Actions 自动抓取",
      "agency": "ICE 美元指数 (via Yahoo Finance DX-Y.NYB)",
      "endpoint": "https://query1.finance.yahoo.com/v8/finance/chart/DX-Y.NYB?range=6mo&interval=1d",
      "verify_url": "https://finance.yahoo.com/quote/DX-Y.NYB/",
      "note": "T1外部维度核心权重（50%），衡量美元兑欧元/日元/英镑等六大主要货币强弱。"
    },
    "usdjpy": {
      "label": "美元/日元 USD/JPY",
      "value": "162.72",
      "cutoff": "2026-12-29 11:23 UTC",
      "mode": "实时直连 + Actions 自动",
      "agency": "Yahoo Finance / ECB Frankfurter",
      "endpoint": "https://query1.finance.yahoo.com/v8/finance/chart/JPY%3DX?range=6mo&interval=1d",
      "verify_url": "https://finance.yahoo.com/quote/JPY=X/",
      "note": "亚洲货币板块比价与蒙代尔不可能三角对照标尺；2026年12月日银加息至1.50%后仍处160上方。"
    },
    "spread10y": {
      "label": "中美10年期国债利差",
      "value": "-3.49%",
      "cutoff": "2026-12-28",
      "mode": "Actions 自动抓取",
      "agency": "中债估值中心 & 美国财政部 (via EastMoney)",
      "endpoint": "https://datacenter-web.eastmoney.com/api/data/v1/get?reportName=RPTA_WEB_TREASURYYIELD&columns=ALL&sortColumns=SOLAR_DATE&sortTypes=-1&pageSize=60",
      "verify_url": "https://data.eastmoney.com/cjsj/zmgz.html",
      "note": "当前中债10Y 1.55% 减去美债10Y 5.04% = -3.49%。深度倒挂是2026年T1跌入极寒的主因。"
    },
    "cfets_index": {
      "label": "CFETS 人民币汇率指数",
      "value": "106.17",
      "cutoff": "2026-12-25",
      "mode": "Actions 自动抓取",
      "agency": "中国外汇交易中心 (CFETS) + BIS WS_EER 日频校准",
      "endpoint": "https://www.chinamoney.org.cn/r/cms/www/chinamoney/data/fx/rmb-idx.json",
      "verify_url": "https://www.chinamoney.org.cn/chinese/bkcurvfx/",
      "note": "每周五官方公布（BIS篮子 114.04 / SDR篮子 101.00）；周内同步对接 BIS SDMX v2 日频宽口径名义有效汇率（N/A）。"
    },
    "cnh_hibor": {
      "label": "香港 CNH HIBOR (隔夜 / 3M)",
      "value": "1.43% / 1.68%",
      "cutoff": "2026-12-28",
      "mode": "Actions 自动抓取",
      "agency": "香港财资市场公会 TMA (via EastMoney)",
      "endpoint": "https://datacenter-web.eastmoney.com/api/data/v1/get?reportName=RPT_IMP_INTRESTRATEN&columns=ALL&filter=(MARKET_CODE%3D%22005%22)(CURRENCY_CODE%3D%22CNH%22)&sortColumns=REPORT_DATE&sortTypes=-1&pageSize=30",
      "verify_url": "https://www.tma.org.hk/en_market_info.aspx",
      "note": "每个香港交易日 11:15 定盘；隔夜拆息飙升超 3.5% 通常意味着离岸抽水狙击空头。"
    },
    "hk_cny_deposits": {
      "label": "香港人民币客户存款",
      "value": "11,385 亿元 (+14.3% YoY)",
      "cutoff": "2026-10",
      "mode": "Actions 自动抓取 (HKMA Open API)",
      "agency": "香港金融管理局 (HKMA Open API)",
      "endpoint": "https://api.hkma.gov.hk/public/market-data-and-statistics/monthly-statistical-bulletin/banking/customer-deposits-by-type-cny?pagesize=18",
      "verify_url": "https://www.hkma.gov.hk/gb_chi/data-publications-and-research/data-and-statistics/monthly-statistical-bulletin/",
      "note": "免密钥官方 JSON 接口每月最后一个工作日更新上月数据，直观监测“巴拿马运河离岸闸室”蓄水量。"
    },
    "fx_settlement": {
      "label": "银行结售汇顺差 & 结汇率差",
      "value": "+532 亿美元 (1–11月 +5,023亿)",
      "cutoff": "2026-11 (2026-12-17发布)",
      "mode": "官方月报锚定 (SAFE)",
      "agency": "国家外汇管理局 (SAFE)",
      "endpoint": "https://www.safe.gov.cn/safe/tjsj/index.html",
      "verify_url": "https://www.safe.gov.cn/safe/tjsj/index.html",
      "note": "每月15日前后公布上月数据；11月结汇率63.1% vs 售汇率61.1%（+2.0pct），决定系统是否处于内部供求主导体制。"
    },
    "fx_reserves": {
      "label": "中国官方外汇储备 & 黄金储备",
      "value": "33,841 亿美元 · 黄金 7,894 万盎司",
      "cutoff": "2026-11 (2026-12-07发布)",
      "mode": "官方月报锚定 (SAFE)",
      "agency": "国家外汇管理局 (SAFE)",
      "endpoint": "https://www.safe.gov.cn/safe/2026/1207/28214.html",
      "verify_url": "https://www.safe.gov.cn/en/ForexReserves/index.html",
      "note": "每月7日公布上月末规模；需扣除汇率折算与资产价格估值效应，避免用外储月变动误判央行干预。"
    },
    "fx_deposit_rrr": {
      "label": "金融机构外汇存款准备金率",
      "value": "6.0%（2026.11.15起由4%上调）",
      "cutoff": "2026-11-15 生效",
      "mode": "央行官方公告锚定 (PBOC)",
      "agency": "中国人民银行 (PBOC)",
      "endpoint": "http://www.pbc.gov.cn/",
      "verify_url": "https://www.xinhuanet.com/20261103/151977e732564511826116c971eb5171/c.html",
      "note": "2021年12月以来近五年首次上调；按1.24万亿美元境内金融机构外币存款测算冻结约240亿美元流动性。"
    },
    "northbound_proxy": {
      "label": "境外资金与股债流入代理（替代北向日频）",
      "value": "FXI 31.42 (-1.10%)",
      "cutoff": "2026-12-28 21:00 UTC",
      "mode": "透明代理指标 (公开ETF+央行托管)",
      "agency": "港交所 / 央行上海总部 / NYSE Arca (FXI)",
      "endpoint": "https://query1.finance.yahoo.com/v8/finance/chart/FXI?range=3mo&interval=1d",
      "verify_url": "https://finance.yahoo.com/quote/FXI/",
      "note": "港交所已于2024年8月停更北向资金日频净流入。本看板严格剔除失效接口，改用外管局月度证券收支 + 境外持有银行间债券（3.23万亿） + 美股中国宽基ETF（FXI）三重代理。"
    }
  }
};
window.__INITIAL_NEWS__ = {
  "updated_utc": "2026-12-29 11:23 UTC",
  "nlp_metrics": {
    "article_count": 32,
    "live_fetched_count": 32,
    "s_bar": -0.005,
    "ai_t": -0.018,
    "sigma_t": 0.23,
    "policy_diff_score": 0.15,
    "combined_t4_news_z": 0.312
  },
  "feed_status": [
    {
      "name": "Google News 中文 · 人民币/外汇存准率",
      "ok": true,
      "count": 10,
      "url": "https://news.google.com/rss/search?q=%E4%BA%BA%E6%B0%91%E5%B8%81%E6%B1%87%E7%8E%87+OR+%E5%A4%96%E6%B1%87%E5%AD%98%E6%AC%BE%E5%87%86%E5%A4%87%E9%87%91%E7%8E%87+OR+%E7%BB%93%E5%94%AE%E6%B1%87&hl=zh-CN&gl=CN&ceid=CN:zh-Hans"
    },
    {
      "name": "Google News 国际 · PBOC / Yuan / FX",
      "ok": true,
      "count": 10,
      "url": "https://news.google.com/rss/search?q=(PBOC+OR+renminbi+OR+%22chinese+yuan%22)+(exchange+rate+OR+reserve+OR+fixing+OR+dollar)&hl=en-US&gl=US&ceid=US:en"
    },
    {
      "name": "美联储 Federal Reserve 货币政策公告",
      "ok": true,
      "count": 4,
      "url": "https://www.federalreserve.gov/feeds/press_monetary.xml"
    },
    {
      "name": "香港金管局 HKMA 官方新闻稿",
      "ok": true,
      "count": 4,
      "url": "https://www.hkma.gov.hk/eng/other-information/rss/rss_press-release.xml"
    },
    {
      "name": "国际清算银行 BIS 央行行长演讲",
      "ok": true,
      "count": 4,
      "url": "https://www.bis.org/doclist/cbspeeches.rss"
    },
    {
      "name": "GDELT DOC 2.0 全球多语种事件流",
      "ok": false,
      "count": 0,
      "error": "<urlopen error _ssl.c:994: The handshake operation timed out>",
      "url": "https://www.gdeltproject.org/"
    }
  ],
  "items": [
    {
      "title": "中国人民银行决定自2026年11月15日起上调金融机构外汇存款准备金率2个百分点至6%（近五年首次上调）",
      "source": "中国人民银行 / 新华社",
      "category": "policy_anchor",
      "published": "2026-11-03 08:40 CST",
      "url": "https://www.xinhuanet.com/20261103/151977e732564511826116c971eb5171/c.html",
      "score": -0.45,
      "polarity": "bearish_rmb",
      "polarity_cn": "政策减速/防升值超调",
      "dimension": "T3",
      "dimension_cn": "T3 离岸与政策防线",
      "dissection": "按约1.24万亿美元境内金融机构外币存款测算，直接冻结约240亿美元流动性，针对11月初USD/CNY升破6.65后的单边结汇预期精准踩刹车；消息公布后在岸即期单日回调约0.37%至6.67上方，PIT张力由+76.1显著降温。"
    },
    {
      "title": "央行在港常态化招标发行600亿元离岸人民币央票（6个月期400亿+1年期200亿）",
      "source": "中国人民银行 / 香港金管局 CMU",
      "category": "policy_anchor",
      "published": "2026-12-23",
      "url": "https://www.dahecube.com/live/912275.html",
      "score": 0.1,
      "polarity": "neutral",
      "polarity_cn": "常态曲线维护/双向维稳",
      "dimension": "T3",
      "dimension_cn": "T3 离岸与政策防线",
      "dissection": "与2025年初3.40%高息危机抽水截然不同：2026年11月中标利率已回落至1.32%–1.41%，叠加HKMA 5,000亿RBF扩容与7天期100亿工具，本次属跨年流动性精细对冲与离岸收益率曲线维护。"
    },
    {
      "title": "美联储12月FOMC会议加息25个基点至4.00%–4.25%，美债10Y收益率站上5.02%",
      "source": "Federal Reserve / 市场公开数据",
      "category": "policy_anchor",
      "published": "2026-12-09",
      "url": "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm",
      "score": -0.65,
      "polarity": "bearish_rmb",
      "polarity_cn": "外部强美元与利差施压",
      "dimension": "T1",
      "dimension_cn": "T1 外部宏观与利差",
      "dissection": "将中美10年期国债利差推至-3.50%极深倒挂、DXY重上106大关，把T1外部维度压至22℃极寒区；但因2026年人民币对美元Beta降至0.22，被内部巨额结汇显著缓冲。"
    },
    {
      "title": "国家外汇管理局：2026年1–11月银行累计结售汇顺差5,023亿美元，11月末外储33,841亿美元",
      "source": "国家外汇管理局 SAFE",
      "category": "policy_anchor",
      "published": "2026-12-17",
      "url": "https://www.safe.gov.cn/",
      "score": 0.72,
      "polarity": "bullish_rmb",
      "polarity_cn": "内部强顺差核心托举",
      "dimension": "T2",
      "dimension_cn": "T2 跨境资金与收支",
      "dissection": "相较2024全年逆差1,103亿美元与2025全年顺差1,966亿美元，2026年结售汇顺差呈倍级跃升（11月单月+532亿、结汇率63.1% > 售汇率61.1%），构成人民币逆利差独立走强的压舱石。"
    },
    {
      "title": "日本央行年内第三次加息25bp至1.50%（31年新高），但USD/JPY仍徘徊160–161高位",
      "source": "Bank of Japan / 国际财经媒体",
      "category": "policy_anchor",
      "published": "2026-12-18",
      "url": "https://www.boj.or.jp/en/mopo/mpmdeci/index.htm",
      "score": -0.25,
      "polarity": "bearish_rmb",
      "polarity_cn": "亚洲汇市比价承压/验证不可能三角",
      "dimension": "T1",
      "dimension_cn": "T1 外部宏观与利差",
      "dissection": "实证印证《汇率.docx》关于蒙代尔不可能三角的判断：资本完全自由流动下，即便日银累计7次加息且曾单日干预7.98万亿日元，仍难阻止本土套息外流。"
    },
    {
      "title": "经参思享汇·年终智见丨华福证券首席经济学家管涛：政策工具箱完备多管齐下增强外汇市场韧性 - 经济参考报",
      "source": "经济参考报",
      "category": "media_zh",
      "published": "2026-12-29 00:34 UTC",
      "url": "https://news.google.com/rss/articles/CBMigAFBVV95cUxNMGZSR0pqczkwMDlnVllITWRYeFlscjhyNlF0a2dNZlh0TjAwN1Z3QkhtejFib1A3dFF0MlE2TjNvNHR4ZGdJWVYyRXJUeDBDX2xBRDRzbWIxUXB4ZGI0VzhEblVrUENJdFp5TjJ6Z29rLVJqb0dOS1V1TVJNakx5Ug?oc=5",
      "score": 0.5,
      "polarity": "bullish_rmb",
      "polarity_cn": "利好人民币",
      "dimension": "T4",
      "dimension_cn": "T4 估值与市场情绪",
      "dissection": "归入 T4 估值与市场情绪 监测轨道：持续跟踪该事件对离在岸基差、市场预期分歧度及风险资产偏好的边际影响。"
    },
    {
      "title": "三大人民币汇率报价全线贬值，中间价报6.7017 - 21财经",
      "source": "21财经",
      "category": "media_zh",
      "published": "2026-12-28 02:41 UTC",
      "url": "https://news.google.com/rss/articles/CBMijAFBVV95cUxNMnlTODhmSmhucEhHbEQ4a0xuamwzOUlpV2lPSm1uY3ZNOVNsRXdvUWtZOGdjeWdBTFMySjFfVW9HQlR6Y3RFcnIzZkRNQncxMzJRQmVSRFBnUUNzYXpLSjhacWFKNUVMZHJMZi1xWkcyOGpJZnp2bGR3X0JPYXRFclphbDEwWGRYVGlNUA?oc=5",
      "score": -0.5,
      "polarity": "bearish_rmb",
      "polarity_cn": "偏空/抑制升值",
      "dimension": "T3",
      "dimension_cn": "T3 离岸与政策防线",
      "dissection": "政策预期锚信号：中间价相对市场预测的影子偏离度是 PIT 政策张力仪核心权重（60%），直接指示央行托底或减速意图。"
    },
    {
      "title": "中国银河：拟申请结售汇业务试点资格 - 新浪网",
      "source": "新浪网",
      "category": "media_zh",
      "published": "2026-12-29 08:06 UTC",
      "url": "https://news.google.com/rss/articles/CBMiS0FVX3lxTE5YSXBBYWxWdU5qcmNlOXFUbklGTGNUSTZ0dWdEbEpYSEZiWXBDYU9yVF9lcUwwZ2xQVDhaR0Y4b0RWT0pRWGE4M3Q3SQ?oc=5",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T2",
      "dimension_cn": "T2 跨境资金与收支",
      "dissection": "内部实盘供求核心引擎：直接强化 T2 跨境资金维度；若企业结汇率高于售汇率，可显著对冲外部负利差拖累。"
    },
    {
      "title": "事关货币政策、人民币汇率等，央行这场例会释放多重信号 - Jiemian.com",
      "source": "Jiemian.com",
      "category": "media_zh",
      "published": "2026-12-25 11:42 UTC",
      "url": "https://news.google.com/rss/articles/CBMiWEFVX3lxTFBjRGpQaDlzaFUxRmZHbElWT3BxUzIzY0lEUXJtejVFaVRnZVB2Y3RaNHBKaUYzWXE3M2NMR0ZYSURLVVEyWVdKdlVBTGIyb0E5YTBFaEtiLUQ?oc=5",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T3",
      "dimension_cn": "T3 离岸与政策防线",
      "dissection": "归入 T3 离岸与政策防线 监测轨道：持续跟踪该事件对离在岸基差、市场预期分歧度及风险资产偏好的边际影响。"
    },
    {
      "title": "南华宏观热点： 内生定价时代的人民币汇率—定价权逻辑的可持续性研判（二）_宏观研究_研报 - 证券之星",
      "source": "证券之星",
      "category": "media_zh",
      "published": "2026-12-27 03:18 UTC",
      "url": "https://news.google.com/rss/articles/CBMiYkFVX3lxTFBlMTN2aFRiUzRSUWV4OV8zZ0xoTzk4TFNlUDZTSnNDVEthTVkxZDNHZU5fM3dIMDZMbUZSZ1pEVlZXY1ZDb29xYU16LWVzaUFRRldyWFpnZDBQQWhDMk5jbm5n?oc=5",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T4",
      "dimension_cn": "T4 估值与市场情绪",
      "dissection": "归入 T4 估值与市场情绪 监测轨道：持续跟踪该事件对离在岸基差、市场预期分歧度及风险资产偏好的边际影响。"
    },
    {
      "title": "央行上调金融机构外汇存款准备金率 - 人民日报",
      "source": "人民日报",
      "category": "media_zh",
      "published": "2026-11-05 23:19 UTC",
      "url": "https://news.google.com/rss/articles/CBMigwFBVV95cUxPSS1LN3dzY0YxdTBXOTY4bVl6bURDMmlCaDZ5YmRZQVBkQmxZVEY2aTNkWFhyakRGOWt2RnUtM2VIXzktdlp4VXB1TEpWMmU2RHpQemhxaTRvQkNUTXBGQzNUN2J5WVFuRFItbzZUSVlrOW9TTHg5cjR1eHQ4X3V5OWNYdw?oc=5",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T3",
      "dimension_cn": "T3 离岸与政策防线",
      "dissection": "宏观审慎逆周期调节：直接冻结/释放境内银行美元流动性，压平单边预期斜率，短期缓冲离在岸单边波动，但不逆转贸易顺差基本面趋势。"
    },
    {
      "title": "12月23日银行间外汇市场人民币汇率中间价为1美元对人民币6.7081元 - 上海有色金属网",
      "source": "上海有色金属网",
      "category": "media_zh",
      "published": "2026-12-23 01:29 UTC",
      "url": "https://news.google.com/rss/articles/CBMickFVX3lxTFBBR2w1LXA5WV9yRWFqbnJUMHM0dzlEb3NpR2hGSzNQUFNDemNGLVEtMmJTSFNFOS00QmNlZVZtZE9zdEExRndDTks2M2RmM1ZONnhYOFJhRHFhR3ZhdVRac3h3V1RULW5VUTVvYlhKR0F6Zw?oc=5",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T1",
      "dimension_cn": "T1 外部宏观与利差",
      "dissection": "政策预期锚信号：中间价相对市场预测的影子偏离度是 PIT 政策张力仪核心权重（60%），直接指示央行托底或减速意图。"
    },
    {
      "title": "【财经分析】上调外汇存款准备金率，央行缘何出手稳汇率- 中国金融信息网 - 中国金融信息网",
      "source": "中国金融信息网",
      "category": "media_zh",
      "published": "2026-11-03 08:00 UTC",
      "url": "https://news.google.com/rss/articles/CBMiakFVX3lxTE5ITTZSR0R2WmkxREtyTlZ1ZzFhcnFYay03NUEySUFXUzVNdVBhNXVSbUE4eWg1MWM1Wl9EejJUeWI0MGRoNWpmaGt1MGczQkk4SFZWbXVMaTVxQzJTVU1wSWp0WU02aWJrMGc?oc=5",
      "score": -0.5,
      "polarity": "bearish_rmb",
      "polarity_cn": "偏空/抑制升值",
      "dimension": "T3",
      "dimension_cn": "T3 离岸与政策防线",
      "dissection": "宏观审慎逆周期调节：直接冻结/释放境内银行美元流动性，压平单边预期斜率，短期缓冲离在岸单边波动，但不逆转贸易顺差基本面趋势。"
    },
    {
      "title": "人民币汇率或被低估| 牛津经济研究院 - Oxford Economics",
      "source": "Oxford Economics",
      "category": "media_zh",
      "published": "2026-08-18 10:34 UTC",
      "url": "https://news.google.com/rss/articles/CBMikgFBVV95cUxOSVEzOWdxZ216RXVVeDNkbzYxS3hSRGdwcHRkeXpOb1dScFc2YndQaHd1TFYtdVpHclJ3TWFvZzNORENXYlhDdG5yMnZxSXM0ZTZ3RzFSQ2Z3blV2dnpqSFRJdlhveDZwMm0wOWcwSDdHOTUyZWt0QlBJZ1pBbXlSWTRQWjl6VUVvUy14V1Z6MWVkQQ?oc=5",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T4",
      "dimension_cn": "T4 估值与市场情绪",
      "dissection": "归入 T4 估值与市场情绪 监测轨道：持续跟踪该事件对离在岸基差、市场预期分歧度及风险资产偏好的边际影响。"
    },
    {
      "title": "中国人民银行发布关于人民币汇率的政策立场 - 新华网",
      "source": "新华网",
      "category": "media_zh",
      "published": "2026-10-08 07:00 UTC",
      "url": "https://news.google.com/rss/articles/CBMiggFBVV95cUxNdi1kNWc5WEE3MDVVeURlN1NBTGV4Q3lkNE50OVJTTmtfTlphcnVsVWtocVdxR3F2MmxmR19rc2J3d0EwRXNkNExxZGN0NUUza3hpX2x5bHVRZnlUd0VEX21wRnVDbUpjTTQtMHFoTlNFMjFqX2hYZUlMZ3dFLS1ydndR?oc=5",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T4",
      "dimension_cn": "T4 估值与市场情绪",
      "dissection": "归入 T4 估值与市场情绪 监测轨道：持续跟踪该事件对离在岸基差、市场预期分歧度及风险资产偏好的边际影响。"
    },
    {
      "title": "PBOC is expected to set the USD/CNY reference rate at 6.6821 – Reuters estimate - investingLive",
      "source": "investingLive",
      "category": "media_en",
      "published": "2026-12-29 00:44 UTC",
      "url": "https://news.google.com/rss/articles/CBMiugFBVV95cUxNekpmOHpwaFNmb09RZlpRR3RfcXk0R0x3Y3FNdmU3UUpaWHdWZ2tZZWxWTHltOXhtbjJJV0hvSjNodFlXQ0pzUENqc1VpVk8wNTBmcTZSaTBKY2UyRUw3QW8zaTBVa0VwOHh3RWhEYWdqd1Z1aUhPTGdpSGZaaDVEdXlOZEVKUzlBOGctR2tiXzN2QnNpaVR3Vm1PUm9CdnBmbm5hc1pSUVladmhYbFVrSlpLMWVlLThtSFE?oc=5",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T3",
      "dimension_cn": "T3 离岸与政策防线",
      "dissection": "归入 T3 离岸与政策防线 监测轨道：持续跟踪该事件对离在岸基差、市场预期分歧度及风险资产偏好的边际影响。"
    },
    {
      "title": "PBOC sets USD/CNY reference rate at 6.7002 vs. 6.7017 previous - FXStreet",
      "source": "FXStreet",
      "category": "media_en",
      "published": "2026-12-29 01:15 UTC",
      "url": "https://news.google.com/rss/articles/CBMipAFBVV95cUxQRklJTXZ4ZzBVblZMbWEwN0ZZLWR3RElpLVlYdkQ1VzhJZlFjOTlaaEUzZ1NOWmlCaHE0eWhQNE10SGRLQTVtZEVzZC1YOVd0MGgtZWxOekl3MHAtNWFOUlpzdUdrZE9VdE9VX1lyLUlwTjB3eTk2ZVFnWFZtTXFlTmpZMVdtR3ZtYnZLWFpOYnBMSjBrQVBSWDNEUEdFcHVhLU5PcQ?oc=5",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T3",
      "dimension_cn": "T3 离岸与政策防线",
      "dissection": "归入 T3 离岸与政策防线 监测轨道：持续跟踪该事件对离在岸基差、市场预期分歧度及风险资产偏好的边际影响。"
    },
    {
      "title": "United States Dollar - Chinese Yuan (USD - CNY) Exchange Rate - Business Insider",
      "source": "Business Insider",
      "category": "media_en",
      "published": "2026-12-24 18:27 UTC",
      "url": "https://news.google.com/rss/articles/CBMiakFVX3lxTFBiU1NkMEVuYmR6YXV5TTJhMHYybVdjRmpWdldsVWZGQmVkZkxfR0RyR3ZPXy12RDQxVDRUNEtWU05jUnFOMUdGV2lrQlQ2RnBlSkxJWnFaOWxvVllyV0V4U3lOUTQzYVdVUkE?oc=5",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T1",
      "dimension_cn": "T1 外部宏观与利差",
      "dissection": "归入 T1 外部宏观与利差 监测轨道：持续跟踪该事件对离在岸基差、市场预期分歧度及风险资产偏好的边际影响。"
    },
    {
      "title": "Yuan rises to two-week high against dollar on strong PBOC guidance - The Economic Times",
      "source": "The Economic Times",
      "category": "media_en",
      "published": "2026-12-29 04:46 UTC",
      "url": "https://news.google.com/rss/articles/CBMi2wFBVV95cUxQMzJFZ3RnYnJlSWxnLUVmdlZHaW9scnJVQ0pMODNTNUJBaVdFOEozZDkyWFRYWHZlNlEzLXFiTFlzb3M2Y1dxTHhxTkJSWmVvc0czZ2lab2d3TXI2TkhiZHdfWWtuTHIyYTBPdXBoUHdaRk9haXc0blZNYXkzY1d5Z1Ridm1FRmlBWGgyU1c0d1pMcGpXNDNnN1NNVHkzbWhNU0FGbzlPVC10ajdnMy1EUnVSakFZTUhhMWw1Mmh4SDQ3VzZqYVdHcXlsQURwY2dTR3R3VklTR1Y1eHPSAeABQVVfeXFMUFQ0SGFEMGRfRkRvd1RZSTU0bzZBT3JRSXNSVnY3VVlfSTM4Qkc0ZTFBMlFXd2lhT2ZEdDVZX2lVQUVCOVNESTdOakNrT19sTTh4SWpGcEh4c2pXYzRPWjhaQUZjT3BwUnkwT2t6VFpRc0ZXQWV4RDk3UEMxd2NPLXFDRjNSYjlwU2gxN3hFdlQyM2pZY2JobTloY3J4U1NBSklpdHNOTjlGYVA2eWdsM3JrVHMwaG52eUoya3AzQkdoZWJYQlEybUs1Zm9mZjJxRDVIR19VOXpDdEczVndVUlc?oc=5",
      "score": 0.5,
      "polarity": "bullish_rmb",
      "polarity_cn": "利好人民币",
      "dimension": "T1",
      "dimension_cn": "T1 外部宏观与利差",
      "dissection": "归入 T1 外部宏观与利差 监测轨道：持续跟踪该事件对离在岸基差、市场预期分歧度及风险资产偏好的边际影响。"
    },
    {
      "title": "People’s Bank of China exchange rate paper is left wanting - OMFIF",
      "source": "OMFIF",
      "category": "media_en",
      "published": "2026-10-12 07:00 UTC",
      "url": "https://news.google.com/rss/articles/CBMikgFBVV95cUxPTDd2ZjZfQnZKVWY1N0JnUlFVRXlYUVBvQk5jX3dSblVZLUc1a3lzdzhXLTdLdktuZkRsSGNORXlXcElGblltcl9hZFN3MUVPUjlVRVVXTWxJOWdlcG1ESkN2NDk3LW5EQ3RHMHM0RzJ4MlpUUGh6M0N2eU1zaUYzMEFWUHRCc0pBNTQwdEQ1QmtBZw?oc=5",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T4",
      "dimension_cn": "T4 估值与市场情绪",
      "dissection": "归入 T4 估值与市场情绪 监测轨道：持续跟踪该事件对离在岸基差、市场预期分歧度及风险资产偏好的边际影响。"
    },
    {
      "title": "China’s Position Statement on the Renminbi Exchange Rate - Geopolitechs",
      "source": "Geopolitechs",
      "category": "media_en",
      "published": "2026-10-08 07:00 UTC",
      "url": "https://news.google.com/rss/articles/CBMicEFVX3lxTE40R1RPRzNucnFhcTg2NUlfaTctSlZ3cDJvSjNzaU5valg1QUxWbHpTWmg5U0Y4SzhmYXhZR09pVDZvSTlTMmtmMktCZGpabnBxcFpXZDFpR0p3OVdGc3lEMlFmcWloVmFGam5zcFpyRHg?oc=5",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T4",
      "dimension_cn": "T4 估值与市场情绪",
      "dissection": "归入 T4 估值与市场情绪 监测轨道：持续跟踪该事件对离在岸基差、市场预期分歧度及风险资产偏好的边际影响。"
    },
    {
      "title": "US Dollar and Chinese Yuan Edge Down on Belarusian Currency and Stock Exchange - REFORM.news",
      "source": "REFORM.news",
      "category": "media_en",
      "published": "2026-12-28 10:24 UTC",
      "url": "https://news.google.com/rss/articles/CBMipAFBVV95cUxQb1lMcGF0TWMzZVdJUzdLdjR0RUdQQUNfd2lZcGtRRG93RlNqakZDbmRZenVXa3hvZ1lBdXNtUm9TLUd0a1hDejJvWFhMblJoODVHV3g5ZzJzU0N4aTB0NHZHaDBVNnVzdThkUkVsVl9FUE1xLXlIRW41YlMwRVRKZVRMZmJqbmllYjJWN19UNW9MSzViTFV6UlpDeENUb3NQNHFJTdIBqgFBVV95cUxOUnIzZzBWUV84RXYtMWowdlhGSnJQeUFYTVNwalhEdUlTN2diMDJneGRwZlZmU2k3bkNhVlFsSWUzSlNmU1hhTGsxSEVGd3RwamNEUkNrcjFLUXlZd1FMVTl2R19oNFI3Q1drbHVkLWMycl9FYmZWUVpFR0NMQ3VZUWc3TFZfRkVRRHlrUkxKd21wckJJNUdCREgtYW43cFRZSi1nT1lLSi1nUQ?oc=5",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T1",
      "dimension_cn": "T1 外部宏观与利差",
      "dissection": "归入 T1 外部宏观与利差 监测轨道：持续跟踪该事件对离在岸基差、市场预期分歧度及风险资产偏好的边际影响。"
    },
    {
      "title": "China to raise FX reserve requirement to slow yuan's rally - Reuters",
      "source": "Reuters",
      "category": "media_en",
      "published": "2026-11-03 08:00 UTC",
      "url": "https://news.google.com/rss/articles/CBMiuAFBVV95cUxPWDB4ZFZKQmtlWTg4RlI1Tng1by1TNV9FMlZCSkFERGc1VmlndWxsUG5kNWFvemN0YXg2VmRneGNvTVh2YU9GdXRlTjJVRXZ3eE82UlZBS1Y5YWJOOUVMQk05elJZRVR6cDBnd3U2eGxHNUZtNFJsR3hqb294LWpHMDh5VmtZUnlPZTZjWFRhMDM3d19ya1pHbW54ZzZZay1uTmkxZlV2NFliV0s2blFSSU9qSTZYTnJi?oc=5",
      "score": -0.667,
      "polarity": "bearish_rmb",
      "polarity_cn": "偏空/抑制升值",
      "dimension": "T2",
      "dimension_cn": "T2 跨境资金与收支",
      "dissection": "宏观审慎逆周期调节：直接冻结/释放境内银行美元流动性，压平单边预期斜率，短期缓冲离在岸单边波动，但不逆转贸易顺差基本面趋势。"
    },
    {
      "title": "Chinese Yuan Strengthens to Highest Versus US Dollar in 4.5 Years - Yicai Global",
      "source": "Yicai Global",
      "category": "media_en",
      "published": "2026-12-04 08:00 UTC",
      "url": "https://news.google.com/rss/articles/CBMimwFBVV95cUxPRmVUenVEUWp2NktNUWpLaFNKZ3lwLUYwcklyaUhfa2JNNDhrMi0wWlBIS0x2Szd2Mm9Kc3V2TUpOSGgycjl4SGJNN0NqWVBCS0o1OWp5S0ZaMzhKZWM2RTNOY2FNMXJ1elIwUkxsOXdaeW1kSDFYelRKWHI0R0VNVW53dXZobEpOWU10U01sZ0wtdmhpcTZHbkhraw?oc=5",
      "score": 0.5,
      "polarity": "bullish_rmb",
      "polarity_cn": "利好人民币",
      "dimension": "T1",
      "dimension_cn": "T1 外部宏观与利差",
      "dissection": "归入 T1 外部宏观与利差 监测轨道：持续跟踪该事件对离在岸基差、市场预期分歧度及风险资产偏好的边际影响。"
    },
    {
      "title": "Lessons for the renminbi from the yen internationalisation story - Bruegel",
      "source": "Bruegel",
      "category": "media_en",
      "published": "2026-11-04 14:51 UTC",
      "url": "https://news.google.com/rss/articles/CBMihwFBVV95cUxPVnliNi1jekM3dkh5SkFzSXU5OGx5RU5FRERwZnQ0bTY2TFZBS2NMQnd0SnFvOEU4M0hnTlRBQURvaFdUaFp5LUZWWmJLY21JUU1HVGY0dVFMT3hzWnNvYXZudlpxR3V0MzhMWktCb2tPb2lkOXBhQ1FpOGJjeWpkaVpJUjhaT1k?oc=5",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T1",
      "dimension_cn": "T1 外部宏观与利差",
      "dissection": "亚洲货币比价与套息传导：映射蒙代尔不可能三角下开放资本账户的汇率弹性压力，并通过 CFETS 一篮子权重间接牵引人民币有效汇率。"
    },
    {
      "title": "Federal Reserve issues FOMC statement",
      "source": "美联储 Federal Reserve 货币政策公告",
      "category": "official",
      "published": "2026-12-09 19:00 UTC",
      "url": "https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T1",
      "dimension_cn": "T1 外部宏观与利差",
      "dissection": "外生利差与强美元渠道：通过美债收益率与美元指数（DXY）施压 T1 外部维度，影响中美10Y利差与1Y掉期点贴水深度。"
    },
    {
      "title": "Federal Reserve Board and Federal Open Market Committee release economic projections from the December 8-9 FOMC meeting",
      "source": "美联储 Federal Reserve 货币政策公告",
      "category": "official",
      "published": "2026-12-09 19:00 UTC",
      "url": "https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209b.htm",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T1",
      "dimension_cn": "T1 外部宏观与利差",
      "dissection": "外生利差与强美元渠道：通过美债收益率与美元指数（DXY）施压 T1 外部维度，影响中美10Y利差与1Y掉期点贴水深度。"
    },
    {
      "title": "Minutes of the Board's discount rate meetings on October 19 and October 28, 2026",
      "source": "美联储 Federal Reserve 货币政策公告",
      "category": "official",
      "published": "2026-11-24 19:00 UTC",
      "url": "https://www.federalreserve.gov/newsevents/pressreleases/monetary20261124a.htm",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T4",
      "dimension_cn": "T4 估值与市场情绪",
      "dissection": "归入 T4 估值与市场情绪 监测轨道：持续跟踪该事件对离在岸基差、市场预期分歧度及风险资产偏好的边际影响。"
    },
    {
      "title": "Minutes of the Federal Open Market Committee, October 27-28, 2026",
      "source": "美联储 Federal Reserve 货币政策公告",
      "category": "official",
      "published": "2026-11-18 19:00 UTC",
      "url": "https://www.federalreserve.gov/newsevents/pressreleases/monetary20261118a.htm",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T1",
      "dimension_cn": "T1 外部宏观与利差",
      "dissection": "外生利差与强美元渠道：通过美债收益率与美元指数（DXY）施压 T1 外部维度，影响中美10Y利差与1Y掉期点贴水深度。"
    },
    {
      "title": "Monetary Authority takes disciplinary action against RD Wallet Technologies Limited for contravention of Payment Systems and Stored Value Facilities Ordinance",
      "source": "香港金管局 HKMA 官方新闻稿",
      "category": "official",
      "published": "2026-12-28 16:00 UTC",
      "url": "https://www.hkma.gov.hk/eng/news-and-media/press-releases/2026/12/20261229-4/",
      "score": 0.0,
      "polarity": "neutral",
      "polarity_cn": "中性/双向均衡",
      "dimension": "T4",
      "dimension_cn": "T4 估值与市场情绪",
      "dissection": "归入 T4 估值与市场情绪 监测轨道：持续跟踪该事件对离在岸基差、市场预期分歧度及风险资产偏好的边际影响。"
    }
  ]
};
