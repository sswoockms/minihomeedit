/*
  ───────────────────────────────────────────────
  data.js — 홈페이지에 들어가는 내용은 여기서만 수정하면 됩니다.
  이미지·음악 경로는 index.html 기준 상대경로(예: "images/home1.jpg")
  또는 전체 URL(https://...)을 쓰면 됩니다. 비워두면("") 회색 기본 칸이 보입니다.
  줄바꿈은 \n 으로 넣습니다.
  ───────────────────────────────────────────────
*/
window.SITE_DATA = {

  /* 사이트 기본 정보
     title       : 다이어리 왼쪽 위 제목 (브라우저 탭 이름도 같이 바뀝니다)
     subtitle    : 제목 옆 작은 글씨. 주소 등을 적습니다. 비워도 됩니다.
     profileSide : 프로필 페이지 위치. "left"(왼쪽) 또는 "right"(오른쪽) */
  site: {
    title: "닉네임님의 미니홈피",
    subtitle: "",
    profileSide: "left"
  },

  /* 색상 (#으로 시작하는 색상 코드)
     cover      : 다이어리 겉표지
     frame      : 표지 안쪽 회색 판
     tab        : 오른쪽 목차 스티커
     accent     : 포인트 색 (LIKE, 날짜 등)
     title      : 제목·소제목 글자색
     bgColor    : 다이어리 바깥 배경색
     bgPattern  : 바깥 배경 무늬 "grid"(모눈) / "dot"(물방울) / "halftone"(엇갈린 물방울)
                  / "dotgrid"(점선 모눈) / "ripple"(동심원 물결) / "none"(없음)
     bgImage    : 바깥 배경 이미지. 넣으면 무늬 대신 이미지가 보입니다.
     bgBlur     : 배경 이미지 흐림 정도 0~20 (0이면 흐리지 않음) */
  theme: {
    cover: "#abd3db",
    frame: "#ededed",
    tab: "#3a97b4",
    accent: "#ff7c80",
    title: "#3a97b4",
    bgColor: "#e6e6e6",
    bgPattern: "grid",
    bgImage: "",
    bgBlur: 0
  },

  /* 프로필 (다이어리 오른쪽 페이지)
     mood  : 위쪽 "TODAY IS.." 옆에 붙는 오늘의 기분. 비우면 줄이 사라집니다.
     like  : 좋아하는 것 / ng : 싫어하는 것(NG 사항). 한 칸에 하나씩 적습니다.
     links : 아래쪽 링크 버튼 */
  profile: {
    mood: "♡ 맑음",
    avatar: "",
    name: "닉네임",
    handle: "@my_id",
    intro: "자기소개를 적어주세요.\n두 번째 줄도 쓸 수 있습니다.",
    like: ["글", "그림", "TRPG", "고양이"],
    ng: ["무단 전재"],
    links: [
      { label: "X", url: "https://x.com/" }
    ]
  },

  /* 목차 스티커. 적힌 순서대로 위에서부터 붙습니다.
     줄을 지우면 그 탭이 사라집니다. id 는 바꾸지 말고 name 만 바꿔주세요.
     사용 가능한 id: home(홈), gallery(갤러리), calendar(캘린더), music(음악), trpg(TRPG), backup(백업) */
  tabs: [
    { id: "home", name: "홈" },
    { id: "gallery", name: "갤러리" },
    { id: "calendar", name: "캘린더" },
    { id: "music", name: "음악" },
    { id: "trpg", name: "TRPG" },
    { id: "backup", name: "백업" }
  ],

  /* [홈] 화면
     title  : 맨 위 제목
     date   : 비워두면 오늘 날짜가 자동으로 표시됩니다. 예) "2026.11.26"
     text   : 제목 아래 짧은 글
     images : 큰 이미지. 최대 4개까지 표시됩니다.
              label 은 이미지 위쪽 전환 버튼 글자, caption 은 이미지 아래 설명입니다.
     fit    : "contain"(이미지 전체가 보이게) 또는 "cover"(칸을 꽉 채우게) */
  home: {
    title: "Daily Note",
    date: "",
    text: "오늘의 한 줄을 적어주세요.\n짧은 일기나 공지를 쓰기 좋습니다.",
    fit: "contain",
    images: [
      { label: "이미지 1", src: "", caption: "첫 번째 그림 설명" },
      { label: "이미지 2", src: "", caption: "" },
      { label: "이미지 3", src: "", caption: "" }
    ]
  },

  /* [갤러리] src 비워두면 회색 칸으로 보입니다
     보이는 부분 조절 (홈 이미지·프로필·커버도 같은 방식):
       crop: { z: 150, x: 50, y: 30 }  z = 확대(100~400), x = 좌우(0 왼쪽~100 오른쪽), y = 위아래(0 위~100 아래)
       프로필 이미지는 avatarCrop, 커버 이미지는 coverCrop 이름을 씁니다. 편집기에서 슬라이더로 정하면 자동으로 들어갑니다. */
  gallery: [
    { src: "", title: "그림 1", desc: "설명을 적어주세요", date: "2026-11-01" },
    { src: "", title: "그림 2", desc: "", date: "2026-11-05" },
    { src: "", title: "그림 3", desc: "", date: "2026-11-12" },
    { src: "", title: "그림 4", desc: "", date: "2026-11-20" },
    { src: "", title: "그림 5", desc: "", date: "2026-11-24" },
    { src: "", title: "그림 6", desc: "", date: "2026-11-26" }
  ],

  /* [캘린더] 일정
     date : YYYY-MM-DD 형식 (예: "2026-12-03")
     time : 시간. 비워도 됩니다. 예) "20:00"
     color: 일정 색 (#으로 시작하는 색상 코드). 비우면 목차 스티커 색으로 보입니다.
     memo : 일정 아래 작은 설명. 비워도 됩니다. */
  calendar: [
    { date: "2026-11-26", title: "홈페이지 오픈", time: "", color: "#ff7c80", memo: "" },
    { date: "2026-12-03", title: "TRPG 세션", time: "20:00", color: "#3a97b4", memo: "CoC 2회차" },
    { date: "2026-12-24", title: "크리스마스 이브", time: "", color: "#5fae6b", memo: "" }
  ],

  /* [음악] 플레이리스트. src 에 mp3 경로나 URL, 또는 유튜브 링크를 넣습니다.
     다이어리 위쪽 작은 BGM 플레이어도 이 목록을 씁니다. 다른 탭으로 옮겨도 노래는 계속 나옵니다. */
  playlist: [
    { title: "노래 제목 1", artist: "아티스트", cover: "", src: "" },
    { title: "노래 제목 2", artist: "아티스트", cover: "", src: "" },
    { title: "유튜브 예시", artist: "YouTube", cover: "", src: "https://www.youtube.com/watch?v=jfKfPfyJRdk" }
  ],

  /* [TRPG] 세션 기록
     log: Roll20 "Chat Archive" 를 [Show on One Page] 누른 뒤 저장한 HTML 파일 경로.
          대화 부분만 자동으로 꺼내서 보여줍니다. 예) logs/spring.html
          저장할 때 같이 생긴 "_files" 폴더도 함께 올려주세요. 예) logs/spring_files/
          폴더를 다른 곳에 두었다면 logAssets 에 그 폴더 경로를 적습니다.
     content 는 로그 위에 보이는 요약입니다. 비워둬도 됩니다. */
  trpg: [
    {
      title: "첫 번째 세션",
      system: "CoC 7판",
      date: "2026-11-15",
      gm: "KP 닉네임",
      players: ["PC1", "PC2"],
      tags: ["PL", "타이만"],
      cover: "",
      link: "",
      log: "",
      logAssets: "",
      content: "세션 요약을 여기에 적습니다."
    },
    {
      title: "두 번째 세션",
      system: "인세인",
      date: "2026-11-22",
      gm: "GM 닉네임",
      players: ["PC1", "PC2", "PC3"],
      tags: ["GM"],
      cover: "",
      link: "",
      content: "내용"
    }
  ],

  /* [백업] 썰·글 백업 */
  backup: [
    {
      title: "글 제목",
      date: "2026-11-20",
      tags: ["일상", "단편"],
      cover: "",
      link: "",
      content: "글 내용을 여기에 적습니다.\n\n문단은 빈 줄로 나눕니다."
    }
  ]
};
