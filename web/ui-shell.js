/**
 * Shared UI shell behavior (language/color toggles).
 * Kept separate so pages can use a strict CSP without inline scripts.
 */
function wireUiShell() {
  const langBtn = document.querySelector('.lang-btn');
  const colorBtn = document.querySelector('.color-btn');

  if (langBtn) {
    langBtn.addEventListener('click', () => {
      const html = document.documentElement;
      const currentLang = html.getAttribute('lang') || 'en';
      const newLang = currentLang === 'en' ? 'my' : 'en';
      html.setAttribute('lang', newLang);
      langBtn.setAttribute('aria-label', newLang === 'en' ? 'Change to Burmese' : 'Change to English');
      if (typeof window.showMessage === 'function') {
        window.showMessage(`Language changed to ${newLang.toUpperCase()}`);
      }
    });
  }

  if (colorBtn) {
    // Restore persisted preference (local-only).
    try {
      const saved = localStorage.getItem('skorz_color_mode');
      if (saved === 'on') {
        document.body.classList.add('color-mode');
        colorBtn.setAttribute('aria-pressed', 'true');
      }
    } catch { /* ignore */ }

    colorBtn.addEventListener('click', () => {
      const on = document.body.classList.toggle('color-mode');
      colorBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      try { localStorage.setItem('skorz_color_mode', on ? 'on' : 'off'); } catch { /* ignore */ }
      if (typeof window.showMessage === 'function') {
        window.showMessage('Color mode ' + (on ? 'enabled' : 'disabled'));
      }
    });
  }
}

// Three Controls data structures for PASMS ecosystem
var LANGS = [
  { id: 'en', label: 'English', flag: '\uD83C\uDDFA\uD83C\uDDF8', short: 'EN' },
  { id: 'my', label: '\u1019\u103C\u1014\u103A\u1019\u102C', flag: '\uD83C\uDDF2\uD83C\uDDF2', short: 'MY' },
  { id: 'zh', label: '\u4E2D\u6587', flag: '\uD83C\uDDE8\uD83C\uDDF3', short: 'ZH' },
  { id: 'vi', label: 'Ti\u1EBFng Vi\u1EC7t', flag: '\uD83C\uDDFB\uD83C\uDDF3', short: 'VI' },
  { id: 'th', label: '\u0E44\u0E17\u0E22', flag: '\uD83C\uDDF9\uD83C\uDDED', short: 'TH' },
  { id: 'km', label: '\u1781\u17D2\u1798\u17C2\u179A', flag: '\uD83C\uDDF0\uD83C\uDDED', short: 'KM' },
  { id: 'id', label: 'Indonesia', flag: '\uD83C\uDDEE\uD83C\uDDE9', short: 'ID' },
  { id: 'ja', label: '\u65E5\u672C\u8A9E', flag: '\uD83C\uDDEF\uD83C\uDDF5', short: 'JA' },
  { id: 'lo', label: '\u0EA5\u0EB2\u0EA7', flag: '\uD83C\uDDF1\uD83C\uDDE6', short: 'LO' },
];

var THEMES = [
  { id: 'blue',   label: 'Blue',   color: '#168BE8' },
  { id: 'purple', label: 'Purple', color: '#7025CE' },
  { id: 'navy',   label: 'Navy',   color: '#101F55' },
  { id: 'green',  label: 'Green',  color: '#55B65D' },
  { id: 'orange', label: 'Orange', color: '#FF851B' },
  { id: 'pink',   label: 'Pink',   color: '#E44785' },
  { id: 'teal',   label: 'Teal',   color: '#0C9A8B' },
  { id: 'red',    label: 'Red',    color: '#D94A4A' },
  { id: 'gold',   label: 'Gold',   color: '#FFD700' },
];

var I18N = {
  en: {
    language: 'Language',
    colors: 'Colors (color-blind friendly)',
    switchToDark: 'Switch to dark mode',
    switchToLight: 'Switch to light mode',
    navHome: 'Home',
    navAssignment: 'Assignment',
    navCapture: 'Capture work',
    navReview: 'Review',
    langChanged: 'Language changed to ',
    themeChanged: 'Theme changed to ',
    darkEnabled: 'Dark mode enabled',
    lightEnabled: 'Light mode enabled',
    heroTitle: 'Grade student work, keep teachers in control.',
    heroStart: 'Start grading',
  },
  my: {
    language: '\u1019\u103C\u1014\u103A\u1019\u102C',
    colors: '\u0e44\u0e17\u0e22 (\u0e04\u0e25\u0e34\u0e2d\u0e19\u0e40\u0e28\u0e30\u0e40\u0e24)',
    switchToDark: '\u0e44\u0e17\u0e23\u0e30\u0e17\u0e28\u0e34\u0e19\u0e40\u0e34\u0e2d\u0e04\u0e44\u0e1a\u0e30\u0e19\u0e30\u0e22\u0e40\u0e19\u0e30\u0e19\u0e40',
    switchToLight: '\u0e44\u0e17\u0e23\u0e30\u0e17\u0e28\u0e34\u0e19\u0e40\u0e34\u0e2d\u0e04\u0e44\u0e1a\u0e30\u0e19\u0e30\u0e22\u0e40\u0e19\u0e30\u0e19\u0e40',
    navHome: '\u0031\u0e21\u0e32\u0e23\u0e25\u0e35\u0e2b',
    navAssignment: '\u0e27\u0e35\u0e39\u0e40\u0e17\u0e2a\u0e30\u0e22\u0e40\u0e17\u0e2c\u0e2b',
    navCapture: '\u0e27\u0e32\u0e26\u0e2b\u0e2d\u0e08\u0e32',
    navReview: '\u0e04\u0e17\u0e19\u0e34\u0e19\u0e32\u0e23',
    langChanged: '\u1019\u103C\u1014\u103A\u1019\u102C \u0e17\u0e1a\u0e30\u0e35\u0e08\u0e39\u0e40\u0e17\u0e2a\u0e30\u0e35\u0e08\u0e5b\u0e40\u0e17\u0e2b',
    themeChanged: '\u1019\u103C\u1014\u103A\u1019\u102C \u0e17\u0e1a\u0e30\u0e35\u0e08\u0e54\u0e19\u0e30\u0e19\u0e30\u0e19\u0e40\u0e17\u0e2b',
    darkEnabled: '\u0e44\u0e1a\u0e30\u0e19\u0e40\u0e34\u0e2d\u0e04\u0e44\u0e1a\u0e30\u0e19\u0e30\u0e22\u0e40\u0e19\u0e30\u0e19\u0e40',
    lightEnabled: '\u0e44\u0e1a\u0e30\u0e19\u0e40\u0e34\u0e2d\u0e04\u0e44\u0e1a\u0e30\u0e19\u0e30\u0e22\u0e40\u0e19\u0e30\u0e19\u0e40',
    heroTitle: '\u0e44\u0e17\u0e23\u0e32\u0e21\u0e0b\u0e36\u0e25\u0e36\u0e2b\u0e27\u0e30\u0e35\u0e08\u0e44\u0e1a\u0e30\u0e19\u0e30\u0e22\u0e40\u0e2d\u0e07\u0e34\u0e19\u0e30\u0e19\u0e30\u0e19\u0e40',
    heroStart: '\u0e44\u0e17\u0e23\u0e32\u0e21\u0e0b\u0e36\u0e25\u0e36\u0e2b\u0e27\u0e30\u0e35\u0e08\u0e44\u0e1a\u0e30\u0e19\u0e30\u0e22\u0e40\u0e2d\u0e07\u0e34\u0e19\u0e30\u0e19\u0e30\u0e19\u0e40',
  },
  zh: {
    language: '语言',
    colors: '颜色（色盲友好）',
    switchToDark: '切换到深色模式',
    switchToLight: '切换到浅色模式',
    navHome: '首页',
    navAssignment: '作业设置',
    navCapture: '拍摄作业',
    navReview: '审核评分',
    langChanged: '语言已切换为 ',
    themeChanged: '主题颜色已切换为 ',
    darkEnabled: '已启用深色模式',
    lightEnabled: '已启用浅色模式',
    heroTitle: '批改学生作业，始终由教师掌控。',
    heroStart: '开始评分',
  },
  vi: {
    language: 'Ngôn ngữ',
    colors: 'Màu sắc (hỗ trợ mù màu)',
    switchToDark: 'Chuyển sang chế độ tối',
    switchToLight: 'Chuyển sang chế độ sáng',
    navHome: 'Trang chủ',
    navAssignment: 'Bài tập',
    navCapture: 'Chụp bài',
    navReview: 'Xem lại',
    langChanged: 'Đã đổi ngôn ngữ sang ',
    themeChanged: 'Đã đổi màu sang ',
    darkEnabled: 'Đã bật chế độ tối',
    lightEnabled: 'Đã bật chế độ sáng',
    heroTitle: 'Chấm bài học sinh, giáo viên luôn kiểm soát.',
    heroStart: 'Bắt đầu chấm điểm',
  },
  th: {
    language: 'ภาษา',
    colors: 'สี (เป็นมิตรกับผู้ตาบอดสี)',
    switchToDark: 'เปลี่ยนเป็นโหมดมืด',
    switchToLight: 'เปลี่ยนเป็นโหมดสว่าง',
    navHome: 'หน้าแรก',
    navAssignment: 'งานที่มอบหมาย',
    navCapture: 'ถ่ายภาพงาน',
    navReview: 'ตรวจทาน',
    langChanged: 'เปลี่ยนภาษาเป็น ',
    themeChanged: 'เปลี่ยนธีมสีเป็น ',
    darkEnabled: 'เปิดโหมดมืดแล้ว',
    lightEnabled: 'เปิดโหมดสว่างแล้ว',
    heroTitle: 'ตรวจงานนักเรียน โดยครูเป็นผู้ควบคุมทั้งหมด',
    heroStart: 'เริ่มให้คะแนน',
  },
  km: {
    language: 'ភាសា',
    colors: 'ពណ៌ (ងាយស្រួលសម្រាប់អ្នកពិការភ្នែកពណ៌)',
    switchToDark: 'ប្តូរទៅម៉ូដងងឹត',
    switchToLight: 'ប្តូរទៅម៉ូដភ្លឺ',
    navHome: 'ទំព័រដើម',
    navAssignment: 'កិច្ចការ',
    navCapture: 'ថតកិច្ចការ',
    navReview: 'ពិᓲន្តឡើងវិញ',
    langChanged: 'បានប្តូរភាសាᑕៅ ',
    themeChanged: 'បានប្តូរពណ៌ᑕៅ ',
    darkEnabled: 'បានបើកម៉ូដងងឹត',
    lightEnabled: 'បានបើកម៉ូដភ្លឺ',
  },
  id: {
    language: 'Bahasa',
    colors: 'Warna (ramah buta warna)',
    switchToDark: 'Beralih ke mode gelap',
    switchToLight: 'Beralih ke mode terang',
    navHome: 'Beranda',
    navAssignment: 'Tugas',
    navCapture: 'Ambil foto',
    navReview: 'Tinjau',
    langChanged: 'Bahasa diubah ke ',
    themeChanged: 'Warna diubah ke ',
    darkEnabled: 'Mode gelap diaktifkan',
    lightEnabled: 'Mode terang diaktifkan',
  },
  ja: {
    language: '言語',
    colors: '色（色覚に配慮）',
    switchToDark: 'ダークモードに切り替え',
    switchToLight: 'ライトモードに切り替え',
    navHome: 'ホーム',
    navAssignment: '課題',
    navCapture: '答案を撮影',
    navReview: '確認と採点',
    langChanged: '言語を切り替えました: ',
    themeChanged: 'カラーを変更しました: ',
    darkEnabled: 'ダークモードを有効にしました',
    lightEnabled: 'ライトモードを有効にしました',
  },
  lo: {
    language: 'ພາສາ',
    colors: 'ສີ (ເປັນມິດກັບຜູ້ຕາບອດສີ)',
    switchToDark: 'ປ່ຽນເປັນໂໝດມືດ',
    switchToLight: 'ປ່ຽນເປັນໂໝດສະຫວ່າງ',
    navHome: 'ໜ້າຫຼັກ',
    navAssignment: 'ວຽກບ້ານ',
    navCapture: 'ຖ່າຍຮູບວຽກ',
    navReview: 'ກວດຄືນ',
    langChanged: 'ປ່ຽນພາສາເປັນ ',
    themeChanged: 'ປ່ຽນສີເປັນ ',
  },
};

module.exports = {
  LANGS: LANGS,
  THEMES: THEMES,
  I18N: I18N,
  wireUiShell: wireUiShell,
}

// Browser init
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireUiShell);
  } else {
    wireUiShell();
  }
}