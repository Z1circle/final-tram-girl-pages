// 《终电少女》剧情数据：按 PPT 123 页逐页拆分 + XMind 分支规划
// 每个 page 对应 PPT 原页；text 为原稿原文（不含角色名前缀）
window.TRAM_STORY = {
  "meta": {
    "title": "終電少女",
    "subtitle": "THE END:難を逃れる",
    "startPage": 2,
    "totalPages": 123,
    "endings": {
      "e1": {
        "num": "①",
        "name": "逃过一劫",
        "page": 10,
        "kind": "safe",
        "tag": "脱身结局",
        "title": "THE END:逃过一劫",
        "desc": "你选择走路回家，躲过了那趟末班电车。随后，关于车厢失踪的传闻还是传到了耳边。",
        "condition": "选择点① P006 · A 步行回家"
      },
      "e2": {
        "num": "②",
        "name": "无梦安眠",
        "page": 17,
        "kind": "bad",
        "tag": "BE · 沉眠",
        "title": "THE END:无梦安眠",
        "desc": "你放弃了挣扎，在末班车上沉沉睡去，再也没有醒来。",
        "condition": "①B 坐车回家 → 选择点② P016 · B 放弃挣扎"
      },
      "e3": {
        "num": "③",
        "name": "骨碌骨碌",
        "page": 31,
        "kind": "bad",
        "tag": "BE · 死亡",
        "title": "THE END:骨碌骨碌",
        "desc": "慌乱的逃亡中你踢飞了一颗球状物。下一秒，你看见自己的身体倒在了地上。",
        "condition": "①B → ②A 拼命醒来 → 选择点③ P028 · A 把头踢走"
      },
      "e4": {
        "num": "④",
        "name": "永无休止",
        "page": 47,
        "kind": "bad",
        "tag": "BE · 永无休止",
        "title": "THE END:永无休止",
        "desc": "你想停下笑，真纪却折断了你的双手。满脸眼泪，却还是一直笑一直笑。",
        "condition": "①B → ②A → ③B 如实相告 → 选择点④ P045 · B 尝试停下"
      },
      "e5": {
        "num": "⑤",
        "name": "饱餐一顿",
        "page": 102,
        "kind": "bad",
        "tag": "BE · 被吞噬",
        "title": "THE END:饱餐一顿",
        "desc": "你强迫自己镇静，却听见脚下温热的气息越来越近——裂口之下，有什么张开了嘴。",
        "condition": "①B → ②A → ③B → ④A 放声大笑 → 选择点⑤ P097 · A 强行镇静"
      },
      "e6": {
        "num": "⑥",
        "name": "逃出生天",
        "page": 123,
        "kind": "true",
        "tag": "TRUE END",
        "title": "THE END:逃出生天",
        "desc": "你松开手，再次睁眼时回到了最初的电车。到站、下车、回家，听筒里传来真纪的声音——这一次，你们都平安。",
        "condition": "①B 坐车回家 → ②A 拼命醒来 → ③B 如实相告 → ④A 放声大笑 → ⑤B 试图松手"
      }
    }
  },
  "pages": {
    "2": {
      "bg": "bg_station_night",
      "char": "maki",
      "type": "say",
      "speaker": "真紀",
      "text": "今天社团活动结束得太晚啦。结衣，我先回去咯。你也早点回家呀。",
      "amb": "station"
    },
    "3": {
      "bg": "bg_station_night",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "拜拜，路上小心哦。",
      "amb": "station"
    },
    "4": {
      "bg": "bg_station_night",
      "type": "say",
      "text": "不知为何，车站周边比平时要冷。甚至，总觉得有点毛骨悚然。",
      "amb": "station"
    },
    "5": {
      "bg": "bg_station_night",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "（诶？车站那边发生什么事了吗？）",
      "amb": "station"
    },
    "6": {
      "bg": "bg_station_night",
      "type": "choice",
      "prompt": "回家方式",
      "options": [
        {
          "label": "步行回家",
          "goto": 7
        },
        {
          "label": "坐车回家",
          "goto": 11
        }
      ],
      "amb": "station"
    },
    "7": {
      "bg": "bg_station_night",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "（还是走路回去吧。虽然会多花一点时间，但至少心里不会那么不安了。）",
      "amb": "station",
      "sfx": [
        {
          "n": "footsteps_walk",
          "v": 0.7
        }
      ]
    },
    "8": {
      "type": "blank"
    },
    "9": {
      "bg": "bg_street_day",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "天啊！听说昨天有乘客在车厢里原因不明地失踪了！！！",
      "amb": "street",
      "sfx": [
        {
          "n": "crowd_murmur",
          "v": 0.75
        }
      ]
    },
    "10": {
      "type": "ending",
      "ending": "e1",
      "text": "THE END:逃过一劫"
    },
    "11": {
      "bg": "bg_station_night",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "已经很晚了，走路的话要花更多时间，还是坐电车吧。",
      "amb": "station",
      "sfx": [
        {
          "n": "train_chime",
          "v": 0.55
        }
      ]
    },
    "12": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "（电车上只有寥寥几人，这好像已经是末班车了）",
      "amb": "train"
    },
    "13": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "（不知道为什么今天有一点困，闭眼休息一小会儿吧）",
      "amb": "train"
    },
    "14": {
      "bg": "bg_train",
      "type": "say",
      "text": "过了不知多长时间",
      "amb": "train"
    },
    "15": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "（有一种奇异的感觉，让人醒又醒不过来）",
      "amb": "train",
      "sfx": [
        {
          "n": "heartbeat",
          "v": 0.6
        },
        {
          "n": "ear_ring",
          "v": 0.4
        }
      ]
    },
    "16": {
      "bg": "bg_train",
      "type": "choice",
      "prompt": "昏沉之中",
      "options": [
        {
          "label": "拼命醒来",
          "goto": 18
        },
        {
          "label": "放弃挣扎",
          "goto": 17
        }
      ],
      "amb": "train"
    },
    "17": {
      "type": "ending",
      "ending": "e2",
      "text": "THE END:无梦安眠"
    },
    "18": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "（终于醒来了。周围怎么一个人都没有，难道中途下车了）",
      "amb": "train"
    },
    "19": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "（不对劲，外面的场景漆黑一片，车的速度太快了，完全没有要停下来的迹象，这里到底是哪里）",
      "amb": "train"
    },
    "20": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "（角落有一个人，是什么时候出现的？虽然很奇怪但还是询问一下他吧）",
      "amb": "train",
      "sfx": [
        {
          "n": "heartbeat",
          "v": 0.65
        }
      ]
    },
    "21": {
      "bg": "bg_train",
      "type": "choice",
      "action": true,
      "options": [
        {
          "label": "上前询问",
          "goto": 22
        }
      ],
      "amb": "train"
    },
    "22": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "冒昧打扰了您一下，您有没有感觉这趟电车有点奇怪。",
      "amb": "train"
    },
    "23": {
      "bg": "bg_train",
      "char": "cloak_bag",
      "type": "say",
      "speaker": "奇怪的人",
      "text": "……",
      "amb": "train"
    },
    "24": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "（他怎么不说话呀，好尴尬）",
      "amb": "train"
    },
    "25": {
      "bg": "bg_train",
      "type": "say",
      "text": "一阵细细簌簌的声音响起，黑衣人慢慢地打开了袋子",
      "amb": "train",
      "sfx": [
        {
          "n": "bag_rustle",
          "v": 0.85
        }
      ]
    },
    "26": {
      "cg": "cg_bag_head",
      "type": "plain",
      "amb": "train",
      "sfx": [
        {
          "n": "sting_scare",
          "v": 0.7
        }
      ]
    },
    "27": {
      "cg": "cg_bag_head",
      "type": "say",
      "speaker": "奇怪的人",
      "text": "小姑娘，这辆电车怎么了吗？",
      "amb": "train"
    },
    "28": {
      "cg": "cg_bag_head",
      "type": "choice",
      "prompt": "袋子里的头",
      "options": [
        {
          "label": "把头踢走",
          "goto": 29
        },
        {
          "label": "如实相告",
          "goto": 32
        }
      ],
      "amb": "train"
    },
    "29": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "啊啊啊啊——！",
      "amb": "train",
      "sfx": [
        {
          "n": "scream_girl",
          "v": 0.8
        },
        {
          "n": "sting_scare",
          "v": 0.4,
          "d": 80
        }
      ]
    },
    "30": {
      "bg": "bg_train",
      "type": "say",
      "text": "由于太过害怕，你尝试着逃跑，慌乱之间好像踢到了什么东西。一个球状物体骨碌骨碌滚开，下一秒你感到自己也变的轻飘飘的，恍惚间看到了自己的身体倒在了地上。",
      "amb": "train",
      "sfx": [
        {
          "n": "roll_ball",
          "v": 0.85
        },
        {
          "n": "ear_ring",
          "v": 0.4,
          "d": 2200
        }
      ],
      "fx": [
        "shake"
      ]
    },
    "31": {
      "type": "ending",
      "ending": "e3",
      "text": "THE END:骨碌骨碌"
    },
    "32": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "……这里的乘客全都消失了，你是怎么突然出现的？…为什么你的头会在袋子里…？",
      "amb": "train"
    },
    "33": {
      "bg": "bg_train",
      "type": "say",
      "text": "他把袋子放到了旁边的座位，拿出里面的头，塞进了兜帽里面。",
      "amb": "train",
      "sfx": [
        {
          "n": "bag_rustle",
          "v": 0.4
        }
      ]
    },
    "34": {
      "bg": "bg_train",
      "char": "cloak_hood",
      "type": "say",
      "speaker": "奇怪的人",
      "text": "原来在这里…",
      "amb": "train"
    },
    "35": {
      "bg": "bg_train",
      "type": "say",
      "text": "接着黑衣人一直重复着一句话，说着说着消失了",
      "amb": "train",
      "sfx": [
        {
          "n": "whisper_creepy",
          "v": 0.75
        }
      ]
    },
    "36": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "（他刚刚一直说消失的是我，所以我现在可能不在地球上吗？好可怕><）",
      "amb": "train"
    },
    "37": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "（爸爸妈妈><呜呜呜真纪…）",
      "amb": "train"
    },
    "38": {
      "bg": "bg_train",
      "char": "maki",
      "type": "say",
      "speaker": "真紀",
      "text": "……",
      "amb": "train",
      "sfx": [
        {
          "n": "blink_ding",
          "v": 0.35
        }
      ]
    },
    "39": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "？！！！！（竟然真的是真纪！）",
      "amb": "train",
      "sfx": [
        {
          "n": "sting_surprise",
          "v": 0.45
        }
      ]
    },
    "40": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "真纪呜呜呜呜太好了真纪现在还能看到你！",
      "amb": "train"
    },
    "41": {
      "bg": "bg_train",
      "char": "maki",
      "type": "say",
      "speaker": "真紀",
      "text": "……",
      "amb": "train"
    },
    "42": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "（不对，这不是真正的真纪）",
      "amb": "train",
      "sfx": [
        {
          "n": "heartbeat",
          "v": 0.55
        }
      ]
    },
    "43": {
      "bg": "bg_train",
      "char": "maki",
      "type": "say",
      "speaker": "真紀",
      "text": "……呵呵呵呵呵呵呵哈哈哈",
      "amb": "train",
      "sfx": [
        {
          "n": "laugh_insane",
          "v": 0.85
        }
      ]
    },
    "44": {
      "bg": "bg_train",
      "type": "say",
      "text": "真纪开始疯狂的笑了起来，有一种莫名的力量驱使着你也跟着笑了起来",
      "amb": "train",
      "sfx": [
        {
          "n": "laugh_creepy",
          "v": 0.55
        }
      ]
    },
    "45": {
      "bg": "bg_train",
      "type": "choice",
      "prompt": "跟着笑，还是停下",
      "options": [
        {
          "label": "放声大笑",
          "goto": 48
        },
        {
          "label": "尝试停下",
          "goto": 46
        }
      ],
      "amb": "train"
    },
    "46": {
      "bg": "bg_train",
      "type": "say",
      "text": "你尝试着停下却怎么停都停不下来。你试图捂住自己的嘴，真纪却死死地握住了你的双手，硬生生地折断了。你痛的满脸都是眼泪，可还是一直笑一直笑，怎么都停不下来",
      "amb": "train",
      "sfx": [
        {
          "n": "laugh_creepy",
          "v": 0.5,
          "cut": 3000
        },
        {
          "n": "bone_crack",
          "v": 0.85,
          "d": 200
        },
        {
          "n": "bone_crack",
          "v": 0.55,
          "d": 950
        }
      ]
    },
    "47": {
      "type": "ending",
      "ending": "e4",
      "text": "THE END:永无休止"
    },
    "48": {
      "bg": "bg_train",
      "type": "say",
      "text": "你跟着真纪放声大笑，就跟以往你们一起玩乐时一样大笑，你害怕这里的一切，由衷地希望现在跟你站在一起的就是真正的真纪。你笑的太开心了，此时在不在电车对于你来说已经不重要了。",
      "amb": "train",
      "sfx": [
        {
          "n": "laugh_creepy",
          "v": 0.5,
          "cut": 4000
        }
      ]
    },
    "49": {
      "bg": "bg_train",
      "type": "say",
      "text": "过了一会儿真纪的笑声停下来了，你还在意犹未尽的哈哈哈，笑到最后干笑了两声，才发现只有你一个人在笑",
      "amb": "train"
    },
    "50": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "……哈哈…真纪你怎么不笑了？",
      "amb": "train"
    },
    "51": {
      "bg": "bg_train",
      "char": "maki",
      "type": "say",
      "speaker": "真紀",
      "text": "……",
      "amb": "train"
    },
    "52": {
      "bg": "bg_train",
      "type": "say",
      "text": "真纪又恢复了沉默，无声地站在你身旁，她没有再笑也没有消失",
      "amb": "train"
    },
    "53": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "真纪…这个地方也太可怕了，要是我当时走路回家就好了呜呜…",
      "amb": "train"
    },
    "54": {
      "bg": "bg_train",
      "type": "say",
      "text": "你拉着真纪的手让她坐在你身旁，你不再害怕她，你把她当作真正的真纪，开始絮絮叨叨讲述你的遭遇，讲着讲着又开始思绪发散，从下周的学校活动到期中考试，你吐槽着你的前桌，说他总是往后靠撞到你的桌子",
      "amb": "train"
    },
    "55": {
      "bg": "bg_train",
      "char": "yamato",
      "type": "say",
      "speaker": "大和",
      "text": "宫川？",
      "amb": "train",
      "sfx": [
        {
          "n": "sting_surprise",
          "v": 0.8
        }
      ]
    },
    "56": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "平田？（啊啊刚说到他，他怎么就出现了）",
      "amb": "train"
    },
    "57": {
      "bg": "bg_train",
      "char": "yamato",
      "type": "say",
      "speaker": "大和",
      "text": "既然这样,我要吃咖喱",
      "amb": "train",
      "sfx": [
        {
          "n": "sting_comic",
          "v": 0.8
        }
      ]
    },
    "58": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "？",
      "amb": "train"
    },
    "59": {
      "bg": "bg_train",
      "char": "maki",
      "type": "say",
      "speaker": "真紀",
      "text": "……",
      "amb": "train"
    },
    "60": {
      "bg": "bg_train",
      "char": "yamato",
      "type": "say",
      "speaker": "大和",
      "text": "森山怎么也在这里？",
      "amb": "train"
    },
    "61": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "现在才发现真纪吗！",
      "amb": "train"
    },
    "62": {
      "bg": "bg_train",
      "char": "yamato",
      "type": "say",
      "speaker": "大和",
      "text": "……",
      "amb": "train"
    },
    "63": {
      "bg": "bg_train",
      "char": "yamato",
      "type": "say",
      "speaker": "大和",
      "text": "原来不是想什么就会出现什么吗？",
      "amb": "train"
    },
    "64": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "是怎么突然得出这种结论的啊喂",
      "amb": "train"
    },
    "65": {
      "bg": "bg_train",
      "char": "yamato",
      "type": "say",
      "speaker": "大和",
      "text": "宫川同学，森山同学，你们是真的吧？",
      "amb": "train"
    },
    "66": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "（欸？难道这个是真的平田同学，他也被困在这个奇怪的电车上了）",
      "amb": "train"
    },
    "67": {
      "bg": "bg_train",
      "type": "say",
      "text": "一番交流后",
      "amb": "train",
      "sfx": [
        {
          "n": "ui_confirm",
          "v": 0.35
        }
      ]
    },
    "68": {
      "bg": "bg_train",
      "char": "yamato",
      "type": "say",
      "speaker": "大和",
      "text": "所以为什么森山同学会出现，这个电车又到底是什么情况",
      "amb": "train"
    },
    "69": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "我也不知道呢，只记得当时想起了真纪…真纪现在早已经到家了吧",
      "amb": "train"
    },
    "70": {
      "bg": "bg_train",
      "type": "say",
      "text": "在旁边一直一言不发的真纪眨了眨眼睛，再次睁开眼时，你感受到了一番微妙的变化",
      "amb": "train",
      "sfx": [
        {
          "n": "blink_ding",
          "v": 0.8
        }
      ]
    },
    "71": {
      "bg": "bg_train",
      "char": "maki",
      "type": "say",
      "speaker": "真紀",
      "text": "结衣，我是在做梦吗，怎么会在电车上",
      "amb": "train"
    },
    "72": {
      "bg": "bg_train",
      "flashback": true,
      "type": "say",
      "text": "早些时间前",
      "amb": "train",
      "sfx": [
        {
          "n": "rewind",
          "v": 0.75
        }
      ]
    },
    "73": {
      "bg": "bg_home",
      "char": "maki",
      "flashback": true,
      "type": "say",
      "speaker": "真紀",
      "text": "（不知道为什么，有一点不安。打个电话问问结衣到没到家吧）",
      "amb": "home"
    },
    "74": {
      "cg": "cg_phone_maki_1",
      "flashback": true,
      "type": "plain",
      "amb": "home",
      "sfx": [
        {
          "n": "phone_dial",
          "v": 0.6
        }
      ]
    },
    "75": {
      "cg": "cg_phone_maki_1",
      "flashback": true,
      "type": "say",
      "speaker": "真紀",
      "text": "阿姨，抱歉这么晚来打扰您。我是真纪，我想问一下结衣到家了吗",
      "amb": "home"
    },
    "76": {
      "cg": "cg_phone_maki_2",
      "flashback": true,
      "type": "say",
      "speaker": "真紀",
      "text": "欸?好的好的，结衣有可能没有坐上末班车，回来的晚一点。谢谢阿姨",
      "amb": "home"
    },
    "77": {
      "bg": "bg_home",
      "char": "maki",
      "flashback": true,
      "type": "say",
      "speaker": "真紀",
      "text": "（为了下周的学校活动，各个社团都在准备，这几天回家都挺晚的，今天却格外不安）",
      "amb": "home"
    },
    "78": {
      "bg": "bg_home",
      "char": "maki",
      "flashback": true,
      "type": "say",
      "speaker": "真紀",
      "text": "（感觉头有点晕晕的，躺床上休息一下吧，可能太累了）",
      "amb": "home"
    },
    "79": {
      "type": "blank"
    },
    "80": {
      "bg": "bg_train",
      "char": "maki",
      "type": "say",
      "speaker": "真紀",
      "text": "然后下一秒我就在电车上醒来了",
      "amb": "train",
      "sfx": [
        {
          "n": "ear_ring",
          "v": 0.35
        }
      ]
    },
    "81": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "呜呜真纪，还没有回去反而还把你扯进来了对不起呜呜",
      "amb": "train"
    },
    "82": {
      "bg": "bg_train",
      "char": "maki",
      "type": "say",
      "speaker": "真紀",
      "text": "没事的，结衣，这不是你的错，能看到你我现在感到很安心",
      "amb": "train",
      "sfx": [
        {
          "n": "warm_sparkle",
          "v": 0.3
        }
      ]
    },
    "83": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "真纪你真好呜呜——欸平田，说不定这个地方真的是想什么就会出现什么呢",
      "amb": "train"
    },
    "84": {
      "bg": "bg_train",
      "char": "yamato",
      "type": "say",
      "speaker": "大和",
      "text": "还真有点心想事成的感觉",
      "amb": "train"
    },
    "85": {
      "bg": "bg_train",
      "char": "maki",
      "type": "say",
      "speaker": "真紀",
      "text": "听你们的描述，感觉越放平心态接受现状，事情反而会往好的方向走",
      "amb": "train"
    },
    "86": {
      "bg": "bg_train",
      "type": "say",
      "text": "飞速行驶的电车慢慢地减速了，直到缓缓地停了下来",
      "amb": "train",
      "sfx": [
        {
          "n": "train_brake",
          "v": 0.85
        }
      ]
    },
    "87": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "太好了！真纪你应该说对了，我们是不是马上就能出去了！",
      "amb": "train"
    },
    "88": {
      "bg": "bg_train",
      "char": "yamato",
      "type": "say",
      "speaker": "大和",
      "text": "不对劲，门没有打开的迹象",
      "amb": "train"
    },
    "89": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "你们有没有听到什么声音，感觉有什么东西在拍打窗户",
      "amb": "train",
      "sfx": [
        {
          "n": "knock_soft",
          "v": 0.8
        }
      ]
    },
    "90": {
      "cg": "cg_window_dark",
      "type": "plain",
      "amb": "train"
    },
    "91": {
      "cg": "cg_window_red",
      "type": "plain",
      "amb": "train",
      "sfx": [
        {
          "n": "knock_hard",
          "v": 0.85
        }
      ]
    },
    "92": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "…这到底是什么…？",
      "amb": "train"
    },
    "93": {
      "bg": "bg_train",
      "type": "say",
      "text": "哐啷哐啷，电车剧烈地晃动起来。硬生生地从中间断裂开来",
      "amb": "train",
      "sfx": [
        {
          "n": "metal_tear",
          "v": 0.9
        }
      ],
      "fx": [
        "shake"
      ]
    },
    "94": {
      "cg": "cg_gap_hang",
      "type": "plain",
      "amb": "wind",
      "fx": [
        "shake"
      ]
    },
    "95": {
      "cg": "cg_gap_hang",
      "type": "say",
      "speaker": "結衣",
      "text": "啊——",
      "amb": "wind",
      "sfx": [
        {
          "n": "scream_female",
          "v": 0.85
        }
      ],
      "fx": [
        "shake"
      ]
    },
    "96": {
      "cg": "cg_gap_hang",
      "type": "say",
      "speaker": "真紀、大和",
      "text": "不要怕结衣！我们拉你上来——！！",
      "amb": "wind",
      "fx": [
        "shake"
      ]
    },
    "97": {
      "cg": "cg_gap_hang",
      "type": "choice",
      "prompt": "吊在断裂的车厢边",
      "options": [
        {
          "label": "强行镇静",
          "goto": 98
        },
        {
          "label": "试图松手",
          "goto": 103
        }
      ],
      "amb": "wind",
      "fx": [
        "shake"
      ]
    },
    "98": {
      "cg": "cg_gap_hang",
      "type": "say",
      "text": "你告诉自己不要惊慌，放平呼吸，相信自己会上去的。但还是控制不住惊恐。你感到脚下有一阵温热的气息，好像有什么东西离自己越来越近了",
      "amb": "wind",
      "sfx": [
        {
          "n": "growl",
          "v": 0.8
        }
      ],
      "fx": [
        "shake"
      ]
    },
    "99": {
      "cg": "cg_mouth_1",
      "type": "plain",
      "amb": "wind",
      "sfx": [
        {
          "n": "growl",
          "v": 0.85
        },
        {
          "n": "sting_scare",
          "v": 0.45,
          "d": 150
        }
      ],
      "fx": [
        "shake"
      ]
    },
    "100": {
      "cg": "cg_mouth_2",
      "type": "plain",
      "amb": "wind",
      "sfx": [
        {
          "n": "chomp",
          "v": 0.95
        }
      ],
      "fx": [
        "shake",
        "flashred"
      ]
    },
    "101": {
      "cg": "cg_mouth_3",
      "type": "plain",
      "amb": "wind",
      "sfx": [
        {
          "n": "chomp",
          "v": 0.55
        }
      ],
      "fx": [
        "shake",
        "flashred"
      ]
    },
    "102": {
      "type": "ending",
      "ending": "e5",
      "text": "THE END:饱餐一顿"
    },
    "103": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "真纪，平田。呜呜…你们松手吧",
      "amb": "wind"
    },
    "104": {
      "bg": "bg_train",
      "char": "maki",
      "type": "say",
      "speaker": "真紀",
      "text": "结衣…",
      "amb": "wind"
    },
    "105": {
      "bg": "bg_train",
      "char": "yamato",
      "type": "say",
      "speaker": "大和",
      "text": "我们是不会松手的",
      "amb": "wind"
    },
    "106": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "大家…顺其自然才能出去的话，说不定下面就是出口。",
      "amb": "wind"
    },
    "107": {
      "cg": "cg_gap_hang",
      "type": "say",
      "speaker": "結衣",
      "text": "真纪，平田。我们会在外面相见的",
      "amb": "wind"
    },
    "108": {
      "type": "blank"
    },
    "109": {
      "bg": "bg_train",
      "type": "say",
      "text": "你缓缓地睁开了双眼，熟悉的电车，周围零零星星的人，和你刚上车时的景象一模一样",
      "amb": "train",
      "sfx": [
        {
          "n": "whoosh_flash",
          "v": 0.8
        }
      ],
      "fx": [
        "flashwhite"
      ],
      "bgm": "warm"
    },
    "110": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "！太好了，终于成功了吗！",
      "amb": "train"
    },
    "111": {
      "bg": "bg_train",
      "char": "yamato",
      "type": "say",
      "speaker": "大和",
      "text": "宫川，你没事吧，有没有受伤",
      "amb": "train"
    },
    "112": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "谢谢你平田，我感觉很好。欸真纪呢？哦真纪现在估计在家里",
      "amb": "train"
    },
    "113": {
      "bg": "bg_train",
      "type": "say",
      "text": "不知不觉终于到站了，你感到一阵恍惚，要不是平田也在，你甚至怀疑那只是一场梦",
      "amb": "train",
      "sfx": [
        {
          "n": "train_chime",
          "v": 0.65
        }
      ]
    },
    "114": {
      "bg": "bg_train",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "平田——！明天见",
      "amb": "train",
      "sfx": [
        {
          "n": "footsteps_walk",
          "v": 0.45
        }
      ]
    },
    "115": {
      "bg": "bg_train",
      "char": "yamato",
      "type": "say",
      "speaker": "大和",
      "text": "嗯，明天见",
      "amb": "train"
    },
    "116": {
      "bg": "bg_station_night",
      "type": "say",
      "text": "下车后你迫不及待地跑回了家，果不其然接到了真纪打来的电话",
      "amb": "station",
      "sfx": [
        {
          "n": "footsteps_run",
          "v": 0.5
        },
        {
          "n": "phone_ring",
          "v": 0.75,
          "d": 1100,
          "cut": 4200
        }
      ]
    },
    "117": {
      "bg": "bg_home",
      "char": "maki",
      "type": "say",
      "speaker": "真紀",
      "text": "太好了，结衣，你没事就好",
      "amb": "home"
    },
    "118": {
      "bg": "cg_living_room",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "真纪呜呜，真的是你，我真的出来了",
      "amb": "home"
    },
    "119": {
      "type": "blank"
    },
    "120": {
      "bg": "bg_street_day",
      "char": "yui",
      "type": "say",
      "speaker": "結衣",
      "text": "真纪——！",
      "amb": "street",
      "sfx": [
        {
          "n": "footsteps_run",
          "v": 0.6
        }
      ]
    },
    "121": {
      "bg": "bg_street_day",
      "char": "maki",
      "type": "say",
      "speaker": "真紀",
      "text": "结衣——!",
      "amb": "street"
    },
    "122": {
      "cg": "cg_hug",
      "type": "plain",
      "amb": null,
      "sfx": [
        {
          "n": "warm_sparkle",
          "v": 0.55
        }
      ]
    },
    "123": {
      "type": "ending",
      "ending": "e6",
      "text": "THE END:逃出生天"
    }
  }
};
