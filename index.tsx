import React, { useState, useEffect, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { GoogleGenAI } from "@google/genai";

// --- Configuration & Data ---

// Refined Morandi Palette - Warmer & Softer
const MORANDI_PALETTE = {
  bg: "#F2F0EB",          // Deep Warm Beige for main background
  sidebar: "#EBE9E4",     // Slightly darker warm grey/beige for sidebar
  header: "#F2F0EB",      // Matching main bg
  card: "#FDFBF7",        // Cream/Off-white (NOT pure white) for cards
  modal: "#FDFBF7",       // Cream for modal
  textPrimary: "#5E5C5C", // Softer dark grey
  textSecondary: "#9A9694", // Warm grey
  accent1: "#748E95",     // Muted Teal (Primary)
  accent2: "#B09E99",     // Muted Rose (Secondary)
  accent3: "#9BA69C",     // Sage Green (Success)
  accent4: "#A3B1C2",     // Serenity Blue (Info)
  accent5: "#D6A39F",     // Soft Red (Warning)
  accent6: "#Cacaca",     // Neutral Grey (Disabled)
  border: "#E0DCD8",      // Soft border
  hover: "#EAE7E2",       // Hover state
  sectionBg: "#F5F4F0"    // Slightly darker than card for inner sections
};

const STATUS_CONFIG = {
  selected: { label: "已選", color: MORANDI_PALETTE.accent3, textColor: "#fff" },
  considering: { label: "考慮", color: MORANDI_PALETTE.accent4, textColor: "#fff" },
  conflict: { label: "衝堂", color: MORANDI_PALETTE.accent5, textColor: "#fff" },
  rejected: { label: "不選", color: MORANDI_PALETTE.accent6, textColor: "#fff" },
};

// --- Data Definitions ---

const COLLEGES = [
  {
    name: "文學院",
    departments: [
      "文學院學士班", "文學院碩士班", "中文系", "中文所", "外文系", "外文所",
      "歷史系", "歷史所", "哲學系", "哲學所", "語言所", "語言所語言學組",
      "語言所華語教學研究組", "華語中心", "英語教學所", "台文創應所"
    ]
  },
  {
    name: "理學院",
    departments: [
      "理學院學士班", "理學院碩士班", "數學系", "應數所", "地震所",
      "地環系地震學暨地球與環境科學博士", "物理系", "物理所", "統科所",
      "地環系", "地環所", "數學所", "分子生物所", "生醫系", "生醫所",
      "化暨生化系", "化暨生化所", "跨領域科學國際博士學位學程"
    ]
  },
  {
    name: "社會科學院",
    departments: [
      "社會科學院學士班", "社會科學院碩士班", "社福系", "社福所", "心理系",
      "心理所", "勞工系", "勞工所", "政治系", "政治所", "傳播系", "電傳所",
      "戰略所", "臨床心理所", "認知科學博士學位學程"
    ]
  },
  {
    name: "工學院",
    departments: [
      "工學院學士班", "工學院碩士班", "資工系", "資工所", "電機系", "電機所",
      "機械系", "機械所", "機械工程國際學士學位學程", "化工系", "化工所",
      "通訊系", "通訊所", "光機電所", "前瞻工程全英語碩/博士學位學程",
      "前瞻製造系統博士學位學程", "環境智能博士學位學程", "國際智慧製造碩士專班"
    ]
  },
  {
    name: "管理學院",
    departments: [
      "管理學院學士班", "管理學院碩士班", "經濟學系", "國經所", "財金系",
      "財金所", "企管系", "企管所", "會資系", "會資所", "資管系", "資管所",
      "國際財管碩士學位學程", "金融科技碩士學位學程", "行銷與數位分析碩士班",
      "醫療資訊管理所"
    ]
  },
  {
    name: "法學院",
    departments: [
      "法學院學士班", "法學院碩士班", "法律系", "法律所", "法學組", "法制組",
      "財法系", "財法所"
    ]
  },
  {
    name: "教育學院",
    departments: [
      "教育學院學士班", "教育學院碩士班", "成教系", "成教所", "教育所",
      "犯防系", "犯防所", "師培中心", "休閒教育所", "運競系", "課研所",
      "教育領導碩士學位學程", "教育領導博士學位學程", "高齡教育所"
    ]
  },
  {
    name: "其他",
    departments: [
      "紫荊不分系學士學位學程", "體育中心", "通識中心", "軍訓", "語言中心"
    ]
  },
  {
    name: "跨領域學程",
    departments: [
      "傳播在地實踐微學程", "大數據與資料科學學程", "大數據經濟分析學分學程",
      "淨零排放微學程", "應用英外語學程", "世代永續與智慧科技微學程", "管理經濟學程",
      "功能性基因體學程", "資通安全學程(1091起停辦)", "「戲劇‧創意‧想像」學分學程",
      "軟體工程學程", "人工智慧暨醫療管理與法律學分學程", "國際菁英學分學程",
      "數理經濟學程(1131起停辦)", "國際政治經濟學程", "財務經濟學程",
      "運動心理科學碩士學分學程", "本土語言與文化實踐學分學程",
      "原住民族文化資產與創意應用學分學程", "環境生物技術學程", "人工智慧跨領域微學程",
      "司法心理碩士學分學程", "藝術文物學程", "「科技、傳播與社會」碩士學分學程",
      "認知科學諮商應用碩士級學分學程", "電子商務學程", "全球治理學分學程",
      "司法心理學士學分學程", "程式設計學程", "前瞻高齡跨域創新學分學程",
      "長者人權門診跨域學分學程", "奈米科技學程(1091起停辦)", "理學院跨領域競賽微學程",
      "華語文教學學程", "循環科技與永續發展學分學程", "創意創新創造創業學分學程",
      "藝術微學程", "人工智慧與電腦審計學程", "公部門管理學分學程",
      "青銀共創跨域學分學程", "認知科學學程(1091起停辦)", "人力資源與組織心理學分學程",
      "全球領導及永續發展跨領域全英語學分學程", "組織工程學程", "民意調查與行銷學分學程",
      "自然科學與材料生物科技全英文學分學程", "數位科技跨領域微學程", "金融科技學分學程",
      "運動心理科學學士學分學程", "精算經濟學分學程", "司法與高齡者社會工作學士學分學程",
      "東協與南亞法制學分學程", "財經法律國際商務法全英語學分學程",
      "人力資源與組織心理碩士學分學程", "社會正義學分學程"
    ]
  },
];

const COURSE_KEYWORDS: Record<string, string[]> = {
  '中文': ['國學導讀', '文學批評', '書法美學', '現代詩選', '中國思想史', '聲韻學', '詞曲選'],
  '外文': ['西洋文學概論', '語言學導論', '英文寫作', '莎士比亞', '翻譯實務', '第二外語'],
  '歷史': ['台灣史', '世界文明史', '中國斷代史', '史學方法', '口述歷史', '公眾歷史'],
  '哲學': ['邏輯學', '倫理學', '形上學', '知識論', '政治哲學', '當代歐陸哲學'],
  '語言': ['語音學', '句法學', '社會語言學', '心理語言學', '語言習得', '語用學'],
  '數學': ['微積分', '線性代數', '機率論', '數理統計', '拓樸學', '離散數學'],
  '地震': ['地震學原理', '震源機制', '板塊構造', '地球物理探勘', '地震防災工程', '強地動觀測'],
  '地環': ['普通地質學', '環境化學', '水文學', '礦物學', '構造地質學', '環境影響評估'],
  '物理': ['普通物理', '電磁學', '量子力學', '熱力學', '光學', '固態物理'],
  '生醫': ['普通生物學', '細胞生物學', '遺傳學', '生物化學', '免疫學', '人體生理學'],
  '化': ['普通化學', '有機化學', '分析化學', '物理化學', '儀器分析', '高分子化學'],
  '社福': ['社會福利概論', '社會工作方法', '社會政策', '人類行為與社會環境', '非營利組織管理'],
  '心理': ['普通心理學', '發展心理學', '社會心理學', '認知心理學', '性格心理學', '變態心理學'],
  '勞工': ['勞動經濟學', '勞資關係', '勞動法規', '人力資源管理', '就業安全', '勞動社會學'],
  '政治': ['政治學', '比較政府', '國際關係', '公共行政', '政治思想', '選舉研究'],
  '傳播': ['傳播理論', '新聞採寫', '影音製作', '公關策略', '媒體素養', '數位行銷'],
  '戰略': ['國際戰略', '國家安全', '地緣政治', '軍事史', '危機管理', '戰略賽局'],
  '資工': ['計算機概論', '資料結構', '演算法', '作業系統', '計算機組織', '人工智慧'],
  '電機': ['電路學', '電子學', '電磁學', '信號與系統', '控制工程', '電力系統'],
  '機械': ['工程圖學', '靜力學', '動力學', '材料力學', '流體力學', '熱傳學'],
  '通訊': ['通訊原理', '機率與隨機程序', '數位訊號處理', '無線通訊', '光纖通訊', '編碼理論'],
  '經濟': ['個體經濟學', '總體經濟學', '計量經濟學', '貨幣銀行學', '財政學', '國際貿易'],
  '財金': ['財務管理', '投資學', '金融市場', '期貨與選擇權', '公司治理', '金融機構管理'],
  '企管': ['管理學', '行銷管理', '生產與作業管理', '組織行為', '策略管理', '財務會計'],
  '法律': ['憲法', '民法總則', '刑法總則', '行政法', '民事訴訟法', '刑事訴訟法'],
  '財法': ['公司法', '證券交易法', '票據法', '保險法', '智財法', '稅法'],
  '成教': ['成人教育導論', '高齡學習', '社區教育', '終身學習政策', '方案規劃', '人力資源發展'],
  '犯防': ['犯罪學', '監獄學', '刑事政策', '犯罪心理學', '少年犯罪', '矯治諮商'],
  '高齡': ['高齡社會議題', '老人心理學', '樂齡教育', '長照政策', '高齡產業', '代間教育'],
  '運競': ['運動生理學', '運動心理學', '運動生物力學', '體能訓練', '運動營養學', '運動教練法'],
  '體育': ['體育(一)', '體育(二)', '籃球', '排球', '羽球', '桌球', '網球', '瑜珈'],
  '通識': ['當代人權議題', '環境變遷與永續', '文學與電影', '台灣文化', '邏輯思考', '音樂賞析'],
  'default': ['專題討論', '書報討論', '研究方法', '獨立研究', '實習', '論文']
};

const PROFESSORS = ['林教授', '陳教授', '張教授', '李教授', '王教授', '吳教授', '劉教授', '蔡教授', '黃教授', '楊教授', 'Dr. Smith', '趙教授'];
const LOCATIONS = ['教學大樓 101', '教學大樓 203', '理學院 A101', '文學院 C205', '社科院 S103', '工學院 E302', '管理學院 M201', '圖資大樓 L01', '體育館', '活動中心'];
const PROGRAMS = ['人工智慧學程', '大數據學程', '軟體工程學程', '創新創業學程', '永續發展學程', '無'];

// --- Option Lists for Generator ---
const MATERIALS_OPTIONS = ["自編投影片(PPT)", "講義", "教科書", "教學程式/軟體", "自製教學影片", "其他"];
const METHODS_OPTIONS = ["課堂講授", "分組討論", "口頭報告", "問題導向學習(PBL)", "個案教學", "其他"];
const ASSESSMENT_OPTIONS = ["期中考", "期末考", "平時測驗", "課堂實作", "家庭作業", "期中報告", "期末報告", "專題報告", "評量尺規(Rubrics)", "其他"];


// --- Types ---
type CourseType = '必修' | '選修' | '通識';
type CourseStatus = 'none' | 'selected' | 'considering' | 'conflict' | 'rejected';
type ViewType = 'lookup' | 'plan';

interface Course {
  id: string;
  name: string;
  professor: string;
  credits: number;
  time: string;
  location: string;
  type: CourseType;
  description: string;
  syllabus: string; // 課程大綱 text
  teachingMaterials: string[]; // 教學教材 Array
  teachingMethods: string[]; // 教學方式 Array
  assessmentMethods: string[]; // 評量方式 Array
  tags: string[];
  prerequisites: string;
  restrictions: string;
  syllabusUrl: string;
  // New Fields
  targetGrade: string; // 開課年級
  capacity: number; // 限修人數
  supportedPrograms: string; // 支援學程
}

// --- Helper Functions ---
const getRandomSubset = (arr: string[], count: number) => {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count).sort();
};

const parseTime = (timeStr: string) => {
  const match = timeStr.match(/([一二三四五])\s+(\d+)-(\d+)/);
  if (!match) return null;
  return {
    day: match[1],
    start: parseInt(match[2]),
    end: parseInt(match[3])
  };
};

const formatCourseTime = (timeStr: string) => {
  const parsed = parseTime(timeStr);
  if (!parsed) return timeStr;

  const dayMap: Record<string, string> = {
    '一': '週一', '二': '週二', '三': '週三', '四': '週四', '五': '週五'
  };

  const startPeriod = CCU_PERIODS.find(p => p.id === parsed.start);
  const endPeriod = CCU_PERIODS.find(p => p.id === parsed.end);

  if (startPeriod && endPeriod) {
    return `${dayMap[parsed.day] || parsed.day} ${startPeriod.start} - ${endPeriod.end}`;
  }
  return timeStr;
};

// Check if syllabus download should be disabled (CSIE rule)
const isSyllabusDisabled = (courseId: string) => {
  return courseId.startsWith('資工系') || courseId.startsWith('資工所');
};

// --- Generators ---
const generateCourses = (dept: string): Course[] => {
  let keywords = COURSE_KEYWORDS['default'];
  
  for (const key in COURSE_KEYWORDS) {
    if (dept.includes(key)) {
      keywords = COURSE_KEYWORDS[key];
      break;
    }
  }

  const seed = dept.length;
  const numCourses = 8 + (seed % 4); // 8 to 11 courses
  const courses: Course[] = [];

  const days = ['一', '二', '三', '四', '五'];
  
  for (let i = 0; i < numCourses; i++) {
    const nameIdx = (seed + i) % keywords.length;
    const profIdx = (seed + i * 2) % PROFESSORS.length;
    const locIdx = (seed + i * 3) % LOCATIONS.length;
    const dayIdx = (seed + i) % 5;
    const startPeriod = 1 + (i % 8);
    const type: CourseType = i < 3 ? '必修' : '選修';
    
    const tags: string[] = [type];
    if (i % 3 === 0) tags.push("全英語");
    if (i % 4 === 0) tags.push("跨領域");
    
    // Generate Random Subsets
    const materials = getRandomSubset(MATERIALS_OPTIONS, 2 + (i % 3));
    const methods = getRandomSubset(METHODS_OPTIONS, 2 + (i % 2));
    const assessments = getRandomSubset(ASSESSMENT_OPTIONS, 3 + (i % 3));

    // New Fields Generation
    const grades = ['大一', '大二', '大三', '大四', '碩士班', '博士班'];
    const gradeIdx = (seed + i) % 5; // Mostly undergrad
    const capacity = 30 + ((seed * i) % 50); // 30-80
    const programIdx = (seed + i * 4) % PROGRAMS.length;

    courses.push({
      id: `${dept}-${i+1}`,
      name: keywords[nameIdx] + (i >= keywords.length ? ' (進階)' : ''),
      professor: PROFESSORS[profIdx],
      credits: (i % 2) === 0 ? 3 : 2,
      time: `${days[dayIdx]} ${startPeriod}-${startPeriod + (i % 2) + 1}`,
      location: LOCATIONS[locIdx],
      type: type,
      description: `本課程旨在深入探討${keywords[nameIdx]}的核心概念與實際應用，培養學生具備獨立思考與解決問題的能力。課程內容涵蓋理論基礎、實務案例分析及最新的學術發展趨勢。適合對此領域有興趣之學生修習。`,
      syllabus: '本課程暫無詳細週次大綱，請點選下方連結下載完整檔案。',
      teachingMaterials: materials,
      teachingMethods: methods,
      assessmentMethods: assessments,
      tags: tags,
      prerequisites: i % 5 === 0 ? keywords[nameIdx] + "(一)" : "無",
      restrictions: i % 3 === 0 ? "限本系生" : "無",
      syllabusUrl: "#",
      targetGrade: grades[gradeIdx],
      capacity: capacity,
      supportedPrograms: i % 3 === 0 ? PROGRAMS[programIdx] : "無"
    });
  }
  
  return courses;
};

// --- Components ---

const Sidebar = ({ selectedDept, onSelect, currentView }: { selectedDept: string, onSelect: (dept: string) => void, currentView: ViewType }) => {
  const [expandedCollege, setExpandedCollege] = useState<string | null>("文學院");

  const toggleCollege = (college: string) => {
    setExpandedCollege(expandedCollege === college ? null : college);
  };

  return (
    <aside className="w-72 min-h-screen flex flex-col bg-[#EBE9E4] border-r border-[#DCD8D2] flex-shrink-0 relative z-20 transition-colors duration-300">
      {/* Brand Header */}
      <div className="px-8 py-10 flex flex-col items-start justify-center">
        <h1 className="text-2xl font-bold text-[#5E5C5C] tracking-wider font-sans">查課系統</h1>
      </div>

      <div className="px-8 pb-2 text-xs font-bold text-[#9A9694] uppercase tracking-wider">學院系所</div>
      
      {/* Navigation List */}
      <nav className="flex-1 px-6 pb-6 space-y-4">
        {COLLEGES.map((college) => (
          <div key={college.name} className="group">
            {/* Category Header */}
            <button
              onClick={() => toggleCollege(college.name)}
              className={`flex items-center justify-between w-full px-4 py-2 text-sm font-medium transition-colors rounded-lg group-hover:text-[#5E5C5C] ${
                expandedCollege === college.name ? 'text-[#5E5C5C]' : 'text-[#9A9694]'
              }`}
            >
              <span className="tracking-wide">{college.name}</span>
              <svg
                className={`w-3.5 h-3.5 transition-transform duration-300 ${
                  expandedCollege === college.name ? 'rotate-180 text-[#748E95]' : 'text-[#DCD8D2]'
                }`}
                fill="none" viewBox="0 0 24 24" stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {/* Sub-menu (Departments) */}
            <div 
              className={`overflow-hidden transition-all duration-500 ease-in-out ${
                expandedCollege === college.name ? 'max-h-[1000px] opacity-100 mt-1' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="pl-4 space-y-1">
                {college.departments.map((dept) => (
                  <button
                    key={dept}
                    onClick={() => onSelect(dept)}
                    className={`block w-full text-left py-2.5 px-5 text-sm rounded-full transition-all duration-300 ease-out relative overflow-hidden ${
                      selectedDept === dept && currentView === 'lookup'
                        ? 'bg-[#B09E99] text-white shadow-md font-medium translate-x-1' 
                        : 'text-[#9A9694] hover:text-[#5E5C5C] hover:bg-[#DCD8D2]/50'
                    }`}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </nav>
      
      {/* Footer */}
      <div className="p-6 border-t border-[#DCD8D2] text-[10px] text-[#B0B0B0] text-center tracking-wider uppercase">
        © 2026 University System
      </div>
    </aside>
  );
};

// CCU Specific Timetable Configuration
const CCU_PERIODS = [
  { id: 1, label: '1', start: '07:10', end: '08:00' },
  { id: 2, label: '2', start: '08:10', end: '09:00' },
  { id: 3, label: '3', start: '09:10', end: '10:00' },
  { id: 4, label: '4', start: '10:10', end: '11:00' },
  { id: 5, label: '5', start: '11:10', end: '12:00' },
  { id: 6, label: '6', start: '12:10', end: '13:00' },
  { id: 7, label: '7', start: '13:10', end: '14:00' },
  { id: 8, label: '8', start: '14:10', end: '15:00' },
  { id: 9, label: '9', start: '15:10', end: '16:00' },
  { id: 10, label: '10', start: '16:10', end: '17:00' },
  { id: 11, label: '11', start: '17:10', end: '18:00' },
  { id: 12, label: '12', start: '18:10', end: '19:00' },
  { id: 13, label: '13', start: '19:10', end: '20:00' },
  { id: 14, label: '14', start: '20:10', end: '21:00' },
  { id: 15, label: '15', start: '21:10', end: '22:00' },
];

const Timetable = ({ myCourses, courseStatuses, selectedDept }: { myCourses: Course[], courseStatuses: Record<string, CourseStatus>, selectedDept: string }) => {
  const days = ['一', '二', '三', '四', '五'];

  // Helper to find course at specific slot
  const getCourseAtSlot = (day: string, period: number) => {
    return myCourses.find(c => {
      // Only show Selected courses in the main grid to avoid clutter, 
      // or show both but visually distinct. Let's show selected only for grid clarity as requested by "Timetable".
      if (courseStatuses[c.id] !== 'selected') return false; 

      const parsed = parseTime(c.time);
      if (!parsed) return false;
      return parsed.day === day && period >= parsed.start && period <= parsed.end;
    });
  };

  // Conflict Detection Logic
  const conflictingCourseIds = useMemo(() => {
    const ids = new Set<string>();
    const activeCourses = myCourses.filter(c => 
      courseStatuses[c.id] === 'selected' || courseStatuses[c.id] === 'considering'
    );

    for (let i = 0; i < activeCourses.length; i++) {
      for (let j = i + 1; j < activeCourses.length; j++) {
        const c1 = activeCourses[i];
        const c2 = activeCourses[j];
        const t1 = parseTime(c1.time);
        const t2 = parseTime(c2.time);

        if (t1 && t2 && t1.day === t2.day) {
          // Check for overlap
          if (Math.max(t1.start, t2.start) <= Math.min(t1.end, t2.end)) {
            ids.add(c1.id);
            ids.add(c2.id);
          }
        }
      }
    }
    return ids;
  }, [myCourses, courseStatuses]);

  // Grouping Logic
  const conflictCourses = myCourses.filter(c => conflictingCourseIds.has(c.id));
  
  // Filter out conflicts from selected/considering to avoid duplication in display
  const selectedCourses = myCourses.filter(c => courseStatuses[c.id] === 'selected' && !conflictingCourseIds.has(c.id));
  const consideringCourses = myCourses.filter(c => courseStatuses[c.id] === 'considering' && !conflictingCourseIds.has(c.id));
  
  // Tag Groups (e.g. General Education)
  const generalEdCourses = myCourses.filter(c => c.type === '通識');

  const selectedCredits = selectedCourses.reduce((sum, c) => sum + c.credits, 0);
  const consideringCredits = consideringCourses.reduce((sum, c) => sum + c.credits, 0);
  const conflictCredits = conflictCourses.reduce((sum, c) => sum + c.credits, 0);

  return (
    <div className="flex flex-col lg:flex-row h-full">
      
      {/* 1. Main Timetable Grid (Left/Top) */}
      <div className="flex-1 p-4 md:p-8 flex flex-col min-w-0">
        <h2 className="text-2xl font-bold text-[#5E5C5C] mb-4 flex items-center gap-3">
          <span>我的課表</span>
          <span className="text-sm font-normal text-[#9A9694] bg-[#EAE7E2] px-3 py-1 rounded-full">{selectedCredits + conflictCredits} 學分</span>
        </h2>
        
        <div className="bg-[#FDFBF7] rounded-3xl shadow-sm border border-[#E0DCD8] flex-1 flex flex-col relative">
          {/* Header Row */}
          <div className="grid grid-cols-6 border-b border-[#E0DCD8] bg-[#F5F4F0] flex-shrink-0">
            <div className="p-3 text-center text-[10px] md:text-xs font-bold text-[#9A9694] uppercase tracking-wider border-r border-[#E0DCD8]">
              節次
            </div>
            {days.map(day => (
              <div key={day} className="p-3 text-center text-sm font-bold text-[#5E5C5C] border-r border-[#E0DCD8] last:border-r-0">
                {day}
              </div>
            ))}
          </div>

          {/* Grid Body */}
          <div className="flex-1">
            {CCU_PERIODS.map(period => (
              <div key={period.id} className="grid grid-cols-6 border-b border-[#E0DCD8] last:border-b-0 min-h-[70px]">
                {/* Period Label */}
                <div className="flex flex-col items-center justify-center p-1 border-r border-[#E0DCD8] bg-[#F5F4F0]/50 text-[#9A9694]">
                  <span className="text-base font-bold leading-none mb-0.5">{period.label}</span>
                  <span className="text-[9px] font-medium opacity-80 whitespace-nowrap">{period.start}</span>
                  <span className="text-[9px] font-medium opacity-80 whitespace-nowrap">{period.end}</span>
                </div>
                
                {/* Day Columns */}
                {days.map(day => {
                  const course = getCourseAtSlot(day, period.id);
                  // Highlight Logic: Check if course matches selected department
                  const isHighlight = course && course.id.startsWith(selectedDept);
                  const isConflict = course && conflictingCourseIds.has(course.id);
                  
                  // Style logic
                  let bgClass = "bg-[#EAE7E2]";
                  let borderClass = "border-[#748E95]";
                  
                  if (isConflict) {
                     bgClass = "bg-[#D6A39F]/20";
                     borderClass = "border-[#D6A39F]";
                  }

                  const opacityClass = course 
                    ? (isHighlight 
                        ? 'opacity-100 scale-100 grayscale-0' 
                        : 'opacity-30 grayscale scale-[0.96]') 
                    : '';

                  return (
                    <div key={`${day}-${period.id}`} className="p-1 border-r border-[#E0DCD8] last:border-r-0 relative group">
                      {course && (
                         <div className={`w-full h-full ${bgClass} rounded-lg p-1.5 flex flex-col justify-center border-l-4 ${borderClass} hover:bg-[#DCD8D2] transition-all duration-500 ease-in-out cursor-pointer shadow-sm relative group/cell ${opacityClass}`}>
                           <div className={`text-[10px] md:text-xs font-bold line-clamp-1 ${isConflict ? 'text-[#D6A39F]' : 'text-[#5E5C5C]'}`}>
                               {isConflict && "⚠️ "}{course.name}
                           </div>
                           <div className="text-[9px] text-[#9A9694] mt-0.5 line-clamp-1">{course.location}</div>
                           
                           {/* Direct Download Button */}
                           {!isSyllabusDisabled(course.id) && (
                            <button 
                              onClick={(e) => { e.stopPropagation(); window.open(course.syllabusUrl, '_blank'); }}
                              className="absolute bottom-1 right-1 p-1 rounded-full bg-white text-[#748E95] shadow-sm opacity-0 group-hover/cell:opacity-100 transition-opacity hover:bg-[#748E95] hover:text-white transform scale-90 hover:scale-100"
                              title="下載大綱"
                            >
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                            </button>
                           )}
                         </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Summary Panel (Right/Bottom) */}
      <div className="w-full lg:w-80 bg-[#F5F4F0] border-t lg:border-t-0 lg:border-l border-[#DCD8D2] flex flex-col flex-shrink-0">
         <div className="p-6 border-b border-[#E0DCD8]">
             <h3 className="text-lg font-bold text-[#5E5C5C] uppercase tracking-wider">課程清單</h3>
         </div>
         
         <div className="flex-1 p-6 space-y-8 overflow-y-auto">
             
             {/* Group: Conflicts */}
             {conflictCourses.length > 0 && (
                <section>
                    <div className="flex items-center justify-between mb-3">
                        <h4 className="flex items-center gap-2 text-sm font-bold text-[#D6A39F]">
                        <span className="w-2 h-2 rounded-full bg-[#D6A39F]"></span>
                        時間衝突 (Time Conflict)
                        </h4>
                        <span className="text-xs font-medium text-white bg-[#D6A39F] px-2 py-0.5 rounded animate-pulse">請檢查</span>
                    </div>
                    <div className="space-y-2">
                        {conflictCourses.map(c => (
                        <div key={c.id} className="bg-[#FFF5F5] p-3 rounded-xl border-2 border-[#D6A39F] shadow-sm flex flex-col gap-1 hover-lift">
                            <div className="flex justify-between items-start">
                                <span className="text-sm font-bold text-[#D6A39F] line-clamp-1">⚠️ {c.name}</span>
                                <span className="text-[10px] text-[#9A9694] bg-white px-1.5 py-0.5 rounded">{c.credits}學分</span>
                            </div>
                            <div className="text-[10px] text-[#5E5C5C] flex flex-col gap-0.5 mt-1 font-medium">
                                <span className="truncate">{c.professor}</span>
                                <span className="text-[#D6A39F]">{formatCourseTime(c.time)}</span>
                            </div>
                        </div>
                        ))}
                    </div>
                </section>
             )}

             {/* Group: Primary Choice (Selected) */}
             <section>
                 <div className="flex items-center justify-between mb-3">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-[#748E95]">
                       <span className="w-2 h-2 rounded-full bg-[#748E95]"></span>
                       已選 (Primary Choice)
                    </h4>
                    <span className="text-xs font-medium text-[#9A9694] bg-[#EAE7E2] px-2 py-0.5 rounded">{selectedCredits} 學分</span>
                 </div>
                 {selectedCourses.length > 0 ? (
                   <div className="space-y-2">
                     {selectedCourses.map(c => (
                       <div key={c.id} className="bg-white p-3 rounded-xl border border-[#E0DCD8] shadow-sm flex flex-col gap-1 hover-lift">
                          <div className="flex justify-between items-start">
                             <span className="text-sm font-bold text-[#5E5C5C] line-clamp-1">{c.name}</span>
                             <span className="text-[10px] text-[#9A9694] bg-[#F5F4F0] px-1.5 py-0.5 rounded">{c.credits}學分</span>
                          </div>
                          <div className="text-[10px] text-[#9A9694] flex flex-col gap-0.5 mt-1">
                             <span className="truncate">{c.professor}</span>
                             <span className="text-[#5E5C5C] font-medium">{formatCourseTime(c.time)}</span>
                          </div>
                       </div>
                     ))}
                   </div>
                 ) : (
                   <div className="text-xs text-[#B0B0B0] text-center py-4 border border-dashed border-[#DCD8D2] rounded-xl">尚無已選課程</div>
                 )}
             </section>

             {/* Group: Backup (Considering) */}
             <section>
                 <div className="flex items-center justify-between mb-3">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-[#A3B1C2]">
                       <span className="w-2 h-2 rounded-full bg-[#A3B1C2]"></span>
                       考慮 (Backup)
                    </h4>
                    <span className="text-xs font-medium text-[#9A9694] bg-[#EAE7E2] px-2 py-0.5 rounded">{consideringCredits} 學分</span>
                 </div>
                 {consideringCourses.length > 0 ? (
                   <div className="space-y-2">
                     {consideringCourses.map(c => (
                       <div key={c.id} className="bg-white p-3 rounded-xl border border-[#E0DCD8] shadow-sm flex flex-col gap-1 opacity-80 hover:opacity-100 transition-opacity hover-lift">
                          <div className="flex justify-between items-start">
                             <span className="text-sm font-bold text-[#5E5C5C] line-clamp-1">{c.name}</span>
                             <span className="text-[10px] text-[#9A9694] bg-[#F5F4F0] px-1.5 py-0.5 rounded">{c.credits}學分</span>
                          </div>
                          <div className="text-[10px] text-[#9A9694] flex flex-col gap-0.5 mt-1">
                             <span className="truncate">{c.professor}</span>
                             <span className="text-[#5E5C5C] font-medium">{formatCourseTime(c.time)}</span>
                          </div>
                       </div>
                     ))}
                   </div>
                 ) : (
                   <div className="text-xs text-[#B0B0B0] text-center py-4 border border-dashed border-[#DCD8D2] rounded-xl">尚無考慮課程</div>
                 )}
             </section>

             {/* Group: General Education (Tag based) */}
             {generalEdCourses.length > 0 && (
                <section>
                    <div className="flex items-center justify-between mb-3">
                        <h4 className="flex items-center gap-2 text-sm font-bold text-[#B09E99]">
                        <span className="w-2 h-2 rounded-full bg-[#B09E99]"></span>
                        通識
                        </h4>
                        <span className="text-xs font-medium text-[#9A9694] bg-[#EAE7E2] px-2 py-0.5 rounded">
                            {generalEdCourses.filter(c => courseStatuses[c.id] === 'selected').length} 門已選
                        </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {generalEdCourses.map(c => (
                            <span key={c.id} className={`text-[10px] px-2 py-1 rounded border ${courseStatuses[c.id] === 'selected' ? 'bg-[#B09E99] text-white border-[#B09E99]' : 'bg-white text-[#9A9694] border-[#DCD8D2]'}`}>
                                {c.name}
                            </span>
                        ))}
                    </div>
                </section>
             )}

         </div>
      </div>
    </div>
  );
};

const CourseModal = ({ course, isOpen, onClose, status, onStatusChange }: { course: Course | null, isOpen: boolean, onClose: () => void, status: CourseStatus, onStatusChange: (s: CourseStatus) => void }) => {
  if (!course || !isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#5E5C5C]/20 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="relative bg-[#FDFBF7] rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden transform transition-all scale-100 flex flex-col border border-[#E0DCD8]">
        
        {/* Header Layout */}
        <div className="bg-[#FDFBF7] px-8 py-6 border-b border-[#E0DCD8] z-10 shrink-0">
          <div className="flex justify-between items-start mb-4">
             <div>
                <h2 className="text-3xl font-bold text-[#5E5C5C] mb-1">{course.name}</h2>
                <div className="flex items-center gap-3 text-sm text-[#9A9694]">
                   <span className="font-medium text-[#748E95] tracking-wide">{course.id}</span>
                   <span className="w-1 h-1 rounded-full bg-[#DCD8D2]"></span>
                   <span className="text-[#5E5C5C] font-medium">{course.professor}</span>
                   <span className="w-1 h-1 rounded-full bg-[#DCD8D2]"></span>
                   <span className="bg-[#EAE7E2] px-2 py-0.5 rounded text-xs text-[#5E5C5C]">{course.credits} 學分</span>
                </div>
             </div>
             <button onClick={onClose} className="p-2 rounded-full hover:bg-[#EAE7E2] text-[#9A9694] transition-colors -mr-2 -mt-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
             </button>
          </div>

          <div className="mt-4 md:mt-2 bg-[#F5F4F0] md:bg-transparent rounded-xl p-4 md:p-0">
             <div className="grid grid-cols-2 md:flex md:flex-wrap md:justify-end md:gap-x-8 md:gap-y-2 text-sm text-[#5E5C5C]">
                <div className="flex flex-col md:items-end">
                   <span className="text-[10px] text-[#9A9694] uppercase tracking-wider mb-0.5">開課年級</span>
                   <span className="font-medium">{course.targetGrade}</span>
                </div>
                <div className="flex flex-col md:items-end">
                   <span className="text-[10px] text-[#9A9694] uppercase tracking-wider mb-0.5">時間地點</span>
                   <span className="font-medium">{course.time} {course.location}</span>
                </div>
                <div className="flex flex-col md:items-end">
                   <span className="text-[10px] text-[#9A9694] uppercase tracking-wider mb-0.5">先修條件</span>
                   <span className="font-medium text-[#D6A39F]">{course.prerequisites}</span>
                </div>
                <div className="flex flex-col md:items-end">
                   <span className="text-[10px] text-[#9A9694] uppercase tracking-wider mb-0.5">擋修/限制</span>
                   <span className="font-medium">{course.restrictions}</span>
                </div>
                <div className="flex flex-col md:items-end">
                   <span className="text-[10px] text-[#9A9694] uppercase tracking-wider mb-0.5">限修人數</span>
                   <span className="font-medium">{course.capacity} 人</span>
                </div>
                <div className="col-span-2 md:col-span-auto flex flex-col md:items-end mt-2 md:mt-0">
                   <span className="text-[10px] text-[#9A9694] uppercase tracking-wider mb-0.5">支援學程</span>
                   <span className="font-medium break-all">{course.supportedPrograms}</span>
                </div>
             </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-8 space-y-8 flex-1 overflow-y-auto custom-scrollbar bg-[#FDFBF7]">
          
          {/* I. Course Description */}
          <section>
             <h3 className="flex items-center gap-2 text-sm font-bold text-[#748E95] uppercase tracking-wider mb-3">
               <span className="w-1.5 h-1.5 rounded-full bg-[#748E95]"></span>
               課程概述
             </h3>
             <p className="text-sm text-[#5E5C5C] leading-relaxed bg-[#F5F4F0] p-5 rounded-2xl border border-[#E0DCD8]/50">
               {course.description}
             </p>
          </section>

          {/* II. Syllabus */}
          {!isSyllabusDisabled(course.id) && (
            <section>
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#748E95] uppercase tracking-wider mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#748E95]"></span>
                課程大綱
              </h3>
                <a 
                  href={course.syllabusUrl} 
                  className="flex items-center justify-center w-full sm:w-auto px-6 py-3 rounded-2xl bg-white border border-[#DCD8D2] text-[#748E95] hover:bg-[#748E95] hover:text-white transition-colors text-sm font-medium gap-2 shadow-sm"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  下載課程大綱 PDF
                </a>
            </section>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* III. Teaching Materials */}
            <section>
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#748E95] uppercase tracking-wider mb-3">
                 <span className="w-1.5 h-1.5 rounded-full bg-[#748E95]"></span>
                 教學教材
              </h3>
              <div className="flex flex-wrap gap-2">
                {course.teachingMaterials.map((item, idx) => (
                  <span key={idx} className="px-3 py-1.5 rounded-lg bg-[#EAE7E2] text-[#5E5C5C] text-xs font-medium border border-[#DCD8D2]/50">
                    {item}
                  </span>
                ))}
                {course.teachingMaterials.length === 0 && <span className="text-xs text-[#9A9694]">無特定教材</span>}
              </div>
            </section>

            {/* IV. Teaching Methods */}
            <section>
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#748E95] uppercase tracking-wider mb-3">
                 <span className="w-1.5 h-1.5 rounded-full bg-[#748E95]"></span>
                 教學方式
              </h3>
              <div className="flex flex-wrap gap-2">
                {course.teachingMethods.map((item, idx) => (
                  <span key={idx} className="px-3 py-1.5 rounded-lg bg-[#EAE7E2] text-[#5E5C5C] text-xs font-medium border border-[#DCD8D2]/50">
                    {item}
                  </span>
                ))}
              </div>
            </section>
          </div>

          {/* V. Assessment Tools */}
          <section>
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#748E95] uppercase tracking-wider mb-3">
               <span className="w-1.5 h-1.5 rounded-full bg-[#748E95]"></span>
               評量方式
            </h3>
            <div className="flex flex-wrap gap-2">
              {course.assessmentMethods.map((item, idx) => (
                <span key={idx} className="px-3 py-1.5 rounded-lg bg-[#F5F4F0] text-[#B09E99] border border-[#D6A39F]/20 text-xs font-medium">
                  {item}
                </span>
              ))}
            </div>
          </section>
        </div>

        {/* Footer: Tags & Status */}
        <div className="bg-[#F2F0EB] px-8 py-4 border-t border-[#E0DCD8] shrink-0 flex flex-col md:flex-row items-center justify-between gap-4">
           <div className="flex flex-wrap gap-2 justify-center md:justify-start">
              {course.tags.map((tag, idx) => (
                 <span key={idx} className="px-2.5 py-1 text-[10px] tracking-wide rounded-full border border-[#DCD8D2] text-[#9A9694] bg-white/50">
                  #{tag}
                </span>
              ))}
           </div>

           <div className="bg-white p-1 rounded-2xl shadow-sm flex gap-1 border border-[#E0DCD8]">
              {(Object.keys(STATUS_CONFIG) as CourseStatus[]).map((s) => (
                <button
                  key={s}
                  onClick={() => onStatusChange(status === s ? 'none' : s)}
                  className={`px-4 py-2 rounded-xl text-xs font-medium transition-all duration-300 ${
                    status === s 
                      ? 'bg-[#5E5C5C] text-white shadow-md animate-pop ring-2 ring-offset-1 ring-offset-[#FDFBF7] ring-[#5E5C5C]' 
                      : 'text-[#9A9694] hover:bg-[#F5F4F0] hover:text-[#5E5C5C] hover:scale-105 active:scale-95'
                  }`}
                >
                  <span className={`inline-block w-1.5 h-1.5 rounded-full mr-2 ${status === s ? 'bg-white' : ''}`} style={{ backgroundColor: status === s ? '#fff' : STATUS_CONFIG[s].color }}></span>
                  {STATUS_CONFIG[s].label}
                </button>
              ))}
            </div>
        </div>

      </div>
    </div>
  );
};

// Updated CourseRow to show metadata in a compact horizontal row (desktop)
const CourseRow = ({ course, status, onClick }: { course: Course, status: CourseStatus, onClick: () => void }) => {
  const statusInfo = status !== 'none' ? STATUS_CONFIG[status] : null;

  return (
    <div 
      onClick={onClick}
      className="group bg-[#FDFBF7] rounded-2xl p-4 border border-[#E0DCD8] hover:border-[#B09E99] hover:shadow-lg transition-all duration-300 ease-out hover:-translate-y-1 cursor-pointer relative flex flex-col md:flex-row md:items-center gap-4 hover-lift"
    >
      {/* 1. Left Section: Status, Name, Prof, ID, Credits */}
      <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1.5">
              {statusInfo && (
                <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full text-white shadow-sm shrink-0 animate-scaleIn" style={{ backgroundColor: statusInfo.color }}>
                  {statusInfo.label.split(' ')[0]}
                </span>
              )}
              {/* Name */}
              <h3 className="text-lg font-bold text-[#5E5C5C] group-hover:text-[#748E95] transition-colors truncate">
                {course.name}
              </h3>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#9A9694]">
              {/* ID Pill */}
              <span className="px-2 py-0.5 font-medium tracking-wide rounded bg-[#EAE7E2] text-[#748E95]">
                  {course.id}
              </span>
              <span className="w-1 h-1 rounded-full bg-[#DCD8D2]"></span>
              <span className="font-medium">{course.professor}</span>
              <span className="w-1 h-1 rounded-full bg-[#DCD8D2]"></span>
              <span className="text-[#748E95] font-bold">{course.credits}學分</span>
          </div>
      </div>

      {/* 2. Right Section: Metadata Horizontal Layout (Compact) */}
      <div className="flex-none flex flex-wrap md:flex-nowrap items-center gap-y-2 gap-x-6 text-xs text-[#5E5C5C]">
          
          {/* Grade & Capacity */}
          <div className="w-24 shrink-0">
              <div className="text-[9px] text-[#B0B0B0] uppercase tracking-wider mb-0.5">年級 / 人數</div>
              <div className="font-medium text-[#9A9694]">{course.targetGrade} / <span className="text-[#5E5C5C]">{course.capacity}</span></div>
          </div>

          {/* Time & Location */}
          <div className="w-32 shrink-0">
              <div className="text-[9px] text-[#B0B0B0] uppercase tracking-wider mb-0.5">時間地點</div>
              <div className="font-medium truncate" title={`${course.time} ${course.location}`}>
                {course.time} <span className="text-[#9A9694]">{course.location}</span>
              </div>
          </div>

          {/* Prerequisites */}
          <div className="w-20 shrink-0 hidden md:block">
               <div className="text-[9px] text-[#B0B0B0] uppercase tracking-wider mb-0.5">先修</div>
               <div className="font-medium text-[#D6A39F] truncate" title={course.prerequisites}>
                 {course.prerequisites === '無' ? '-' : course.prerequisites}
               </div>
          </div>

          {/* Restrictions */}
          <div className="w-20 shrink-0 hidden lg:block">
               <div className="text-[9px] text-[#B0B0B0] uppercase tracking-wider mb-0.5">擋修</div>
               <div className="font-medium text-[#9A9694] truncate" title={course.restrictions}>
                 {course.restrictions === '無' ? '-' : course.restrictions}
               </div>
          </div>

          {/* Programs (Compact) */}
          <div className="w-28 shrink-0 hidden lg:block">
               <div className="text-[9px] text-[#B0B0B0] uppercase tracking-wider mb-0.5">學程</div>
               <div className="font-medium text-[#9A9694] truncate" title={course.supportedPrograms}>
                  {course.supportedPrograms === '無' ? '-' : course.supportedPrograms}
               </div>
          </div>

          {/* Download Action */}
          {!isSyllabusDisabled(course.id) ? (
            <button 
              onClick={(e) => { e.stopPropagation(); window.open(course.syllabusUrl, '_blank'); }}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-[#F5F4F0] text-[#B09E99] hover:bg-[#748E95] hover:text-white transition-all shadow-sm border border-[#E0DCD8] shrink-0 hover:scale-110 active:scale-90"
              title="下載大綱"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </button>
          ) : (
            // Placeholder for alignment
             <div className="w-8 h-8 shrink-0"></div>
          )}
      </div>

    </div>
  );
};

const App = () => {
  const [selectedDept, setSelectedDept] = useState("中文系");
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [courseStatuses, setCourseStatuses] = useState<Record<string, CourseStatus>>({});
  const [searchQuery, setSearchQuery] = useState("");
  
  // My Plan State
  const [myPlanCourses, setMyPlanCourses] = useState<Course[]>([]);
  const [currentView, setCurrentView] = useState<ViewType>('lookup'); // 'lookup' or 'plan'

  // Mobile drawer state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    setCourses(generateCourses(selectedDept));
    setSearchQuery(""); 
    setIsMobileMenuOpen(false); // Close mobile menu on selection
  }, [selectedDept]);

  // Main Logic: Update tracked courses when status changes
  const handleStatusChange = (course: Course, status: CourseStatus) => {
    // Update visual status map
    setCourseStatuses(prev => ({ ...prev, [course.id]: status }));

    // Sync with My Plan List
    // We add to list if user expresses interest (Selected or Considering)
    if (status === 'selected' || status === 'considering') {
      setMyPlanCourses(prev => {
        if (prev.some(c => c.id === course.id)) return prev;
        return [...prev, course];
      });
    } else {
      // Remove if marked as rejected or none
      setMyPlanCourses(prev => prev.filter(c => c.id !== course.id));
    }
  };

  const filteredCourses = useMemo(() => {
    if (!searchQuery.trim()) return courses;
    const lowerQuery = searchQuery.toLowerCase();
    return courses.filter(c => 
      c.name.toLowerCase().includes(lowerQuery) || 
      c.professor.toLowerCase().includes(lowerQuery) ||
      c.id.toLowerCase().includes(lowerQuery)
    );
  }, [courses, searchQuery]);

  return (
    <div className="flex min-h-screen bg-[#F2F0EB] font-sans text-[#5E5C5C]">
      
      {/* Mobile Sidebar Overlay/Drawer */}
      <div className={`fixed inset-0 z-40 lg:hidden transition-opacity ${isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
        <div className={`absolute left-0 top-0 bottom-0 w-72 bg-[#EBE9E4] transform transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
           <Sidebar 
             selectedDept={selectedDept} 
             onSelect={(dept) => { setSelectedDept(dept); setIsMobileMenuOpen(false); }}
             currentView={currentView}
           />
        </div>
      </div>

      {/* Desktop Sidebar (Fixed) */}
      <div className={`hidden lg:block w-72 flex-shrink-0 border-r border-[#DCD8D2] bg-[#EBE9E4]`}>
         <Sidebar 
           selectedDept={selectedDept} 
           onSelect={setSelectedDept} 
           currentView={currentView}
         />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col w-full">
        
        {/* Main Header with Tabs */}
        <header className="px-8 py-5 border-b border-[#DCD8D2] bg-[#F2F0EB] flex flex-col md:flex-row md:items-center justify-between z-10 flex-shrink-0 gap-4">
            
            {/* Top Left Controls */}
            <div className="flex items-center gap-4">
                <button className="lg:hidden p-2 -ml-2 text-[#9A9694]" onClick={() => setIsMobileMenuOpen(true)}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
                </button>
                
                {/* View Switcher Tabs */}
                <div className="bg-[#EBE9E4] p-1 rounded-xl flex items-center">
                    <button 
                        onClick={() => setCurrentView('lookup')}
                        className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all duration-300 ${
                            currentView === 'lookup' 
                            ? 'bg-white text-[#5E5C5C] shadow-sm scale-105' 
                            : 'text-[#9A9694] hover:text-[#5E5C5C]'
                        }`}
                    >
                        課程總覽
                    </button>
                    <button 
                        onClick={() => setCurrentView('plan')}
                        className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all duration-300 ${
                            currentView === 'plan' 
                            ? 'bg-white text-[#5E5C5C] shadow-sm scale-105' 
                            : 'text-[#9A9694] hover:text-[#5E5C5C]'
                        }`}
                    >
                        我的課表
                    </button>
                </div>
            </div>

            {/* Context Info (Only for Lookup) */}
            {currentView === 'lookup' && (
                <div className="flex items-center gap-4 flex-1 justify-end animate-fadeSlide">
                    <div className="hidden md:block text-right mr-2">
                        <div className="text-xl font-bold text-[#5E5C5C]">{selectedDept}</div>
                    </div>
                    {/* Search */}
                    <div className="relative group w-full md:w-auto">
                        <input 
                            type="text" 
                            placeholder="在此範圍搜尋..."
                            className="w-full md:w-64 pl-10 pr-4 py-2.5 rounded-full bg-[#FDFBF7] border border-[#E0DCD8] text-sm focus:outline-none focus:ring-1 focus:ring-[#748E95] focus:border-[#748E95] md:focus:w-72 transition-all duration-300 placeholder-[#B0B0B0]"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <svg className="w-5 h-5 text-[#B09E99] absolute left-3 top-2.5 transition-colors group-focus-within:text-[#748E95]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                </div>
            )}
        </header>

        {/* Main Body */}
        <main className="flex-1 bg-[#F2F0EB] relative">
          
          <div key={currentView} className="h-full animate-fadeSlide">
            {currentView === 'lookup' ? (
                <div className="p-8">
                {filteredCourses.length > 0 ? (
                    <div className="flex flex-col space-y-3 pb-20 max-w-7xl mx-auto">
                    {filteredCourses.map((course, index) => (
                        <div key={course.id} className="animate-fadeIn" style={{ animationDelay: `${index * 50}ms` }}>
                        <CourseRow
                            course={course}
                            // Check if it's in myPlan to show 'selected', otherwise fall back to local status map
                            status={courseStatuses[course.id] || 'none'}
                            onClick={() => setSelectedCourse(course)}
                        />
                        </div>
                    ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center text-[#9A9694] pb-20 mt-20">
                    <div className="w-16 h-16 rounded-full bg-[#EBE9E4] flex items-center justify-center mb-4">
                        <svg className="w-8 h-8 text-[#DCD8D2]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <p className="text-lg font-medium text-[#5E5C5C]">沒有找到相關課程</p>
                    <button 
                        onClick={() => setSearchQuery("")}
                        className="mt-6 px-6 py-2 bg-[#FDFBF7] border border-[#E0DCD8] rounded-full text-sm hover:border-[#748E95] hover:text-[#748E95] transition-colors"
                    >
                        清除搜尋
                    </button>
                    </div>
                )}
                </div>
            ) : (
                // Plan View
                <div className="h-full">
                <Timetable 
                    myCourses={myPlanCourses} 
                    courseStatuses={courseStatuses}
                    selectedDept={selectedDept}
                />
                </div>
            )}
          </div>
        </main>
      </div>

      <CourseModal 
        course={selectedCourse}
        isOpen={!!selectedCourse}
        onClose={() => setSelectedCourse(null)}
        status={selectedCourse ? (courseStatuses[selectedCourse.id] || 'none') : 'none'}
        onStatusChange={(status) => {
          if (selectedCourse) {
            handleStatusChange(selectedCourse, status);
          }
        }}
      />
    </div>
  );
};

const root = createRoot(document.getElementById("root")!);
root.render(<App />);