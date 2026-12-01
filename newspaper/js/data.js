/* =========================================================================
   사돈일보 — 기본 예시 데이터
   ※ 실제 가족 이름·생년월일·사진은 일절 포함하지 않습니다.
      모든 값은 가상의 인물(김하늘 · 이봄)과 가상의 장소(루미에르 가든 ·
      한옥마루), 샘플 일러스트입니다.
      "예시로 초기화"를 누르면 이 상태로 돌아갑니다.
   ※ 문구·말투·구성은 원작 사돈일보의 톤을 그대로 살렸습니다.
      이름·날짜·장소만 바꿔 넣으면 바로 내 신문이 됩니다.
   ========================================================================= */
(function () {
  "use strict";

  function ph(src) {
    return { src: src, srcBW: null, bw: false };
  }

  var DEFAULT = {
    masthead: {
      title: "사돈일보",
      titleSub: "(査頓日報)",
      issue: "제 1호",
      date: "2026년 12월 6일 일요일",
      publisher: "예비부부 김하늘 ♥ 이봄",
      editor: "웨딩추진위원회"
    },

    p1: {
      /* ── 1면 좌측 상단 · 2세 계획 ───────────────────────────── */
      baby: {
        head: "아~! 높고 높다 어버이 은혜",
        sub: "그 은혜 손주로 갚겠습니다!",
        boyLabel: "아들을 낳는다면",
        girlLabel: "딸을 낳는다면",
        tmi: "김하늘의 자녀 계획은 총 3명이다.\n28년 5월 첫 째를 낳을 계획이라고 한다.",
        photo: {
          couple: ph("assets/ph-couple.jpg"),
          boy: ph("assets/ph-child-a.jpg"),
          girl: ph("assets/ph-child-b.jpg")
        }
      },

      /* ── 1면 우측 상단 · 단독 메인 기사 ─────────────────────── */
      main: {
        kicker: "[단독]",
        head: "김하늘 ♥ 이봄 결혼설, 결국 사실로 밝혀져....",
        sub: "두 사람, 내년 5월 루미에르 가든에서 평생을 함께하기로....\n결혼 준비 관계자 \"드레스와 예복까지 이미 완료 됐다\" 발언",
        body:
          "26년 12월 6일, 한옥마루에서\n양가 가족의 역사적인 첫 만남이 열린다.\n첫인사의 어색함과 긴장도 잠시, 두 사람의 어린 시절 이야기부터 결혼 준비 과정, 앞으로 함께 만들어갈 새로운 가족의 이야기까지 따뜻한 대화가 오갈 예정이다.\n\n맛있는 식사와 웃음 가득한 대화 속에서 두 가족은 '사돈'이라는 이름으로 새로운 인연의 첫 장을 펼친다.",
        photo: ph("assets/ph-main.jpg")
      },

      /* ── 1면 좌측 하단 · 부모님께 한마디 ────────────────────── */
      parents: {
        head: "키워주셔서 감사합니다!",
        sub: "\"부모님께 드리는 마지막 한 마디!!\"",
        groomName: "김하늘",
        brideName: "이봄",
        groomNote: "20대의 거의 대부분을 함께 보냈네요.\n후회 없던 시간이었습니다.\n앞으로의 더 긴 기간도 잘 해보겠습니다.",
        brideNote: "안정형 하늘이를 만나 다행입니다.\n서로 이해하고 사랑하며 잘 지내 보겠습니다.\n그래서 애기낳으면 누가 우리 애기 키워줄래??",
        photo: ph("assets/ph-prep.jpg")
      },

      /* ── 1면 우측 하단 · 이번 주 화제의 인물 ────────────────── */
      people: {
        head: "[이번 주 화제의 인물]",
        sub: "우리집 새 식구는 누구? 사위 · 며느리 전격 해부",
        footNote: "▲ 오늘의 주인공 김하늘·이봄, 제주도에서 찍은 사진들이다.",
        groom: {
          name: "김하늘",
          age: "(29)",
          birth: "1997.04.12",
          mbti: "INTJ",
          mbtiNote: "(용의주도한 전략가)",
          height: "178cm",
          hobby: "골프, 드럼, 풋살, 독서",
          food: "카레",
          motto: "\"후회하지 말자\"",
          photo: ph("assets/ph-groom.jpg")
        },
        bride: {
          name: "이봄",
          age: "(28)",
          birth: "1998.09.03",
          mbti: "ENFP",
          mbtiNote: "(재기발랄한 활동가)",
          height: "158cm (라고 주장...)",
          hobby: "잠자기",
          food: "엄마밥",
          motto: "\"죽는것도 아닌데 괜찮지 뭐\"",
          photo: ph("assets/ph-bride.jpg")
        }
      }
    },

    p2: {
      /* ── 2면 좌측 상단 · 심층취재 러브스토리 ────────────────── */
      story: {
        head: "[심층취재] “키 작고 눈 큰 사람”···김하늘, 첫눈에 이봄 포착",
        sub: "버스에서 세상모르게 잠든 모습에 마음 빼앗겨...\n전 남자친구까지 분석하며 장기전 돌입",
        body:
          "김하늘이 기억하는 이봄의 첫인상은 '키가 작고 눈이 큰 사람'이었다. 하지만 그의 마음을 결정적으로 움직인 순간은 따로 있었다. 버스에서 세상모르게 잠든 이봄의 모습을 본 순간, 자신도 모르게 마음이 기울기 시작했다는 것.\n\n김하늘은 서두르지 않았다. 이봄의 전 남자친구를 반면교사 삼아 천천히 다가가는 전략을 택했다. 그러나 조심성이 많은 이봄과 친해지는 일은 예상보다 쉽지 않았다. 함께 놀러 가려고 할 때마다 이봄이 '자느라 나오지 않는 일'도 여러 차례였던 것으로 알려졌다.\n하늘은 급기야 \"모닝콜을 해달라\"며 아침부터 연락할 명분까지 만들었다.",
        qaTitle: "그렇다면 이봄은 왜 김하늘에게 반했을까?",
        qaText: "김하늘의 끈질긴 장기전 끝에 시작된 두 사람의 연애. 과연 이봄의 마음을 움직인 결정적 한 방은 무엇이었을까? 김하늘의 첫인상부터 결혼을 결심하게 된 순간까지, 이봄의 단독 증언이 이어진다.",
        photo: ph("assets/ph-story.jpg")
      },

      /* ── 2면 좌측 하단 · 결혼준비 진행 상황 ─────────────────── */
      prep: {
        head: "결혼준비 진행 상황",
        quote: "\"우리가 시간이 없지 돈이 없냐\"",
        body:
          "두 사람의 결혼식은 2027년 5월 1일 토요일 오후 5시 30분, 루미에르 가든 야외예식장에서 진행된다. 예식은 본식부터 축하연까지 여유롭게 즐길 수 있도록 총 3부로 구성할 예정이다.",
        agendaTitle: "양가 논의가 필요한 사항",
        agenda:
          "양가 예상 하객 수와 보증 인원\n혼주 한복 또는 양장 착용 여부\n양가 아버님 예복 준비 여부\n가족·친척들의 예식장 이동 방법\n축의금 접수와 당일 가족 역할 분담",
        planTitle: "앞으로의 일정",
        plan:
          "2026년 12월 20일 웨딩 스튜디오 촬영\n양가 어머님 한복 또는 양장 결정 및 피팅\n혼주 헤어·메이크업샵 서칭 및 예약\n3부 예식 세부 구성과 식순 확정",
        photo: ph("assets/ph-prep.jpg")
      },

      /* ── 2면 우측 · 양가 가족 구성원 & 한 줄 TMI ────────────── */
      tree: {
        head: "사돈일보 단독 공개! 양가 가족 구성원",
        sub: "결혼으로 이어지는 두 집안, 누가 누구인지 한눈에 살펴보자.",
        groom: {
          name: "[하늘이네]",
          tmiTitle: "김家네 한 줄 TMI",
          tmi:
            "한 달에 한 번 열리던 가족회의는 자녀들이 학생이 되면서 성적회의로 변질됐다.\n\n중학교부터는 시험이 어렵다던 누나의 발언과 달리, 김하늘의 1등급 성적표가 등장하면서 위기에 놓였다.\n\n누나는 성적표 발송지를 모르는 집 주소로 변경했고, 막내는 자신의 성적표를 3초 만에 공개한 뒤 하늘이의 성적표로 부모님의 시선을 돌리는 전략을 사용했다.",
          father: { name: "김도현", role: "아버지", birth: "1966.06.11", photo: "assets/av-1.png" },
          mother: { name: "정명숙", role: "어머니", birth: "1966.02.12", photo: "assets/av-2.png" },
          children: [
            {
              name: "김지안", role: "첫째", birth: "1996.01.16", star: false, photo: "assets/av-2.png",
              spouse: { name: "한지훈", role: "매형", birth: "1989.08.05", photo: "assets/av-1.png" },
              kids: [{ name: "한예린", role: "조카", birth: "2026.06.01", photo: "assets/av-5.png" }]
            },
            {
              name: "김하늘", role: "돌째", birth: "1997.04.12", star: true, photo: "assets/av-1.png",
              spouse: null,
              kids: []
            },
            {
              name: "김하람", role: "막내", birth: "1999.08.30", star: false, photo: "assets/av-3.png",
              spouse: null,
              kids: []
            }
          ]
        },
        bride: {
          name: "[봄이네]",
          tmiTitle: "이家네 한 줄 TMI",
          tmi:
            "부모님이 \"이번 주에는 예비신랑이랑 너만 올거야\"라고 말하지만 막상 집에 도착하면 어째서인지 가족 10여 명이 모여 있다.\n\n방에 혼자 들어가 있으면 온 가족이 돌아가며 \"무슨 일 있니?\"라고 물어봐, \"아무 일 없어\"를 약 274,927번 대답해야 한다.\n\n한편 어릴 적 \"저는 커서 뭐가 될까\"라며 집안의 가장 큰 걱정을 샀던 막내는 모두의 예상을 뒤엎고 문벌(?)과 집안의 힘으로 의사가 됐다.",
          father: { name: "이정수", role: "아버지", birth: "1966.06.06", photo: "assets/av-4.png" },
          mother: { name: "박선영", role: "어머니", birth: "1966.08.11", photo: "assets/av-2.png" },
          children: [
            {
              name: "이준호", role: "첫째", birth: "1990.11.24", star: false, photo: "assets/av-1.png",
              spouse: { name: "서지혜", role: "새언니", birth: "1992.10.30", photo: "assets/av-2.png" },
              kids: [
                { name: "이서준", role: "조카", birth: "2021.08.25", photo: "assets/av-3.png" },
                { name: "이서아", role: "조카", birth: "2024.08.02", photo: "assets/av-5.png" }
              ]
            },
            {
              name: "이보라", role: "둘째", birth: "1993.03.19", star: false, photo: "assets/av-2.png",
              spouse: null,
              kids: []
            },
            {
              name: "이봄", role: "막내", birth: "1998.09.03", star: true, photo: "assets/av-2.png",
              spouse: null,
              kids: []
            }
          ]
        }
      }
    }
  };

  window.SGY_DEFAULT = DEFAULT;
  window.SGY_clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  window.SGY_placeholder = function (kind) {
    var map = {
      couple: "assets/ph-couple.jpg",
      boy: "assets/ph-child-a.jpg",
      girl: "assets/ph-child-b.jpg",
      main: "assets/ph-main.jpg",
      prep: "assets/ph-prep.jpg",
      story: "assets/ph-story.jpg",
      groom: "assets/ph-groom.jpg",
      bride: "assets/ph-bride.jpg"
    };
    return { src: map[kind] || "assets/ph-couple.jpg", srcBW: null, bw: false };
  };
})();
