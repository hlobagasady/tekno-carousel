import React, { useEffect, useState, useMemo } from 'react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import {
  FileText,
  Sparkles,
  ListTodo,
  Terminal,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Play,
  RotateCcw,
  Save,
  Trash2,
  Eye,
  Database,
  Sliders,
  BookOpen,
  Lightbulb,
  Star,
  Scale,
  X,
  Copy,
  Check,
  ExternalLink,
  Globe,
  RefreshCw,
  Images,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  Bookmark,
  MessageSquare,
  Download
} from 'lucide-react';

const CONTENT_TYPES = [
  { id: 'tutorial', label: 'Tutorial', icon: BookOpen, color: 'bg-blue-500/15 text-blue-400 border-blue-500/30' },
  { id: 'tips', label: 'Tips & Trik', icon: Lightbulb, color: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
  { id: 'review', label: 'Review Produk', icon: Star, color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  { id: 'perbandingan', label: 'Perbandingan', icon: Scale, color: 'bg-purple-500/15 text-purple-400 border-purple-500/30' },
  { id: 'carousel', label: 'Carousel IG', icon: Images, color: 'bg-pink-500/15 text-pink-400 border-pink-500/30' },
];

const CATEGORIES = [
  { id: 'ai-cloud', label: 'AI & Cloud' },
  { id: 'bisnis', label: 'Bisnis' },
  { id: 'gadget', label: 'Gadget' },
  { id: 'startup', label: 'Startup' },
  { id: 'keamanan', label: 'Keamanan' },
];

const AVATAR_IMG = '/mascot/avatar.png';
const SLIDE1_COVER_IMG = '/mascot/slide1_cover.jpg';

const MASCOT_EXPRESSIONS = {
  happy: { label: 'Happy', src: '/mascot/happy.png' },
  thinking: { label: 'Thinking', src: '/mascot/thinking.png' },
  laughing: { label: 'Laughing', src: '/mascot/laughing.png' },
  crying: { label: 'Crying', src: '/mascot/crying.png' },
  surprised: { label: 'Surprised', src: '/mascot/surprised.png' },
  confused: { label: 'Confused', src: '/mascot/confused.png' },
  angry: { label: 'Angry', src: '/mascot/angry.png' },
  sleepy: { label: 'Sleepy', src: '/mascot/sleepy.png' },
  excited: { label: 'Excited', src: '/mascot/excited.png' },
  neutral: { label: 'Neutral', src: '/mascot/neutral.png' },
};

const pickExpressionForText = (txt, role, idx = 0) => {
  const low = (txt || '').toLowerCase();
  if (role === 'CTA') return 'happy';
  if (low.includes('?') || low.includes('kenapa') || low.includes('bingung') || low.includes('masalah') || low.includes('sulit')) return 'confused';
  if (low.includes('bahaya') || low.includes('bocor') || low.includes('gagal') || low.includes('salah') || low.includes('hindari') || low.includes('risiko')) return 'crying';
  if (low.includes('lambat') || low.includes('lemot') || low.includes('berat') || low.includes('capek') || low.includes('antri')) return 'sleepy';
  if (low.includes('cepat') || low.includes('instan') || low.includes('hemat') || low.includes('gratis') || low.includes('mudah')) return 'excited';
  if (low.includes('!') || low.includes('rahasia') || low.includes('ternyata') || low.includes('fakta')) return 'surprised';
  if (role === 'HOOK') return 'thinking';
  const cycle = ['thinking', 'excited', 'surprised', 'laughing'];
  return cycle[idx % cycle.length];
};


// Skill 1: Hook & Copywriting Critic
const polishHookTitle = (title) => {
  const clean = (title || '').replace(/^(Cara |Review Jujur |7 Kebiasaan |5 )/i, (m) => m);
  return clean.length > 68 ? clean.slice(0, 65).trim() + '...' : clean;
};

const trimCrispBody = (para, maxWords = 26) => {
  const words = (para || '').split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(' ');
  return words.slice(0, maxWords).join(' ') + '...';
};

// Skill 2: Visual Highlight Director (picks 1-2 high-impact words to render in #FACC15 yellow)
const extractHighlightWords = (headline) => {
  const stop = new Set(['cara', 'untuk', 'yang', 'atau', 'dari', 'dengan', 'pakai', 'pada', 'bikin', 'agar', 'jadi', 'lebih', 'di', 'ke', 'dan', 'ini', 'itu']);
  const words = (headline || '')
    .replace(/[^a-zA-Z0-9\s+-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stop.has(w.toLowerCase()));
  return words.slice(0, 2);
};

const renderHighlightedText = (str, highlightWords = []) => {
  if (!str || !highlightWords || highlightWords.length === 0) return str;
  const escaped = highlightWords
    .filter(Boolean)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escaped.length === 0) return str;
  const regex = new RegExp(`(\\b(?:${escaped.join('|')})\\b)`, 'gi');
  const parts = str.split(regex);
  return parts.map((part, i) =>
    highlightWords.some((hw) => hw.toLowerCase() === part.toLowerCase()) ? (
      <span key={i} className="text-yellow-300">
        {part}
      </span>
    ) : (
      part
    )
  );
};

// Skill 4: Auto-CTA & Caption Strategist (topic-specific short casual question)
const buildSmartTopicCta = (title, contentType) => {
  const low = (title || '').toLowerCase();
  if (low.includes('notion')) return 'tim Notion atau masih pakai Excel nih?';
  if (low.includes('macbook')) return 'lebih pilih MacBook Air atau Pro nih?';
  if (low.includes('supabase') || low.includes('firebase')) return 'tim Supabase atau Firebase nih?';
  if (low.includes('github') || low.includes('api key')) return 'kebiasaan mana yang sering kelupaan?';
  if (low.includes('vs code') || low.includes('vscode')) return 'shortcut mana yang paling sering kepake?';
  if (low.includes('docker')) return 'udah pakai Docker di proyekmu belum?';
  const map = {
    tutorial: 'next bahas tutorial apa lagi nih?',
    tips: 'tips mana nih yang paling kepake?',
    review: 'udah pernah coba, atau ada jagoan lain?',
    perbandingan: 'tim pilih yang mana nih?',
    carousel: 'next bahas topik apa lagi nih?',
  };
  return map[contentType] || 'next bahas topik apa lagi nih?';
};

const loadImgElement = (src) =>
  new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

const wrapCanvasLines = (ctx, text, maxWidth) => {
  const words = (text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
};

const drawRoundedRectPath = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};

const renderSlideToPngBlob = async (slide, idx, total, avatarSrc, coverSrc, mascotSrc) => {
  const S = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  const isHook = slide.role === 'HOOK' || idx === 0;
  const isCta = slide.role === 'CTA' || idx === total - 1;

  if (isHook) {
    try {
      const bg = await loadImgElement(slide.image_url || coverSrc);
      const scale = Math.max(S / bg.width, S / bg.height);
      const dw = bg.width * scale;
      const dh = bg.height * scale;
      ctx.drawImage(bg, (S - dw) / 2, (S - dh) / 2, dw, dh);
    } catch {
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(0, 0, S, S);
    }
    const grad = ctx.createLinearGradient(0, 0, 0, S);
    grad.addColorStop(0, 'rgba(15,23,42,0.55)');
    grad.addColorStop(0.5, 'rgba(15,23,42,0.55)');
    grad.addColorStop(1, 'rgba(2,6,23,0.92)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);
  } else {
    ctx.fillStyle = '#2589EB';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath();
    ctx.arc(S - 90, 340, 290, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(110, S - 90, 270, 0, Math.PI * 2);
    ctx.fill();
  }

  // Top bar: avatar + TeknoTemu + slide counter
  try {
    const av = await loadImgElement(avatarSrc);
    ctx.save();
    ctx.beginPath();
    ctx.arc(114, 108, 42, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(av, 72, 66, 84, 84);
    ctx.restore();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(114, 108, 42, 0, Math.PI * 2);
    ctx.stroke();
  } catch {
    // ignore avatar load fallback
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 36px Inter, system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('TeknoTemu', 176, 108);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#FACC15';
  ctx.font = '700 36px Inter, system-ui, sans-serif';
  ctx.fillText(`${slide.slide_no}/${total}`, S - 72, 108);
  ctx.textAlign = 'left';

  if (isCta) {
    const cards = [
      { title: 'Follow', sub: '@teknotemu', symbol: '+' },
      { title: 'Simpan', sub: 'post ini buat nanti', symbol: '★' },
      { title: 'Komen', sub: slide.body || 'topik apa lagi yang mau dibahas?', symbol: '💬' },
    ];
    let cy = 270;
    cards.forEach((c) => {
      drawRoundedRectPath(ctx, 96, cy, S - 192, 172, 44);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      const isKomen = c.title === 'Komen';
      ctx.fillStyle = isKomen ? '#FACC15' : '#2589EB';
      ctx.beginPath();
      ctx.arc(182, cy + 86, 46, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isKomen ? '#0f172a' : '#ffffff';
      ctx.font = '700 38px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(c.symbol, 182, cy + 88);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#2589EB';
      ctx.font = '800 40px Inter, system-ui, sans-serif';
      ctx.fillText(c.title, 256, cy + 58);

      ctx.fillStyle = '#0f172a';
      ctx.font = '500 32px Inter, system-ui, sans-serif';
      const subLines = wrapCanvasLines(ctx, c.sub, S - 380).slice(0, 2);
      subLines.forEach((ln, li) => {
        ctx.fillText(ln, 256, cy + 108 + li * 38);
      });
      cy += 206;
    });
  } else if (isHook) {
    const hlSet = new Set((slide.highlight_words || []).map((w) => w.toLowerCase()));
    ctx.font = '800 64px Inter, system-ui, sans-serif';
    ctx.textBaseline = 'top';
    const lines = wrapCanvasLines(ctx, slide.headline, S - 160).slice(0, 5);
    const startY = 340;
    lines.forEach((ln, li) => {
      let cx = 80;
      ln.split(/(\s+)/).forEach((tok) => {
        const cleanTok = tok.replace(/[^a-zA-Z0-9+-]/g, '').toLowerCase();
        ctx.fillStyle = hlSet.has(cleanTok) ? '#FACC15' : '#ffffff';
        ctx.fillText(tok, cx, startY + li * 84);
        cx += ctx.measureText(tok).width;
      });
    });
    ctx.font = '600 30px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#FACC15';
    ctx.fillText('Geser →', S - 195, S - 92);
  } else {
    ctx.fillStyle = '#FACC15';
    drawRoundedRectPath(ctx, 80, 224, 96, 12, 6);
    ctx.fill();
    const hlSet = new Set((slide.highlight_words || []).map((w) => w.toLowerCase()));
    ctx.font = '700 46px Inter, system-ui, sans-serif';
    ctx.textBaseline = 'top';
    const hLines = wrapCanvasLines(ctx, slide.headline, S - 160).slice(0, 3);
    let y = 260;
    hLines.forEach((ln) => {
      let cx = 80;
      ln.split(/(\s+)/).forEach((tok) => {
        const cleanTok = tok.replace(/[^a-zA-Z0-9+-]/g, '').toLowerCase();
        ctx.fillStyle = hlSet.has(cleanTok) ? '#FACC15' : '#ffffff';
        ctx.fillText(tok, cx, y);
        cx += ctx.measureText(tok).width;
      });
      y += 60;
    });

    y += 24;
    ctx.font = '500 32px Inter, system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    const bLines = wrapCanvasLines(ctx, slide.body, S - 160).slice(0, 5);
    bLines.forEach((ln) => {
      ctx.fillText(ln, 80, y);
      y += 46;
    });

    if (mascotSrc) {
      try {
        const mImg = await loadImgElement(mascotSrc);
        const mw = 310;
        const mh = Math.round((mImg.height / mImg.width) * mw);
        ctx.drawImage(mImg, S - mw - 42, S - mh, mw, mh);
      } catch {
        // ignore mascot error
      }
    }
  }

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
};

const crc32Table = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c >>> 0;
  }
  return table;
})();

const calcCrc32 = (bytes) => {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = crc32Table[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
};

const createStoreZipBlob = (entries) => {
  const enc = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  entries.forEach(({ name, data }) => {
    const nameBytes = enc.encode(name);
    const crc = calcCrc32(data);
    const size = data.length;

    const lh = new ArrayBuffer(30);
    const lv = new DataView(lh);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);

    localParts.push(new Uint8Array(lh), nameBytes, data);

    const ch = new ArrayBuffer(46);
    const cv = new DataView(ch);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);

    centralParts.push(new Uint8Array(ch), nameBytes);
    offset += 30 + nameBytes.length + size;
  });

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new ArrayBuffer(22);
  const ev = new DataView(eocd);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, new Uint8Array(eocd)], {
    type: 'application/zip',
  });
};

const DEFAULT_TEMPLATES = {
  tutorial: {
    name: 'Template Tutorial Praktis',
    description: 'Untuk panduan langkah demi langkah yang mudah diikuti pemula maupun praktisi.',
    system_prompt: `Kamu adalah penulis teknis senior untuk portal teknologi Indonesia.
Tugasmu menulis artikel TUTORIAL evergreen yang praktis, runtut, dan langsung bisa dipraktikkan pembaca.

ATURAN WAJIB:
1. Anti-Halusinasi: Jika ada URL referensi, gunakan hanya fakta, nama menu, perintah, atau angka yang ada di referensi. Jangan mengarang fitur yang tidak ada.
2. Struktur Jelas: Mulai dari manfaat singkat dan prasyarat, lanjut ke langkah-langkah berurutan (Langkah 1, Langkah 2, dst.), lalu tutup dengan tips menghindari kesalahan umum.
3. Gaya Bahasa: Santai-profesional, langsung ke inti, hindari frasa klise AI seperti "Di era digital ini" atau "Mari kita selami".
4. Format Konten: Tulis dalam paragraf bersih (2-3 kalimat per paragraf) dipisahkan baris kosong (\\n\\n). JANGAN pakai tanda Markdown (#, ##, **) agar rapi di frontend.`,
  },
  tips: {
    name: 'Template Tips & Trik',
    description: 'Untuk daftar kiat produktivitas, optimasi, atau trik penggunaan teknologi.',
    system_prompt: `Kamu adalah editor gaya hidup digital dan teknologi Indonesia.
Tugasmu menulis artikel TIPS & TRIK yang tajam, aplikatif, dan tidak klise.

ATURAN WAJIB:
1. Spesifik & Aplikatif: Setiap tips harus menjelaskan "apa yang dilakukan", "kenapa itu efektif", dan "contoh penerapannya".
2. Hindari Basa-Basi: Langsung masuk ke inti masalah pada paragraf pembuka.
3. Gaya Bahasa: Mengalir seperti rekan kerja yang berbagi pengalaman nyata, hindari pengulangan kata.
4. Format Konten: Tulis dalam paragraf bersih (2-3 kalimat per paragraf) dipisahkan baris kosong (\\n\\n). JANGAN pakai tanda Markdown (#, ##, **).`,
  },
  review: {
    name: 'Template Review Produk',
    description: 'Untuk ulasan gadget, aplikasi, atau layanan SaaS secara objektif.',
    system_prompt: `Kamu adalah reviewer teknologi independen di Indonesia.
Tugasmu menulis artikel REVIEW yang jujur, berimbang, dan membantu pembaca mengambil keputusan beli.

ATURAN WAJIB:
1. Berbasis Fakta: Gunakan spesifikasi, harga, dan fitur dari bahan referensi saja. Jika info harga tidak tersedia, jangan menebak.
2. Struktur Berimbang: Bahas pengalaman penggunaan/fitur kunci, minimal 3 kelebihan utama, minimal 2 kekurangan yang realistis, dan kesimpulan siapa yang paling cocok memakai produk ini.
3. Gaya Bahasa: Objektif, kritis namun adil, tidak terdengar seperti brosur iklan.
4. Format Konten: Tulis dalam paragraf bersih (2-3 kalimat per paragraf) dipisahkan baris kosong (\\n\\n). JANGAN pakai tanda Markdown (#, ##, **).`,
  },
  perbandingan: {
    name: 'Template Perbandingan (VS)',
    description: 'Untuk membandingkan 2-3 produk atau tools berdasarkan skenario penggunaan.',
    system_prompt: `Kamu adalah analis produk teknologi untuk pembaca Indonesia.
Tugasmu menulis artikel PERBANDINGAN yang membantu pembaca memilih opsi terbaik sesuai kebutuhannya.

ATURAN WAJIB:
1. Kriteria Nyata: Bandingkan aspek yang relevan (performa, kemudahan pakai, harga/nilai, ekosistem, dan keterbatasan).
2. Tanpa Pemenang Tunggal yang Dipaksakan: Jelaskan skenario kapan Produk A lebih unggul dan kapan Produk B lebih masuk akal.
3. Anti-Halusinasi: Gunakan hanya data spesifikasi yang ada di referensi.
4. Format Konten: Tulis dalam paragraf bersih (2-3 kalimat per paragraf) dipisahkan baris kosong (\\n\\n). JANGAN pakai tanda Markdown (#, ##, **).`,
  },
  carousel: {
    name: 'Template Carousel Instagram',
    description: 'Untuk konten visual TeknoTemu 5-8 slide biru bersih lengkap dengan hook, teks padat, dan ekspresi maskot 3D.',
    system_prompt: `Kamu adalah social media strategist untuk akun teknologi & produktivitas Indonesia di Instagram.
Tugasmu mengubah topik menjadi naskah CAROUSEL INSTAGRAM (5-7 slide) yang padat, visual, dan memancing save/share.

ATURAN WAJIB:
1. Slide 1 (Hook): Judul maksimal 8 kata yang bikin penasaran, bukan clickbait murahan.
2. Slide 2-5 (Isi): Maksimal 25-35 kata per slide agar terbaca jelas di layar HP. Satu ide per slide.
3. Slide Terakhir (CTA): Ajak pembaca menyimpan (Save) atau berkomentar sesuai topik.
4. Ekspresi Maskot 3D: Pilih "expression" yang cocok dengan isi slide (happy, thinking, laughing, crying, surprised, confused, angry, sleepy, excited, neutral).
5. Caption IG: Tulis caption singkat (2-3 kalimat) + 5 hashtag relevan.`,
  },
};

const INITIAL_TOPICS = [
  {
    id: 'top-5',
    keyword: '5 Shortcut VS Code yang Bikin Ngoding 2x Lebih Cepat',
    content_type: 'carousel',
    category_slug: 'ai-cloud',
    angle: 'Target developer pemula-menengah, tampilkan shortcut multi-cursor dan command palette',
    reference_urls: 'https://code.visualstudio.com/docs/getstarted/tips-and-tricks',
    status: 'pending',
    created_at: '2026-12-13 12:10',
  },
  {
    id: 'top-1',
    keyword: 'Cara Mengatur Jadwal Kerja Remote Pakai Notion untuk Tim Startup Kecil',
    content_type: 'tutorial',
    category_slug: 'startup',
    angle: 'Fokus ke tim 3-10 orang, template gratis, tanpa integrasi berbayar',
    reference_urls: 'https://www.notion.so/help/guides',
    status: 'done',
    created_at: '2026-12-12 09:30',
  },
  {
    id: 'top-2',
    keyword: 'Review Jujur MacBook Air M3 untuk Developer Web dan Mobile di 2026',
    content_type: 'review',
    category_slug: 'gadget',
    angle: 'Bahas RAM 16GB vs 8GB, ketahanan baterai saat compile Docker & Xcode',
    reference_urls: 'https://www.apple.com/macbook-air/',
    status: 'pending',
    created_at: '2026-12-13 08:15',
  },
  {
    id: 'top-3',
    keyword: 'Supabase vs Firebase: Mana yang Lebih Hemat untuk MVP Aplikasi SaaS?',
    content_type: 'perbandingan',
    category_slug: 'ai-cloud',
    angle: 'Bandingkan skema free tier, query SQL vs NoSQL, dan risiko vendor lock-in',
    reference_urls: 'https://supabase.com/pricing',
    status: 'pending',
    created_at: '2026-12-13 10:05',
  },
  {
    id: 'top-4',
    keyword: '7 Kebiasaan Keamanan Akun GitHub dan API Key yang Sering Diabaikan Programmer',
    content_type: 'tips',
    category_slug: 'keamanan',
    angle: 'Sertakan cara pakai .env, secret scanning, dan rotasi key berkala',
    reference_urls: '',
    status: 'pending',
    created_at: '2026-12-13 11:40',
  },
];

const INITIAL_ARTICLES = [
  {
    id: 'art-1',
    title: 'Cara Mengatur Jadwal Kerja Remote Tim Startup Pakai Notion Gratis',
    excerpt: 'Panduan praktis menyusun papan tugas, kalender rilis, dan catatan rapat tim kecil di Notion tanpa biaya tambahan.',
    category_slug: 'startup',
    content_type: 'tutorial',
    read_time_minutes: 4,
    status: 'draft',
    tags: ['notion', 'remote-work', 'startup', 'produktivitas'],
    outline: [
      'Masalah umum tim kecil saat koordinasi jarak jauh',
      'Langkah 1: Buat satu Workspace pusat dengan 3 halaman utama',
      'Langkah 2: Susun Kanban Board status tugas harian',
      'Langkah 3: Gunakan template catatan rapat otomatis',
      'Kesalahan yang sering bikin Notion tim jadi berantakan'
    ],
    content: `Mengelola jadwal tim startup yang bekerja jarak jauh sering berujung pada pesan chat yang menumpuk dan tenggat waktu yang terlewat. Padahal, tim beranggotakan 3 hingga 10 orang belum tentu membutuhkan perangkat lunak manajemen proyek yang mahal dan rumit.

Langkah pertama, siapkan satu ruang kerja terpusat di Notion yang hanya berisi tiga halaman utama: Papan Tugas Mingguan, Catatan Rapat, dan Dokumen SOP. Membatasi jumlah halaman sejak awal penting agar anggota tim tidak bingung mencari informasi.

Langkah kedua, buat tampilan Kanban Board sederhana di halaman Papan Tugas dengan empat kolom status: Backlog, Dikerjakan, Review, dan Selesai. Pastikan setiap kartu tugas memiliki satu penanggung jawab dan tanggal selesai yang jelas.

Langkah ketiga, manfaatkan fitur tombol template pada halaman Catatan Rapat untuk mencatat keputusan penting dan daftar tindak lanjut di akhir panggilan video. Dengan begitu, hasil diskusi langsung terhubung ke tugas nyata tanpa perlu menyalin ulang secara manual.

Terakhir, hindari godaan memasang terlalu banyak properti atau warna di minggu pertama pemakaian. Fokus pada konsistensi pembaruan status setiap pagi selama 5 menit agar sistem benar-benar terasa membantu, bukan menambah beban kerja.`,
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('topics');
  const [topics, setTopics] = useState(INITIAL_TOPICS);
  const [templates, setTemplates] = useState(DEFAULT_TEMPLATES);
  const [articles, setArticles] = useState(INITIAL_ARTICLES);

  const [selectedTemplateKey, setSelectedTemplateKey] = useState('tutorial');
  const [selectedArticle, setSelectedArticle] = useState(INITIAL_ARTICLES[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

  const [showAddModal, setShowAddModal] = useState(false);
  const [newTopic, setNewTopic] = useState({
    keyword: '',
    content_type: 'tutorial',
    category_slug: 'ai-cloud',
    angle: '',
    reference_urls: '',
  });

  const [supabaseConfig, setSupabaseConfig] = useState({
    url: import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    connected: false,
    unsplashKey: '',
  });

  const [toast, setToast] = useState(null);
  const [dbMode, setDbMode] = useState(isSupabaseConfigured ? 'supabase' : 'local');

  useEffect(() => {
    if (!supabase) return;
    const loadData = async () => {
      const { data: tData, error: tErr } = await supabase
        .from('content_topics')
        .select('*')
        .order('created_at', { ascending: false });
      if (!tErr && tData) setTopics(tData);

      const { data: pData, error: pErr } = await supabase.from('prompt_templates').select('*');
      if (!pErr && pData && pData.length > 0) {
        const mapped = { ...DEFAULT_TEMPLATES };
        pData.forEach((row) => {
          mapped[row.content_type] = {
            name: row.name,
            description: row.description,
            system_prompt: row.system_prompt,
          };
        });
        setTemplates(mapped);
      }

      const { data: aData, error: aErr } = await supabase
        .from('articles')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(30);
      if (!aErr && aData) {
        setArticles(aData);
        setSelectedArticle(aData[0] || null);
      }
    };
    loadData();
  }, []);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [autoDiscoverEnabled, setAutoDiscoverEnabled] = useState(true);
  const [sources, setSources] = useState([
    { id: 'src-1', name: 'Dev.to Feed', url: 'https://dev.to/feed', enabled: true },
    { id: 'src-2', name: 'Hacker News Best', url: 'https://hnrss.org/best', enabled: true },
    { id: 'src-3', name: 'Google Trends ID', url: 'https://trends.google.com/trending/rss?geo=ID', enabled: true },
    { id: 'src-4', name: 'Product Hunt', url: 'https://www.producthunt.com/feed', enabled: true },
  ]);
  const [copiedId, setCopiedId] = useState(null);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [mobileShowReader, setMobileShowReader] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const stats = useMemo(() => ({
    totalTopics: topics.length,
    pendingTopics: topics.filter((t) => t.status === 'pending').length,
    doneTopics: topics.filter((t) => t.status === 'done').length,
    totalDrafts: articles.length,
  }), [topics, articles]);

  const filteredTopics = useMemo(() => {
    return topics.filter((t) => {
      const matchesSearch =
        t.keyword.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.angle && t.angle.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesType = filterType === 'all' || t.content_type === filterType;
      return matchesSearch && matchesType;
    });
  }, [topics, searchQuery, filterType]);

  const handleAddTopic = async (e) => {
    e.preventDefault();
    if (!newTopic.keyword.trim()) return;
    if (supabase) {
      const { data, error } = await supabase
        .from('content_topics')
        .insert([{ ...newTopic, status: 'pending', source_type: 'manual' }])
        .select()
        .single();
      if (error) {
        showToast('Gagal simpan ke Supabase: ' + error.message, 'info');
        return;
      }
      setTopics([data, ...topics]);
    } else {
      const item = { id: `top-${Date.now()}`, ...newTopic, status: 'pending', created_at: 'Baru saja' };
      setTopics([item, ...topics]);
    }
    setNewTopic({
      keyword: '',
      content_type: 'tutorial',
      category_slug: 'ai-cloud',
      angle: '',
      reference_urls: '',
    });
    setShowAddModal(false);
    showToast('Topik baru ditambahkan ke antrean.');
  };

  const handleDeleteTopic = async (id) => {
    if (supabase) {
      await supabase.from('content_topics').delete().eq('id', id);
    }
    setTopics(topics.filter((t) => t.id !== id));
    showToast('Topik dihapus dari antrean.', 'info');
  };

  const handleSaveTemplate = async () => {
    if (supabase) {
      const tpl = templates[selectedTemplateKey];
      const { error } = await supabase.from('prompt_templates').upsert({
        content_type: selectedTemplateKey,
        name: tpl.name,
        description: tpl.description,
        system_prompt: tpl.system_prompt,
      });
      if (error) {
        showToast('Gagal simpan prompt: ' + error.message, 'info');
        return;
      }
    }
    showToast(`Template "${templates[selectedTemplateKey].name}" tersimpan.`);
  };

  const handleResetTemplate = () => {
    setTemplates({
      ...templates,
      [selectedTemplateKey]: { ...DEFAULT_TEMPLATES[selectedTemplateKey] },
    });
    showToast('Template dikembalikan ke setelan awal.', 'info');
  };

  const buildRealisticPreview = (topic) => {
    const presets = {
      'top-5': {
        title: '5 Shortcut VS Code yang Bikin Ngoding 2x Lebih Cepat',
        excerpt: 'Masih sering geser mouse buat blok kata yang sama atau cari file? Simpan 5 shortcut VS Code ini biar kerjaan makin ngebut.',
        tags: ['vscode', 'codingtips', 'developerindonesia', 'produktivitas', 'carousel'],
        outline: [
          'Slide 1 (Hook): 5 Shortcut VS Code Wajib Hafal',
          'Slide 2: Ctrl/Cmd + D (Multi-Cursor Edit)',
          'Slide 3: Ctrl/Cmd + P (Quick Open File)',
          'Slide 4: Ctrl/Cmd + Shift + P (Command Palette)',
          'Slide 5: Alt + Panah Atas/Bawah (Geser Baris)',
          'Slide 6 (CTA): Save postingan ini biar gak lupa!',
        ],
        slides: [
          { slide_no: 1, role: 'HOOK', headline: '5 Shortcut VS Code Bikin Ngoding 2x Lebih Cepat', body: 'Stop buang waktu pakai mouse untuk hal berulang. Geser ke samping buat lihat shortcut-nya.', image_keywords: 'developer coding dark desk' },
          { slide_no: 2, role: 'ISI 1', headline: 'Ctrl / Cmd + D (Edit Banyak Kata Sekaligus)', body: 'Blok satu nama variabel, lalu tekan Ctrl+D berulang untuk memilih kata yang sama dan mengedit semuanya barengan.', image_keywords: 'code editor screen closeup' },
          { slide_no: 3, role: 'ISI 2', headline: 'Ctrl / Cmd + P (Buka File Instan)', body: 'Tidak perlu klik folder satu per satu di sidebar. Ketik sebagian nama file dan langsung lompat ke sana.', image_keywords: 'minimalist laptop keyboard' },
          { slide_no: 4, role: 'ISI 3', headline: 'Ctrl / Cmd + Shift + P (Command Palette)', body: 'Pusat kendali seluruh fitur VS Code: format dokumen, ganti tema, sampai perintah Git tanpa hafal menu.', image_keywords: 'software engineer workspace' },
          { slide_no: 5, role: 'ISI 4', headline: 'Alt + Panah Atas/Bawah (Pindah Baris)', body: 'Geser satu baris atau blok kode ke atas dan bawah tanpa perlu cut-paste manual.', image_keywords: 'programmer typing night' },
          { slide_no: 6, role: 'CTA', headline: 'Shortcut Mana yang Paling Sering Kamu Pakai?', body: 'shortcut apa lagi yang sering kamu pakai?', image_keywords: 'modern office coffee laptop' },
        ],
        content: `Masih sering geser mouse buat blok kata yang sama atau mencari file di sidebar VS Code? Coba biasakan 5 shortcut ini supaya ritme ngoding harianmu jauh lebih cepat.\n\nSimpan postingan ini buat contekan, dan bagikan ke rekan timmu yang baru belajar ngoding!\n\n#vscode #codingtips #developerindonesia #produktivitas #teknologi`,
      },
      'top-2': {
        title: 'Review Jujur MacBook Air M3 untuk Developer Web dan Mobile',
        excerpt: 'Menguji ketahanan baterai, suhu tanpa kipas, dan performa RAM 16GB vs 8GB saat menjalankan Docker dan Xcode.',
        tags: ['macbook-air-m3', 'laptop-developer', 'review-gadget', 'apple-silicon'],
        outline: [
          'Kesan pemakaian harian untuk coding tanpa kipas pendingin',
          'Performa RAM 16GB vs 8GB saat menjalankan Docker dan emulator',
          'Daya tahan baterai dan layar untuk kerja mobile seharian',
          'Kelebihan, kekurangan realistis, dan profil developer yang cocok',
        ],
        content: `Banyak developer melirik MacBook Air M3 karena bobotnya yang ringan, namun ragu apakah desain tanpa kipas cukup kuat untuk beban kerja pemrograman harian. Setelah dipakai untuk proyek web modern dan aplikasi mobile, jawabannya sangat bergantung pada kapasitas RAM yang dipilih.

Untuk pengembangan web dengan editor kode, beberapa tab browser, dan satu kontainer Docker ringan, varian RAM 16GB terasa jauh lebih lega. Pada model 8GB, memori cepat penuh begitu Docker dan emulator Android atau iOS dibuka bersamaan sehingga sistem mulai meminjam ruang SSD sebagai swap.

Dari sisi daya tahan baterai, MacBook Air M3 sanggup bertahan sekitar 10 hingga 12 jam untuk sesi coding, rapat video, dan kompilasi berkala tanpa perlu mencari colokan. Saat menjalankan build Xcode berukuran besar terus-menerus selama lebih dari 20 menit, bodi bagian atas memang terasa hangat dan performa sedikit turun untuk menjaga suhu, tetapi masih sangat wajar untuk laptop tipis.

Kelebihan utamanya ada pada portabilitas tinggi, layar tajam, baterai awet, serta keheningan total karena tanpa kipas. Kekurangannya terletak pada jumlah port USB-C yang hanya dua buah dan harga upgrade RAM resmi yang cukup mahal. Laptop ini paling cocok untuk developer web, mahasiswa IT, dan pekerja remote yang mengutamakan mobilitas, sedangkan developer game 3D atau machine learning berat tetap lebih aman memilih seri Pro.`,
      },
      'top-3': {
        title: 'Supabase vs Firebase: Mana yang Lebih Hemat untuk MVP SaaS?',
        excerpt: 'Perbandingan objektif skema free tier, struktur database SQL vs NoSQL, dan kemudahan migrasi untuk startup tahap awal.',
        tags: ['supabase', 'firebase', 'backend-mvp', 'saas'],
        outline: [
          'Perbedaan mendasar model data SQL (PostgreSQL) vs NoSQL (Firestore)',
          'Perbandingan kuota gratis (free tier) dan risiko lonjakan tagihan',
          'Kecepatan integrasi autentikasi, storage, dan realtime',
          'Skenario kapan memilih Supabase dan kapan Firebase lebih masuk akal',
        ],
        content: `Memilih backend untuk produk MVP sering menentukan seberapa cepat aplikasi bisa rilis dan seberapa aman tagihannya saat pengguna mulai bertambah. Supabase dan Firebase sama-sama menawarkan autentikasi, database, dan penyimpanan file siap pakai, tetapi keduanya berangkat dari filosofi yang berbeda.

Supabase dibangun di atas PostgreSQL, sehingga sangat nyaman bagi developer yang terbiasa dengan relasi tabel, join kompleks, dan laporan analitik memakai SQL standar. Sebaliknya, Firebase menggunakan Firestore berbasis dokumen NoSQL yang super cepat untuk sinkronisasi data real-time ke aplikasi mobile, meski membutuhkan desain struktur data yang lebih hati-hati agar query tidak membengkak.

Dari sisi biaya tahap awal, keduanya menyediakan paket gratis yang cukup untuk validasi ide dan ratusan pengguna aktif pertama. Namun pada skala menengah, model harga berbasis jumlah baca-tulis dokumen di Firebase bisa melonjak tajam jika kode klien kurang teroptimasi, sedangkan Supabase lebih mudah diprediksi lewat batasan kapasitas penyimpanan dan komputasi bulanan.

Pilih Supabase jika aplikasimu banyak memakai data relasional seperti dashboard B2B, invoice, atau sistem manajemen konten dan kamu ingin bebas dari ketergantungan satu vendor. Pilih Firebase apabila fokus utamamu adalah aplikasi mobile Android atau iOS yang butuh sinkronisasi offline otomatis dan ekosistem analitik Google bawaan.`,
      },
      'top-4': {
        title: '7 Kebiasaan Keamanan Akun GitHub dan API Key yang Sering Diabaikan',
        excerpt: 'Langkah praktis mencegah kebocoran kredensial di repositori kode dengan file .env, secret scanning, dan rotasi berkala.',
        tags: ['keamanan-siber', 'github', 'api-key', 'tips-developer'],
        outline: [
          'Kenapa kebocoran API key paling sering terjadi di proyek kecil',
          'Memisahkan konfigurasi sensitif ke .env dan mengunci .gitignore',
          'Mengaktifkan secret scanning, 2FA, dan membatasi izin token',
          'Kebiasaan rotasi key dan pembersihan riwayat commit',
        ],
        content: `Sebagian besar insiden kebocoran saldo cloud atau penyalahgunaan API bukan disebabkan oleh peretasan canggih, melainkan satu baris kunci rahasia yang tidak sengaja ikut terunggah ke repositori publik. Karena bot pemindai otomatis memantau commit baru setiap detik, API key yang bocor bisa langsung disalahgunakan dalam hitungan menit.

Kebiasaan pertama yang wajib diterapkan adalah selalu menaruh semua kredensial di dalam file .env dan memastikan nama file tersebut sudah tertulis di .gitignore sebelum melakukan commit pertama kali. Sebagai gantinya, sediakan file .env.example yang hanya berisi nama variabel tanpa nilai aslinya agar rekan tim tetap tahu konfigurasi apa yang dibutuhkan.

Kedua, aktifkan fitur Secret Scanning dan Push Protection bawaan GitHub di pengaturan keamanan repositori. Fitur ini akan langsung menahan proses git push apabila mendeteksi pola token Gemini, Supabase, AWS, atau penyedia layanan populer lainnya di dalam kode.

Ketiga, terapkan prinsip izin minimal saat membuat Personal Access Token atau Service Role Key, serta biasakan mengganti (rotasi) kunci setiap 90 hari atau setiap kali ada anggota tim yang keluar. Jangan lupa aktifkan autentikasi dua faktor berbasis aplikasi authenticator agar akun utama tetap aman meski kata sandi sempat bocor.`,
      },
    };

    if (presets[topic.id]) {
      return { ...presets[topic.id], read_time_minutes: 4 };
    }

    const angleText = topic.angle || 'penerapan praktis untuk pembaca di Indonesia';
    const byType = {
      tutorial: {
        outline: [
          `Prasyarat sebelum memulai ${topic.keyword}`,
          'Langkah 1: Persiapan konfigurasi dasar',
          'Langkah 2: Eksekusi inti dan pengujian hasil',
          'Tips menghindari kesalahan yang sering terjadi',
        ],
        content: `Mempelajari ${topic.keyword} sering terasa membingungkan di awal karena banyaknya istilah teknis yang bertebaran. Dengan pendekatan bertahap dan fokus pada ${angleText}, prosesnya sebenarnya bisa diselesaikan jauh lebih cepat.

Langkah pertama, pastikan seluruh kebutuhan dasar dan akun pendukung sudah siap sebelum menyentuh konfigurasi utama. Menyiapkan struktur folder atau variabel lingkungan sejak awal akan menghemat banyak waktu saat proses debugging nanti.

Langkah kedua, mulai dari implementasi paling sederhana lalu uji hasilnya secara berkala di setiap perubahan kecil. Cara ini memudahkan kita melacak bagian mana yang bermasalah tanpa harus membongkar ulang keseluruhan pekerjaan.

Terakhir, catat setiap kendala yang muncul beserta solusinya agar bisa dijadikan referensi ulang oleh tim di kemudian hari.`,
      },
      tips: {
        outline: [
          `Mengapa ${topic.keyword} sering terlewat dalam rutinitas harian`,
          'Tiga kebiasaan kecil yang dampaknya paling terasa',
          'Cara menjaga konsistensi penerapan di tim',
        ],
        content: `Dalam praktiknya, hasil maksimal dari ${topic.keyword} jarang datang dari alat yang paling mahal, melainkan dari kebiasaan kerja yang konsisten. Dengan memperhatikan ${angleText}, kamu bisa memangkas banyak pekerjaan berulang yang menyita waktu.

Pertama, biasakan membuat standar sederhana yang mudah diikuti siapa saja tanpa harus membaca panduan panjang. Kedua, otomatisasi tugas-tugas rutin agar energi tim lebih banyak tercurah ke keputusan penting.

Ketiga, lakukan evaluasi singkat setiap akhir pekan untuk melihat bagian mana yang masih menghambat alur kerja dan langsung perbaiki di minggu berikutnya.`,
      },
      review: {
        outline: [
          `Gambaran umum dan kesan awal ${topic.keyword}`,
          'Kelebihan utama yang paling terasa saat dipakai',
          'Kekurangan yang perlu dipertimbangkan sebelum memilih',
          'Kesimpulan: siapa yang paling cocok menggunakannya',
        ],
        content: `Membahas ${topic.keyword} tidak cukup hanya melihat daftar spesifikasi di atas kertas, melainkan bagaimana performanya saat dipakai dalam skenario nyata. Pada ulasan ini, fokus utama diarahkan pada ${angleText}.

Dari sisi kelebihan, kemudahan penggunaan di hari pertama serta kelengkapan fitur inti menjadi nilai jual yang langsung terasa. Pengguna tidak butuh waktu lama untuk beradaptasi dan memasukkannya ke alur kerja harian.

Di sisi lain, ada beberapa catatan kekurangan terkait fleksibilitas kustomisasi dan biaya lanjutan jika skala pemakaian mulai membesar. Produk ini paling pas untuk pengguna yang mengutamakan kepraktisan dan kecepatan rilis dibanding pengaturan teknis yang terlalu rumit.`,
      },
      perbandingan: {
        outline: [
          `Konteks pemilihan dalam ${topic.keyword}`,
          'Perbandingan kemudahan pakai, fitur inti, dan efisiensi biaya',
          'Rekomendasi skenario terbaik untuk masing-masing opsi',
        ],
        content: `Saat dihadapkan pada pilihan ${topic.keyword}, keputusan terbaik selalu kembali ke kebutuhan utama dan skala proyek yang sedang dikerjakan. Dengan menimbang ${angleText}, perbedaan karakter kedua opsi terlihat cukup jelas.

Opsi pertama unggul dari sisi kecepatan setup dan ekosistem siap pakai, sehingga sangat membantu tim kecil yang mengejar tenggat waktu ketat. Sementara opsi kedua menawarkan kontrol lebih dalam dan efisiensi jangka panjang saat kebutuhan sistem makin kompleks.

Sebagai patokan praktis, pilih opsi yang paling sedikit menimbulkan hambatan bagi timmu saat ini, sambil memastikan data tetap mudah dipindahkan jika suatu saat skala bisnis berubah.`,
      },
      carousel: {
        outline: [
          `Slide 1 (Hook): ${topic.keyword}`,
          'Slide 2-4: Poin inti padat (maks 30 kata/slide)',
          'Slide 5 (CTA): Save & bagikan ke temanmu',
        ],
        slides: [
          { slide_no: 1, role: 'HOOK', headline: topic.keyword, body: 'Geser ke samping untuk rangkuman cepat yang langsung bisa kamu praktikkan hari ini.', image_keywords: 'modern tech workspace' },
          { slide_no: 2, role: 'ISI 1', headline: 'Poin Utama Pertama', body: `Fokus utama pembahasan ini: ${angleText}. Mulai dari langkah paling sederhana agar tidak kewalahan.`, image_keywords: 'laptop desk minimal' },
          { slide_no: 3, role: 'ISI 2', headline: 'Terapkan Secara Konsisten', body: 'Gunakan pendekatan bertahap dan catat hasil perubahannya di akhir minggu pertama.', image_keywords: 'productivity notebook coffee' },
          { slide_no: 4, role: 'CTA', headline: 'Simpan Postingan Ini!', body: 'Jangan lupa Save biar gampang dicari lagi nanti, dan tulis pendapatmu di komentar.', image_keywords: 'creative studio desk' },
        ],
        content: `Rangkuman visual seputar ${topic.keyword} dengan fokus ${angleText}.\n\nSimpan carousel ini sebagai pengingat cepat dan bagikan ke rekan kerjamu!\n\n#evergreen #teknologi #tipspraktis`,
      },
    };

    const chosen = byType[topic.content_type] || byType.tutorial;
    return {
      title: topic.keyword,
      excerpt: `Pembahasan ${topic.content_type} mengenai ${topic.keyword} dengan sudut pandang ${angleText}.`,
      tags: [topic.content_type, topic.category_slug, 'evergreen'],
      outline: chosen.outline,
      slides: chosen.slides || [],
      content: chosen.content,
      read_time_minutes: 4,
    };
  };

  const handleAutoDiscoverTopics = () => {
    const activeSources = sources.filter((s) => s.enabled);
    if (activeSources.length === 0) {
      showToast('Aktifkan minimal 1 sumber riset internet dulu.', 'info');
      return;
    }
    setIsDiscovering(true);
    setTimeout(() => {
      const candidates = [
        {
          keyword: 'Cara Pakai Docker Compose untuk Lingkungan Development Lokal yang Rapi',
          content_type: 'tutorial',
          category_slug: 'ai-cloud',
          angle: 'Diambil dari tren Dev.to: fokus pemula dengan contoh database PostgreSQL + Redis',
          reference_urls: 'https://docs.docker.com/compose/',
        },
        {
          keyword: 'Review Cursor AI vs GitHub Copilot: Mana yang Lebih Efisien untuk Tim Kecil?',
          content_type: 'perbandingan',
          category_slug: 'startup',
          angle: 'Diambil dari diskusi Hacker News: bandingkan akurasi autocomplete, chat codebase, dan harga bulanan',
          reference_urls: 'https://www.cursor.com/',
        },
        {
          keyword: '5 Alat Gratis untuk Memantau Uptime Website dan API Secara Real-Time',
          content_type: 'tips',
          category_slug: 'keamanan',
          angle: 'Diambil dari rilis Product Hunt: fokus paket gratis dengan notifikasi Telegram/Discord',
          reference_urls: 'https://www.producthunt.com/',
        },
      ];
      const existingKeywords = new Set(topics.map((t) => t.keyword.toLowerCase()));
      const fresh = candidates
        .filter((c) => !existingKeywords.has(c.keyword.toLowerCase()))
        .slice(0, 2)
        .map((c, idx) => ({
          id: `top-auto-${Date.now()}-${idx}`,
          ...c,
          status: 'pending',
          source_type: 'auto_rss',
          created_at: 'Auto-riset baru saja',
        }));

      if (fresh.length === 0) {
        showToast('Semua topik rekomendasi dari sumber aktif sudah ada di antrean.', 'info');
      } else {
        setTopics([...fresh, ...topics]);
        showToast(`${fresh.length} topik evergreen baru ditemukan otomatis dari internet!`);
      }
      setIsDiscovering(false);
    }, 800);
  };

  const toggleSource = (id) => {
    setSources(sources.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)));
  };

  const handleSimulateWorker = (targetTopicId = null) => {
    const nextPending = targetTopicId
      ? topics.find((t) => t.id === targetTopicId)
      : topics.find((t) => t.status === 'pending');
    if (!nextPending) {
      showToast('Tidak ada topik berstatus pending di antrean.', 'info');
      return;
    }
    setIsSimulating(true);
    setTimeout(() => {
      const preview = buildRealisticPreview(nextPending);
      const createdArticle = {
        id: `art-${Date.now()}`,
        title: preview.title,
        excerpt: preview.excerpt,
        category_slug: nextPending.category_slug,
        content_type: nextPending.content_type,
        read_time_minutes: preview.read_time_minutes,
        status: 'draft',
        tags: preview.tags,
        outline: preview.outline,
        slides: preview.slides || [],
        content: preview.content,
      };
      setArticles([createdArticle, ...articles]);
      setTopics(
        topics.map((t) => (t.id === nextPending.id ? { ...t, status: 'done' } : t))
      );
      setSelectedArticle(createdArticle);
      setActiveSlideIdx(0);
      setMobileShowReader(true);
      setIsSimulating(false);
      setActiveTab('articles');
      showToast(
        nextPending.content_type === 'carousel'
          ? 'Carousel IG berhasil dibuat dari topik pilihan!'
          : 'Draf artikel berhasil dibuat dari topik pilihan!'
      );
    }, 700);
  };

  const handleCopyContent = (text, id) => {
    try {
      navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleArticleStatus = async (id) => {
    const current = articles.find((a) => a.id === id);
    const nextStatus = current?.status === 'draft' ? 'published' : 'draft';
    if (supabase) {
      await supabase.from('articles').update({ status: nextStatus }).eq('id', id);
    }
    const updated = articles.map((a) =>
      a.id === id ? { ...a, status: nextStatus } : a
    );
    setArticles(updated);
    if (selectedArticle?.id === id) {
      setSelectedArticle({
        ...selectedArticle,
        status: selectedArticle.status === 'draft' ? 'published' : 'draft',
      });
    }
    showToast('Status artikel diperbarui.');
  };
  const handleGenerateCarouselFromArticle = (article) => {
    if (!article) return;
    const paragraphs = (article.content || '')
      .split(/\n\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    const hookHeadline = polishHookTitle(article.title);
    const slides = [
      {
        slide_no: 1,
        role: 'HOOK',
        headline: hookHeadline,
        highlight_words: extractHighlightWords(hookHeadline),
        body: article.excerpt || 'Geser ke samping untuk cek poin pentingnya.',
        expression: pickExpressionForText(hookHeadline, 'HOOK'),
        image_url: article.cover_image || article.cover_image_url || SLIDE1_COVER_IMG,
      },
      ...paragraphs.slice(0, 4).map((para, idx) => {
        const hl = (article.outline && article.outline[idx]) || `Poin Penting #${idx + 1}`;
        return {
          slide_no: idx + 2,
          role: `ISI ${idx + 1}`,
          headline: hl,
          highlight_words: extractHighlightWords(hl),
          body: trimCrispBody(para, 26),
          expression: pickExpressionForText(hl + ' ' + para, 'ISI', idx),
        };
      }),
      {
        slide_no: Math.min(paragraphs.length, 4) + 2,
        role: 'CTA',
        headline: 'Simpan Postingan Ini Biar Gak Lupa!',
        highlight_words: ['Simpan'],
        body: buildSmartTopicCta(article.title, article.content_type),
        expression: 'happy',
      },
    ];

    const igCaption = `${article.excerpt || hookHeadline}\n\nSimpan postingan ini buat contekan nanti dan share ke temanmu!\n\n#teknotemu #${article.category_slug} #${article.content_type} #teknologi`;
    const updatedArticle = { ...article, slides, ig_caption: igCaption };
    setArticles(articles.map((a) => (a.id === article.id ? updatedArticle : a)));
    setSelectedArticle(updatedArticle);
    setActiveSlideIdx(0);
    showToast(`Carousel IG (${slides.length} slide) + Yellow Highlight & Auto-CTA siap!`);
  };


  const triggerBlobDownload = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadSingleSlide = async (slideIdx) => {
    if (!selectedArticle || !selectedArticle.slides?.length) return;
    setIsDownloading(true);
    try {
      const slides = selectedArticle.slides;
      const sl = slides[slideIdx];
      const exprKey = sl.expression && MASCOT_EXPRESSIONS[sl.expression] ? sl.expression : 'thinking';
      const blob = await renderSlideToPngBlob(
        sl,
        slideIdx,
        slides.length,
        AVATAR_IMG,
        selectedArticle.cover_image || selectedArticle.cover_image_url || SLIDE1_COVER_IMG,
        MASCOT_EXPRESSIONS[exprKey].src
      );
      triggerBlobDownload(blob, `slide-${sl.slide_no}.png`);
      showToast(`Slide ${sl.slide_no} berhasil diunduh (1080x1080 PNG).`);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadAllSlides = async () => {
    if (!selectedArticle || !selectedArticle.slides?.length) return;
    setIsDownloading(true);
    try {
      const slides = selectedArticle.slides;
      const zipEntries = [];
      for (let i = 0; i < slides.length; i++) {
        const sl = slides[i];
        const exprKey = sl.expression && MASCOT_EXPRESSIONS[sl.expression] ? sl.expression : 'thinking';
        const blob = await renderSlideToPngBlob(
          sl,
          i,
          slides.length,
          AVATAR_IMG,
          selectedArticle.cover_image || selectedArticle.cover_image_url || SLIDE1_COVER_IMG,
          MASCOT_EXPRESSIONS[exprKey].src
        );
        const buf = new Uint8Array(await blob.arrayBuffer());
        zipEntries.push({ name: `slide-${sl.slide_no}.png`, data: buf });
      }
      const zipBlob = createStoreZipBlob(zipEntries);
      triggerBlobDownload(zipBlob, `carousel-${selectedArticle.id}.zip`);
      showToast(`Semua ${slides.length} slide berhasil dikemas dalam ZIP!`);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleChangeSlideExpression = (slideIdx, newExpr) => {
    if (!selectedArticle || !selectedArticle.slides) return;
    const updatedSlides = selectedArticle.slides.map((sl, i) =>
      i === slideIdx ? { ...sl, expression: newExpr } : sl
    );
    const updatedArticle = { ...selectedArticle, slides: updatedSlides };
    setSelectedArticle(updatedArticle);
    setArticles(articles.map((a) => (a.id === selectedArticle.id ? updatedArticle : a)));
  };



  const getTypeBadge = (typeId) => {
    const found = CONTENT_TYPES.find((c) => c.id === typeId) || CONTENT_TYPES[0];
    const Icon = found.icon;
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${found.color}`}>
        <Icon className="w-3 h-3" />
        {found.label}
      </span>
    );
  };

  const getStatusBadge = (status) => {
    if (status === 'done') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/25">
          <CheckCircle2 className="w-3 h-3" /> Selesai
        </span>
      );
    }
    if (status === 'failed') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-400 bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/25">
          <AlertCircle className="w-3 h-3" /> Gagal
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/25">
        <Clock className="w-3 h-3" /> Pending
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans">
      {toast && (
        <div className="fixed bottom-20 md:bottom-5 right-4 left-4 sm:left-auto sm:right-5 z-50 bg-slate-800 border border-slate-700 text-slate-100 px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      <aside className="hidden md:flex w-64 bg-slate-900 border-r border-slate-800 flex-col shrink-0">
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-tight text-white">TeknoStudio</h1>
            <p className="text-xs text-slate-400">TeknoTemu Content Suite</p>
          </div>
        </div>

        <nav className="p-3 flex md:flex-col gap-1 overflow-x-auto">
          <button
            onClick={() => setActiveTab('topics')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'topics'
                ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
            }`}
          >
            <ListTodo className="w-4 h-4" />
            <span>Antrean Topik</span>
            <span className="ml-auto text-xs bg-slate-800 px-2 py-0.5 rounded-full text-slate-300">
              {stats.pendingTopics}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('prompts')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'prompts'
                ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Template Prompt</span>
          </button>

          <button
            onClick={() => setActiveTab('articles')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'articles'
                ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Draf Artikel</span>
            <span className="ml-auto text-xs bg-slate-800 px-2 py-0.5 rounded-full text-slate-300">
              {stats.totalDrafts}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Koneksi & Worker</span>
          </button>
        </nav>

        <div className="mt-auto p-4 border-t border-slate-800 hidden md:block">
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-blue-400" />
                Mode Preview
              </span>
              <span className={`font-medium ${dbMode === 'supabase' ? 'text-emerald-400' : 'text-amber-400'}`}>
                {dbMode === 'supabase' ? 'Supabase (Live)' : 'Lokal (Demo)'}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              Jalankan simulasi untuk melihat hasil alur 2-pass Gemini worker.
            </p>
            <button
              onClick={() => handleSimulateWorker()}
              disabled={isSimulating}
              className="w-full py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              {isSimulating ? 'Memproses...' : 'Simulasi Worker (1 Topik)'}
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-14 sm:h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="md:hidden w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <h2 className="text-sm sm:text-base font-semibold text-white truncate">
              {activeTab === 'topics' && 'Antrean Topik'}
              {activeTab === 'prompts' && 'Template Prompt'}
              {activeTab === 'articles' && 'Draf Artikel'}
              {activeTab === 'settings' && 'Koneksi & Worker'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => handleSimulateWorker()}
              disabled={isSimulating}
              className="md:hidden py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              {isSimulating ? '...' : 'Simulasi'}
            </button>
            {activeTab === 'topics' && (
              <button
                onClick={() => setShowAddModal(true)}
                className="py-2 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Tambah Topik
              </button>
            )}
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 pb-24 md:pb-6 overflow-y-auto">
          {activeTab === 'topics' && (
            <div className="space-y-6 max-w-6xl mx-auto">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                  <p className="text-xs text-slate-400">Total Antrean</p>
                  <p className="text-2xl font-bold text-white mt-1">{stats.totalTopics}</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                  <p className="text-xs text-slate-400">Menunggu Diproses</p>
                  <p className="text-2xl font-bold text-amber-400 mt-1">{stats.pendingTopics}</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                  <p className="text-xs text-slate-400">Selesai Diproses</p>
                  <p className="text-2xl font-bold text-emerald-400 mt-1">{stats.doneTopics}</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                  <p className="text-xs text-slate-400">Template Prompt Aktif</p>
                  <p className="text-2xl font-bold text-blue-400 mt-1">4</p>
                </div>
              </div>

              {/* Auto-Riset Internet Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-blue-400" />
                    <h3 className="text-sm font-semibold text-white">
                      Auto-Riset Topik dari Internet ({sources.filter((s) => s.enabled).length} sumber aktif)
                    </h3>
                    <button
                      onClick={() => setAutoDiscoverEnabled(!autoDiscoverEnabled)}
                      className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                        autoDiscoverEnabled
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {autoDiscoverEnabled ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>
                  <p className="text-xs text-slate-400">
                    Jika antrean kosong, worker otomatis memindai RSS Dev.to, Hacker News, Product Hunt, & Google Trends ID untuk mencari ide artikel evergreen.
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {sources.map((src) => (
                      <button
                        key={src.id}
                        onClick={() => toggleSource(src.id)}
                        className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                          src.enabled
                            ? 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                            : 'bg-slate-950 text-slate-500 border-slate-800 line-through'
                        }`}
                      >
                        {src.name}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  onClick={handleAutoDiscoverTopics}
                  disabled={isDiscovering}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 shrink-0 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isDiscovering ? 'animate-spin' : ''}`} />
                  {isDiscovering ? 'Meriset Internet...' : 'Cari Topik Otomatis'}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Cari keyword atau angle topik..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setFilterType('all')}
                    className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                      filterType === 'all'
                        ? 'bg-slate-800 text-white border-slate-600'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    Semua
                  </button>
                  {CONTENT_TYPES.map((ct) => (
                    <button
                      key={ct.id}
                      onClick={() => setFilterType(ct.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                        filterType === ct.id
                          ? 'bg-slate-800 text-white border-slate-600'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {ct.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="divide-y divide-slate-800">
                  {filteredTopics.length === 0 ? (
                    <div className="p-10 text-center text-slate-400 text-sm">
                      Tidak ada topik yang sesuai filter.
                    </div>
                  ) : (
                    filteredTopics.map((topic) => (
                      <div
                        key={topic.id}
                        className="p-4 sm:p-5 hover:bg-slate-800/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            {getTypeBadge(topic.content_type)}
                            {getStatusBadge(topic.status)}
                            <span className="text-xs text-slate-500 bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800">
                              {topic.category_slug}
                            </span>
                          </div>
                          <h3 className="text-sm font-semibold text-white leading-snug">
                            {topic.keyword}
                          </h3>
                          {topic.angle && (
                            <p className="text-xs text-slate-400">
                              <span className="text-slate-500 font-medium">Angle:</span> {topic.angle}
                            </p>
                          )}
                          {topic.reference_urls && (
                            <p className="text-xs text-blue-400 flex items-center gap-1 truncate">
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              {topic.reference_urls}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleSimulateWorker(topic.id)}
                            disabled={isSimulating}
                            className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                          >
                            <Play className="w-3 h-3" />
                            Generate Artikel
                          </button>
                          <button
                            onClick={() => handleDeleteTopic(topic.id)}
                            title="Hapus topik"
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'prompts' && (
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1 mb-2">
                  Pilih Tipe Konten
                </p>
                {CONTENT_TYPES.map((ct) => {
                  const Icon = ct.icon;
                  const isSelected = selectedTemplateKey === ct.id;
                  return (
                    <button
                      key={ct.id}
                      onClick={() => setSelectedTemplateKey(ct.id)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all ${
                        isSelected
                          ? 'bg-slate-900 border-blue-500/60 shadow-lg shadow-blue-500/5'
                          : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl border ${ct.color}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-white">
                            {templates[ct.id].name}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                            {templates[ct.id].description}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-slate-800">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      {templates[selectedTemplateKey].name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Dipakai otomatis oleh Python worker saat memproses tipe{' '}
                      <code className="text-blue-400">{selectedTemplateKey}</code>.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleResetTemplate}
                      className="px-3 py-1.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Default
                    </button>
                    <button
                      onClick={handleSaveTemplate}
                      className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Simpan Prompt
                    </button>
                  </div>
                </div>

                <label className="text-xs font-medium text-slate-400 mb-2">
                  System Prompt Instruction
                </label>
                <textarea
                  rows={14}
                  value={templates[selectedTemplateKey].system_prompt}
                  onChange={(e) =>
                    setTemplates({
                      ...templates,
                      [selectedTemplateKey]: {
                        ...templates[selectedTemplateKey],
                        system_prompt: e.target.value,
                      },
                    })
                  }
                  className="w-full flex-1 bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs sm:text-sm text-slate-200 font-mono leading-relaxed focus:outline-none focus:border-blue-500"
                />

                <div className="mt-4 bg-slate-950/70 border border-slate-800 rounded-xl p-3 text-xs text-slate-400 flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-200 font-medium">Alur 2-Pass Otomatis:</span>{' '}
                    Worker akan menyusun kerangka (outline) dari keyword + angle + referensi lebih dulu, baru menulis artikel penuh menggunakan System Prompt di atas.
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'articles' && (
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className={`lg:col-span-5 space-y-3 ${mobileShowReader ? 'hidden lg:block' : 'block'}`}>
                {articles.map((art) => (
                  <button
                    key={art.id}
                    onClick={() => { setSelectedArticle(art); setActiveSlideIdx(0); setMobileShowReader(true); }}
                    className={`w-full text-left p-4 rounded-2xl border transition-all ${
                      selectedArticle?.id === art.id
                        ? 'bg-slate-900 border-blue-500/60'
                        : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      {getTypeBadge(art.content_type)}
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          art.status === 'published'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {art.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-white leading-snug">
                      {art.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">{art.excerpt}</p>
                  </button>
                ))}
              </div>

              <div className={`lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden ${mobileShowReader ? 'block' : 'hidden lg:block'}`}>
                <div className="lg:hidden px-4 py-3 border-b border-slate-800 bg-slate-950/60">
                  <button
                    onClick={() => setMobileShowReader(false)}
                    className="text-xs font-medium text-blue-400 flex items-center gap-1.5"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Kembali ke Daftar Draf
                  </button>
                </div>
                {selectedArticle ? (
                  <div>
                    <div className="h-36 bg-gradient-to-br from-slate-800 via-blue-950 to-indigo-950 p-6 flex flex-col justify-end border-b border-slate-800">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-medium bg-blue-500/20 text-blue-300 px-2.5 py-0.5 rounded-full border border-blue-400/30">
                          {selectedArticle.category_slug}
                        </span>
                        <span className="text-xs text-slate-300">
                          {selectedArticle.read_time_minutes} menit baca
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-white leading-snug">
                        {selectedArticle.title}
                      </h3>
                    </div>

                    <div className="p-6 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                        <div className="flex flex-wrap gap-1.5">
                          {selectedArticle.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-xs bg-slate-950 text-slate-400 px-2.5 py-1 rounded-lg border border-slate-800"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              handleCopyContent(selectedArticle.content, selectedArticle.id)
                            }
                            className="px-3 py-1.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-xs font-medium text-slate-200 flex items-center gap-1.5"
                          >
                            {copiedId === selectedArticle.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" /> Disalin
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" /> Salin Teks
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleGenerateCarouselFromArticle(selectedArticle)}
                            className="px-3 py-1.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-semibold flex items-center gap-1.5"
                          >
                            <Images className="w-3.5 h-3.5" />
                            {selectedArticle.slides && selectedArticle.slides.length > 0
                              ? 'Regenerasi Carousel IG'
                              : 'Buat Carousel IG'}
                          </button>
                          <button
                            onClick={() => toggleArticleStatus(selectedArticle.id)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            {selectedArticle.status === 'draft' ? 'Tandai Publish' : 'Kembalikan Draft'}
                          </button>
                        </div>
                      </div>

                      {selectedArticle.slides && selectedArticle.slides.length > 0 && (
                        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Images className="w-4 h-4 text-pink-400" />
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold text-white">
                                  Pratinjau Slide Carousel IG ({activeSlideIdx + 1}/{selectedArticle.slides.length})
                                </span>
                                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-yellow-400/15 text-yellow-300 border border-yellow-400/30">
                                  Hook Critic • Yellow Highlight • Auto-CTA
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={() => setActiveSlideIdx((prev) => Math.max(0, prev - 1))}
                                disabled={activeSlideIdx === 0}
                                className="p-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                              >
                                <ChevronLeft className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() =>
                                  setActiveSlideIdx((prev) =>
                                    Math.min(selectedArticle.slides.length - 1, prev + 1)
                                  )
                                }
                                disabled={activeSlideIdx >= selectedArticle.slides.length - 1}
                                className="p-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <style>{`
                            @keyframes floatMascot {
                              0%, 100% { transform: scale(1) rotate(0deg); transform-origin: bottom center; }
                              50% { transform: scale(1.04) rotate(1.2deg); transform-origin: bottom center; }
                            }
                          `}</style>
                          {(() => {
                            const slide = selectedArticle.slides[activeSlideIdx] || selectedArticle.slides[0];
                            const exprKey = slide.expression && MASCOT_EXPRESSIONS[slide.expression] ? slide.expression : 'thinking';
                            const mascot = MASCOT_EXPRESSIONS[exprKey];
                            const isHook = slide.role === 'HOOK' || activeSlideIdx === 0;
                            const isCta = slide.role === 'CTA' || activeSlideIdx === selectedArticle.slides.length - 1;
                            return (
                              <div className="space-y-3">
                                <div
                                  className="relative overflow-hidden aspect-square max-w-sm mx-auto rounded-2xl p-6 flex flex-col justify-between shadow-2xl"
                                  style={{ backgroundColor: '#2589EB' }}
                                >
                                  {/* Slide 1: Unsplash Cover Photo + Gradient Overlay */}
                                  {isHook ? (
                                    <>
                                      <img
                                        src={slide.image_url || selectedArticle.cover_image || selectedArticle.cover_image_url || SLIDE1_COVER_IMG}
                                        alt="Unsplash Cover"
                                        className="absolute inset-0 w-full h-full object-cover"
                                      />
                                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/55 to-blue-950/55" />
                                    </>
                                  ) : (
                                    <>
                                      <div
                                        className="absolute -right-16 top-14 w-56 h-56 rounded-full pointer-events-none"
                                        style={{ backgroundColor: 'rgba(255,255,255,0.10)' }}
                                      />
                                      <div
                                        className="absolute -left-14 -bottom-16 w-52 h-52 rounded-full pointer-events-none"
                                        style={{ backgroundColor: 'rgba(255,255,255,0.10)' }}
                                      />
                                    </>
                                  )}

                                  {/* Top Brand Bar */}
                                  <div className="relative z-10 flex items-center justify-between">
                                    <div className="flex items-center gap-2.5">
                                      <img
                                        src={AVATAR_IMG}
                                        alt="TeknoTemu"
                                        className="w-8 h-8 rounded-full object-cover bg-sky-100 border-2 border-yellow-400"
                                      />
                                      <span className="text-sm font-bold text-white tracking-tight">
                                        TeknoTemu
                                      </span>
                                    </div>
                                    <span className="text-sm font-bold text-yellow-300">
                                      {slide.slide_no}/{selectedArticle.slides.length}
                                    </span>
                                  </div>

                                  {/* Center Content */}
                                  {isCta ? (
                                    <div className="relative z-10 my-auto space-y-2.5 py-2">
                                      <div className="bg-white rounded-2xl px-4 py-2.5 shadow-md flex items-center gap-3">
                                        <div
                                          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white"
                                          style={{ backgroundColor: '#2589EB' }}
                                        >
                                          <UserPlus className="w-4 h-4" />
                                        </div>
                                        <div className="min-w-0">
                                          <div className="text-sm font-extrabold leading-tight" style={{ color: '#2589EB' }}>
                                            Follow
                                          </div>
                                          <div className="text-xs font-medium text-slate-900">
                                            @teknotemu
                                          </div>
                                        </div>
                                      </div>

                                      <div className="bg-white rounded-2xl px-4 py-2.5 shadow-md flex items-center gap-3">
                                        <div
                                          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white"
                                          style={{ backgroundColor: '#2589EB' }}
                                        >
                                          <Bookmark className="w-4 h-4" />
                                        </div>
                                        <div className="min-w-0">
                                          <div className="text-sm font-extrabold leading-tight" style={{ color: '#2589EB' }}>
                                            Simpan
                                          </div>
                                          <div className="text-xs font-medium text-slate-900">
                                            post ini buat nanti
                                          </div>
                                        </div>
                                      </div>

                                      <div className="bg-white rounded-2xl px-4 py-2.5 shadow-md flex items-center gap-3 ring-2 ring-yellow-400">
                                        <div className="w-9 h-9 rounded-full bg-yellow-400 flex items-center justify-center shrink-0 text-slate-950">
                                          <MessageSquare className="w-4 h-4" />
                                        </div>
                                        <div className="min-w-0">
                                          <div className="text-sm font-extrabold leading-tight" style={{ color: '#2589EB' }}>
                                            Komen
                                          </div>
                                          <div className="text-xs font-medium text-slate-900 leading-snug">
                                            {slide.body}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="relative z-10 my-auto py-3 space-y-2">
                                      {!isHook && (
                                        <div className="w-12 h-1.5 rounded-full bg-yellow-400 mb-1" />
                                      )}
                                      <h4
                                        className={
                                          isHook
                                            ? 'text-xl sm:text-2xl font-extrabold text-white leading-tight tracking-tight drop-shadow'
                                            : 'text-base sm:text-lg font-bold text-white leading-snug tracking-tight'
                                        }
                                      >
                                        {renderHighlightedText(
                                          slide.headline,
                                          slide.highlight_words || extractHighlightWords(slide.headline)
                                        )}
                                      </h4>
                                      {!isHook && (
                                        <p className="text-xs sm:text-sm text-white/90 font-medium leading-relaxed">
                                          {slide.body}
                                        </p>
                                      )}
                                    </div>
                                  )}

                                  {/* Bottom Footer */}
                                  {isHook ? (
                                    <div className="relative z-10 flex items-center justify-between text-[11px] text-white/85 pt-1">
                                      <span className="px-2.5 py-1 rounded-full bg-yellow-400 text-slate-950 font-bold">
                                        Cover: {slide.image_keywords || selectedArticle.category_slug}
                                      </span>
                                      <span className="font-bold text-yellow-300">Geser →</span>
                                    </div>
                                  ) : isCta ? (
                                    <div className="relative z-10 flex items-center justify-between text-[11px] text-white/80">
                                      <span>@teknotemu</span>
                                      <span>Terima kasih sudah membaca!</span>
                                    </div>
                                  ) : (
                                    <div className="relative z-10 flex items-end justify-between gap-3 pt-1">
                                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-yellow-400 text-slate-950 shadow-sm">
                                        {slide.role} • {mascot.label}
                                      </span>
                                      <div
                                        className="w-28 h-32 sm:w-32 sm:h-36 shrink-0 flex items-end justify-end -mb-6 -mr-2 pointer-events-none"
                                        style={{ animation: 'floatMascot 2.8s ease-in-out infinite' }}
                                      >
                                        <img
                                          src={mascot.src}
                                          alt={mascot.label}
                                          className="w-full h-full object-contain object-bottom drop-shadow-xl"
                                        />
                                      </div>
                                    </div>
                                  )}
                                </div>

                                {/* Expression Picker (for content slides) */}
                                {!isHook && !isCta && (
                                  <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                                    {Object.entries(MASCOT_EXPRESSIONS).map(([key, item]) => (
                                      <button
                                        key={key}
                                        onClick={() => handleChangeSlideExpression(activeSlideIdx, key)}
                                        className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                                          exprKey === key
                                            ? 'bg-blue-600 text-white border-blue-400'
                                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                                        }`}
                                      >
                                        {item.label}
                                      </button>
                                    ))}
                                  </div>
                                )}

                                {/* Download Actions Row */}
                                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2 border-t border-slate-800/80">
                                  <button
                                    onClick={() => handleDownloadSingleSlide(activeSlideIdx)}
                                    disabled={isDownloading}
                                    className="w-full sm:w-auto justify-center px-3.5 py-2.5 sm:py-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-xs font-medium text-slate-200 flex items-center gap-1.5 disabled:opacity-40 transition-colors"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                    Download Slide Ini
                                  </button>
                                  <button
                                    onClick={handleDownloadAllSlides}
                                    disabled={isDownloading}
                                    className="w-full sm:w-auto justify-center px-4 py-2.5 sm:py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white flex items-center gap-1.5 disabled:opacity-40 transition-colors"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                    Download All ({selectedArticle.slides.length} Slide)
                                  </button>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      )}

                      {selectedArticle.outline && (
                        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                          <p className="text-xs font-semibold text-slate-300 mb-2">
                            Kerangka (Pass 1 Output):
                          </p>
                          <ul className="space-y-1 text-xs text-slate-400 list-disc list-inside">
                            {selectedArticle.outline.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="space-y-4 text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                        {selectedArticle.content}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-10 text-center text-slate-400 text-sm">
                    Pilih artikel di sebelah kiri untuk membaca pratinjau.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <Database className="w-5 h-5 text-blue-400" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">Koneksi Supabase</h3>
                    <p className="text-xs text-slate-400">
                      Di aplikasi lokal (file ZIP), isi variabel ini di file <code className="text-blue-400">.env</code> agar tersambung langsung ke database.
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">
                      VITE_SUPABASE_URL
                    </label>
                    <input
                      type="text"
                      value={supabaseConfig.url}
                      onChange={(e) =>
                        setSupabaseConfig({ ...supabaseConfig, url: e.target.value })
                      }
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-mono text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">
                      VITE_SUPABASE_ANON_KEY
                    </label>
                    <input
                      type="password"
                      value={supabaseConfig.anonKey}
                      onChange={(e) =>
                        setSupabaseConfig({ ...supabaseConfig, anonKey: e.target.value })
                      }
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-mono text-slate-200"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <Images className="w-5 h-5 text-pink-400" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">API Unsplash (Untuk Cover & Carousel IG)</h3>
                    <p className="text-xs text-slate-400">
                      Dipakai oleh Python worker untuk mengambil foto bebas lisensi di tiap artikel dan slide carousel. Simpan Access Key di <code className="text-blue-400">worker/.env</code>.
                    </p>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    UNSPLASH_ACCESS_KEY (untuk worker/.env)
                  </label>
                  <input
                    type="password"
                    placeholder="Isi Access Key dari unsplash.com/developers..."
                    value={supabaseConfig.unsplashKey}
                    onChange={(e) =>
                      setSupabaseConfig({ ...supabaseConfig, unsplashKey: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-mono text-slate-200"
                  />
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
                <h3 className="text-sm font-semibold text-white">Cara Menjalankan Python Worker</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Ekstrak file <code className="text-blue-400">evergreen_content_suite.zip</code> yang sudah disertakan, jalankan <code className="text-blue-400">supabase/schema.sql</code> di SQL Editor Supabase, lalu jalankan perintah berikut di terminal:
                </p>
                <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-emerald-400 overflow-x-auto">
{`cd worker
pip install -r requirements.txt
cp .env.example .env   # isi GEMINI_API_KEY, SUPABASE_URL, SERVICE_ROLE_KEY
python evergreen_worker.py`}
                </pre>
              </div>
            </div>
          )}
        </div>
      </main>

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">Tambah Topik Evergreen</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTopic} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Topik / Keyword Utama *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Misal: Cara Setup Docker untuk Proyek Python di VPS"
                  value={newTopic.keyword}
                  onChange={(e) => setNewTopic({ ...newTopic, keyword: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Jenis Konten (Template)
                  </label>
                  <select
                    value={newTopic.content_type}
                    onChange={(e) =>
                      setNewTopic({ ...newTopic, content_type: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  >
                    {CONTENT_TYPES.map((ct) => (
                      <option key={ct.id} value={ct.id}>
                        {ct.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Kategori
                  </label>
                  <select
                    value={newTopic.category_slug}
                    onChange={(e) =>
                      setNewTopic({ ...newTopic, category_slug: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Angle / Catatan Khusus Editor
                </label>
                <textarea
                  rows={2}
                  placeholder="Misal: Fokus untuk pemula, jelaskan perbedaan image dan container..."
                  value={newTopic.angle}
                  onChange={(e) => setNewTopic({ ...newTopic, angle: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  URL Referensi Fakta (Opsional, pisahkan koma)
                </label>
                <input
                  type="text"
                  placeholder="https://docs.docker.com/get-started/"
                  value={newTopic.reference_urls}
                  onChange={(e) =>
                    setNewTopic({ ...newTopic, reference_urls: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
                >
                  Simpan ke Antrean
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mobile PWA Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 grid grid-cols-4 px-2 py-1.5">
        <button
          onClick={() => setActiveTab('topics')}
          className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
            activeTab === 'topics' ? 'text-blue-400 bg-blue-500/10' : 'text-slate-400'
          }`}
        >
          <ListTodo className="w-4 h-4 mb-0.5" />
          <span>Topik ({stats.pendingTopics})</span>
        </button>
        <button
          onClick={() => setActiveTab('prompts')}
          className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
            activeTab === 'prompts' ? 'text-blue-400 bg-blue-500/10' : 'text-slate-400'
          }`}
        >
          <Terminal className="w-4 h-4 mb-0.5" />
          <span>Prompt</span>
        </button>
        <button
          onClick={() => { setActiveTab('articles'); setMobileShowReader(false); }}
          className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
            activeTab === 'articles' ? 'text-blue-400 bg-blue-500/10' : 'text-slate-400'
          }`}
        >
          <FileText className="w-4 h-4 mb-0.5" />
          <span>Draf ({stats.totalDrafts})</span>
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
            activeTab === 'settings' ? 'text-blue-400 bg-blue-500/10' : 'text-slate-400'
          }`}
        >
          <Sliders className="w-4 h-4 mb-0.5" />
          <span>Setting</span>
        </button>
      </nav>
    </div>
  );
}
