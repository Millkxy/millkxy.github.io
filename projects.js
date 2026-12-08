/*
  Project cards shown on the home page.
  To add a project: put its files in a new folder (e.g. my-project/index.html)
  and add one entry below. Cards appear in this order.

  url      — link to the project (folder with index.html, or a full https:// URL)
  preview  — "a4"  : live preview of an A4 portrait page
             "web" : live preview of a normal web page (16:10)
             "none": no preview, just text
  theme    — "light" or "dark" tile
  wide     — true = full-width tile
  kind     — "app" = show in the Apps section (with icon) instead of Work
  icon     — app icon image (square PNG), used when kind is "app"
*/
window.PROJECTS = [
  {
    url: "resume/",
    preview: "a4",
    theme: "light",
    wide: true,
    th: {
      eyebrow: "เรซูเม่",
      title: "วิศวกรโลหการ",
      desc: "เรซูเม่และเอกสารสมัครงานฉบับเต็ม — ต้องใส่รหัสผ่านเพื่อเปิดดู",
      open: "เปิด (ใส่รหัส)"
    },
    en: {
      eyebrow: "Résumé",
      title: "Metallurgical Engineer.",
      desc: "Full résumé and application documents — password required.",
      open: "Open (password)"
    }
  },
  {
    url: "tt-company-profile/",
    preview: "web",
    theme: "dark",
    th: {
      eyebrow: "Company Profile",
      title: "T.T. Tools and Parts",
      desc: "เว็บไซต์บริษัทเครื่องมือตัด พร้อมปุ่ม Export โบรชัวร์ A4 เป็น PDF",
      open: "เปิดดู"
    },
    en: {
      eyebrow: "Company Profile",
      title: "T.T. Tools and Parts",
      desc: "A cutting-tool company website with a one-click A4 brochure PDF export.",
      open: "Open"
    }
  },
  {
    kind: "app",              // แสดงในหมวด "แอป" (ไม่ใช่ "ผลงาน")
    icon: "weight-plan/icon-192.png",
    url: "weight-plan/",
    preview: "web",
    theme: "light",
    th: {
      eyebrow: "เว็บแอป · ใช้บนมือถือได้",
      title: "แผนลดน้ำหนัก 3 เดือน",
      desc: "เมนู 1,000+ แบบ นับแคล ตารางออกกำลังกาย ฟอร์มมิชชั่นปริ้นได้ ใช้ได้ 2 คน — กด \"เพิ่มไปยังหน้าจอโฮม\" เพื่อใช้เป็นแอป",
      open: "เปิดแอป"
    },
    en: {
      eyebrow: "Web app · mobile ready",
      title: "3-Month Weight Plan",
      desc: "1,000+ Thai menus, calorie counter, workouts and printable daily missions for two people. Add it to your home screen.",
      open: "Open app"
    }
  }
];
