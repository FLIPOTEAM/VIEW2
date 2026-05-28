import { useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

// Display helper: round pct, floor anything < 1% to 0
const rPct = n => { const r = Math.round(n); return r < 1 ? 0 : r; };

// ─── CHARACTER DATA (from Excel BT computation) ────────────────────────────
const CHAR_COLORS = {
  char_0:"#2563a8", char_1:"#e11d48", char_2:"#0ea5e9", char_3:"#f43f5e",
  char_4:"#a16207", char_5:"#eab308", char_6:"#7c3aed", char_7:"#16a34a",
  char_8:"#475569", char_9:"#b91c1c", char_10:"#6d28d9", char_11:"#15803d",
  char_12:"#db2777", char_13:"#d97706", char_14:"#f59e0b", char_15:"#dc2626",
  char_16:"#1e293b", char_17:"#ea580c",
};
const CHAR_AVATAR = {
  char_0:{emoji:"🧑‍💼",label:"Obama"},    char_1:{emoji:"🇺🇸",label:"Trump"},
  char_2:{emoji:"🛡️",label:"Cap. America"}, char_3:{emoji:"🎀",label:"Elmo"},
  char_4:{emoji:"🐻",label:"Rilakkuma"},   char_5:{emoji:"⚡",label:"Pikachu"},
  char_6:{emoji:"🩸",label:"L. Watch"},    char_7:{emoji:"⚾",label:"Messi"},
  char_8:{emoji:"🎮",label:"Master Chief"},char_9:{emoji:"⚔️",label:"Kratos"},
  char_10:{emoji:"🕷️",label:"Vecna"},     char_11:{emoji:"👾",label:"Predator"},
  char_12:{emoji:"💗",label:"Black Pink"},char_13:{emoji:"🎸",label:"Ed Sheeran"},
  char_14:{emoji:"🔵",label:"SpongeBob Squarepants"},  char_15:{emoji:"🏴‍☠️",label:"Luffy"},
  char_16:{emoji:"🌑",label:"Darth Vader"},char_17:{emoji:"⚾",label:"Lebron James"},
};
const CHAR_FRANCHISE = {
  char_0:"U.S. Politics", char_1:"U.S. Politics", char_2:"Marvel (MCU)",
  char_3:"Sanrio", char_4:"San-X", char_5:"Pokémon",
  char_6:"Blood Blockade Battlefront", char_7:"Baseball / KBO",
  char_8:"Halo", char_9:"God of War", char_10:"Stranger Things",
  char_11:"Predator", char_12:"K-Drama", char_13:"K-Drama",
  char_14:"SpongeBob Squarepants", char_15:"One Piece", char_16:"Star Wars",
  char_17:"Baseball / MLB",
};
const CHAR_GENRE = {
  char_0:"Celebrities", char_1:"Celebrities", char_2:"Science Fiction",
  char_3:"Western Cartoons", char_4:"Kawaii", char_5:"Kawaii",
  char_6:"Anime", char_7:"Sports", char_8:"Games",
  char_9:"Games", char_10:"Horror", char_11:"Horror",
  char_12:"Musician", char_13:"Musician", char_14:"Western Cartoons",
  char_15:"Anime", char_16:"Science Fiction", char_17:"Sports",
};
const CHAR_NAME_TO_ID = {
  "Barack Obama":"char_0","Donal Trump":"char_1","Captain America":"char_2",
  "Elmo":"char_3","Rilakkuma":"char_4","Pikachu":"char_5",
  "Leonardo Watch":"char_6","Messi":"char_7","Master Chief":"char_8",
  "Kratos":"char_9","Vecna":"char_10","Predator":"char_11",
  "Black Pink":"char_12","Ed Sheeran":"char_13","SpongeBob Squarepants":"char_14",
  "Luffy":"char_15","Darth Vader":"char_16","Lebron James":"char_17",
};
const CHAR_OVERALL = [
  {id:"char_5", name:"Pikachu",        genre:"Kawaii",          pct:12.8},
  {id:"char_14",name:"SpongeBob Squarepants",        genre:"Western Cartoons",pct:8.7},
  {id:"char_4", name:"Rilakkuma",       genre:"Kawaii",          pct:8.1},
  {id:"char_12",name:"Black Pink",     genre:"Musician",        pct:7.9},
  {id:"char_13",name:"Ed Sheeran",    genre:"Musician",        pct:7.7},
  {id:"char_3", name:"Elmo",     genre:"Western Cartoons",pct:7.6},
  {id:"char_16",name:"Darth Vader",     genre:"Science Fiction", pct:6.9},
  {id:"char_15",name:"Luffy",           genre:"Anime",           pct:6.7},
  {id:"char_7", name:"Messi",    genre:"Sports",          pct:5.9},
  {id:"char_6", name:"Leonardo Watch",  genre:"Anime",           pct:5.4},
  {id:"char_2", name:"Captain America", genre:"Science Fiction", pct:5.0},
  {id:"char_0", name:"Barack Obama",    genre:"Celebrities",     pct:4.9},
  {id:"char_8", name:"Master Chief",    genre:"Games",           pct:3.5},
  {id:"char_1", name:"Donal Trump",     genre:"Celebrities",     pct:2.6},
  {id:"char_9", name:"Kratos",          genre:"Games",           pct:2.0},
  {id:"char_11",name:"Predator",        genre:"Horror",          pct:1.7},
  {id:"char_10",name:"Vecna",           genre:"Horror",          pct:1.5},
  {id:"char_17",name:"Lebron James",     genre:"Sports",          pct:1.1},
];
const CHAR_BY_LOCATION = {
  Singapore:  [{id:"char_5",name:"Pikachu",pct:49.9},{id:"char_14",name:"SpongeBob Squarepants",pct:49.9},{id:"char_0",name:"Barack Obama",pct:0.0},{id:"other",name:"Other",pct:0.2}],
  Indonesia:  [{id:"char_15",name:"Luffy",pct:17.5},{id:"char_16",name:"Darth Vader",pct:14.8},{id:"char_6",name:"L. Watch",pct:6.5},{id:"other",name:"Other",pct:61.2}],
  Thailand:   [{id:"char_5",name:"Pikachu",pct:44.8},{id:"char_3",name:"Elmo",pct:14.8},{id:"char_4",name:"Rilakkuma",pct:14.8},{id:"other",name:"Other",pct:25.6}],
  Malaysia:   [{id:"char_5",name:"Pikachu",pct:28.3},{id:"char_0",name:"B. Obama",pct:14.3},{id:"char_4",name:"Rilakkuma",pct:9.8},{id:"other",name:"Other",pct:47.6}],
  Philippines:[{id:"char_12",name:"Black Pink",pct:24.0},{id:"char_13",name:"Ed Sheeran",pct:11.5},{id:"char_0",name:"B. Obama",pct:8.4},{id:"other",name:"Other",pct:56.1}],
};
const CHAR_BY_AGE = {
  "Under 25":[{id:"char_13",name:"Ed Sheeran",pct:24.0},{id:"char_12",name:"Black Pink",pct:17.7},{id:"char_0",name:"B. Obama",pct:5.8},{id:"other",name:"Other",pct:52.5}],
  "25–34":   [{id:"char_5",name:"Pikachu",pct:57.1},{id:"char_14",name:"SpongeBob Squarepants",pct:14.6},{id:"char_4",name:"Rilakkuma",pct:6.2},{id:"other",name:"Other",pct:22.1}],
  "35–44":   [{id:"char_15",name:"Luffy",pct:20.2},{id:"char_16",name:"Darth Vader",pct:14.1},{id:"char_6",name:"L. Watch",pct:8.9},{id:"other",name:"Other",pct:56.8}],
  "45+":     [{id:"char_5",name:"Pikachu",pct:99.1},{id:"char_4",name:"Rilakkuma",pct:0.9},{id:"char_0",name:"Obama",pct:0.0},{id:"other",name:"Other",pct:0.0}],
};
const CHAR_BY_GENDER = {
  Female:[{id:"char_5",name:"Pikachu",pct:30.5},{id:"char_14",name:"SpongeBob Squarepants",pct:11.8},{id:"char_3",name:"Elmo",pct:10.3},{id:"other",name:"Other",pct:47.4}],
  Male:  [{id:"char_12",name:"Black Pink",pct:36.1},{id:"char_13",name:"Ed Sheeran",pct:11.1},{id:"char_16",name:"Darth Vader",pct:11.1},{id:"other",name:"Other",pct:41.7}],
};

// ─── GENRE DATA ───────────────────────────────────────────────────────────────
const GENRE_COLORS = {
  "Kawaii":"#f59e0b","Western Cartoons":"#3b82f6","Musician":"#ec4899",
  "Anime":"#8b5cf6","Science Fiction":"#06b6d4","Celebrities":"#64748b",
  "Sports":"#22c55e","Games":"#f97316","Horror":"#dc2626",
};
const GENRE_EMOJI = {
  "Kawaii":"🌸","Western Cartoons":"📺","Musician":"🎵","Anime":"⚔️",
  "Science Fiction":"🚀","Celebrities":"🎭","Sports":"⚽","Games":"🎮","Horror":"💀",
};
const GENRE_CHARS = {
  "Kawaii":["Rilakkuma","Pikachu"],"Western Cartoons":["Elmo","SpongeBob Squarepants"],
  "Musician":["Black Pink","Ed Sheeran"],"Anime":["Leonardo Watch","Luffy"],
  "Science Fiction":["Captain America","Darth Vader"],"Celebrities":["Barack Obama","Donal Trump"],
  "Sports":["Messi","Lebron James"],"Games":["Master Chief","Kratos"],"Horror":["Vecna","Predator"],
};
const GENRE_OVERALL = [
  {genre:"Kawaii",pct:20.58},{genre:"Western Cartoons",pct:16.56},{genre:"Musician",pct:15.89},
  {genre:"Anime",pct:12.43},{genre:"Science Fiction",pct:12.13},{genre:"Celebrities",pct:7.49},
  {genre:"Sports",pct:5.83},{genre:"Games",pct:5.63},{genre:"Horror",pct:3.45},
];
const GENRE_BY_LOCATION = {
  Singapore:  {data:[{g:"Kawaii",pct:32.04},{g:"Western Cartoons",pct:28.87},{g:"Science Fiction",pct:16.24},{g:"Other",pct:22.85}]},
  Indonesia:  {data:[{g:"Anime",pct:22.23},{g:"Science Fiction",pct:16.19},{g:"Western Cartoons",pct:12.02},{g:"Other",pct:49.56}]},
  Thailand:   {data:[{g:"Kawaii",pct:54.29},{g:"Western Cartoons",pct:29.17},{g:"Musician",pct:7.27},{g:"Other",pct:9.27}]},
  Malaysia:   {data:[{g:"Kawaii",pct:34.47},{g:"Celebrities",pct:18.47},{g:"Western Cartoons",pct:15.72},{g:"Other",pct:31.34}]},
  Philippines:{data:[{g:"Musician",pct:33.92},{g:"Celebrities",pct:17.02},{g:"Science Fiction",pct:12.24},{g:"Other",pct:36.82}]},
};
const GENRE_BY_AGE = {
  "Under 25":{data:[{g:"Musician",pct:41.39},{g:"Kawaii",pct:10.85},{g:"Celebrities",pct:10.2},{g:"Other",pct:37.56}]},
  "25–34":   {data:[{g:"Kawaii",pct:44.81},{g:"Western Cartoons",pct:27.85},{g:"Anime",pct:10.76},{g:"Other",pct:16.58}]},
  "35–44":   {data:[{g:"Anime",pct:27.47},{g:"Science Fiction",pct:20.47},{g:"Musician",pct:12.11},{g:"Other",pct:39.95}]},
  "45+":     {data:[{g:"Kawaii",pct:99.89},{g:"Western Cartoons",pct:0.11},{g:"Other",pct:0.0}]},
};
const GENRE_BY_GENDER = {
  Female:{data:[{g:"Kawaii",pct:34.97},{g:"Western Cartoons",pct:23.99},{g:"Anime",pct:10.23},{g:"Other",pct:30.81}]},
  Male:  {data:[{g:"Musician",pct:42.0},{g:"Science Fiction",pct:13.91},{g:"Celebrities",pct:11.22},{g:"Other",pct:32.87}]},
};
const WIN_MATRIX = {
  "Celebrities":     {"Science Fiction":13,"Western Cartoons":14,"Kawaii":14,"Anime":15,"Sports":20,"Games":22,"Horror":27,"Musician":14},
  "Science Fiction": {"Celebrities":27,"Western Cartoons":13,"Kawaii":15,"Anime":17,"Sports":29,"Games":29,"Horror":33,"Musician":16},
  "Western Cartoons":{"Celebrities":26,"Science Fiction":27,"Kawaii":16,"Anime":30,"Sports":26,"Games":30,"Horror":31,"Musician":19},
  "Kawaii":          {"Celebrities":26,"Science Fiction":25,"Western Cartoons":24,"Anime":30,"Sports":31,"Games":32,"Horror":31,"Musician":22},
  "Anime":           {"Celebrities":25,"Science Fiction":23,"Western Cartoons":10,"Kawaii":10,"Sports":33,"Games":29,"Horror":33,"Musician":18},
  "Sports":          {"Celebrities":20,"Science Fiction":11,"Western Cartoons":15,"Kawaii":9,"Anime":7,"Games":21,"Horror":25,"Musician":11},
  "Games":           {"Celebrities":18,"Science Fiction":11,"Western Cartoons":10,"Kawaii":8,"Anime":11,"Sports":19,"Horror":28,"Musician":11},
  "Horror":          {"Celebrities":13,"Science Fiction":7,"Western Cartoons":9,"Kawaii":9,"Anime":7,"Sports":15,"Games":12,"Musician":8},
  "Musician":        {"Celebrities":26,"Science Fiction":24,"Western Cartoons":21,"Kawaii":18,"Anime":22,"Sports":29,"Games":29,"Horror":32},
};

// ─── PRODUCT DATA (tier-aware, from Vote History_Product BT computation) ──────
// Product char IDs: char_18–char_35, mapped back to IP char_0–char_17 for colours/avatars
const PROD_META = [
  {pid:"char_18",id:"char_0", product:"Pencil Case",   category:"Stationary"},
  {pid:"char_19",id:"char_1", product:"Pencil",         category:"Stationary"},
  {pid:"char_20",id:"char_2", product:"Shirt",          category:"Clothing"},
  {pid:"char_21",id:"char_3", product:"Socks",          category:"Clothing"},
  {pid:"char_22",id:"char_4", product:"Plush Keychain", category:"Accessories"},
  {pid:"char_23",id:"char_5", product:"Waterbottles",   category:"Accessories"},
  {pid:"char_24",id:"char_6", product:"E-Book",         category:"Publishing"},
  {pid:"char_25",id:"char_7", product:"Books",          category:"Publishing"},
  {pid:"char_26",id:"char_8", product:"Snacks",         category:"F&B"},
  {pid:"char_27",id:"char_9", product:"Biscuits",       category:"F&B"},
  {pid:"char_28",id:"char_10",product:"School Bag",     category:"Back to School"},
  {pid:"char_29",id:"char_11",product:"School Bag",     category:"Back to School"},
  {pid:"char_30",id:"char_12",product:"Shoes",          category:"Footwear"},
  {pid:"char_31",id:"char_13",product:"Slippers",       category:"Footwear"},
  {pid:"char_32",id:"char_14",product:"Bed Sheets",     category:"Home Wear"},
  {pid:"char_33",id:"char_15",product:"Lamp",           category:"Home Wear"},
  {pid:"char_34",id:"char_16",product:"Blind Box",      category:"Toys"},
  {pid:"char_35",id:"char_17",product:"Figurine",       category:"Toys"},
];
// pct per tier, sorted descending
const PROD_PCT = {
  top10: {
    "char_20":99.1,"char_22":0.9,"char_18":0.0,"char_19":0.0,"char_21":0.0,
    "char_23":0.0,"char_24":0.0,"char_25":0.0,"char_26":0.0,"char_27":0.0,
    "char_28":0.0,"char_29":0.0,"char_30":0.0,"char_31":0.0,"char_32":0.0,
    "char_33":0.0,"char_34":0.0,"char_35":0.0,
  },
  top30: {
    "char_20":22.9,"char_22":19.6,"char_21":13.0,"char_31":5.1,"char_32":4.5,
    "char_35":4.5,"char_24":4.3,"char_25":4.1,"char_33":4.1,"char_23":3.4,
    "char_29":3.1,"char_19":2.8,"char_30":2.8,"char_18":1.9,"char_26":1.5,
    "char_28":1.4,"char_27":0.8,"char_34":0.4,
  },
  top100: {
    "char_22":12.8,"char_31":8.5,"char_21":8.1,"char_29":8.1,"char_30":7.8,
    "char_20":7.7,"char_32":6.7,"char_33":6.7,"char_24":5.8,"char_23":5.3,
    "char_35":5.3,"char_19":4.9,"char_25":3.4,"char_18":2.8,"char_26":2.0,
    "char_28":1.6,"char_27":1.5,"char_34":1.1,
  },
};
function getProductData(tier) {
  const pcts = PROD_PCT[tier];
  return PROD_META
    .map(m => ({...m, pct: pcts[m.pid]||0}))
    .sort((a,b) => b.pct - a.pct);
}
function getCategoryData(tier) {
  const prod = getProductData(tier);
  const cats = {};
  prod.forEach(p => { cats[p.category] = (cats[p.category]||0) + p.pct; });
  return Object.entries(cats)
    .map(([cat,pct]) => ({cat, pct: Math.round(pct*10)/10}))
    .sort((a,b) => b.pct - a.pct);
}

const CAT_COLORS = {
  "Accessories":"#f59e0b","Footwear":"#ec4899","Home Wear":"#8b5cf6",
  "Clothing":"#3b82f6","Publishing":"#06b6d4","Toys":"#f97316",
  "Stationary":"#22c55e","F&B":"#dc2626","Back to School":"#64748b",
};
const CAT_EMOJI = {
  "Accessories":"👜","Footwear":"👟","Home Wear":"🛋️",
  "Clothing":"👕","Publishing":"📚","Toys":"🧸",
  "Stationary":"✏️","F&B":"🍪","Back to School":"🎒",
};

// ─── STYLE GUIDE / ASSET DATA (tier-aware, from Vote History_Assets BT computation) ───
// Asset IDs: char_0 (Asset#1), char_36–char_52 (Asset#2–18)
// Mapped to IP chars for colours/avatars/patterns
const STYLE_META = [
  {id:"char_0", guide:"Asset #1",  char:"Barack Obama"},
  {id:"char_1", guide:"Asset #2",  char:"Donal Trump"},
  {id:"char_2", guide:"Asset #3",  char:"Captain America"},
  {id:"char_3", guide:"Asset #4",  char:"Elmo"},
  {id:"char_4", guide:"Asset #5",  char:"Rilakkuma"},
  {id:"char_5", guide:"Asset #6",  char:"Pikachu"},
  {id:"char_6", guide:"Asset #7",  char:"Leonardo Watch"},
  {id:"char_7", guide:"Asset #8",  char:"Messi"},
  {id:"char_8", guide:"Asset #9",  char:"Master Chief"},
  {id:"char_9", guide:"Asset #10", char:"Kratos"},
  {id:"char_10",guide:"Asset #11", char:"Vecna"},
  {id:"char_11",guide:"Asset #12", char:"Predator"},
  {id:"char_12",guide:"Asset #13", char:"Black Pink"},
  {id:"char_13",guide:"Asset #14", char:"Ed Sheeran"},
  {id:"char_14",guide:"Asset #15", char:"SpongeBob Squarepants"},
  {id:"char_15",guide:"Asset #16", char:"Luffy"},
  {id:"char_16",guide:"Asset #17", char:"Darth Vader"},
  {id:"char_17",guide:"Asset #18", char:"Lebron James"},
];
const STYLE_PCT = {
  top10: {
    "char_3":99.0,"char_5":0.9,
    "char_0":0.0,"char_1":0.0,"char_2":0.0,"char_4":0.0,"char_6":0.0,"char_7":0.0,
    "char_8":0.0,"char_9":0.0,"char_10":0.0,"char_11":0.0,"char_12":0.0,"char_13":0.0,
    "char_14":0.0,"char_15":0.0,"char_16":0.0,"char_17":0.0,
  },
  top30: {
    "char_3":21.3,"char_5":21.3,"char_4":12.6,"char_14":5.8,"char_15":4.7,
    "char_16":4.7,"char_7":4.5,"char_8":4.3,"char_6":3.9,"char_2":3.0,
    "char_12":3.0,"char_13":3.0,"char_0":1.9,"char_1":1.7,"char_9":1.6,
    "char_11":1.6,"char_10":0.8,"char_17":0.5,
  },
  top100: {
    "char_5":12.8,"char_14":8.7,"char_4":8.1,"char_12":7.9,"char_13":7.7,
    "char_3":7.6,"char_16":6.9,"char_15":6.7,"char_7":5.9,"char_6":5.4,
    "char_2":5.0,"char_0":4.9,"char_8":3.5,"char_1":2.6,"char_9":2.0,
    "char_11":1.7,"char_10":1.5,"char_17":1.1,
  },
};
function getStyleData(tier) {
  const pcts = STYLE_PCT[tier];
  return STYLE_META
    .map(m => ({...m, pct: pcts[m.id]||0}))
    .sort((a,b) => b.pct - a.pct);
}

const GENRES = Object.keys(GENRE_COLORS);
const FLAGS = {Singapore:"🇸🇬",Indonesia:"🇮🇩",Thailand:"🇹🇭",Malaysia:"🇲🇾",Philippines:"🇵🇭"};
const GENDER_ICON = {Female:"♀",Male:"♂"};

// ─── PER-TIER PRE-COMPUTED BT DATA ────────────────────────────────────────────
// Top 10% = Jean only (153 votes, Indonesia, 25-34, Female)
// Top 30% = Jean + Yura + Jaelee (461 votes)
// Top 100% = all 10 participants (1,533 votes)
const TIER_DATA = {
  top10: {
    char_overall: [
      {id:"char_3",name:"Elmo",genre:"Western Cartoons",pct:99.0},
      {id:"char_5",name:"Pikachu",genre:"Kawaii",pct:0.9},
      {id:"char_0",name:"Barack Obama",genre:"Celebrities",pct:0.0},
      {id:"char_1",name:"Donal Trump",genre:"Celebrities",pct:0.0},
      {id:"char_2",name:"Captain America",genre:"Science Fiction",pct:0.0},
      {id:"char_4",name:"Rilakkuma",genre:"Kawaii",pct:0.0},
      {id:"char_6",name:"Leonardo Watch",genre:"Anime",pct:0.0},
      {id:"char_7",name:"Messi",genre:"Sports",pct:0.0},
      {id:"char_8",name:"Master Chief",genre:"Games",pct:0.0},
      {id:"char_9",name:"Kratos",genre:"Games",pct:0.0},
      {id:"char_10",name:"Vecna",genre:"Horror",pct:0.0},
      {id:"char_11",name:"Predator",genre:"Horror",pct:0.0},
      {id:"char_12",name:"Black Pink",genre:"Musician",pct:0.0},
      {id:"char_13",name:"Ed Sheeran",genre:"Musician",pct:0.0},
      {id:"char_14",name:"SpongeBob Squarepants",genre:"Western Cartoons",pct:0.0},
      {id:"char_15",name:"Luffy",genre:"Anime",pct:0.0},
      {id:"char_16",name:"Darth Vader",genre:"Science Fiction",pct:0.0},
      {id:"char_17",name:"Lebron James",genre:"Sports",pct:0.0},
    ],
    genre_overall: [
      {genre:"Kawaii",pct:50.0},{genre:"Western Cartoons",pct:50.0},
      {genre:"Musician",pct:0.0},{genre:"Anime",pct:0.0},{genre:"Science Fiction",pct:0.0},
      {genre:"Celebrities",pct:0.0},{genre:"Sports",pct:0.0},{genre:"Games",pct:0.0},{genre:"Horror",pct:0.0},
    ],
    char_by_loc: {
      Singapore:[],
      Indonesia:[{id:"char_3",name:"Elmo",pct:99.0},{id:"char_5",name:"Pikachu",pct:0.9},{id:"other",name:"Other",pct:0.1}],
      Thailand:[],Malaysia:[],Philippines:[],
    },
    char_by_age: {
      "Under 25":[],"25–34":[{id:"char_3",name:"Elmo",pct:99.0},{id:"char_5",name:"Pikachu",pct:0.9},{id:"other",name:"Other",pct:0.1}],
      "35–44":[],"45+":[],
    },
    char_by_gender: {
      Female:[{id:"char_3",name:"Elmo",pct:99.0},{id:"char_5",name:"Pikachu",pct:0.9},{id:"other",name:"Other",pct:0.1}],
      Male:[],
    },
    genre_by_loc: {
      Singapore:[],
      Indonesia:[{g:"Kawaii",pct:50.0},{g:"Western Cartoons",pct:50.0},{g:"Other",pct:0.0}],
      Thailand:[],Malaysia:[],Philippines:[],
    },
    genre_by_age: {
      "Under 25":[],"25–34":[{g:"Kawaii",pct:50.0},{g:"Western Cartoons",pct:50.0},{g:"Other",pct:0.0}],
      "35–44":[],"45+":[],
    },
    genre_by_gender: {
      Female:[{g:"Kawaii",pct:50.0},{g:"Western Cartoons",pct:50.0},{g:"Other",pct:0.0}],
      Male:[],
    },
  },
  top30: {
    char_overall: [
      {id:"char_3",name:"Elmo",genre:"Western Cartoons",pct:21.3},
      {id:"char_5",name:"Pikachu",genre:"Kawaii",pct:21.3},
      {id:"char_4",name:"Rilakkuma",genre:"Kawaii",pct:12.6},
      {id:"char_14",name:"SpongeBob Squarepants",genre:"Western Cartoons",pct:5.8},
      {id:"char_15",name:"Luffy",genre:"Anime",pct:4.7},
      {id:"char_16",name:"Darth Vader",genre:"Science Fiction",pct:4.2},
      {id:"char_2",name:"Captain America",genre:"Science Fiction",pct:4.0},
      {id:"char_12",name:"Black Pink",genre:"Musician",pct:3.8},
      {id:"char_13",name:"Ed Sheeran",genre:"Musician",pct:3.6},
      {id:"char_6",name:"Leonardo Watch",genre:"Anime",pct:3.4},
      {id:"char_7",name:"Messi",genre:"Sports",pct:3.1},
      {id:"char_0",name:"Barack Obama",genre:"Celebrities",pct:2.9},
      {id:"char_8",name:"Master Chief",genre:"Games",pct:2.5},
      {id:"char_11",name:"Predator",genre:"Horror",pct:2.1},
      {id:"char_9",name:"Kratos",genre:"Games",pct:1.9},
      {id:"char_1",name:"Donal Trump",genre:"Celebrities",pct:1.4},
      {id:"char_10",name:"Vecna",genre:"Horror",pct:1.0},
      {id:"char_17",name:"Lebron James",genre:"Sports",pct:0.4},
    ],
    genre_overall: [
      {genre:"Kawaii",pct:34.8},{genre:"Western Cartoons",pct:22.4},{genre:"Anime",pct:9.7},
      {genre:"Science Fiction",pct:8.6},{genre:"Musician",pct:7.0},
      {genre:"Celebrities",pct:6.5},{genre:"Sports",pct:4.5},{genre:"Games",pct:4.3},{genre:"Horror",pct:2.2},
    ],
    char_by_loc: {
      Singapore:[],
      Indonesia:[{id:"char_3",name:"Elmo",pct:99.0},{id:"char_5",name:"Pikachu",pct:0.9},{id:"other",name:"Other",pct:0.1}],
      Thailand:[{id:"char_5",name:"Pikachu",pct:44.8},{id:"char_3",name:"Elmo",pct:14.8},{id:"char_4",name:"Rilakkuma",pct:14.8},{id:"other",name:"Other",pct:25.6}],
      Malaysia:[],
      Philippines:[{id:"char_3",name:"Elmo",pct:35.6},{id:"char_5",name:"Pikachu",pct:18.2},{id:"char_4",name:"Rilakkuma",pct:9.1},{id:"other",name:"Other",pct:37.1}],
    },
    char_by_age: {
      "Under 25":[{id:"char_3",name:"Elmo",pct:35.6},{id:"char_5",name:"Pikachu",pct:18.2},{id:"char_4",name:"Rilakkuma",pct:9.1},{id:"other",name:"Other",pct:37.1}],
      "25–34":[{id:"char_3",name:"Elmo",pct:99.0},{id:"char_5",name:"Pikachu",pct:0.9},{id:"other",name:"Other",pct:0.1}],
      "35–44":[],"45+":[],
    },
    char_by_gender: {
      Female:[{id:"char_3",name:"Elmo",pct:21.3},{id:"char_5",name:"Pikachu",pct:21.3},{id:"char_4",name:"Rilakkuma",pct:12.6},{id:"other",name:"Other",pct:44.8}],
      Male:[],
    },
    genre_by_loc: {
      Singapore:[],
      Indonesia:[{g:"Kawaii",pct:50.0},{g:"Western Cartoons",pct:50.0},{g:"Other",pct:0.0}],
      Thailand:[{g:"Kawaii",pct:54.3},{g:"Western Cartoons",pct:29.2},{g:"Musician",pct:7.3},{g:"Other",pct:9.2}],
      Malaysia:[],
      Philippines:[{g:"Kawaii",pct:47.5},{g:"Western Cartoons",pct:24.2},{g:"Anime",pct:9.1},{g:"Other",pct:19.2}],
    },
    genre_by_age: {
      "Under 25":[{g:"Kawaii",pct:47.5},{g:"Western Cartoons",pct:24.2},{g:"Anime",pct:9.1},{g:"Other",pct:19.2}],
      "25–34":[{g:"Kawaii",pct:50.0},{g:"Western Cartoons",pct:50.0},{g:"Other",pct:0.0}],
      "35–44":[],"45+":[],
    },
    genre_by_gender: {
      Female:[{g:"Kawaii",pct:34.8},{g:"Western Cartoons",pct:22.4},{g:"Anime",pct:9.7},{g:"Other",pct:33.1}],
      Male:[],
    },
  },
  top100: {
    char_overall: [
      {id:"char_5",name:"Pikachu",genre:"Kawaii",pct:12.8},
      {id:"char_14",name:"SpongeBob Squarepants",genre:"Western Cartoons",pct:8.7},
      {id:"char_4",name:"Rilakkuma",genre:"Kawaii",pct:8.1},
      {id:"char_12",name:"Black Pink",genre:"Musician",pct:7.9},
      {id:"char_13",name:"Ed Sheeran",genre:"Musician",pct:7.7},
      {id:"char_3",name:"Elmo",genre:"Western Cartoons",pct:7.6},
      {id:"char_16",name:"Darth Vader",genre:"Science Fiction",pct:6.9},
      {id:"char_15",name:"Luffy",genre:"Anime",pct:6.7},
      {id:"char_7",name:"Messi",genre:"Sports",pct:5.9},
      {id:"char_6",name:"Leonardo Watch",genre:"Anime",pct:5.4},
      {id:"char_2",name:"Captain America",genre:"Science Fiction",pct:5.0},
      {id:"char_0",name:"Barack Obama",genre:"Celebrities",pct:4.9},
      {id:"char_8",name:"Master Chief",genre:"Games",pct:3.5},
      {id:"char_1",name:"Donal Trump",genre:"Celebrities",pct:2.6},
      {id:"char_9",name:"Kratos",genre:"Games",pct:2.0},
      {id:"char_11",name:"Predator",genre:"Horror",pct:1.7},
      {id:"char_10",name:"Vecna",genre:"Horror",pct:1.5},
      {id:"char_17",name:"Lebron James",genre:"Sports",pct:1.1},
    ],
    genre_overall: [
      {genre:"Kawaii",pct:20.6},{genre:"Western Cartoons",pct:16.6},{genre:"Musician",pct:15.9},
      {genre:"Anime",pct:12.4},{genre:"Science Fiction",pct:12.1},
      {genre:"Celebrities",pct:7.5},{genre:"Sports",pct:5.8},{genre:"Games",pct:5.6},{genre:"Horror",pct:3.5},
    ],
    char_by_loc: {
      Singapore:[{id:"char_5",name:"Pikachu",pct:49.9},{id:"char_14",name:"SpongeBob Squarepants",pct:49.9},{id:"char_0",name:"B. Obama",pct:0.0},{id:"other",name:"Other",pct:0.2}],
      Indonesia:[{id:"char_15",name:"Luffy",pct:17.5},{id:"char_16",name:"Darth Vader",pct:14.8},{id:"char_6",name:"L. Watch",pct:6.5},{id:"other",name:"Other",pct:61.2}],
      Thailand:[{id:"char_5",name:"Pikachu",pct:44.8},{id:"char_3",name:"Elmo",pct:14.8},{id:"char_4",name:"Rilakkuma",pct:14.8},{id:"other",name:"Other",pct:25.6}],
      Malaysia:[{id:"char_5",name:"Pikachu",pct:28.3},{id:"char_0",name:"B. Obama",pct:14.3},{id:"char_4",name:"Rilakkuma",pct:9.8},{id:"other",name:"Other",pct:47.6}],
      Philippines:[{id:"char_12",name:"Black Pink",pct:24.0},{id:"char_13",name:"Ed Sheeran",pct:11.5},{id:"char_0",name:"B. Obama",pct:8.4},{id:"other",name:"Other",pct:56.1}],
    },
    char_by_age: {
      "Under 25":[{id:"char_13",name:"Ed Sheeran",pct:24.0},{id:"char_12",name:"Black Pink",pct:17.7},{id:"char_0",name:"B. Obama",pct:5.8},{id:"other",name:"Other",pct:52.5}],
      "25–34":[{id:"char_5",name:"Pikachu",pct:57.1},{id:"char_14",name:"SpongeBob Squarepants",pct:14.6},{id:"char_4",name:"Rilakkuma",pct:6.2},{id:"other",name:"Other",pct:22.1}],
      "35–44":[{id:"char_15",name:"Luffy",pct:20.2},{id:"char_16",name:"Darth Vader",pct:14.1},{id:"char_6",name:"L. Watch",pct:8.9},{id:"other",name:"Other",pct:56.8}],
      "45+":[{id:"char_5",name:"Pikachu",pct:99.1},{id:"char_4",name:"Rilakkuma",pct:0.9},{id:"other",name:"Other",pct:0.0}],
    },
    char_by_gender: {
      Female:[{id:"char_5",name:"Pikachu",pct:30.5},{id:"char_14",name:"SpongeBob Squarepants",pct:11.8},{id:"char_3",name:"Elmo",pct:10.3},{id:"other",name:"Other",pct:47.4}],
      Male:[{id:"char_12",name:"Black Pink",pct:36.1},{id:"char_13",name:"Ed Sheeran",pct:11.1},{id:"char_16",name:"Darth Vader",pct:11.1},{id:"other",name:"Other",pct:41.7}],
    },
    genre_by_loc: {
      Singapore:[{g:"Kawaii",pct:32.0},{g:"Western Cartoons",pct:28.9},{g:"Science Fiction",pct:16.2},{g:"Other",pct:22.9}],
      Indonesia:[{g:"Anime",pct:22.2},{g:"Science Fiction",pct:16.2},{g:"Western Cartoons",pct:12.0},{g:"Other",pct:49.6}],
      Thailand:[{g:"Kawaii",pct:54.3},{g:"Western Cartoons",pct:29.2},{g:"Musician",pct:7.3},{g:"Other",pct:9.2}],
      Malaysia:[{g:"Kawaii",pct:34.5},{g:"Celebrities",pct:18.5},{g:"Western Cartoons",pct:15.7},{g:"Other",pct:31.3}],
      Philippines:[{g:"Musician",pct:33.9},{g:"Celebrities",pct:17.0},{g:"Science Fiction",pct:12.2},{g:"Other",pct:36.9}],
    },
    genre_by_age: {
      "Under 25":[{g:"Musician",pct:41.4},{g:"Kawaii",pct:10.9},{g:"Celebrities",pct:10.2},{g:"Other",pct:37.5}],
      "25–34":[{g:"Kawaii",pct:44.8},{g:"Western Cartoons",pct:27.9},{g:"Anime",pct:10.8},{g:"Other",pct:16.5}],
      "35–44":[{g:"Anime",pct:27.5},{g:"Science Fiction",pct:20.5},{g:"Musician",pct:12.1},{g:"Other",pct:40.0}],
      "45+":[{g:"Kawaii",pct:99.9},{g:"Western Cartoons",pct:0.1},{g:"Other",pct:0.0}],
    },
    genre_by_gender: {
      Female:[{g:"Kawaii",pct:35.0},{g:"Western Cartoons",pct:24.0},{g:"Anime",pct:10.2},{g:"Other",pct:30.8}],
      Male:[{g:"Musician",pct:42.0},{g:"Science Fiction",pct:13.9},{g:"Celebrities",pct:11.2},{g:"Other",pct:32.9}],
    },
  },
};

// ─── SHARED COMPONENTS ───────────────────────────────────────────────────────
function Avatar({id, size=44}) {
  const cfg = CHAR_AVATAR[id] || {emoji:"?",label:""};
  return (
    <div style={{width:size,height:size,borderRadius:"50%",background:CHAR_COLORS[id]||"#555",display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*0.42,flexShrink:0,border:"2px solid white",boxShadow:"0 2px 8px rgba(0,0,0,0.15)"}}>{cfg.emoji}</div>
  );
}
function SectionHeader({number, title}) {
  return (
    <div style={{background:"linear-gradient(90deg,#6c63ff,#818cf8)",borderRadius:8,padding:"10px 20px",display:"flex",alignItems:"center",gap:12,marginBottom:24}}>
      <span style={{color:"white",fontWeight:700,fontSize:16}}>{number}.</span>
      <span style={{color:"white",fontWeight:700,fontSize:16,fontFamily:"Georgia,serif"}}>{title}</span>
      <div style={{marginLeft:"auto",display:"flex",gap:3}}>{[0,1,2].map(i=><div key={i} style={{width:8,height:8,borderRadius:"50%",background:"rgba(255,255,255,0.6)"}}/>)}</div>
    </div>
  );
}
function MetricBadge({label, color}) {
  return (
    <span style={{display:"inline-flex",alignItems:"center",gap:5,padding:"3px 10px",borderRadius:12,background:`${color}18`,border:`1px solid ${color}44`,fontSize:11,color:color,fontWeight:600}}>
      <span style={{width:6,height:6,borderRadius:"50%",background:color}}/>
      {label}
    </span>
  );
}
const PieTooltip = ({active,payload}) => {
  if (active && payload?.length) return (
    <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:8,padding:"8px 12px",boxShadow:"0 4px 12px rgba(0,0,0,0.1)"}}>
      <p style={{margin:0,fontWeight:600,fontSize:12,color:"#111827"}}>{payload[0].name}</p>
      <p style={{margin:0,fontSize:12,color:"#6c63ff"}}>{rPct(payload[0].value)}%</p>
    </div>
  );
  return null;
};
function SubTab({label, active, onClick}) {
  return (
    <button onClick={onClick} style={{padding:"6px 16px",borderRadius:20,cursor:"pointer",background:active?"#6c63ff":"transparent",color:active?"white":"#6b7280",fontSize:12,fontWeight:600,border:`1px solid ${active?"#6c63ff":"#e5e7eb"}`,transition:"all 0.15s"}}>{label}</button>
  );
}
function CharSegmentChart({data, title, subtitle}) {
  return (
    <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"18px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
      <div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:2}}>{title}</div>
      {subtitle && <div style={{fontSize:11,color:"#9ca3af",marginBottom:10}}>{subtitle}</div>}
      <ResponsiveContainer width="100%" height={140}>
        <PieChart><Pie data={data} dataKey="pct" nameKey="name" cx="50%" cy="50%" outerRadius={58} innerRadius={26} paddingAngle={2}>
          {data.map((e,i)=><Cell key={i} fill={e.id==="other"?"#f3f4f6":(CHAR_COLORS[e.id]||"#94a3b8")} stroke={e.id==="other"?"#d1d5db":"white"} strokeWidth={2}/>)}
        </Pie><Tooltip content={<PieTooltip/>}/></PieChart>
      </ResponsiveContainer>
      <div style={{display:"flex",flexDirection:"column",gap:4,marginTop:8}}>
        {data.map((d,i)=>{const color=d.id==="other"?"#9ca3af":(CHAR_COLORS[d.id]||"#94a3b8");return(
          <div key={i} style={{display:"flex",alignItems:"center",gap:6}}>
            <div style={{width:10,height:10,borderRadius:"50%",background:d.id==="other"?"#f3f4f6":(CHAR_COLORS[d.id]||"#94a3b8"),flexShrink:0}}/>
            <span style={{fontSize:10,color:d.id==="other"?"#9ca3af":"#374151",flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{d.name}</span>
            <span style={{fontSize:10,fontWeight:600,color,flexShrink:0}}>{rPct(d.pct)}%</span>
          </div>
        );})}
      </div>
    </div>
  );
}
function GenreSegmentChart({data, title}) {
  if (!data || data.length === 0) return (
    <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"18px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
      <div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:8}}>{title}</div>
      <div style={{fontSize:11,color:"#9ca3af",textAlign:"center",padding:"20px 0"}}>No data for this tier</div>
    </div>
  );
  const pieData = data.map(d=>({name:d.g,value:d.pct,color:d.g==="Other"?"#f3f4f6":(GENRE_COLORS[d.g]||"#94a3b8")}));
  return (
    <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"18px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
      <div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:2}}>{title}</div>
      <ResponsiveContainer width="100%" height={140}>
        <PieChart><Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={58} innerRadius={26} paddingAngle={2}>
          {pieData.map((e,i)=><Cell key={i} fill={e.color} stroke={e.name==="Other"?"#d1d5db":"white"} strokeWidth={2}/>)}
        </Pie><Tooltip content={<PieTooltip/>}/></PieChart>
      </ResponsiveContainer>
      <div style={{display:"flex",flexDirection:"column",gap:4,marginTop:8}}>
        {pieData.map((d,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:6}}>
            <div style={{width:10,height:10,borderRadius:"50%",background:d.name==="Other"?"#f3f4f6":(d.color||"#94a3b8"),flexShrink:0}}/>
            <span style={{fontSize:10,color:d.name==="Other"?"#9ca3af":"#374151",flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{d.name}</span>
            <span style={{fontSize:10,fontWeight:600,color:d.name==="Other"?"#9ca3af":d.color,flexShrink:0}}>{rPct(d.value)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
function RankCard({rank, id, name, subtitle, pct}) {
  const isFirst=rank===1;
  const label=rank===1?"1st":rank===2?"2nd":"3rd";
  return (
    <div style={{background:isFirst?"#f5f3ff":"white",border:`1px solid ${isFirst?"#6c63ff":"#e5e7eb"}`,borderRadius:10,padding:"10px 14px",display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
      <div style={{fontWeight:700,fontSize:13,color:isFirst?"#6c63ff":"#9ca3af",width:28,flexShrink:0}}>{label}</div>
      <div style={{width:14,height:14,borderRadius:"50%",background:CHAR_COLORS[id]||"#94a3b8",flexShrink:0}}/>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:12,fontWeight:600,color:"#111827",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{name}</div>
        {subtitle && <div style={{fontSize:10,color:"#9ca3af"}}>{subtitle}</div>}
      </div>
      <div style={{fontSize:16,fontWeight:700,color:isFirst?"#6c63ff":"#374151"}}>{pct}<span style={{fontSize:10,color:"#9ca3af"}}>%</span></div>
    </div>
  );
}
function GenreRankCard({rank, genre, pct}) {
  const isFirst=rank===1;
  const label=rank===1?"1st":rank===2?"2nd":"3rd";
  const color=GENRE_COLORS[genre]||"#6c63ff";
  return (
    <div style={{background:isFirst?`${color}10`:"white",border:`1px solid ${isFirst?color+"44":"#e5e7eb"}`,borderRadius:10,padding:"10px 14px",display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
      <div style={{fontWeight:700,fontSize:13,color:isFirst?color:"#9ca3af",width:28,flexShrink:0}}>{label}</div>
      <div style={{width:14,height:14,borderRadius:"50%",background:color,flexShrink:0}}/>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:12,fontWeight:600,color:"#111827"}}>{genre}</div>
        <div style={{fontSize:10,color:"#6b7280"}}>{GENRE_CHARS[genre]?.join(" · ")}</div>
      </div>
      <div style={{fontSize:16,fontWeight:700,color:isFirst?color:"#374151"}}>{pct}<span style={{fontSize:10,color:"#9ca3af"}}>%</span></div>
    </div>
  );
}

// ─── HELPER: horizontal bar list ─────────────────────────────────────────────
function BarList({items, colorFn, labelFn, iconFn, top1pct}) {
  return (
    <div style={{display:"flex",flexDirection:"column",gap:11}}>
      {items.map((d,i)=>{
        const color = colorFn(d,i);
        return (
          <div key={i} style={{display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:11,color:"#9ca3af",width:20,textAlign:"right",flexShrink:0}}>{i+1}</span>
            {iconFn && iconFn(d,i)}
            <span style={{fontSize:12,color:"#374151",width:iconFn?160:188,flexShrink:0,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",fontWeight:i<3?700:400}}>{labelFn(d)}</span>
            <div style={{flex:1,background:"#f3f4f6",borderRadius:4,height:14,overflow:"hidden"}}>
              <div style={{height:"100%",borderRadius:4,width:`${top1pct>0?(d.pct/top1pct)*100:0}%`,background:color}}/>
            </div>
            <span style={{fontSize:11,fontWeight:600,color,width:42,textAlign:"right",flexShrink:0}}>{rPct(d.pct)}%</span>
          </div>
        );
      })}
    </div>
  );
}

function NoData({tier}) {
  const meta={top10:"Jean only (Indonesia)",top30:"Jean, Yura & Jaelee",top100:"All participants"};
  return <div style={{background:"#f9fafb",border:"1px dashed #d1d5db",borderRadius:10,padding:"28px",textAlign:"center",color:"#9ca3af",fontSize:13,marginBottom:16}}>No votes from this group in this segment<br/><span style={{fontSize:11,marginTop:4,display:"block"}}>({meta[tier]})</span></div>;
}

// ─── CHARACTER SECTIONS ───────────────────────────────────────────────────────
function CharOverall({tier}) {
  const all=TIER_DATA[tier].char_overall;
  const top1=all[0];
  return (
    <div>
      <div style={{marginBottom:40}}>
        <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"24px 28px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
          
          <BarList items={all} top1pct={top1.pct} colorFn={d=>CHAR_COLORS[d.id]||"#94a3b8"} labelFn={d=>d.name} iconFn={null}/>
        </div>
      </div>
    </div>
  );
}
function CharByLocation({tier}) {
  const byLoc=TIER_DATA[tier].char_by_loc;
  return <div><div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:16,marginBottom:40}}>
    {Object.entries(byLoc).map(([loc,data])=>
      data&&data.length>0
        ? <CharSegmentChart key={loc} data={data} title={`${FLAGS[loc]} ${loc}`}/>
        : <div key={loc} style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"18px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
            <div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:8}}>{FLAGS[loc]} {loc}</div>
            <div style={{fontSize:11,color:"#9ca3af",textAlign:"center",padding:"20px 0"}}>No data for this tier</div>
          </div>
    )}
  </div></div>;
}
function CharByAge({tier}) {
  const byAge=TIER_DATA[tier].char_by_age;
  return (
    <div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:16}}>
        {Object.entries(byAge).map(([ag,data])=>
          data&&data.length>0
            ? <CharSegmentChart key={ag} data={data} title={ag} subtitle="Age Group"/>
            : <div key={ag} style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"18px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
                <div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:2}}>{ag}</div>
                <div style={{fontSize:11,color:"#9ca3af",textAlign:"center",padding:"20px 0"}}>No data for this tier</div>
              </div>
        )}
      </div>

    </div>
  );
}
function CharByGender({tier}) {
  const byGender=TIER_DATA[tier].char_by_gender;
  return (
    <div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:40}}>
        {Object.entries(byGender).map(([gender,data])=>
          data&&data.length>0
            ? <CharSegmentChart key={gender} data={data} title={`${GENDER_ICON[gender]} ${gender}`}/>
            : <div key={gender} style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"18px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
                <div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:8}}>{GENDER_ICON[gender]} {gender}</div>
                <div style={{fontSize:11,color:"#9ca3af",textAlign:"center",padding:"20px 0"}}>No data for this tier</div>
              </div>
        )}
      </div>
    </div>
  );
}

// ─── GENRE SECTIONS ───────────────────────────────────────────────────────────
function GenreOverall({tier, view}) {
  const all=TIER_DATA[tier].genre_overall;
  const top1=all[0];
  return (
    <div>
      <div style={{marginBottom:40}}>
        <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"24px 28px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
          
          <BarList items={all.map(d=>({...d,id:d.genre,pct:d.pct}))} top1pct={top1.pct}
            colorFn={d=>GENRE_COLORS[d.genre]||"#94a3b8"}
            labelFn={d=>d.genre}
            iconFn={null}
          />
        </div>
      </div>
    </div>
  );
}
function GenreByLocation({tier}) {
  const byLoc=TIER_DATA[tier].genre_by_loc;
  return <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:16,marginBottom:40}}>
    {Object.entries(byLoc).map(([loc,data])=>
      data&&data.length>0
        ? <GenreSegmentChart key={loc} data={data} title={`${FLAGS[loc]} ${loc}`}/>
        : <div key={loc} style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"18px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
            <div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:8}}>{FLAGS[loc]} {loc}</div>
            <div style={{fontSize:11,color:"#9ca3af",textAlign:"center",padding:"20px 0"}}>No data for this tier</div>
          </div>
    )}
  </div>;
}
function GenreByAge({tier}) {
  const byAge=TIER_DATA[tier].genre_by_age;
  return (
    <div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:16}}>
        {Object.entries(byAge).map(([ag,data])=>
          data&&data.length>0
            ? <GenreSegmentChart key={ag} data={data} title={ag}/>
            : <div key={ag} style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"18px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
                <div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:8}}>{ag}</div>
                <div style={{fontSize:11,color:"#9ca3af",textAlign:"center",padding:"20px 0"}}>No data for this tier</div>
              </div>
        )}
      </div>

    </div>
  );
}
function GenreByGender({tier}) {
  const byGender=TIER_DATA[tier].genre_by_gender;
  return (
    <div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:40}}>
        {Object.entries(byGender).map(([gender,data])=>
          data&&data.length>0
            ? <GenreSegmentChart key={gender} data={data} title={`${GENDER_ICON[gender]} ${gender}`}/>
            : <div key={gender} style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"18px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
                <div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:8}}>{GENDER_ICON[gender]} {gender}</div>
                <div style={{fontSize:11,color:"#9ca3af",textAlign:"center",padding:"20px 0"}}>No data for this tier</div>
              </div>
        )}
      </div>
    </div>
  );
}
// ─── CHARACTER H2H WIN MATRIX (from Vote History_IP) ────────────────────────
const CHAR_WIN_MATRIX = {
  "Barack Obama":    {"Donal Trump":10,"Captain America":4,"Elmo":5,"Rilakkuma":4,"Pikachu":3,"Leonardo Watch":4,"Messi":4,"Master Chief":5,"Kratos":8,"Vecna":7,"Predator":6,"Black Pink":5,"Ed Sheeran":5,"SpongeBob Squarepants":3,"Luffy":4,"Darth Vader":3,"Lebron James":7},
  "Donal Trump":     {"Barack Obama":0,"Captain America":3,"Elmo":3,"Rilakkuma":3,"Pikachu":4,"Leonardo Watch":4,"Messi":2,"Master Chief":5,"Kratos":4,"Vecna":7,"Predator":7,"Black Pink":0,"Ed Sheeran":4,"SpongeBob Squarepants":3,"Luffy":3,"Darth Vader":3,"Lebron James":7},
  "Captain America": {"Barack Obama":6,"Donal Trump":7,"Elmo":4,"Rilakkuma":5,"Pikachu":3,"Leonardo Watch":5,"Messi":5,"Master Chief":5,"Kratos":8,"Vecna":8,"Predator":6,"Black Pink":5,"Ed Sheeran":4,"SpongeBob Squarepants":3,"Luffy":1,"Darth Vader":4,"Lebron James":9},
  "Elmo":     {"Barack Obama":5,"Donal Trump":7,"Captain America":6,"Rilakkuma":5,"Pikachu":4,"Leonardo Watch":6,"Messi":5,"Master Chief":8,"Kratos":8,"Vecna":8,"Predator":8,"Black Pink":4,"Ed Sheeran":4,"SpongeBob Squarepants":5,"Luffy":8,"Darth Vader":7,"Lebron James":7},
  "Rilakkuma":       {"Barack Obama":6,"Donal Trump":7,"Captain America":5,"Elmo":5,"Pikachu":2,"Leonardo Watch":8,"Messi":6,"Master Chief":8,"Kratos":9,"Vecna":8,"Predator":7,"Black Pink":5,"Ed Sheeran":5,"SpongeBob Squarepants":6,"Luffy":6,"Darth Vader":6,"Lebron James":8},
  "Pikachu":         {"Barack Obama":7,"Donal Trump":6,"Captain America":7,"Elmo":6,"Rilakkuma":8,"Leonardo Watch":8,"Messi":8,"Master Chief":7,"Kratos":8,"Vecna":8,"Predator":8,"Black Pink":7,"Ed Sheeran":5,"SpongeBob Squarepants":7,"Luffy":8,"Darth Vader":7,"Lebron James":9},
  "Leonardo Watch":  {"Barack Obama":6,"Donal Trump":6,"Captain America":5,"Elmo":4,"Rilakkuma":2,"Pikachu":2,"Messi":7,"Master Chief":6,"Kratos":7,"Vecna":9,"Predator":7,"Black Pink":4,"Ed Sheeran":5,"SpongeBob Squarepants":3,"Luffy":6,"Darth Vader":3,"Lebron James":9},
  "Messi":    {"Barack Obama":6,"Donal Trump":8,"Captain America":5,"Elmo":5,"Rilakkuma":4,"Pikachu":2,"Leonardo Watch":3,"Master Chief":7,"Kratos":8,"Vecna":7,"Predator":8,"Black Pink":5,"Ed Sheeran":5,"SpongeBob Squarepants":5,"Luffy":2,"Darth Vader":5,"Lebron James":11},
  "Master Chief":    {"Barack Obama":5,"Donal Trump":5,"Captain America":5,"Elmo":2,"Rilakkuma":2,"Pikachu":3,"Leonardo Watch":4,"Messi":3,"Kratos":7,"Vecna":8,"Predator":8,"Black Pink":4,"Ed Sheeran":3,"SpongeBob Squarepants":3,"Luffy":2,"Darth Vader":2,"Lebron James":8},
  "Kratos":          {"Barack Obama":2,"Donal Trump":6,"Captain America":2,"Elmo":2,"Rilakkuma":1,"Pikachu":2,"Leonardo Watch":3,"Messi":2,"Master Chief":3,"Vecna":5,"Predator":7,"Black Pink":2,"Ed Sheeran":2,"SpongeBob Squarepants":3,"Luffy":2,"Darth Vader":2,"Lebron James":6},
  "Vecna":           {"Barack Obama":3,"Donal Trump":3,"Captain America":2,"Elmo":2,"Rilakkuma":2,"Pikachu":2,"Leonardo Watch":1,"Messi":3,"Master Chief":2,"Kratos":5,"Predator":5,"Black Pink":3,"Ed Sheeran":2,"SpongeBob Squarepants":2,"Luffy":1,"Darth Vader":1,"Lebron James":4},
  "Predator":        {"Barack Obama":4,"Donal Trump":3,"Captain America":4,"Elmo":2,"Rilakkuma":3,"Pikachu":2,"Leonardo Watch":3,"Messi":2,"Master Chief":2,"Kratos":3,"Vecna":5,"Black Pink":2,"Ed Sheeran":1,"SpongeBob Squarepants":3,"Luffy":2,"Darth Vader":0,"Lebron James":6},
  "Black Pink":     {"Barack Obama":5,"Donal Trump":10,"Captain America":5,"Elmo":6,"Rilakkuma":5,"Pikachu":3,"Leonardo Watch":6,"Messi":5,"Master Chief":6,"Kratos":8,"Vecna":7,"Predator":8,"Ed Sheeran":5,"SpongeBob Squarepants":4,"Luffy":7,"Darth Vader":7,"Lebron James":9},
  "Ed Sheeran":    {"Barack Obama":5,"Donal Trump":6,"Captain America":6,"Elmo":6,"Rilakkuma":5,"Pikachu":5,"Leonardo Watch":5,"Messi":5,"Master Chief":7,"Kratos":8,"Vecna":8,"Predator":9,"Black Pink":5,"SpongeBob Squarepants":5,"Luffy":4,"Darth Vader":6,"Lebron James":10},
  "SpongeBob Squarepants":        {"Barack Obama":7,"Donal Trump":7,"Captain America":7,"Elmo":6,"Rilakkuma":4,"Pikachu":3,"Leonardo Watch":7,"Messi":6,"Master Chief":7,"Kratos":7,"Vecna":8,"Predator":7,"Black Pink":6,"Ed Sheeran":5,"Luffy":9,"Darth Vader":7,"Lebron James":8},
  "Luffy":           {"Barack Obama":6,"Donal Trump":7,"Captain America":9,"Elmo":2,"Rilakkuma":4,"Pikachu":2,"Leonardo Watch":4,"Messi":8,"Master Chief":8,"Kratos":8,"Vecna":9,"Predator":8,"Black Pink":3,"Ed Sheeran":6,"SpongeBob Squarepants":1,"Darth Vader":6,"Lebron James":9},
  "Darth Vader":     {"Barack Obama":7,"Donal Trump":7,"Captain America":6,"Elmo":3,"Rilakkuma":4,"Pikachu":3,"Leonardo Watch":7,"Messi":5,"Master Chief":8,"Kratos":8,"Vecna":9,"Predator":10,"Black Pink":3,"Ed Sheeran":4,"SpongeBob Squarepants":3,"Luffy":4,"Lebron James":10},
  "Lebron James":     {"Barack Obama":3,"Donal Trump":3,"Captain America":1,"Elmo":3,"Rilakkuma":2,"Pikachu":1,"Leonardo Watch":1,"Messi":0,"Master Chief":2,"Kratos":4,"Vecna":6,"Predator":4,"Black Pink":1,"Ed Sheeran":0,"SpongeBob Squarepants":2,"Luffy":1,"Darth Vader":0},
};
const CHAR_NAMES_LIST = Object.keys(CHAR_WIN_MATRIX);
// Overall win rate per character (W / (W+L))
const CHAR_WIN_RATE = {};
CHAR_NAMES_LIST.forEach(c => {
  const tw = Object.values(CHAR_WIN_MATRIX[c]).reduce((s,v)=>s+v,0);
  const tl = CHAR_NAMES_LIST.filter(o=>o!==c).reduce((s,o)=>(s+(CHAR_WIN_MATRIX[o]?.[c]||0)),0);
  CHAR_WIN_RATE[c] = tw+tl>0 ? Math.round(tw/(tw+tl)*100) : 0;
});

function CharH2H() {
  const [selected, setSelected] = useState("Pikachu");
  const wins = CHAR_WIN_MATRIX[selected]||{};
  const others = CHAR_NAMES_LIST.filter(c=>c!==selected);

  // BT scores for pairwise probability: P(A beats B) = scoreA / (scoreA + scoreB)
  const getBTScore = name => {
    const entry = TIER_DATA.top100.char_overall.find(c=>c.name===name);
    return entry ? entry.pct : 1;
  };

  const h2h = others.map(opp=>{
    const w=wins[opp]||0, l=(CHAR_WIN_MATRIX[opp]?.[selected])||0;
    const sA=getBTScore(selected), sB=getBTScore(opp);
    const btProb = Math.round(sA/(sA+sB)*100);
    return {opp,w,l,rate:btProb};
  }).sort((a,b)=>b.rate-a.rate);

  const selId = CHAR_NAME_TO_ID[selected]||"char_5";
  const selColor = CHAR_COLORS[selId]||"#6c63ff";
  const btRank = CHAR_OVERALL.findIndex(c=>c.name===selected)+1;

  return (
    <div>
      {/* Character selector grid */}
      <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:20}}>
        {CHAR_NAMES_LIST.map(name=>{
          const cid = CHAR_NAME_TO_ID[name]||"char_0";
          const active = selected===name;
          const color = CHAR_COLORS[cid]||"#94a3b8";
          return (
            <button key={name} onClick={()=>setSelected(name)} style={{
              display:"inline-flex",alignItems:"center",gap:6,
              padding:"6px 12px",borderRadius:20,cursor:"pointer",
              background: active?color:"transparent",
              border:`1.5px solid ${active?color:"#e5e7eb"}`,
              color: active?"white":"#6b7280",
              fontSize:11,fontWeight:600,transition:"all 0.15s",
            }}>
              {name}
            </button>
          );
        })}
      </div>

      {/* H2H grid */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
        {h2h.map(({opp,w,l,rate})=>{
          const oppId = CHAR_NAME_TO_ID[opp]||"char_0";
          const oppColor = CHAR_COLORS[oppId]||"#94a3b8";
          const win = rate>=50;
          return (
            <div key={opp} style={{background:"white",border:`1px solid ${win?selColor+"44":"#e5e7eb"}`,borderRadius:12,padding:"14px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                <div style={{width:12,height:12,borderRadius:"50%",background:oppColor,flexShrink:0}}/>
                <div style={{fontSize:10,color:"#6b7280",fontWeight:600,lineHeight:1.3}}>{opp}</div>
              </div>
              <div style={{fontSize:28,fontWeight:800,color:win?selColor:"#ef4444",lineHeight:1,marginBottom:2}}>
                {rate}<span style={{fontSize:12}}>%</span>
              </div>
              <div style={{fontSize:9,color:"#9ca3af",marginBottom:8}}>BT Win Probability</div>
              <div style={{height:4,background:"#f3f4f6",borderRadius:2,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${rate}%`,background:win?selColor:"#ef4444",borderRadius:2}}/>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function GenreH2H() {
  const [selected, setSelected] = useState("Kawaii");
  const wins = WIN_MATRIX[selected]||{};
  const others = GENRES.filter(g=>g!==selected);

  const getGenreBT = g => GENRE_OVERALL.find(d=>d.genre===g)?.pct||1;

  const h2h = others.map(opp=>{
    const w=wins[opp]||0, l=(WIN_MATRIX[opp]?.[selected])||0;
    const sA=getGenreBT(selected), sB=getGenreBT(opp);
    const btProb = Math.round(sA/(sA+sB)*100);
    return {opp,w,l,rate:btProb};
  }).sort((a,b)=>b.rate-a.rate);
  const selColor=GENRE_COLORS[selected]||"#6c63ff";
  return (
    <div>
      <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:20}}>
        {GENRES.map(g=>{const active=selected===g;const c=GENRE_COLORS[g];return(
          <button key={g} onClick={()=>setSelected(g)} style={{display:"inline-flex",alignItems:"center",gap:6,padding:"6px 14px",borderRadius:20,cursor:"pointer",background:active?c:"transparent",border:`1.5px solid ${active?c:"#e5e7eb"}`,color:active?"white":"#6b7280",fontSize:11,fontWeight:600,transition:"all 0.15s"}}>
{g}
          </button>
        );})}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
        {h2h.map(({opp,w,l,rate})=>{const oppColor=GENRE_COLORS[opp];const win=rate>=50;return(
          <div key={opp} style={{background:"white",border:`1px solid ${win?selColor+"44":"#e5e7eb"}`,borderRadius:12,padding:"14px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
              <div style={{width:12,height:12,borderRadius:"50%",background:oppColor,flexShrink:0}}/>
              <div style={{fontSize:10,color:"#6b7280",fontWeight:600}}>vs {opp}</div>
            </div>
            <div style={{fontSize:28,fontWeight:800,color:win?selColor:"#ef4444",lineHeight:1,marginBottom:2}}>{rate}<span style={{fontSize:12}}>%</span></div>
            <div style={{fontSize:9,color:"#9ca3af",marginBottom:8}}>BT Win Probability</div>
            <div style={{height:4,background:"#f3f4f6",borderRadius:2,overflow:"hidden"}}><div style={{height:"100%",width:`${rate}%`,background:win?selColor:"#ef4444",borderRadius:2}}/></div>
          </div>
        );})}
      </div>
    </div>
  );
}

// ─── PRODUCT SVG ILLUSTRATIONS ────────────────────────────────────────────────
const PRODUCT_SVG = {
  "Waterbottles": (color="#eab308") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="9" y="4" width="10" height="2" rx="1" fill={color} opacity="0.7"/>
      <rect x="8" y="6" width="12" height="18" rx="3" fill={color}/>
      <rect x="10" y="9" width="8" height="1.5" rx="0.75" fill="white" opacity="0.4"/>
      <rect x="10" y="12" width="5" height="1" rx="0.5" fill="white" opacity="0.3"/>
    </svg>
  ),
  "Bed Sheets": (color="#f59e0b") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="3" y="8" width="22" height="14" rx="2" fill={color} opacity="0.85"/>
      <rect x="3" y="8" width="22" height="4" rx="2" fill={color}/>
      <line x1="3" y1="12" x2="25" y2="12" stroke="white" strokeWidth="0.8" opacity="0.5"/>
      <path d="M6 16 Q14 14 22 16" stroke="white" strokeWidth="0.8" fill="none" opacity="0.4"/>
    </svg>
  ),
  "Plush Keychain": (color="#a16207") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="16" r="8" fill={color}/>
      <circle cx="11" cy="14" r="1.5" fill="white" opacity="0.6"/>
      <circle cx="17" cy="14" r="1.5" fill="white" opacity="0.6"/>
      <path d="M11 19 Q14 21 17 19" stroke="white" strokeWidth="1" fill="none" opacity="0.6"/>
      <line x1="14" y1="8" x2="14" y2="5" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <circle cx="14" cy="4" r="1.5" stroke={color} strokeWidth="1.5" fill="none"/>
    </svg>
  ),
  "Shoes": (color="#db2777") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <path d="M4 20 Q6 14 10 13 L18 12 Q22 12 24 15 L24 18 Q22 20 18 20 Z" fill={color}/>
      <path d="M4 20 Q6 14 10 13" stroke="white" strokeWidth="0.8" fill="none" opacity="0.4"/>
      <rect x="17" y="9" width="5" height="4" rx="1" fill={color} opacity="0.8"/>
      <line x1="10" y1="13" x2="10" y2="20" stroke="white" strokeWidth="0.6" opacity="0.4"/>
      <line x1="14" y1="12.2" x2="14" y2="20" stroke="white" strokeWidth="0.6" opacity="0.4"/>
    </svg>
  ),
  "Slippers": (color="#d97706") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <ellipse cx="14" cy="18" rx="10" ry="5" fill={color}/>
      <ellipse cx="14" cy="18" rx="10" ry="5" fill="white" opacity="0.15"/>
      <path d="M8 15 Q11 10 14 10 Q17 10 20 15" stroke={color} strokeWidth="3" fill="none" strokeLinecap="round"/>
      <path d="M8 15 Q11 10 14 10 Q17 10 20 15" stroke="white" strokeWidth="1" fill="none" opacity="0.4" strokeLinecap="round"/>
    </svg>
  ),
  "Socks": (color="#f43f5e") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <path d="M10 5 L10 18 Q10 24 16 24 Q22 24 22 18 L22 16 L16 16 L16 5 Z" fill={color}/>
      <rect x="10" y="5" width="6" height="3" fill="white" opacity="0.3"/>
      <rect x="10" y="8" width="6" height="1.5" fill={color} opacity="0.6"/>
    </svg>
  ),
  "Blind Box": (color="#1e293b") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="5" y="10" width="18" height="14" rx="2" fill={color}/>
      <rect x="5" y="7" width="18" height="4" rx="1" fill={color} opacity="0.7"/>
      <line x1="14" y1="7" x2="14" y2="24" stroke="white" strokeWidth="0.8" opacity="0.3"/>
      <circle cx="14" cy="17" r="3" fill="white" opacity="0.15"/>
      <text x="14" y="18.5" textAnchor="middle" fontSize="5" fill="white" opacity="0.6">?</text>
    </svg>
  ),
  "Lamp": (color="#dc2626") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <path d="M8 14 L14 5 L20 14 Z" fill={color} opacity="0.9"/>
      <rect x="12.5" y="14" width="3" height="8" rx="1" fill={color} opacity="0.7"/>
      <ellipse cx="14" cy="22.5" rx="5" ry="1.5" fill={color} opacity="0.5"/>
      <circle cx="14" cy="9" r="2" fill="white" opacity="0.35"/>
    </svg>
  ),
  "Books": (color="#16a34a") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="5" y="6" width="10" height="16" rx="1" fill={color}/>
      <rect x="5" y="6" width="2.5" height="16" fill={color} opacity="0.6"/>
      <rect x="16" y="8" width="8" height="14" rx="1" fill={color} opacity="0.75"/>
      <rect x="16" y="8" width="2" height="14" fill={color} opacity="0.5"/>
      <line x1="9" y1="10" x2="13" y2="10" stroke="white" strokeWidth="0.8" opacity="0.5"/>
      <line x1="9" y1="12.5" x2="13" y2="12.5" stroke="white" strokeWidth="0.8" opacity="0.5"/>
    </svg>
  ),
  "E-Book": (color="#7c3aed") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="6" y="4" width="16" height="20" rx="2" fill={color} opacity="0.15"/>
      <rect x="6" y="4" width="16" height="20" rx="2" stroke={color} strokeWidth="1.5" fill="none"/>
      <rect x="9" y="8" width="10" height="1.5" rx="0.75" fill={color}/>
      <rect x="9" y="11" width="10" height="1" rx="0.5" fill={color} opacity="0.6"/>
      <rect x="9" y="13.5" width="7" height="1" rx="0.5" fill={color} opacity="0.6"/>
      <circle cx="14" cy="20" r="1.5" fill={color} opacity="0.5"/>
    </svg>
  ),
  "Shirt": (color="#0ea5e9") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <path d="M4 10 L8 7 L11 10 L14 8 L17 10 L20 7 L24 10 L22 14 L19 12 L19 22 L9 22 L9 12 L6 14 Z" fill={color}/>
      <path d="M11 10 Q14 12 17 10" stroke="white" strokeWidth="0.8" fill="none" opacity="0.4"/>
    </svg>
  ),
  "Pencil Case": (color="#2563a8") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="4" y="10" width="20" height="10" rx="5" fill={color}/>
      <path d="M4 15 Q14 12 24 15" stroke="white" strokeWidth="0.8" fill="none" opacity="0.3"/>
      <circle cx="14" cy="10" r="2" fill={color} opacity="0.7"/>
      <line x1="12" y1="8" x2="12" y2="10" stroke={color} strokeWidth="1.5"/>
      <line x1="14" y1="7" x2="14" y2="10" stroke={color} strokeWidth="1.5"/>
      <line x1="16" y1="8" x2="16" y2="10" stroke={color} strokeWidth="1.5"/>
    </svg>
  ),
  "Snacks": (color="#475569") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="7" y="8" width="14" height="14" rx="2" fill={color}/>
      <rect x="7" y="8" width="14" height="3" rx="1" fill={color} opacity="0.7"/>
      <path d="M7 11 L21 11" stroke="white" strokeWidth="0.5" opacity="0.4"/>
      <circle cx="11" cy="16" r="1.5" fill="white" opacity="0.25"/>
      <circle cx="14.5" cy="14.5" r="1" fill="white" opacity="0.2"/>
      <circle cx="17" cy="17" r="1.2" fill="white" opacity="0.2"/>
    </svg>
  ),
  "Pencil": (color="#e11d48") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="12" y="4" width="4" height="18" rx="1" fill={color}/>
      <polygon points="12,22 16,22 14,26" fill="#92400e"/>
      <rect x="12" y="4" width="4" height="3" rx="1" fill="#9ca3af"/>
      <line x1="14" y1="4" x2="14" y2="22" stroke="white" strokeWidth="0.5" opacity="0.3"/>
    </svg>
  ),
  "Biscuits": (color="#b91c1c") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="8" fill={color} opacity="0.85"/>
      <circle cx="14" cy="14" r="5" stroke="white" strokeWidth="0.8" fill="none" opacity="0.3"/>
      <circle cx="11" cy="12" r="0.8" fill="white" opacity="0.4"/>
      <circle cx="14" cy="11" r="0.8" fill="white" opacity="0.4"/>
      <circle cx="17" cy="12" r="0.8" fill="white" opacity="0.4"/>
      <circle cx="12" cy="15" r="0.8" fill="white" opacity="0.4"/>
      <circle cx="16" cy="15.5" r="0.8" fill="white" opacity="0.4"/>
    </svg>
  ),
  "School Bag": (color="#6d28d9") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="6" y="10" width="16" height="14" rx="3" fill={color}/>
      <path d="M10 10 Q10 6 14 6 Q18 6 18 10" stroke={color} strokeWidth="2" fill="none"/>
      <rect x="10" y="17" width="8" height="5" rx="1" fill="white" opacity="0.15"/>
      <rect x="12.5" y="14" width="3" height="2" rx="0.5" fill="white" opacity="0.3"/>
    </svg>
  ),
  "Figurine": (color="#ea580c") => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="8" r="4" fill={color}/>
      <rect x="10" y="12" width="8" height="8" rx="1" fill={color} opacity="0.85"/>
      <rect x="7" y="12" width="3" height="6" rx="1" fill={color} opacity="0.7"/>
      <rect x="18" y="12" width="3" height="6" rx="1" fill={color} opacity="0.7"/>
      <rect x="10" y="20" width="3" height="5" rx="1" fill={color} opacity="0.7"/>
      <rect x="15" y="20" width="3" height="5" rx="1" fill={color} opacity="0.7"/>
    </svg>
  ),
};

// ─── STYLE GUIDE SVG PATTERNS ─────────────────────────────────────────────────
// 18 distinct patterns, one per character's style guide
const STYLE_PATTERNS = {
  "char_5":  (c="#eab308") => ( // Pikachu – lightning bolt repeat
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.12"/>
      <polygon points="10,6 7,16 12,16 9,26 18,13 13,13 16,6" fill={c} opacity="0.8"/>
      <polygon points="26,10 23,18 27,18 24,27 32,16 28,16 30,10" fill={c} opacity="0.5"/>
    </svg>
  ),
  "char_14": (c="#f59e0b") => ( // Doraemon – circles / polka
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.1"/>
      <circle cx="9" cy="9" r="5" fill={c} opacity="0.7"/>
      <circle cx="27" cy="9" r="5" fill={c} opacity="0.5"/>
      <circle cx="9" cy="27" r="5" fill={c} opacity="0.5"/>
      <circle cx="27" cy="27" r="5" fill={c} opacity="0.7"/>
      <circle cx="18" cy="18" r="4" fill={c} opacity="0.4"/>
    </svg>
  ),
  "char_4":  (c="#a16207") => ( // Rilakkuma – soft stripes
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.08"/>
      <rect x="0" y="0" width="36" height="5" fill={c} opacity="0.6"/>
      <rect x="0" y="10" width="36" height="3" fill={c} opacity="0.4"/>
      <rect x="0" y="18" width="36" height="5" fill={c} opacity="0.6"/>
      <rect x="0" y="28" width="36" height="3" fill={c} opacity="0.4"/>
    </svg>
  ),
  "char_12": (c="#db2777") => ( // Seo-jun Kim – diamond grid
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.08"/>
      <polygon points="18,4 28,14 18,24 8,14" fill={c} opacity="0.6"/>
      <polygon points="0,14 8,4 8,24" fill={c} opacity="0.3"/>
      <polygon points="36,14 28,4 28,24" fill={c} opacity="0.3"/>
      <polygon points="18,26 28,36 8,36" fill={c} opacity="0.3"/>
    </svg>
  ),
  "char_13": (c="#d97706") => ( // Min-seo Choi – musical notes / chevron
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.08"/>
      <path d="M0 12 L9 6 L18 12 L27 6 L36 12" stroke={c} strokeWidth="2.5" fill="none" opacity="0.7"/>
      <path d="M0 22 L9 16 L18 22 L27 16 L36 22" stroke={c} strokeWidth="2.5" fill="none" opacity="0.5"/>
      <path d="M0 32 L9 26 L18 32 L27 26 L36 32" stroke={c} strokeWidth="2.5" fill="none" opacity="0.35"/>
    </svg>
  ),
  "char_3":  (c="#f43f5e") => ( // Hello Kitty – bows / hearts
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.08"/>
      <path d="M10 10 Q10 6 13 6 Q16 6 16 10 Q16 14 10 18 Q4 14 4 10 Q4 6 7 6 Q10 6 10 10 Z" fill={c} opacity="0.7"/>
      <path d="M26 10 Q26 6 29 6 Q32 6 32 10 Q32 14 26 18 Q20 14 20 10 Q20 6 23 6 Q26 6 26 10 Z" fill={c} opacity="0.45"/>
      <path d="M18 28 Q18 24 21 24 Q24 24 24 28 Q24 32 18 36 Q12 32 12 28 Q12 24 15 24 Q18 24 18 28 Z" fill={c} opacity="0.6"/>
    </svg>
  ),
  "char_16": (c="#1e293b") => ( // Darth Vader – imperial hexagons
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.06"/>
      <polygon points="18,2 25,7 25,17 18,22 11,17 11,7" stroke={c} strokeWidth="1.5" fill="none" opacity="0.7"/>
      <polygon points="18,14 22,17 22,22 18,25 14,22 14,17" fill={c} opacity="0.5"/>
      <polygon points="3,20 7,24 7,31 3,34" stroke={c} strokeWidth="1" fill="none" opacity="0.4"/>
      <polygon points="29,2 33,5 33,12 29,15" stroke={c} strokeWidth="1" fill="none" opacity="0.4"/>
    </svg>
  ),
  "char_15": (c="#dc2626") => ( // Luffy – waves
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.08"/>
      <path d="M0 8 Q9 4 18 8 Q27 12 36 8" stroke={c} strokeWidth="2.5" fill="none" opacity="0.7"/>
      <path d="M0 16 Q9 12 18 16 Q27 20 36 16" stroke={c} strokeWidth="2.5" fill="none" opacity="0.55"/>
      <path d="M0 24 Q9 20 18 24 Q27 28 36 24" stroke={c} strokeWidth="2.5" fill="none" opacity="0.4"/>
      <path d="M0 32 Q9 28 18 32 Q27 36 36 32" stroke={c} strokeWidth="2.5" fill="none" opacity="0.3"/>
    </svg>
  ),
  "char_7":  (c="#16a34a") => ( // Ryu Hyun-jin – baseball stitches
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.08"/>
      <circle cx="18" cy="18" r="13" stroke={c} strokeWidth="1.5" fill="none" opacity="0.6"/>
      <path d="M12 8 Q18 12 12 18 Q6 24 12 28" stroke={c} strokeWidth="1.5" fill="none" opacity="0.6"/>
      <path d="M24 8 Q18 12 24 18 Q30 24 24 28" stroke={c} strokeWidth="1.5" fill="none" opacity="0.6"/>
    </svg>
  ),
  "char_6":  (c="#7c3aed") => ( // Leonardo Watch – clock faces
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.08"/>
      <circle cx="12" cy="12" r="8" stroke={c} strokeWidth="1.5" fill="none" opacity="0.6"/>
      <line x1="12" y1="12" x2="12" y2="7" stroke={c} strokeWidth="1.5" opacity="0.7"/>
      <line x1="12" y1="12" x2="15" y2="14" stroke={c} strokeWidth="1" opacity="0.6"/>
      <circle cx="26" cy="26" r="6" stroke={c} strokeWidth="1" fill="none" opacity="0.4"/>
      <line x1="26" y1="26" x2="26" y2="22" stroke={c} strokeWidth="1" opacity="0.5"/>
    </svg>
  ),
  "char_2":  (c="#0ea5e9") => ( // Captain America – stars
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.08"/>
      <polygon points="18,4 20,13 29,13 22,18 24,27 18,22 12,27 14,18 7,13 16,13" fill={c} opacity="0.7"/>
      <polygon points="6,26 7,30 10,30 8,32 9,36 6,34 3,36 4,32 2,30 5,30" fill={c} opacity="0.4"/>
      <polygon points="30,2 31,5 34,5 32,7 33,10 30,8 27,10 28,7 26,5 29,5" fill={c} opacity="0.4"/>
    </svg>
  ),
  "char_0":  (c="#2563a8") => ( // Obama – bold stripes + star
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.08"/>
      <rect y="0" width="36" height="6" fill={c} opacity="0.55"/>
      <rect y="12" width="36" height="6" fill={c} opacity="0.4"/>
      <rect y="24" width="36" height="6" fill={c} opacity="0.55"/>
      <polygon points="5,3 6,6 9,6 7,8 8,11 5,9 2,11 3,8 1,6 4,6" fill="white" opacity="0.6"/>
    </svg>
  ),
  "char_8":  (c="#475569") => ( // Master Chief – camo dots
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.1"/>
      <ellipse cx="7" cy="8" rx="4" ry="3" fill={c} opacity="0.6"/>
      <ellipse cx="20" cy="5" rx="5" ry="3" fill={c} opacity="0.4"/>
      <ellipse cx="30" cy="12" rx="4" ry="3" fill={c} opacity="0.55"/>
      <ellipse cx="12" cy="20" rx="5" ry="3" fill={c} opacity="0.45"/>
      <ellipse cx="26" cy="22" rx="4" ry="2.5" fill={c} opacity="0.6"/>
      <ellipse cx="6" cy="30" rx="4" ry="3" fill={c} opacity="0.4"/>
      <ellipse cx="20" cy="30" rx="5" ry="3" fill={c} opacity="0.5"/>
    </svg>
  ),
  "char_1":  (c="#e11d48") => ( // Trump – bold diagonal
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.08"/>
      <line x1="0" y1="0" x2="36" y2="36" stroke={c} strokeWidth="5" opacity="0.5"/>
      <line x1="8" y1="0" x2="36" y2="28" stroke={c} strokeWidth="3" opacity="0.35"/>
      <line x1="0" y1="8" x2="28" y2="36" stroke={c} strokeWidth="3" opacity="0.35"/>
    </svg>
  ),
  "char_9":  (c="#b91c1c") => ( // Kratos – Greek key
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.08"/>
      <path d="M4 4 L32 4 L32 14 L14 14 L14 22 L32 22 L32 32 L4 32 L4 22 L12 22 L12 14 L4 14 Z" stroke={c} strokeWidth="2" fill="none" opacity="0.6"/>
    </svg>
  ),
  "char_11": (c="#15803d") => ( // Predator – triangular mesh
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.08"/>
      <polygon points="18,2 34,30 2,30" stroke={c} strokeWidth="1.5" fill="none" opacity="0.65"/>
      <polygon points="18,10 30,30 6,30" stroke={c} strokeWidth="1" fill="none" opacity="0.4"/>
      <line x1="18" y1="2" x2="18" y2="30" stroke={c} strokeWidth="0.8" opacity="0.35"/>
    </svg>
  ),
  "char_10": (c="#6d28d9") => ( // Vecna – spiderweb
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.08"/>
      <line x1="18" y1="18" x2="18" y2="2" stroke={c} strokeWidth="1" opacity="0.5"/>
      <line x1="18" y1="18" x2="32" y2="10" stroke={c} strokeWidth="1" opacity="0.5"/>
      <line x1="18" y1="18" x2="32" y2="26" stroke={c} strokeWidth="1" opacity="0.5"/>
      <line x1="18" y1="18" x2="18" y2="34" stroke={c} strokeWidth="1" opacity="0.5"/>
      <line x1="18" y1="18" x2="4" y2="26" stroke={c} strokeWidth="1" opacity="0.5"/>
      <line x1="18" y1="18" x2="4" y2="10" stroke={c} strokeWidth="1" opacity="0.5"/>
      <circle cx="18" cy="18" r="6" stroke={c} strokeWidth="1" fill="none" opacity="0.55"/>
      <circle cx="18" cy="18" r="11" stroke={c} strokeWidth="1" fill="none" opacity="0.4"/>
      <circle cx="18" cy="18" r="16" stroke={c} strokeWidth="1" fill="none" opacity="0.3"/>
    </svg>
  ),
  "char_17": (c="#ea580c") => ( // Julio Urias – pinstripes
    <svg width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" fill={c} opacity="0.06"/>
      <line x1="6" y1="0" x2="6" y2="36" stroke={c} strokeWidth="1.5" opacity="0.6"/>
      <line x1="14" y1="0" x2="14" y2="36" stroke={c} strokeWidth="0.8" opacity="0.4"/>
      <line x1="22" y1="0" x2="22" y2="36" stroke={c} strokeWidth="1.5" opacity="0.6"/>
      <line x1="30" y1="0" x2="30" y2="36" stroke={c} strokeWidth="0.8" opacity="0.4"/>
    </svg>
  ),
};

// ─── PRODUCT SECTION ──────────────────────────────────────────────────────────
function AggregateNotice({tab}) {
  return (
    <div style={{background:"#fffbeb",border:"1px solid #fde68a",borderRadius:10,padding:"12px 18px",marginBottom:20,display:"flex",gap:10,alignItems:"flex-start"}}>
      <span style={{fontSize:16,flexShrink:0}}>ℹ️</span>
      <div style={{fontSize:12,color:"#92400e",lineHeight:1.6}}>
        <strong>{tab} data is aggregate across all participants.</strong> The fan tier filter does not apply here — scores are derived from the summary matrix sheets in the uploaded dataset, which represent responses from all 10 participants equally. Switch to the <strong>Characters</strong> or <strong>Genres</strong> tabs to see tier-filtered results.
      </div>
    </div>
  );
}

// ─── PRODUCT SEGMENT DATA (by location / age / gender, per tier) ─────────────
const PROD_SEGMENT_DATA = {
  by_loc: {
    top10: {
      Singapore:  [],
      Indonesia:  [{id:"char_2",name:"Shirt",pct:99.1},{id:"char_4",name:"Plush Keychain",pct:0.9},{id:"other",name:"Other",pct:0.0}],
      Thailand:   [],
      Malaysia:   [],
      Philippines:[],
    },
    top30: {
      Singapore:  [],
      Indonesia:  [{id:"char_2",name:"Shirt",pct:99.1},{id:"char_4",name:"Plush Keychain",pct:0.9},{id:"other",name:"Other",pct:0.0}],
      Thailand:   [{id:"char_4",name:"Plush Keychain",pct:99.0},{id:"char_3",name:"Socks",pct:1.0},{id:"other",name:"Other",pct:0.0}],
      Malaysia:   [],
      Philippines:[{id:"char_7",name:"Books",pct:45.6},{id:"char_11",name:"School Bag",pct:9.1},{id:"char_12",name:"Shoes",pct:9.1},{id:"other",name:"Other",pct:36.2}],
    },
    top100: {
      Singapore:  [{id:"char_4",name:"Plush Keychain",pct:49.9},{id:"char_13",name:"Slippers",pct:49.9},{id:"other",name:"Other",pct:0.2}],
      Indonesia:  [{id:"char_14",name:"Bed Sheets",pct:19.4},{id:"char_15",name:"Lamp",pct:13.6},{id:"char_5",name:"Waterbottles",pct:5.8},{id:"other",name:"Other",pct:61.2}],
      Thailand:   [{id:"char_4",name:"Plush Keychain",pct:43.7},{id:"char_2",name:"Shirt",pct:14.5},{id:"char_3",name:"Socks",pct:14.5},{id:"other",name:"Other",pct:27.3}],
      Malaysia:   [{id:"char_4",name:"Plush Keychain",pct:34.4},{id:"char_3",name:"Socks",pct:10.1},{id:"char_11",name:"School Bag",pct:8.4},{id:"other",name:"Other",pct:47.1}],
      Philippines:[{id:"char_11",name:"School Bag",pct:22.1},{id:"char_12",name:"Shoes",pct:14.6},{id:"char_0",name:"Pencil Case",pct:8.7},{id:"other",name:"Other",pct:54.6}],
    },
  },
  by_age: {
    top10: {
      "Under 25":[],"25–34":[{id:"char_2",name:"Shirt",pct:99.1},{id:"char_4",name:"Plush Keychain",pct:0.9},{id:"other",name:"Other",pct:0.0}],"35–44":[],"45+":[],
    },
    top30: {
      "Under 25":[{id:"char_7",name:"Books",pct:45.6},{id:"char_11",name:"School Bag",pct:9.1},{id:"char_12",name:"Shoes",pct:9.1},{id:"other",name:"Other",pct:36.2}],
      "25–34":   [{id:"char_4",name:"Plush Keychain",pct:59.1},{id:"char_2",name:"Shirt",pct:27.8},{id:"char_3",name:"Socks",pct:13.1},{id:"other",name:"Other",pct:0.0}],
      "35–44":[],"45+":[],
    },
    top100: {
      "Under 25":[{id:"char_12",name:"Shoes",pct:30.7},{id:"char_11",name:"School Bag",pct:16.8},{id:"char_4",name:"Plush Keychain",pct:5.4},{id:"other",name:"Other",pct:47.1}],
      "25–34":   [{id:"char_4",name:"Plush Keychain",pct:55.7},{id:"char_13",name:"Slippers",pct:14.2},{id:"char_2",name:"Shirt",pct:6.0},{id:"other",name:"Other",pct:24.1}],
      "35–44":   [{id:"char_14",name:"Bed Sheets",pct:22.7},{id:"char_15",name:"Lamp",pct:12.7},{id:"char_5",name:"Waterbottles",pct:9.2},{id:"other",name:"Other",pct:55.4}],
      "45+":     [{id:"char_4",name:"Plush Keychain",pct:99.1},{id:"char_3",name:"Socks",pct:0.9},{id:"other",name:"Other",pct:0.0}],
    },
  },
  by_gender: {
    top10: {
      Female:[{id:"char_2",name:"Shirt",pct:99.1},{id:"char_4",name:"Plush Keychain",pct:0.9},{id:"other",name:"Other",pct:0.0}],
      Male:[],
    },
    top30: {
      Female:[{id:"char_2",name:"Shirt",pct:22.9},{id:"char_4",name:"Plush Keychain",pct:19.6},{id:"char_3",name:"Socks",pct:13.0},{id:"other",name:"Other",pct:44.5}],
      Male:[],
    },
    top100: {
      Female:[{id:"char_4",name:"Plush Keychain",pct:30.6},{id:"char_13",name:"Slippers",pct:11.2},{id:"char_2",name:"Shirt",pct:10.6},{id:"other",name:"Other",pct:47.6}],
      Male:  [{id:"char_11",name:"School Bag",pct:34.2},{id:"char_12",name:"Shoes",pct:12.4},{id:"char_15",name:"Lamp",pct:12.4},{id:"other",name:"Other",pct:41.0}],
    },
  },
};

function ProdSegmentChart({data, title, view}) {
  const isLicensor = view === "licensor";
  if (!data || data.length === 0) return (
    <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"18px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
      <div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:8}}>{title}</div>
      <div style={{fontSize:11,color:"#9ca3af",textAlign:"center",padding:"20px 0"}}>No data for this tier</div>
    </div>
  );
  const displayData = isLicensor
    ? data.map(d=>{
        if(d.id==="other") return d;
        const meta = PROD_META.find(m=>m.id===d.id);
        return {...d, name: meta ? meta.category : d.name};
      })
    : data;
  const pieData = displayData.map(d=>({name:d.name, value:d.pct, color:d.id==="other"?"#f3f4f6":(CHAR_COLORS[d.id]||"#94a3b8")}));
  return (
    <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"18px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
      <div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:2}}>{title}</div>
      <ResponsiveContainer width="100%" height={140}>
        <PieChart><Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={58} innerRadius={26} paddingAngle={2}>
          {pieData.map((e,i)=><Cell key={i} fill={e.color} stroke={e.name==="Other"?"#d1d5db":"white"} strokeWidth={2}/>)}
        </Pie><Tooltip content={<PieTooltip/>}/></PieChart>
      </ResponsiveContainer>
      <div style={{display:"flex",flexDirection:"column",gap:4,marginTop:8}}>
        {displayData.map((d,i)=>{
          const color = d.id==="other"?"#9ca3af":(CHAR_COLORS[d.id]||"#94a3b8");
          const fn = !isLicensor && PRODUCT_SVG[d.name];
          return (
            <div key={i} style={{display:"flex",alignItems:"center",gap:6}}>
              {d.id!=="other"
                ? (isLicensor
                  ? <div style={{width:14,height:14,borderRadius:"50%",background:CAT_COLORS[d.name]||color,flexShrink:0}}/>
                  : <div style={{width:10,height:10,borderRadius:"50%",background:color,flexShrink:0}}/>)
                : <div style={{width:18,height:18,borderRadius:"50%",background:"#f3f4f6",border:"1px solid #d1d5db",flexShrink:0}}/>
              }
              <span style={{fontSize:10,color:d.id==="other"?"#9ca3af":"#374151",flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{d.name}</span>
              <span style={{fontSize:10,fontWeight:600,color,flexShrink:0}}>{rPct(d.pct)}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProductByLocation({tier, view}) {
  const byLoc = PROD_SEGMENT_DATA.by_loc[tier];
  return (
    <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:16,marginBottom:40}}>
      {Object.entries(byLoc).map(([loc,data])=>(
        <ProdSegmentChart key={loc} data={data} title={`${FLAGS[loc]} ${loc}`} view={view}/>
      ))}
    </div>
  );
}

function ProductByAge({tier, view}) {
  const byAge = PROD_SEGMENT_DATA.by_age[tier];
  return (
    <div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:16}}>
        {Object.entries(byAge).map(([ag,data])=>(
          <ProdSegmentChart key={ag} data={data} title={ag} view={view}/>
        ))}
      </div>

    </div>
  );
}

function ProductByGender({tier, view}) {
  const byGender = PROD_SEGMENT_DATA.by_gender[tier];
  return (
    <div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:40}}>
        {Object.entries(byGender).map(([g,data])=>(
          <ProdSegmentChart key={g} data={data} title={`${GENDER_ICON[g]} ${g}`} view={view}/>
        ))}
      </div>
    </div>
  );
}

function ProductOverall({tier, view}) {
  const PRODUCT_DATA = getProductData(tier);
  const CATEGORY_DATA = getCategoryData(tier);
  const isLicensor = view === "licensor";

  // For licensor: aggregate by category
  const displayData = isLicensor
    ? CATEGORY_DATA.map(d => ({
        id: Object.values(CAT_COLORS)[Object.keys(CAT_COLORS).indexOf(d.cat)] ? d.cat : d.cat,
        product: d.cat,
        category: d.cat,
        pct: d.pct,
        isCat: true,
      }))
    : PRODUCT_DATA;

  const top1 = displayData[0];

  return (
    <div>
      <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"24px 28px",marginBottom:24,boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
        
        <BarList items={displayData} top1pct={top1.pct}
          colorFn={d=>isLicensor?(CAT_COLORS[d.category]||"#94a3b8"):(CHAR_COLORS[d.id]||"#94a3b8")}
          labelFn={d=>isLicensor?d.category:d.product}
          iconFn={null}
        />
      </div>
    </div>
  );
}

// ─── STYLE GUIDE SECTION ──────────────────────────────────────────────────────
function StyleGuideOverall({tier, view}) {
  const STYLE_DATA = getStyleData(tier);
  const top1=STYLE_DATA[0];
  const isLicensor = view === "licensor";
  return (
    <div>
      <div style={{marginBottom:40}}>
        <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"24px 28px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
          
          <BarList items={STYLE_DATA} top1pct={top1.pct}
            colorFn={d=>CHAR_COLORS[d.id]||"#94a3b8"}
            labelFn={d=>isLicensor ? d.guide : `${d.guide} · ${d.char}`}
            iconFn={null}
          />
        </div>
      </div>
    </div>
  );
}

// ─── CONSUMERS SECTION ───────────────────────────────────────────────────────
const CONSUMERS = [
  {loc:"Singapore", name:"Cammie", age:36, type:"Customer", gender:"Female", tier:"top100",
   logoAware:-0.135, logoFont:0.35, logoColor:0.75, logoSizing:0.61, logoAlign:0.02,
   charAware:0.20, accessAware:0.96, envAware:0.73, brandAware:0.43875},
  {loc:"Singapore", name:"Luna",   age:28, type:"Customer", gender:"Female", tier:"top100",
   logoAware:-0.225, logoFont:0.31, logoColor:0.17, logoSizing:0.97, logoAlign:0.10,
   charAware:-0.90, accessAware:0.41, envAware:0.44, brandAware:-0.06875},
  {loc:"Indonesia", name:"DK",     age:40, type:"Customer", gender:"Male",   tier:"top100",
   logoAware:-0.120, logoFont:0.77, logoColor:0.47, logoSizing:0.41, logoAlign:0.11,
   charAware:-0.60, accessAware:0.59, envAware:0.61, brandAware:0.12},
  {loc:"Indonesia", name:"Jean",   age:32, type:"Panel",    gender:"Female", tier:"top10",
   logoAware:0.065,  logoFont:0.55, logoColor:0.83, logoSizing:0.70, logoAlign:0.05,
   charAware:0.00,  accessAware:-0.83, envAware:0.67, brandAware:-0.02375},
  {loc:"Thailand",  name:"Yura",   age:28, type:"Panel",    gender:"Female", tier:"top30",
   logoAware:0.525,  logoFont:0.44, logoColor:0.94, logoSizing:0.84, logoAlign:0.83,
   charAware:0.20,  accessAware:0.31, envAware:0.52, brandAware:0.38875},
  {loc:"Thailand",  name:"Hannah", age:24, type:"Panel",    gender:"Female", tier:"top100",
   logoAware:0.250,  logoFont:0.38, logoColor:0.99, logoSizing:0.54, logoAlign:0.59,
   charAware:0.54,  accessAware:0.72, envAware:0.17, brandAware:0.42},
  {loc:"Malaysia",  name:"Isaac",  age:19, type:"Panel",    gender:"Female", tier:"top100",
   logoAware:0.195,  logoFont:0.93, logoColor:0.50, logoSizing:0.48, logoAlign:0.48,
   charAware:0.76,  accessAware:0.69, envAware:0.68, brandAware:0.58125},
  {loc:"Malaysia",  name:"Gloria", age:45, type:"Panel",    gender:"Female", tier:"top100",
   logoAware:-0.085, logoFont:0.36, logoColor:0.97, logoSizing:0.10, logoAlign:0.40,
   charAware:0.80,  accessAware:-0.21, envAware:0.05, brandAware:0.13875},
  {loc:"Philippines",name:"SDoh",  age:21, type:"Panel",    gender:"Male",   tier:"top100",
   logoAware:-0.465, logoFont:0.27, logoColor:0.08, logoSizing:0.50, logoAlign:0.22,
   charAware:-0.80, accessAware:0.76, envAware:0.41, brandAware:-0.02375},
  {loc:"Philippines",name:"Jaelee",age:18, type:"Panel",    gender:"Female", tier:"top30",
   logoAware:-0.175, logoFont:0.43, logoColor:0.12, logoSizing:0.83, logoAlign:0.27,
   charAware:-0.80, accessAware:0.58, envAware:0.10, brandAware:-0.07375},
];

const AWARENESS_METRICS = [
  {key:"logoAware",   label:"Logo Awareness",        color:"#6c63ff", emoji:"🔖"},
  {key:"logoFont",    label:"Logo — Font",            color:"#8b5cf6", emoji:"🔤"},
  {key:"logoColor",   label:"Logo — Color Palette",   color:"#ec4899", emoji:"🎨"},
  {key:"logoSizing",  label:"Logo — Sizing",          color:"#f59e0b", emoji:"📐"},
  {key:"logoAlign",   label:"Logo — Alignment",       color:"#f97316", emoji:"⚖️"},
  {key:"charAware",   label:"Character Awareness",    color:"#22c55e", emoji:"👤"},
  {key:"accessAware", label:"Accessories Awareness",  color:"#0ea5e9", emoji:"👜"},
  {key:"envAware",    label:"Environmental Awareness",color:"#14b8a6", emoji:"🌿"},
  {key:"brandAware",  label:"Overall Brand Awareness",color:"#64748b", emoji:"🌟"},
];

function ConsumersOverall({filter="overall"}) {
  // Group consumers by segment
  const LOCS = ['Singapore','Indonesia','Thailand','Malaysia','Philippines'];
  const AGE_GROUPS = ['Under 25','25–34','35–44','45+'];
  const GENDERS = ['Female','Male'];

  const ageGroup = age => age<25?'Under 25':age<=34?'25–34':age<=44?'35–44':'45+';

  const avgOf = (people, key) => {
    if (!people.length) return null;
    return people.reduce((s,c)=>s+c[key],0)/people.length;
  };

  const fmtScore = n => n===null ? "—" : Math.round(((n+1)/2)*100)+"%";
  // Sub-dimensions (Font, Color, Sizing, Alignment) are on 0–1 scale, not -1..+1
  const fmtSub   = n => n===null ? "—" : Math.round(n*100)+"%";
  const subColor = n => n===null?"#9ca3af":n<0.25?"#ef4444":n<0.5?"#f59e0b":"#22c55e";
  const scoreColor = n => { if(n===null) return "#9ca3af"; const p=(n+1)/2; return p<0.25?"#ef4444":p<0.5?"#f59e0b":"#22c55e"; };
  const scoreBg    = n => { if(n===null) return "#f9fafb"; const p=(n+1)/2; return p<0.25?"#fef2f2":p<0.5?"#fffbeb":"#f0fdf4"; };
  const scoreLabel = n => { if(n===null) return "N/A"; const p=(n+1)/2; return p<0.25?"Low":p<0.5?"Mid":"High"; };

  const LOGO_SUBS = [
    {key:"logoFont",  label:"Font",      emoji:"🔤", color:"#8b5cf6"},
    {key:"logoColor", label:"Color",     emoji:"🎨", color:"#ec4899"},
    {key:"logoSizing",label:"Sizing",    emoji:"📐", color:"#f59e0b"},
    {key:"logoAlign", label:"Alignment", emoji:"⚖️", color:"#f97316"},
  ];

  const MATRIX_KEYS = [
    {key:"logoAware",   label:"Logo Awareness",         color:"#6c63ff", emoji:"🔖", desc:"How well participants recognise the brand logo", hasSubs:true},
    {key:"charAware",   label:"Character Awareness",    color:"#22c55e", emoji:"👤", desc:"Familiarity with the IP characters"},
    {key:"accessAware", label:"Accessories Awareness",  color:"#0ea5e9", emoji:"👜", desc:"Recognition of branded accessories"},
    {key:"envAware",    label:"Environmental Awareness",color:"#14b8a6", emoji:"🌿", desc:"Awareness of brand in physical environments"},
  ];

  const MetricCard = ({m, people, compact=false}) => {
    const val = avgOf(people, m.key);
    const pct = val===null?0:Math.min(Math.max((val+1)/2*100,0),100);
    const color = scoreColor(val);
    const bg = scoreBg(val);
    if (compact) return (
      <div style={{background:"white",border:`1px solid ${m.color}22`,borderRadius:10,padding:"14px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.04)"}}>
        <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:8}}>
          <div style={{fontSize:11,color:"#374151",fontWeight:600,flex:1,lineHeight:1.2}}>{m.label}</div>
        </div>
        <div style={{display:"flex",alignItems:"baseline",gap:6,marginBottom:6}}>
          <div style={{fontSize:22,fontWeight:800,color,lineHeight:1}}>{fmtScore(val)}</div>
          {val!==null && <div style={{fontSize:9,padding:"1px 6px",borderRadius:6,background:bg,color,fontWeight:700}}>{scoreLabel(val)}</div>}
        </div>
        <div style={{height:5,background:"#f3f4f6",borderRadius:3,overflow:"hidden"}}>
          <div style={{height:"100%",width:`${Math.round(pct)}%`,background:m.color,borderRadius:3}}/>
        </div>
        {m.hasSubs && val!==null && (
          <div style={{marginTop:10,display:"flex",flexDirection:"column",gap:5}}>
            {LOGO_SUBS.map(s=>{
              const sv=avgOf(people,s.key);const spct=sv===null?0:Math.min(Math.max(sv*100,0),100);
              return (
                <div key={s.key} style={{display:"flex",alignItems:"center",gap:5}}>
                  <span style={{fontSize:10,flexShrink:0}}>{s.emoji}</span>
                  <span style={{fontSize:9,color:"#6b7280",width:52,flexShrink:0}}>{s.label}</span>
                  <div style={{flex:1,height:4,background:"#f3f4f6",borderRadius:2,overflow:"hidden"}}>
                    <div style={{height:"100%",width:`${spct}%`,background:s.color,borderRadius:2}}/>
                  </div>
                  <span style={{fontSize:9,fontWeight:700,color:subColor(sv),width:38,textAlign:"right",flexShrink:0}}>{fmtSub(sv)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
    // Full card
    return (
      <div style={{background:"white",border:`1px solid ${m.color}33`,borderRadius:14,padding:"24px",boxShadow:"0 1px 6px rgba(0,0,0,0.06)",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:0,right:0,width:80,height:80,borderRadius:"0 14px 0 80px",background:m.color+"0c"}}/>
        <div style={{display:"flex",alignItems:"flex-start",gap:12,marginBottom:16}}>
          <div><div style={{fontSize:14,fontWeight:700,color:"#111827",marginBottom:3}}>{m.label}</div><div style={{fontSize:11,color:"#9ca3af"}}>{m.desc}</div></div>
        </div>
        <div style={{display:"flex",alignItems:"baseline",gap:10,marginBottom:12}}>
          <div style={{fontSize:40,fontWeight:800,color,lineHeight:1}}>{fmtScore(val)}</div>
          <div>
            <div style={{fontSize:11,padding:"3px 10px",borderRadius:20,background:bg,color,fontWeight:700,display:"inline-block"}}>{scoreLabel(val)}</div>
            <div style={{fontSize:10,color:"#9ca3af",marginTop:3}}>scale 0% to 100%</div>
          </div>
        </div>
        <div style={{height:8,background:"#f3f4f6",borderRadius:4,overflow:"hidden"}}>
          <div style={{height:"100%",width:`${Math.round(pct)}%`,background:`linear-gradient(90deg,${m.color}88,${m.color})`,borderRadius:4}}/>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",marginTop:4,marginBottom:m.hasSubs?16:0}}>
          <span style={{fontSize:9,color:"#d1d5db"}}>0%</span><span style={{fontSize:9,color:"#d1d5db"}}>50%</span><span style={{fontSize:9,color:"#d1d5db"}}>100%</span>
        </div>
        {m.hasSubs && (
          <div style={{borderTop:"1px solid #f3f4f6",paddingTop:14}}>
            <div style={{fontSize:10,fontWeight:700,color:"#9ca3af",letterSpacing:1,textTransform:"uppercase",marginBottom:10}}>Breakdown</div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {LOGO_SUBS.map(s=>{
                const sv=avgOf(people,s.key);const spct=sv===null?0:Math.min(Math.max(sv*100,0),100);
                return (
                  <div key={s.key} style={{display:"flex",alignItems:"center",gap:8}}>
                    <span style={{fontSize:13,flexShrink:0}}>{s.emoji}</span>
                    <span style={{fontSize:11,color:"#374151",fontWeight:600,width:70,flexShrink:0}}>{s.label}</span>
                    <div style={{flex:1,height:7,background:"#f3f4f6",borderRadius:4,overflow:"hidden"}}><div style={{height:"100%",width:`${spct}%`,background:s.color,borderRadius:4}}/></div>
                    <span style={{fontSize:11,fontWeight:700,color:subColor(sv),width:44,textAlign:"right",flexShrink:0}}>{fmtSub(sv)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  const SegmentBlock = ({label, people}) => {
    if (!people.length) return (
      <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"20px",boxShadow:"0 1px 4px rgba(0,0,0,0.04)"}}>
        <div style={{fontSize:12,fontWeight:700,color:"#374151",marginBottom:12}}>{label}</div>
        <div style={{fontSize:11,color:"#9ca3af",textAlign:"center",padding:"20px 0"}}>No data</div>
      </div>
    );
    return (
      <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"20px",boxShadow:"0 1px 4px rgba(0,0,0,0.04)"}}>
        <div style={{fontSize:12,fontWeight:700,color:"#374151",marginBottom:4}}>{label}</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          {MATRIX_KEYS.map(m=><MetricCard key={m.key} m={m} people={people} compact/>)}
        </div>
      </div>
    );
  };

  if (filter === "overall") {
    return (
      <div style={{marginBottom:40}}>
        <div style={{fontSize:13,fontWeight:700,color:"#374151",marginBottom:14}}>Key Awareness Metrics</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:28}}>
          {MATRIX_KEYS.map(m=><MetricCard key={m.key} m={m} people={CONSUMERS}/>)}
        </div>
      </div>
    );
  }

  if (filter === "location") {
    return (
      <div style={{marginBottom:40}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:8}}>
          {LOCS.map(loc=><SegmentBlock key={loc} label={`${FLAGS[loc]} ${loc}`} people={CONSUMERS.filter(c=>c.loc===loc)}/>)}
        </div>
      </div>
    );
  }

  if (filter === "age") {
    return (
      <div style={{marginBottom:40}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16}}>
          {AGE_GROUPS.map(ag=><SegmentBlock key={ag} label={ag} people={CONSUMERS.filter(c=>ageGroup(c.age)===ag)}/>)}
        </div>

      </div>
    );
  }

  if (filter === "gender") {
    return (
      <div style={{marginBottom:40}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          {GENDERS.map(g=><SegmentBlock key={g} label={`${g==="Female"?"♀":"♂"} ${g}`} people={CONSUMERS.filter(c=>c.gender===g)}/>)}
        </div>
      </div>
    );
  }

  return null;
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
// ─── LOCATION × AGE CROSS-TAB DATA ───────────────────────────────────────────
// Each cell: top3 items (with id for colour/icon, name, pct) + Other
// "users" = participants in that cell; empty array = no data
const LOC_AGE_CELLS = [
  {loc:"Singapore",  ag:"25–34",    users:["Luna"],           n:1,
   ip:   [{id:"char_14",name:"SpongeBob Squarepants",pct:97.9},{id:"char_5",name:"Pikachu",pct:2.0},{id:"char_16",name:"Darth Vader",pct:0.1},{id:"other",name:"Other",pct:0.0}],
   genre:[{g:"Science Fiction",pct:26.5},{g:"Anime",pct:22.2},{g:"Kawaii",pct:18.7},{g:"Other",pct:32.6}],
   prod: [{id:"char_13",name:"Slippers",pct:98.0},{id:"char_4",name:"Plush Keychain",pct:1.9},{id:"char_15",name:"Lamp",pct:0.1},{id:"other",name:"Other",pct:0.0}],
  },
  {loc:"Singapore",  ag:"35–44",    users:["Cammie"],         n:1,
   ip:   [{id:"char_5",name:"Pikachu",pct:97.9},{id:"char_14",name:"SpongeBob Squarepants",pct:2.0},{id:"char_3",name:"Elmo",pct:0.1},{id:"other",name:"Other",pct:0.0}],
   genre:[{g:"Kawaii",pct:50.0},{g:"Western Cartoons",pct:50.0},{g:"Musician",pct:0.0},{g:"Other",pct:0.0}],
   prod: [{id:"char_4",name:"Plush Keychain",pct:98.0},{id:"char_13",name:"Slippers",pct:1.9},{id:"char_2",name:"Shirt",pct:0.1},{id:"other",name:"Other",pct:0.0}],
  },
  {loc:"Indonesia",  ag:"25–34",    users:["Jean"],            n:1,
   ip:   [{id:"char_3",name:"Elmo",pct:98.4},{id:"char_5",name:"Pikachu",pct:1.5},{id:"char_0",name:"Barack Obama",pct:0.1},{id:"other",name:"Other",pct:0.0}],
   genre:[{g:"Kawaii",pct:50.0},{g:"Western Cartoons",pct:50.0},{g:"Musician",pct:0.0},{g:"Other",pct:0.0}],
   prod: [{id:"char_2",name:"Shirt",pct:98.6},{id:"char_4",name:"Plush Keychain",pct:1.4},{id:"char_0",name:"Pencil Case",pct:0.0},{id:"other",name:"Other",pct:0.0}],
  },
  {loc:"Indonesia",  ag:"35–44",    users:["DK"],              n:1,
   ip:   [{id:"char_6",name:"Leonardo Watch",pct:23.2},{id:"char_12",name:"Black Pink",pct:23.2},{id:"char_15",name:"Luffy",pct:23.2},{id:"other",name:"Other",pct:30.4}],
   genre:[{g:"Anime",pct:49.3},{g:"Musician",pct:28.1},{g:"Science Fiction",pct:13.4},{g:"Other",pct:9.2}],
   prod: [{id:"char_14",name:"Bed Sheets",pct:42.9},{id:"char_5",name:"Waterbottles",pct:18.5},{id:"char_10",name:"School Bag",pct:18.5},{id:"other",name:"Other",pct:20.1}],
  },
  {loc:"Thailand",   ag:"Under 25", users:["Hannah"],          n:1,
   ip:   [{id:"char_13",name:"Ed Sheeran",pct:99.5},{id:"char_5",name:"Pikachu",pct:0.2},{id:"char_14",name:"SpongeBob Squarepants",pct:0.2},{id:"other",name:"Other",pct:0.1}],
   genre:[{g:"Western Cartoons",pct:35.5},{g:"Musician",pct:35.5},{g:"Kawaii",pct:26.2},{g:"Other",pct:2.8}],
   prod: [{id:"char_12",name:"Shoes",pct:99.5},{id:"char_4",name:"Plush Keychain",pct:0.2},{id:"char_13",name:"Slippers",pct:0.2},{id:"other",name:"Other",pct:0.1}],
  },
  {loc:"Thailand",   ag:"25–34",    users:["Yura"],            n:1,
   ip:   [{id:"char_5",name:"Pikachu",pct:98.5},{id:"char_4",name:"Rilakkuma",pct:1.4},{id:"char_0",name:"Barack Obama",pct:0.1},{id:"other",name:"Other",pct:0.0}],
   genre:[{g:"Kawaii",pct:99.8},{g:"Western Cartoons",pct:0.2},{g:"Musician",pct:0.0},{g:"Other",pct:0.0}],
   prod: [{id:"char_4",name:"Plush Keychain",pct:98.4},{id:"char_3",name:"Socks",pct:1.6},{id:"char_0",name:"Pencil Case",pct:0.0},{id:"other",name:"Other",pct:0.0}],
  },
  {loc:"Malaysia",   ag:"Under 25", users:["Isaac"],           n:1,
   ip:   [{id:"char_0",name:"Barack Obama",pct:39.1},{id:"char_13",name:"Ed Sheeran",pct:39.1},{id:"char_12",name:"Black Pink",pct:7.8},{id:"other",name:"Other",pct:14.0}],
   genre:[{g:"Musician",pct:47.7},{g:"Celebrities",pct:35.4},{g:"Kawaii",pct:6.9},{g:"Other",pct:10.0}],
   prod: [{id:"char_12",name:"Shoes",pct:99.4},{id:"char_10",name:"School Bag",pct:0.2},{id:"char_0",name:"Pencil Case",pct:0.1},{id:"other",name:"Other",pct:0.3}],
  },
  {loc:"Malaysia",   ag:"45+",      users:["Gloria"],          n:1,
   ip:   [{id:"char_5",name:"Pikachu",pct:98.5},{id:"char_4",name:"Rilakkuma",pct:1.5},{id:"char_0",name:"Barack Obama",pct:0.0},{id:"other",name:"Other",pct:0.0}],
   genre:[{g:"Kawaii",pct:99.6},{g:"Western Cartoons",pct:0.4},{g:"Musician",pct:0.0},{g:"Other",pct:0.0}],
   prod: [{id:"char_4",name:"Plush Keychain",pct:98.6},{id:"char_3",name:"Socks",pct:1.4},{id:"char_0",name:"Pencil Case",pct:0.0},{id:"other",name:"Other",pct:0.0}],
  },
  {loc:"Philippines",ag:"Under 25", users:["Jaelee","SDoh"],   n:2,
   ip:   [{id:"char_12",name:"Black Pink",pct:24.0},{id:"char_13",name:"Ed Sheeran",pct:11.5},{id:"char_0",name:"Barack Obama",pct:8.4},{id:"other",name:"Other",pct:56.1}],
   genre:[{g:"Musician",pct:33.9},{g:"Celebrities",pct:17.0},{g:"Science Fiction",pct:12.2},{g:"Other",pct:36.9}],
   prod: [{id:"char_11",name:"School Bag",pct:22.1},{id:"char_12",name:"Shoes",pct:14.6},{id:"char_0",name:"Pencil Case",pct:8.7},{id:"other",name:"Other",pct:54.6}],
  },
];

// Build a lookup map
const LOC_AGE_MAP = {};
LOC_AGE_CELLS.forEach(c=>{ LOC_AGE_MAP[`${c.loc}|${c.ag}`] = c; });

const ALL_LOCS  = ['Singapore','Indonesia','Thailand','Malaysia','Philippines'];
const ALL_AGE_GROUPS = ['Under 25','25–34','35–44','45+'];

function LocAgeGrid({dataKey, view}) {
  const [selected, setSelected] = useState(null);
  const isLicensor = view === "licensor";

  const cells = LOC_AGE_CELLS;

  const MiniBar = ({items, colorFn, labelFn, iconFn}) => (
    <div style={{display:"flex",flexDirection:"column",gap:5}}>
      {items.slice(0,3).map((d,i)=>{
        const color = colorFn(d);
        return (
          <div key={i} style={{display:"flex",alignItems:"center",gap:5}}>
            {iconFn(d)}
            <span style={{fontSize:9.5,color:"#374151",width:80,flexShrink:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontWeight:i===0?700:400}}>{labelFn(d)}</span>
            <div style={{flex:1,background:"#f3f4f6",borderRadius:3,height:8,overflow:"hidden"}}>
              <div style={{height:"100%",width:`${items[0].pct>0?(d.pct/items[0].pct)*100:0}%`,background:color,borderRadius:3}}/>
            </div>
            <span style={{fontSize:9.5,fontWeight:700,color,width:32,textAlign:"right",flexShrink:0}}>{rPct(d.pct)}%</span>
          </div>
        );
      })}
    </div>
  );

  const renderCell = (cell) => {
    const rawData = dataKey==="ip" ? cell.ip : dataKey==="genre" ? cell.genre : cell.prod;
    // Map product names to categories for licensor
    const data = (dataKey==="prod" && isLicensor)
      ? rawData.map(d=>{
          if(d.id==="other") return d;
          const meta = PROD_META.find(m=>m.id===d.id);
          return {...d, name: meta ? meta.category : d.name};
        })
      : rawData;
    if (dataKey==="genre") {
      return <MiniBar items={data}
        colorFn={d=>d.g==="Other"?"#9ca3af":(GENRE_COLORS[d.g]||"#94a3b8")}
        labelFn={d=>d.g}
        iconFn={d=><div style={{width:10,height:10,borderRadius:"50%",background:d.g==="Other"?"#f3f4f6":(GENRE_COLORS[d.g]||"#94a3b8"),flexShrink:0}}/>}
      />;
    }
    const colorFn = d=>d.id==="other"?"#9ca3af":(CHAR_COLORS[d.id]||"#94a3b8");
    const iconFn = d=><div style={{width:10,height:10,borderRadius:"50%",background:d.id==="other"?"#f3f4f6":(CHAR_COLORS[d.id]||"#94a3b8"),flexShrink:0}}/>;
    return <MiniBar items={data} colorFn={colorFn} labelFn={d=>d.name} iconFn={iconFn}/>;
  };

  return (
    <div style={{marginBottom:40}}>
      {/* Grid table */}
      <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
        {/* Header row */}
        <div style={{display:"grid",gridTemplateColumns:"120px repeat(4,1fr)",background:"#f8f9fb",borderBottom:"1px solid #e5e7eb"}}>
          <div style={{padding:"10px 12px",fontSize:11,fontWeight:700,color:"#9ca3af",borderRight:"1px solid #e5e7eb"}}>Location \ Age</div>
          {ALL_AGE_GROUPS.map(ag=>(
            <div key={ag} style={{padding:"10px 12px",fontSize:11,fontWeight:700,color:"#374151",textAlign:"center",borderRight:"1px solid #e5e7eb"}}>
              {ag}
            </div>
          ))}
        </div>
        {/* Data rows */}
        {ALL_LOCS.map((loc,li)=>(
          <div key={loc} style={{display:"grid",gridTemplateColumns:"120px repeat(4,1fr)",borderBottom:li<ALL_LOCS.length-1?"1px solid #e5e7eb":"none"}}>
            {/* Location label */}
            <div style={{padding:"14px 12px",borderRight:"1px solid #e5e7eb",display:"flex",alignItems:"center",gap:6,background:"#fafafa"}}>
              <span style={{fontSize:16}}>{FLAGS[loc]}</span>
              <span style={{fontSize:11,fontWeight:700,color:"#374151"}}>{loc}</span>
            </div>
            {/* Age group cells */}
            {ALL_AGE_GROUPS.map(ag=>{
              const key = `${loc}|${ag}`;
              const cell = LOC_AGE_MAP[key];
              const isSelected = selected===key;
              return (
                <div key={ag} onClick={()=>setSelected(isSelected?null:key)}
                  style={{
                    padding:"12px 10px",
                    borderRight:"1px solid #e5e7eb",
                    background: cell ? (isSelected?"#f5f3ff":"white") : "#f9fafb",
                    cursor: cell?"pointer":"default",
                    transition:"background 0.1s",
                    position:"relative",
                  }}>
                  {cell ? (
                    <>
                      <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:8}}>
                        <div style={{width:6,height:6,borderRadius:"50%",background:"#6c63ff",flexShrink:0}}/>
                        <span style={{fontSize:9,color:"#9ca3af",fontWeight:600}}>
                          
                        </span>
                      </div>
                      {renderCell(cell)}
                    </>
                  ) : (
                    <div style={{height:60,display:"flex",alignItems:"center",justifyContent:"center"}}>
                      <span style={{fontSize:10,color:"#d1d5db"}}>—</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Expanded detail panel */}
      {selected && LOC_AGE_MAP[selected] && (() => {
        const cell = LOC_AGE_MAP[selected];
        const rawData = dataKey==="ip" ? cell.ip : dataKey==="genre" ? cell.genre : cell.prod;
        const data = (dataKey==="prod" && isLicensor)
          ? rawData.map(d=>{ if(d.id==="other") return d; const meta=PROD_META.find(m=>m.id===d.id); return {...d,name:meta?meta.category:d.name}; })
          : rawData;
        const [loc, ag] = selected.split("|");
        return (
          <div style={{background:"white",border:"1px solid #6c63ff44",borderRadius:12,padding:"20px 24px",marginTop:16,boxShadow:"0 2px 12px rgba(108,99,255,0.1)"}}>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16,flexWrap:"wrap"}}>
              <span style={{fontSize:20}}>{FLAGS[loc]}</span>
              <div>
                <div style={{fontSize:15,fontWeight:800,color:"#111827"}}>{loc} · {ag}</div>
                
              </div>
              <button onClick={()=>setSelected(null)} style={{marginLeft:"auto",background:"#f3f4f6",border:"none",borderRadius:6,padding:"4px 10px",fontSize:11,cursor:"pointer",color:"#6b7280"}}>✕ Close</button>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {data.map((d,i)=>{
                const color = dataKey==="genre"
                  ? (d.g==="Other"?"#9ca3af":(GENRE_COLORS[d.g]||"#94a3b8"))
                  : (d.id==="other"?"#9ca3af":(CHAR_COLORS[d.id]||"#94a3b8"));
                const label = dataKey==="genre" ? d.g : d.name;
                const top1pct = data[0].pct;
                return (
                  <div key={i} style={{display:"flex",alignItems:"center",gap:10}}>
                    <span style={{fontSize:11,color:"#9ca3af",width:18,textAlign:"right",flexShrink:0}}>{i+1}</span>
                    <div style={{width:14,height:14,borderRadius:"50%",background:dataKey==="genre"?(d.g==="Other"?"#f3f4f6":(GENRE_COLORS[d.g]||"#94a3b8")):(d.id==="other"?"#f3f4f6":(CHAR_COLORS[d.id]||"#94a3b8")),flexShrink:0}}/>
                    <span style={{fontSize:12,color:"#374151",width:160,flexShrink:0,fontWeight:i===0?700:400,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{label}</span>
                    <div style={{flex:1,background:"#f3f4f6",borderRadius:4,height:14,overflow:"hidden"}}>
                      <div style={{height:"100%",borderRadius:4,width:`${top1pct>0?(d.pct/top1pct)*100:0}%`,background:color}}/>
                    </div>
                    <span style={{fontSize:12,fontWeight:700,color,width:45,textAlign:"right",flexShrink:0}}>{rPct(d.pct)}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      <div style={{background:"#fffbeb",border:"1px solid #fde68a",borderRadius:10,padding:"12px 18px",marginTop:16,display:"flex",gap:10,alignItems:"flex-start"}}>
        <span style={{fontSize:14,flexShrink:0}}>⚠️</span>
        <div style={{fontSize:11,color:"#92400e",lineHeight:1.6}}>
          Each cell represents a single participant unless noted. Philippines Under 25 has 2 participants (Jaelee + SDoh). Empty cells (—) indicate no participant data for that combination. Click any filled cell to expand the full ranking.
        </div>
      </div>
    </div>
  );
}

// ─── LOCATION × GENRE HEATMAP DATA ───────────────────────────────────────────
// BT scores per genre per location (all participants, top100 equivalent)
const LOC_GENRE_DATA = {
  Singapore:  {Kawaii:32.0,"Western Cartoons":28.9,"Science Fiction":16.2,Anime:13.6,Musician:3.7,Sports:2.8,Celebrities:1.6,Games:1.2,Horror:0.1},
  Indonesia:  {Anime:22.2,"Science Fiction":16.2,"Western Cartoons":12.0,Games:10.7,Musician:10.1,Kawaii:9.5,Horror:8.5,Celebrities:5.6,Sports:5.2},
  Thailand:   {Kawaii:54.3,"Western Cartoons":29.2,Musician:7.3,Anime:6.5,"Science Fiction":1.2,Games:0.7,Sports:0.6,Celebrities:0.2,Horror:0.2},
  Malaysia:   {Kawaii:34.5,Celebrities:18.5,"Western Cartoons":15.7,Musician:15.7,Anime:6.8,"Science Fiction":4.6,Sports:2.1,Games:1.1,Horror:1.1},
  Philippines:{Musician:33.9,Celebrities:17.0,"Science Fiction":12.2,Sports:9.1,Games:8.9,Horror:7.0,Kawaii:5.4,"Western Cartoons":3.5,Anime:2.9},
};
const GENRE_ORDER = ["Kawaii","Western Cartoons","Musician","Anime","Science Fiction","Celebrities","Sports","Games","Horror"];

function LocGenreHeatmap() {
  const [hoveredCell, setHoveredCell] = useState(null);
  const locs = ['Singapore','Indonesia','Thailand','Malaysia','Philippines'];

  // Find max value per genre for relative scaling
  const genreMax = {};
  GENRE_ORDER.forEach(g => {
    genreMax[g] = Math.max(...locs.map(l => LOC_GENRE_DATA[l][g]||0));
  });

  // Find rank of each genre per location
  const locRanks = {};
  locs.forEach(loc => {
    const sorted = [...GENRE_ORDER].sort((a,b)=>(LOC_GENRE_DATA[loc][b]||0)-(LOC_GENRE_DATA[loc][a]||0));
    locRanks[loc] = {};
    sorted.forEach((g,i) => { locRanks[loc][g] = i+1; });
  });

  const getIntensity = (val, max) => max > 0 ? val/max : 0;

  const hexToRgb = hex => {
    const r = parseInt(hex.slice(1,3),16);
    const g = parseInt(hex.slice(3,5),16);
    const b = parseInt(hex.slice(5,7),16);
    return [r,g,b];
  };

  const cellBg = (genre, loc) => {
    const val = LOC_GENRE_DATA[loc][genre]||0;
    const intensity = getIntensity(val, genreMax[genre]);
    const color = GENRE_COLORS[genre]||"#6c63ff";
    const [r,g,b] = hexToRgb(color);
    const a = 0.08 + intensity * 0.72;
    return `rgba(${r},${g},${b},${a})`;
  };

  const cellText = (genre, loc) => {
    const val = LOC_GENRE_DATA[loc][genre]||0;
    const intensity = getIntensity(val, genreMax[genre]);
    return intensity > 0.5 ? "white" : "#374151";
  };

  return (
    <div style={{marginBottom:40}}>
      {/* Legend */}
      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:16,alignItems:"center"}}>
        <span style={{fontSize:11,color:"#9ca3af",fontWeight:600}}>Genres:</span>
        {GENRE_ORDER.map(g=>(
          <div key={g} style={{display:"flex",alignItems:"center",gap:4}}>
            <div style={{width:10,height:10,borderRadius:"50%",background:GENRE_COLORS[g]}}/>
            <span style={{fontSize:10,color:"#374151"}}>{g}</span>
          </div>
        ))}
      </div>

      {/* Heatmap table */}
      <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
        {/* Header: genres as columns */}
        <div style={{display:"grid",gridTemplateColumns:`130px repeat(${GENRE_ORDER.length},1fr)`,background:"#f8f9fb",borderBottom:"2px solid #e5e7eb"}}>
          <div style={{padding:"10px 12px",fontSize:10,fontWeight:700,color:"#9ca3af",borderRight:"1px solid #e5e7eb"}}>Location \ Genre</div>
          {GENRE_ORDER.map(g=>(
            <div key={g} style={{padding:"8px 4px",textAlign:"center",borderRight:"1px solid #e5e7eb"}}>

              <div style={{fontSize:9,fontWeight:700,color:"#374151",lineHeight:1.2}}>{g}</div>
            </div>
          ))}
        </div>

        {/* Data rows: locations */}
        {locs.map((loc,li)=>(
          <div key={loc} style={{display:"grid",gridTemplateColumns:`130px repeat(${GENRE_ORDER.length},1fr)`,borderBottom:li<locs.length-1?"1px solid #e5e7eb":"none"}}>
            {/* Location label */}
            <div style={{padding:"16px 12px",borderRight:"1px solid #e5e7eb",display:"flex",alignItems:"center",gap:6,background:"#fafafa"}}>
              <span style={{fontSize:18}}>{FLAGS[loc]}</span>
              <span style={{fontSize:11,fontWeight:700,color:"#374151"}}>{loc}</span>
            </div>
            {/* Genre cells */}
            {GENRE_ORDER.map(g=>{
              const val = LOC_GENRE_DATA[loc][g]||0;
              const rank = locRanks[loc][g];
              const isHovered = hoveredCell===`${loc}|${g}`;
              const bg = cellBg(g,loc);
              const textColor = cellText(g,loc);
              return (
                <div key={g}
                  onMouseEnter={()=>setHoveredCell(`${loc}|${g}`)}
                  onMouseLeave={()=>setHoveredCell(null)}
                  style={{
                    padding:"12px 6px",
                    borderRight:"1px solid #e5e7eb",
                    background: isHovered ? GENRE_COLORS[g] : bg,
                    transition:"background 0.15s",
                    cursor:"default",
                    display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:3,
                    position:"relative",
                  }}>
                  <div style={{fontSize:13,fontWeight:800,color:isHovered?"white":textColor,lineHeight:1}}>{val}%</div>
                  <div style={{
                    fontSize:8,fontWeight:700,
                    color:isHovered?"rgba(255,255,255,0.8)":(rank<=3?"white":"#9ca3af"),
                    background:isHovered?"rgba(255,255,255,0.25)":(rank===1?GENRE_COLORS[g]:rank===2?"#94a3b8":rank===3?"#cbd5e1":"transparent"),
                    borderRadius:8,padding:"1px 5px",
                  }}>#{rank}</div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Country summary cards */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:12,marginTop:20}}>
        {locs.map(loc=>{
          const sorted = GENRE_ORDER.map(g=>({g,pct:LOC_GENRE_DATA[loc][g]||0})).sort((a,b)=>b.pct-a.pct);
          const top1 = sorted[0];
          const color = GENRE_COLORS[top1.g]||"#6c63ff";
          return (
            <div key={loc} style={{background:"white",border:`1px solid ${color}33`,borderRadius:12,padding:"14px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
              <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:10}}>
                <span style={{fontSize:18}}>{FLAGS[loc]}</span>
                <span style={{fontSize:12,fontWeight:700,color:"#111827"}}>{loc}</span>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:5}}>
                {sorted.slice(0,3).map((d,i)=>(
                  <div key={d.g} style={{display:"flex",alignItems:"center",gap:5}}>

                    <span style={{fontSize:10,color:"#374151",flex:1,fontWeight:i===0?700:400,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{d.g}</span>
                    <div style={{width:40,height:6,background:"#f3f4f6",borderRadius:3,overflow:"hidden"}}>
                      <div style={{height:"100%",width:`${(d.pct/sorted[0].pct)*100}%`,background:GENRE_COLORS[d.g],borderRadius:3}}/>
                    </div>
                    <span style={{fontSize:10,fontWeight:700,color:GENRE_COLORS[d.g],width:32,textAlign:"right",flexShrink:0}}>{rPct(d.pct)}%</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{background:"#fffbeb",border:"1px solid #fde68a",borderRadius:10,padding:"12px 18px",marginTop:16,display:"flex",gap:10,alignItems:"flex-start"}}>
        <span style={{fontSize:14,flexShrink:0}}>💡</span>
        <div style={{fontSize:11,color:"#92400e",lineHeight:1.6}}>
          Cell colour intensity shows how strongly each genre ranks within that country — darker = higher share. The rank badge (#1, #2…) shows the genre's position in that country's preference order. Hover any cell to highlight.
        </div>
      </div>
    </div>
  );
}

// ─── LOCATION × GENDER CROSS-TAB DATA ────────────────────────────────────────
const LOC_GENDER_CELLS = [
  {loc:"Singapore", gender:"Female", users:["Cammie","Luna"], n:2,
   ip:   [{id:"char_5",name:"Pikachu",pct:49.9},{id:"char_14",name:"SpongeBob Squarepants",pct:49.9},{id:"char_16",name:"Darth Vader",pct:0.1},{id:"other",name:"Other",pct:0.1}],
   genre:[{g:"Kawaii",pct:32.0},{g:"Western Cartoons",pct:28.9},{g:"Science Fiction",pct:16.2},{g:"Other",pct:22.9}],
   prod: [{id:"char_4",name:"Plush Keychain",pct:49.9},{id:"char_13",name:"Slippers",pct:49.9},{id:"char_15",name:"Lamp",pct:0.1},{id:"other",name:"Other",pct:0.1}],
  },
  {loc:"Indonesia", gender:"Female", users:["Jean"], n:1,
   ip:   [{id:"char_3",name:"Elmo",pct:98.4},{id:"char_5",name:"Pikachu",pct:1.5},{id:"char_0",name:"Barack Obama",pct:0.0},{id:"other",name:"Other",pct:0.1}],
   genre:[{g:"Kawaii",pct:50.0},{g:"Western Cartoons",pct:50.0},{g:"Musician",pct:0.0},{g:"Other",pct:0.0}],
   prod: [{id:"char_2",name:"Shirt",pct:98.6},{id:"char_4",name:"Plush Keychain",pct:1.4},{id:"char_0",name:"Pencil Case",pct:0.0},{id:"other",name:"Other",pct:0.0}],
  },
  {loc:"Indonesia", gender:"Male",   users:["DK"],   n:1,
   ip:   [{id:"char_6",name:"Leonardo Watch",pct:23.2},{id:"char_12",name:"Black Pink",pct:23.2},{id:"char_15",name:"Luffy",pct:23.2},{id:"other",name:"Other",pct:30.4}],
   genre:[{g:"Anime",pct:49.3},{g:"Musician",pct:28.1},{g:"Science Fiction",pct:13.4},{g:"Other",pct:9.2}],
   prod: [{id:"char_14",name:"Bed Sheets",pct:42.9},{id:"char_5",name:"Waterbottles",pct:18.5},{id:"char_10",name:"School Bag",pct:18.5},{id:"other",name:"Other",pct:20.1}],
  },
  {loc:"Thailand",  gender:"Female", users:["Yura","Hannah"], n:2,
   ip:   [{id:"char_5",name:"Pikachu",pct:44.8},{id:"char_3",name:"Elmo",pct:14.8},{id:"char_4",name:"Rilakkuma",pct:14.8},{id:"other",name:"Other",pct:25.6}],
   genre:[{g:"Kawaii",pct:54.3},{g:"Western Cartoons",pct:29.2},{g:"Musician",pct:7.3},{g:"Other",pct:9.2}],
   prod: [{id:"char_4",name:"Plush Keychain",pct:43.7},{id:"char_2",name:"Shirt",pct:14.5},{id:"char_3",name:"Socks",pct:14.5},{id:"other",name:"Other",pct:27.3}],
  },
  {loc:"Malaysia",  gender:"Female", users:["Isaac","Gloria"], n:2,
   ip:   [{id:"char_5",name:"Pikachu",pct:28.3},{id:"char_0",name:"Barack Obama",pct:14.3},{id:"char_4",name:"Rilakkuma",pct:9.8},{id:"other",name:"Other",pct:47.6}],
   genre:[{g:"Kawaii",pct:34.5},{g:"Celebrities",pct:18.5},{g:"Western Cartoons",pct:15.7},{g:"Other",pct:31.3}],
   prod: [{id:"char_4",name:"Plush Keychain",pct:34.4},{id:"char_3",name:"Socks",pct:10.1},{id:"char_10",name:"School Bag",pct:8.4},{id:"other",name:"Other",pct:47.1}],
  },
  {loc:"Philippines",gender:"Female",users:["Jaelee"], n:1,
   ip:   [{id:"char_8",name:"Master Chief",pct:29.2},{id:"char_12",name:"Black Pink",pct:12.7},{id:"char_13",name:"Ed Sheeran",pct:9.2},{id:"other",name:"Other",pct:48.9}],
   genre:[{g:"Musician",pct:26.1},{g:"Games",pct:17.2},{g:"Science Fiction",pct:15.1},{g:"Other",pct:41.6}],
   prod: [{id:"char_7",name:"Books",pct:45.6},{id:"char_10",name:"School Bag",pct:9.1},{id:"char_12",name:"Shoes",pct:9.1},{id:"other",name:"Other",pct:36.2}],
  },
  {loc:"Philippines",gender:"Male",  users:["SDoh"],  n:1,
   ip:   [{id:"char_7",name:"Messi",pct:97.8},{id:"char_12",name:"Black Pink",pct:2.1},{id:"char_0",name:"Barack Obama",pct:0.1},{id:"other",name:"Other",pct:0.0}],
   genre:[{g:"Musician",pct:35.5},{g:"Celebrities",pct:35.5},{g:"Sports",pct:26.3},{g:"Other",pct:2.7}],
   prod: [{id:"char_6",name:"E-Book",pct:98.1},{id:"char_10",name:"School Bag",pct:1.8},{id:"char_0",name:"Pencil Case",pct:0.1},{id:"other",name:"Other",pct:0.0}],
  },
];
const LOC_GENDER_MAP = {};
LOC_GENDER_CELLS.forEach(c=>{ LOC_GENDER_MAP[`${c.loc}|${c.gender}`]=c; });

const ALL_GENDERS = ['Female','Male'];
const GENDER_ICON_FULL = {Female:"♀ Female",Male:"♂ Male"};
const GENDER_COLOR = {Female:"#ec4899",Male:"#6c63ff"};

function LocGenderGrid({dataKey, view}) {
  const [selected, setSelected] = useState(null);
  const isLicensor = view === "licensor";
  const locs = ['Singapore','Indonesia','Thailand','Malaysia','Philippines'];

  const MiniBar = ({items, colorFn, labelFn, iconFn}) => (
    <div style={{display:"flex",flexDirection:"column",gap:5}}>
      {items.slice(0,3).map((d,i)=>{
        const color = colorFn(d);
        return (
          <div key={i} style={{display:"flex",alignItems:"center",gap:5}}>
            {iconFn(d)}
            <span style={{fontSize:9.5,color:"#374151",width:80,flexShrink:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontWeight:i===0?700:400}}>{labelFn(d)}</span>
            <div style={{flex:1,background:"#f3f4f6",borderRadius:3,height:8,overflow:"hidden"}}>
              <div style={{height:"100%",width:`${items[0].pct>0?(d.pct/items[0].pct)*100:0}%`,background:color,borderRadius:3}}/>
            </div>
            <span style={{fontSize:9.5,fontWeight:700,color,width:32,textAlign:"right",flexShrink:0}}>{rPct(d.pct)}%</span>
          </div>
        );
      })}
    </div>
  );

  const renderCellContent = (cell) => {
    const rawData = dataKey==="ip" ? cell.ip : dataKey==="genre" ? cell.genre : cell.prod;
    const data = (dataKey==="prod" && isLicensor)
      ? rawData.map(d=>{ if(d.id==="other") return d; const meta=PROD_META.find(m=>m.id===d.id); return {...d,name:meta?meta.category:d.name}; })
      : rawData;
    if (dataKey==="genre") {
      return <MiniBar items={data}
        colorFn={d=>d.g==="Other"?"#9ca3af":(GENRE_COLORS[d.g]||"#94a3b8")}
        labelFn={d=>d.g}
        iconFn={d=><div style={{width:10,height:10,borderRadius:"50%",background:d.g==="Other"?"#f3f4f6":(GENRE_COLORS[d.g]||"#94a3b8"),flexShrink:0}}/>}
      />;
    }
    const colorFn = d=>d.id==="other"?"#9ca3af":(CHAR_COLORS[d.id]||"#94a3b8");
    const iconFn = d=><div style={{width:10,height:10,borderRadius:"50%",background:d.id==="other"?"#f3f4f6":(CHAR_COLORS[d.id]||"#94a3b8"),flexShrink:0}}/>;
    return <MiniBar items={data} colorFn={colorFn} labelFn={d=>d.name} iconFn={iconFn}/>;
  };

  return (
    <div style={{marginBottom:40}}>
      <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
        {/* Header */}
        <div style={{display:"grid",gridTemplateColumns:"130px 1fr 1fr",background:"#f8f9fb",borderBottom:"2px solid #e5e7eb"}}>
          <div style={{padding:"12px",fontSize:10,fontWeight:700,color:"#9ca3af",borderRight:"1px solid #e5e7eb"}}>Location \ Gender</div>
          {ALL_GENDERS.map(g=>(
            <div key={g} style={{padding:"12px",textAlign:"center",borderRight:"1px solid #e5e7eb"}}>
              <div style={{fontSize:20,marginBottom:2}}>{g==="Female"?"♀":"♂"}</div>
              <div style={{fontSize:12,fontWeight:700,color:GENDER_COLOR[g]}}>{g}</div>
            </div>
          ))}
        </div>
        {/* Rows */}
        {locs.map((loc,li)=>(
          <div key={loc} style={{display:"grid",gridTemplateColumns:"130px 1fr 1fr",borderBottom:li<locs.length-1?"1px solid #e5e7eb":"none"}}>
            <div style={{padding:"14px 12px",borderRight:"1px solid #e5e7eb",display:"flex",alignItems:"center",gap:6,background:"#fafafa"}}>
              <span style={{fontSize:18}}>{FLAGS[loc]}</span>
              <span style={{fontSize:11,fontWeight:700,color:"#374151"}}>{loc}</span>
            </div>
            {ALL_GENDERS.map(gender=>{
              const key=`${loc}|${gender}`;
              const cell=LOC_GENDER_MAP[key];
              const isSelected=selected===key;
              const gc=GENDER_COLOR[gender];
              return (
                <div key={gender} onClick={()=>cell&&setSelected(isSelected?null:key)}
                  style={{
                    padding:"14px 12px",
                    borderRight:"1px solid #e5e7eb",
                    background:cell?(isSelected?`${gc}12`:"white"):"#f9fafb",
                    cursor:cell?"pointer":"default",
                    transition:"background 0.1s",
                  }}>
                  {cell?(
                    <>
                      <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:8}}>
                        <div style={{width:6,height:6,borderRadius:"50%",background:gc,flexShrink:0}}/>
                        <span style={{fontSize:9,color:"#9ca3af",fontWeight:600}}></span>
                        {isSelected&&<span style={{marginLeft:"auto",fontSize:9,color:gc,fontWeight:700}}>▼</span>}
                      </div>
                      {renderCellContent(cell)}
                    </>
                  ):(
                    <div style={{height:70,display:"flex",alignItems:"center",justifyContent:"center"}}>
                      <span style={{fontSize:11,color:"#d1d5db"}}>—</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Expanded detail */}
      {selected && LOC_GENDER_MAP[selected] && (()=>{
        const cell=LOC_GENDER_MAP[selected];
        const rawData=dataKey==="ip"?cell.ip:dataKey==="genre"?cell.genre:cell.prod;
        const data=(dataKey==="prod"&&isLicensor)
          ?rawData.map(d=>{if(d.id==="other")return d;const meta=PROD_META.find(m=>m.id===d.id);return{...d,name:meta?meta.category:d.name};})
          :rawData;
        const [loc,gender]=selected.split("|");
        const gc=GENDER_COLOR[gender];
        return (
          <div style={{background:"white",border:`1px solid ${gc}44`,borderRadius:12,padding:"20px 24px",marginTop:16,boxShadow:`0 2px 12px ${gc}18`}}>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16,flexWrap:"wrap"}}>
              <span style={{fontSize:20}}>{FLAGS[loc]}</span>
              <div>
                <div style={{fontSize:15,fontWeight:800,color:"#111827"}}>{loc} · {gender==="Female"?"♀":"♂"} {gender}</div>
                
              </div>
              <button onClick={()=>setSelected(null)} style={{marginLeft:"auto",background:"#f3f4f6",border:"none",borderRadius:6,padding:"4px 10px",fontSize:11,cursor:"pointer",color:"#6b7280"}}>✕ Close</button>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {data.map((d,i)=>{
                const color=dataKey==="genre"
                  ?(d.g==="Other"?"#9ca3af":(GENRE_COLORS[d.g]||"#94a3b8"))
                  :(d.id==="other"?"#9ca3af":(CHAR_COLORS[d.id]||"#94a3b8"));
                const label=dataKey==="genre"?d.g:d.name;
                const top1pct=data[0].pct;
                return (
                  <div key={i} style={{display:"flex",alignItems:"center",gap:10}}>
                    <span style={{fontSize:11,color:"#9ca3af",width:18,textAlign:"right",flexShrink:0}}>{i+1}</span>
                    <div style={{width:14,height:14,borderRadius:"50%",background:dataKey==="genre"?(d.g==="Other"?"#f3f4f6":(GENRE_COLORS[d.g]||"#94a3b8")):(d.id==="other"?"#f3f4f6":(CHAR_COLORS[d.id]||"#94a3b8")),flexShrink:0}}/>
                    <span style={{fontSize:12,color:"#374151",width:160,flexShrink:0,fontWeight:i===0?700:400,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{label}</span>
                    <div style={{flex:1,background:"#f3f4f6",borderRadius:4,height:14,overflow:"hidden"}}>
                      <div style={{height:"100%",borderRadius:4,width:`${top1pct>0?(d.pct/top1pct)*100:0}%`,background:color}}/>
                    </div>
                    <span style={{fontSize:12,fontWeight:700,color,width:45,textAlign:"right",flexShrink:0}}>{rPct(d.pct)}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      <div style={{background:"#fffbeb",border:"1px solid #fde68a",borderRadius:10,padding:"12px 18px",marginTop:16,display:"flex",gap:10,alignItems:"flex-start"}}>
        <span style={{fontSize:14,flexShrink:0}}>⚠️</span>
        <div style={{fontSize:11,color:"#92400e",lineHeight:1.6}}>
          Empty cells (—) indicate no participant data for that combination. Click any filled cell to expand the full ranking.
        </div>
      </div>
    </div>
  );
}

// ─── AGE × GENDER CROSS-TAB DATA ─────────────────────────────────────────────
const AGE_GENDER_CELLS = [
  {ag:"Under 25", gender:"Female", users:["Isaac","Hannah","Jaelee"], n:3,
   ip:   [{id:"char_13",name:"Ed Sheeran",pct:29.1},{id:"char_12",name:"Black Pink",pct:12.7},{id:"char_5",name:"Pikachu",pct:11.4},{id:"other",name:"Other",pct:46.8}],
   genre:[{g:"Musician",pct:39.1},{g:"Kawaii",pct:16.3},{g:"Western Cartoons",pct:12.0},{g:"Other",pct:32.6}],
   prod: [{id:"char_12",name:"Shoes",pct:37.7},{id:"char_11",name:"School Bag",pct:11.6},{id:"char_4",name:"Plush Keychain",pct:10.2},{id:"other",name:"Other",pct:40.5}],
  },
  {ag:"Under 25", gender:"Male",   users:["SDoh"],              n:1,
   ip:   [{id:"char_7",name:"Messi",pct:97.8},{id:"char_12",name:"Black Pink",pct:2.1},{id:"char_0",name:"Barack Obama",pct:0.1},{id:"other",name:"Other",pct:0.0}],
   genre:[{g:"Musician",pct:35.5},{g:"Celebrities",pct:35.5},{g:"Sports",pct:26.3},{g:"Other",pct:2.7}],
   prod: [{id:"char_6",name:"E-Book",pct:98.1},{id:"char_11",name:"School Bag",pct:1.8},{id:"char_0",name:"Pencil Case",pct:0.1},{id:"other",name:"Other",pct:0.0}],
  },
  {ag:"25–34",   gender:"Female", users:["Luna","Jean","Yura"], n:3,
   ip:   [{id:"char_5",name:"Pikachu",pct:57.1},{id:"char_14",name:"SpongeBob Squarepants",pct:14.6},{id:"char_4",name:"Rilakkuma",pct:6.2},{id:"other",name:"Other",pct:22.1}],
   genre:[{g:"Kawaii",pct:44.8},{g:"Western Cartoons",pct:27.8},{g:"Anime",pct:10.8},{g:"Other",pct:16.6}],
   prod: [{id:"char_4",name:"Plush Keychain",pct:55.7},{id:"char_13",name:"Slippers",pct:14.2},{id:"char_2",name:"Shirt",pct:6.0},{id:"other",name:"Other",pct:24.1}],
  },
  {ag:"35–44",   gender:"Female", users:["Cammie"],             n:1,
   ip:   [{id:"char_5",name:"Pikachu",pct:97.9},{id:"char_14",name:"SpongeBob Squarepants",pct:2.0},{id:"char_3",name:"Elmo",pct:0.1},{id:"other",name:"Other",pct:0.0}],
   genre:[{g:"Kawaii",pct:50.0},{g:"Western Cartoons",pct:50.0},{g:"Musician",pct:0.0},{g:"Other",pct:0.0}],
   prod: [{id:"char_4",name:"Plush Keychain",pct:98.0},{id:"char_13",name:"Slippers",pct:1.9},{id:"char_2",name:"Shirt",pct:0.1},{id:"other",name:"Other",pct:0.0}],
  },
  {ag:"35–44",   gender:"Male",   users:["DK"],                 n:1,
   ip:   [{id:"char_6",name:"Leonardo Watch",pct:23.2},{id:"char_12",name:"Black Pink",pct:23.2},{id:"char_15",name:"Luffy",pct:23.2},{id:"other",name:"Other",pct:30.4}],
   genre:[{g:"Anime",pct:49.3},{g:"Musician",pct:28.1},{g:"Science Fiction",pct:13.4},{g:"Other",pct:9.2}],
   prod: [{id:"char_14",name:"Bed Sheets",pct:42.9},{id:"char_5",name:"Waterbottles",pct:18.5},{id:"char_11",name:"School Bag",pct:18.5},{id:"other",name:"Other",pct:20.1}],
  },
  {ag:"45+",     gender:"Female", users:["Gloria"],             n:1,
   ip:   [{id:"char_5",name:"Pikachu",pct:98.5},{id:"char_4",name:"Rilakkuma",pct:1.5},{id:"char_0",name:"Barack Obama",pct:0.0},{id:"other",name:"Other",pct:0.0}],
   genre:[{g:"Kawaii",pct:99.6},{g:"Western Cartoons",pct:0.4},{g:"Musician",pct:0.0},{g:"Other",pct:0.0}],
   prod: [{id:"char_4",name:"Plush Keychain",pct:98.6},{id:"char_3",name:"Socks",pct:1.4},{id:"char_0",name:"Pencil Case",pct:0.0},{id:"other",name:"Other",pct:0.0}],
  },
];
const AGE_GENDER_MAP = {};
AGE_GENDER_CELLS.forEach(c=>{ AGE_GENDER_MAP[`${c.ag}|${c.gender}`]=c; });

function AgeGenderGrid({dataKey}) {
  const [selected, setSelected] = useState(null);
  const ageGroups = ['Under 25','25–34','35–44','45+'];

  const MiniBar = ({items, colorFn, labelFn, iconFn}) => (
    <div style={{display:"flex",flexDirection:"column",gap:5}}>
      {items.slice(0,3).map((d,i)=>{
        const color=colorFn(d);
        return (
          <div key={i} style={{display:"flex",alignItems:"center",gap:5}}>
            {iconFn(d)}
            <span style={{fontSize:9.5,color:"#374151",width:88,flexShrink:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontWeight:i===0?700:400}}>{labelFn(d)}</span>
            <div style={{flex:1,background:"#f3f4f6",borderRadius:3,height:8,overflow:"hidden"}}>
              <div style={{height:"100%",width:`${items[0].pct>0?(d.pct/items[0].pct)*100:0}%`,background:color,borderRadius:3}}/>
            </div>
            <span style={{fontSize:9.5,fontWeight:700,color,width:32,textAlign:"right",flexShrink:0}}>{rPct(d.pct)}%</span>
          </div>
        );
      })}
    </div>
  );

  const renderCell = (cell) => {
    const data = dataKey==="ip"?cell.ip:dataKey==="genre"?cell.genre:cell.prod;
    if(dataKey==="genre") return <MiniBar items={data}
      colorFn={d=>d.g==="Other"?"#9ca3af":(GENRE_COLORS[d.g]||"#94a3b8")}
      labelFn={d=>d.g}
      iconFn={d=><div style={{width:10,height:10,borderRadius:"50%",background:d.g==="Other"?"#f3f4f6":(GENRE_COLORS[d.g]||"#94a3b8"),flexShrink:0}}/>}/>;
    const colorFn=d=>d.id==="other"?"#9ca3af":(CHAR_COLORS[d.id]||"#94a3b8");
    const iconFn=d=><div style={{width:10,height:10,borderRadius:"50%",background:d.id==="other"?"#f3f4f6":(CHAR_COLORS[d.id]||"#94a3b8"),flexShrink:0}}/>;
    return <MiniBar items={data} colorFn={colorFn} labelFn={d=>d.name} iconFn={iconFn}/>;
  };

  return (
    <div style={{marginBottom:40}}>
      <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
        {/* Header */}
        <div style={{display:"grid",gridTemplateColumns:"120px 1fr 1fr",background:"#f8f9fb",borderBottom:"2px solid #e5e7eb"}}>
          <div style={{padding:"12px",fontSize:10,fontWeight:700,color:"#9ca3af",borderRight:"1px solid #e5e7eb"}}>Age \ Gender</div>
          {['Female','Male'].map(g=>(
            <div key={g} style={{padding:"12px",textAlign:"center",borderRight:"1px solid #e5e7eb"}}>
              <div style={{fontSize:22,marginBottom:2}}>{g==="Female"?"♀":"♂"}</div>
              <div style={{fontSize:12,fontWeight:700,color:GENDER_COLOR[g]}}>{g}</div>
            </div>
          ))}
        </div>
        {/* Rows */}
        {ageGroups.map((ag,ai)=>(
          <div key={ag} style={{display:"grid",gridTemplateColumns:"120px 1fr 1fr",borderBottom:ai<ageGroups.length-1?"1px solid #e5e7eb":"none"}}>
            <div style={{padding:"14px 12px",borderRight:"1px solid #e5e7eb",display:"flex",alignItems:"center",background:"#fafafa"}}>
              <span style={{fontSize:11,fontWeight:700,color:"#374151"}}>{ag}</span>
            </div>
            {['Female','Male'].map(gender=>{
              const key=`${ag}|${gender}`;
              const cell=AGE_GENDER_MAP[key];
              const isSelected=selected===key;
              const gc=GENDER_COLOR[gender];
              return (
                <div key={gender} onClick={()=>cell&&setSelected(isSelected?null:key)}
                  style={{
                    padding:"14px 12px",
                    borderRight:"1px solid #e5e7eb",
                    background:cell?(isSelected?`${gc}12`:"white"):"#f9fafb",
                    cursor:cell?"pointer":"default",
                    transition:"background 0.1s",
                  }}>
                  {cell?(
                    <>
                      <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:8}}>
                        <div style={{width:6,height:6,borderRadius:"50%",background:gc,flexShrink:0}}/>
                        <span style={{fontSize:9,color:"#9ca3af",fontWeight:600}}></span>
                        {isSelected&&<span style={{marginLeft:"auto",fontSize:9,color:gc,fontWeight:700}}>▼</span>}
                      </div>
                      {renderCell(cell)}
                    </>
                  ):(
                    <div style={{height:70,display:"flex",alignItems:"center",justifyContent:"center"}}>
                      <span style={{fontSize:11,color:"#d1d5db"}}>—</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Expanded detail */}
      {selected && AGE_GENDER_MAP[selected] && (()=>{
        const cell=AGE_GENDER_MAP[selected];
        const data=dataKey==="ip"?cell.ip:dataKey==="genre"?cell.genre:cell.prod;
        const [ag,gender]=selected.split("|");
        const gc=GENDER_COLOR[gender];
        return (
          <div style={{background:"white",border:`1px solid ${gc}44`,borderRadius:12,padding:"20px 24px",marginTop:16,boxShadow:`0 2px 12px ${gc}18`}}>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16,flexWrap:"wrap"}}>
              <div style={{width:40,height:40,borderRadius:"50%",background:gc,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,color:"white",fontWeight:700}}>{gender==="Female"?"♀":"♂"}</div>
              <div>
                <div style={{fontSize:15,fontWeight:800,color:"#111827"}}>{ag} · {gender}</div>
                
              </div>
              <button onClick={()=>setSelected(null)} style={{marginLeft:"auto",background:"#f3f4f6",border:"none",borderRadius:6,padding:"4px 10px",fontSize:11,cursor:"pointer",color:"#6b7280"}}>✕ Close</button>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {data.map((d,i)=>{
                const color=dataKey==="genre"?(d.g==="Other"?"#9ca3af":(GENRE_COLORS[d.g]||"#94a3b8")):(d.id==="other"?"#9ca3af":(CHAR_COLORS[d.id]||"#94a3b8"));
                const label=dataKey==="genre"?d.g:d.name;
                const top1pct=data[0].pct;
                return (
                  <div key={i} style={{display:"flex",alignItems:"center",gap:10}}>
                    <span style={{fontSize:11,color:"#9ca3af",width:18,textAlign:"right",flexShrink:0}}>{i+1}</span>
                    <div style={{width:14,height:14,borderRadius:"50%",background:dataKey==="genre"?(d.g==="Other"?"#f3f4f6":(GENRE_COLORS[d.g]||"#94a3b8")):(d.id==="other"?"#f3f4f6":(CHAR_COLORS[d.id]||"#94a3b8")),flexShrink:0}}/>
                    <span style={{fontSize:12,color:"#374151",width:160,flexShrink:0,fontWeight:i===0?700:400,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{label}</span>
                    <div style={{flex:1,background:"#f3f4f6",borderRadius:4,height:14,overflow:"hidden"}}>
                      <div style={{height:"100%",borderRadius:4,width:`${top1pct>0?(d.pct/top1pct)*100:0}%`,background:color}}/>
                    </div>
                    <span style={{fontSize:12,fontWeight:700,color,width:45,textAlign:"right",flexShrink:0}}>{rPct(d.pct)}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      <div style={{background:"#fffbeb",border:"1px solid #fde68a",borderRadius:10,padding:"12px 18px",marginTop:16,display:"flex",gap:10,alignItems:"flex-start"}}>
        <span style={{fontSize:14,flexShrink:0}}>⚠️</span>
        <div style={{fontSize:11,color:"#92400e",lineHeight:1.6}}>
          No male participants exist in the 25–34 or 45+ age groups in this dataset. Empty cells (—) reflect those gaps. Click any filled cell to expand the full ranking.
        </div>
      </div>
    </div>
  );
}

// ─── PRODUCT WIN MATRIX ───────────────────────────────────────────────────────
const PROD_WIN_MATRIX = {
  "Pencil Case":   {"Pencil":3,"Shirt":3,"Socks":3,"Plush Keychain":4,"Waterbottles":4,"E-Book":2,"Books":5,"Snacks":4,"Biscuits":7,"School Bag (1)":7,"Shoes":4,"Slippers":3,"Bed Sheets":3,"Lamp":3,"Blind Box":7},
  "Pencil":        {"Pencil Case":7,"Shirt":4,"Socks":5,"Plush Keychain":3,"Waterbottles":5,"E-Book":5,"Books":5,"Snacks":8,"Biscuits":8,"School Bag (1)":6,"School Bag (2)":5,"Shoes":4,"Slippers":3,"Bed Sheets":1,"Lamp":4,"Blind Box":9},
  "Shirt":         {"Pencil Case":7,"Pencil":6,"Socks":5,"Plush Keychain":4,"Waterbottles":6,"E-Book":5,"Books":8,"Snacks":8,"Biscuits":8,"School Bag (1)":8,"School Bag (2)":4,"Shoes":4,"Slippers":5,"Bed Sheets":8,"Lamp":7,"Blind Box":7},
  "Socks":         {"Pencil Case":7,"Pencil":5,"Shirt":5,"Plush Keychain":2,"Waterbottles":8,"E-Book":6,"Books":8,"Snacks":9,"Biscuits":8,"School Bag (1)":7,"School Bag (2)":5,"Shoes":5,"Slippers":6,"Bed Sheets":6,"Lamp":6,"Blind Box":8},
  "Plush Keychain":{"Pencil Case":6,"Pencil":7,"Shirt":6,"Socks":8,"Waterbottles":8,"E-Book":8,"Books":7,"Snacks":8,"Biscuits":8,"School Bag (1)":8,"School Bag (2)":7,"Shoes":5,"Slippers":7,"Bed Sheets":8,"Lamp":7,"Blind Box":9},
  "Waterbottles":  {"Pencil Case":6,"Pencil":5,"Shirt":4,"Socks":2,"Plush Keychain":2,"E-Book":7,"Books":6,"Snacks":7,"Biscuits":9,"School Bag (1)":7,"School Bag (2)":4,"Shoes":5,"Slippers":3,"Bed Sheets":6,"Lamp":3,"Blind Box":9},
  "E-Book":        {"Pencil Case":8,"Pencil":5,"Shirt":5,"Socks":4,"Plush Keychain":2,"Waterbottles":3,"Books":7,"Snacks":8,"Biscuits":7,"School Bag (1)":8,"School Bag (2)":5,"Shoes":5,"Slippers":5,"Bed Sheets":2,"Lamp":5,"Blind Box":11},
  "Books":         {"Pencil Case":5,"Pencil":5,"Shirt":2,"Socks":2,"Plush Keychain":3,"Waterbottles":4,"E-Book":3,"Snacks":7,"Biscuits":8,"School Bag (1)":8,"School Bag (2)":4,"Shoes":3,"Slippers":3,"Bed Sheets":2,"Lamp":2,"Blind Box":8},
  "Snacks":        {"Pencil Case":6,"Pencil":2,"Shirt":2,"Socks":1,"Plush Keychain":2,"Waterbottles":3,"E-Book":2,"Books":3,"Biscuits":5,"School Bag (1)":7,"School Bag (2)":2,"Shoes":2,"Slippers":3,"Bed Sheets":2,"Lamp":2,"Blind Box":6},
  "Biscuits":      {"Pencil Case":3,"Pencil":2,"Shirt":2,"Socks":2,"Plush Keychain":2,"Waterbottles":1,"E-Book":3,"Books":2,"Snacks":5,"School Bag (1)":5,"School Bag (2)":3,"Shoes":2,"Slippers":2,"Bed Sheets":1,"Lamp":1,"Blind Box":4},
  "School Bag (1)":{"Pencil Case":3,"Pencil":4,"Shirt":2,"Socks":3,"Plush Keychain":2,"Waterbottles":3,"E-Book":2,"Books":2,"Snacks":3,"Biscuits":5,"School Bag (2)":2,"Shoes":1,"Slippers":3,"Bed Sheets":2,"Blind Box":6},
  "School Bag (2)":{"Pencil Case":10,"Pencil":5,"Shirt":6,"Socks":5,"Plush Keychain":3,"Waterbottles":6,"E-Book":5,"Books":6,"Snacks":8,"Biscuits":7,"School Bag (1)":8,"Shoes":5,"Slippers":4,"Bed Sheets":7,"Lamp":7,"Blind Box":9},
  "Shoes":         {"Pencil Case":6,"Pencil":6,"Shirt":6,"Socks":5,"Plush Keychain":5,"Waterbottles":5,"E-Book":5,"Books":7,"Snacks":8,"Biscuits":8,"School Bag (1)":9,"School Bag (2)":5,"Slippers":5,"Bed Sheets":4,"Lamp":6,"Blind Box":10},
  "Slippers":      {"Pencil Case":7,"Pencil":7,"Shirt":6,"Socks":4,"Plush Keychain":3,"Waterbottles":7,"E-Book":6,"Books":7,"Snacks":7,"Biscuits":8,"School Bag (1)":7,"School Bag (2)":6,"Shoes":5,"Bed Sheets":9,"Lamp":7,"Blind Box":8},
  "Bed Sheets":    {"Pencil Case":7,"Pencil":9,"Shirt":2,"Socks":4,"Plush Keychain":2,"Waterbottles":4,"E-Book":8,"Books":8,"Snacks":8,"Biscuits":9,"School Bag (1)":8,"School Bag (2)":3,"Shoes":6,"Slippers":1,"Lamp":6,"Blind Box":9},
  "Lamp":          {"Pencil Case":7,"Pencil":6,"Shirt":3,"Socks":4,"Plush Keychain":3,"Waterbottles":7,"E-Book":5,"Books":8,"Snacks":8,"Biscuits":9,"School Bag (1)":10,"School Bag (2)":3,"Shoes":4,"Slippers":3,"Bed Sheets":4,"Blind Box":10},
  "Blind Box":     {"Pencil Case":3,"Pencil":1,"Shirt":3,"Socks":2,"Plush Keychain":1,"Waterbottles":1,"Books":2,"Snacks":4,"Biscuits":6,"School Bag (1)":4,"School Bag (2)":1,"Slippers":2,"Bed Sheets":1},
  "Figurine":      {},
};
const PROD_NAMES_LIST = Object.keys(PROD_WIN_MATRIX);
const PROD_WIN_RATE = {};
PROD_NAMES_LIST.forEach(p=>{
  const tw = Object.values(PROD_WIN_MATRIX[p]).reduce((s,v)=>s+v,0);
  const tl = PROD_NAMES_LIST.filter(o=>o!==p).reduce((s,o)=>(s+(PROD_WIN_MATRIX[o]?.[p]||0)),0);
  PROD_WIN_RATE[p] = tw+tl>0 ? Math.round(tw/(tw+tl)*100) : 0;
});
// Product name → IP char id (for colours/icons)
const PROD_NAME_TO_ID = {
  "Pencil Case":"char_0","Pencil":"char_1","Shirt":"char_2","Socks":"char_3",
  "Plush Keychain":"char_4","Waterbottles":"char_5","E-Book":"char_6","Books":"char_7",
  "Snacks":"char_8","Biscuits":"char_9","School Bag (1)":"char_10","School Bag (2)":"char_11",
  "Shoes":"char_12","Slippers":"char_13","Bed Sheets":"char_14","Lamp":"char_15",
  "Blind Box":"char_16","Figurine":"char_17",
};

// ─── ASSET WIN MATRIX ─────────────────────────────────────────────────────────
const ASSET_WIN_MATRIX = {
  "Asset #1": {"Asset #2":10,"Asset #3":4,"Asset #4":5,"Asset #5":4,"Asset #6":3,"Asset #7":4,"Asset #8":4,"Asset #9":5,"Asset #10":8,"Asset #11":7,"Asset #12":6,"Asset #13":5,"Asset #14":5,"Asset #15":3,"Asset #16":4,"Asset #17":3,"Asset #18":7},
  "Asset #2": {"Asset #3":3,"Asset #4":3,"Asset #5":3,"Asset #6":4,"Asset #7":4,"Asset #8":2,"Asset #9":5,"Asset #10":4,"Asset #11":7,"Asset #12":7,"Asset #14":4,"Asset #15":3,"Asset #16":3,"Asset #17":3,"Asset #18":7},
  "Asset #3": {"Asset #1":6,"Asset #2":7,"Asset #4":4,"Asset #5":5,"Asset #6":3,"Asset #7":5,"Asset #8":5,"Asset #9":5,"Asset #10":8,"Asset #11":8,"Asset #12":6,"Asset #13":5,"Asset #14":4,"Asset #15":3,"Asset #16":1,"Asset #17":4,"Asset #18":9},
  "Asset #4": {"Asset #1":5,"Asset #2":7,"Asset #3":6,"Asset #5":5,"Asset #6":4,"Asset #7":6,"Asset #8":5,"Asset #9":8,"Asset #10":8,"Asset #11":8,"Asset #12":8,"Asset #13":4,"Asset #14":4,"Asset #15":5,"Asset #16":8,"Asset #17":7,"Asset #18":7},
  "Asset #5": {"Asset #1":6,"Asset #2":7,"Asset #3":5,"Asset #4":5,"Asset #6":2,"Asset #7":8,"Asset #8":6,"Asset #9":8,"Asset #10":9,"Asset #11":8,"Asset #12":7,"Asset #13":5,"Asset #14":5,"Asset #15":6,"Asset #16":6,"Asset #17":6,"Asset #18":8},
  "Asset #6": {"Asset #1":7,"Asset #2":6,"Asset #3":7,"Asset #4":6,"Asset #5":8,"Asset #7":8,"Asset #8":8,"Asset #9":7,"Asset #10":8,"Asset #11":8,"Asset #12":8,"Asset #13":7,"Asset #14":5,"Asset #15":7,"Asset #16":8,"Asset #17":7,"Asset #18":9},
  "Asset #7": {"Asset #1":6,"Asset #2":6,"Asset #3":5,"Asset #4":4,"Asset #5":2,"Asset #6":2,"Asset #8":7,"Asset #9":6,"Asset #10":7,"Asset #11":9,"Asset #12":7,"Asset #13":4,"Asset #14":5,"Asset #15":3,"Asset #16":6,"Asset #17":3,"Asset #18":9},
  "Asset #8": {"Asset #1":6,"Asset #2":8,"Asset #3":5,"Asset #4":5,"Asset #5":4,"Asset #6":2,"Asset #7":3,"Asset #9":7,"Asset #10":8,"Asset #11":7,"Asset #12":8,"Asset #13":5,"Asset #14":5,"Asset #15":5,"Asset #16":2,"Asset #17":5,"Asset #18":11},
  "Asset #9": {"Asset #1":5,"Asset #2":5,"Asset #3":5,"Asset #4":2,"Asset #5":2,"Asset #6":3,"Asset #7":4,"Asset #8":3,"Asset #10":7,"Asset #11":8,"Asset #12":8,"Asset #13":4,"Asset #14":3,"Asset #15":3,"Asset #16":2,"Asset #17":2,"Asset #18":8},
  "Asset #10":{"Asset #1":2,"Asset #2":6,"Asset #3":2,"Asset #4":2,"Asset #5":1,"Asset #6":2,"Asset #7":3,"Asset #8":2,"Asset #9":3,"Asset #11":5,"Asset #12":7,"Asset #13":2,"Asset #14":2,"Asset #15":3,"Asset #16":2,"Asset #17":2,"Asset #18":6},
  "Asset #11":{"Asset #1":3,"Asset #2":3,"Asset #3":2,"Asset #4":2,"Asset #5":2,"Asset #6":2,"Asset #7":1,"Asset #8":3,"Asset #9":2,"Asset #10":5,"Asset #12":5,"Asset #13":3,"Asset #14":2,"Asset #15":2,"Asset #16":1,"Asset #17":1,"Asset #18":4},
  "Asset #12":{"Asset #1":4,"Asset #2":3,"Asset #3":4,"Asset #4":2,"Asset #5":3,"Asset #6":2,"Asset #7":3,"Asset #8":2,"Asset #9":2,"Asset #10":3,"Asset #11":5,"Asset #13":2,"Asset #14":1,"Asset #15":3,"Asset #16":2,"Asset #18":6},
  "Asset #13":{"Asset #1":5,"Asset #2":10,"Asset #3":5,"Asset #4":6,"Asset #5":5,"Asset #6":3,"Asset #7":6,"Asset #8":5,"Asset #9":6,"Asset #10":8,"Asset #11":7,"Asset #12":8,"Asset #14":5,"Asset #15":4,"Asset #16":7,"Asset #17":7,"Asset #18":9},
  "Asset #14":{"Asset #1":5,"Asset #2":6,"Asset #3":6,"Asset #4":6,"Asset #5":5,"Asset #6":5,"Asset #7":5,"Asset #8":5,"Asset #9":7,"Asset #10":8,"Asset #11":8,"Asset #12":9,"Asset #13":5,"Asset #15":5,"Asset #16":4,"Asset #17":6,"Asset #18":10},
  "Asset #15":{"Asset #1":7,"Asset #2":7,"Asset #3":7,"Asset #4":6,"Asset #5":4,"Asset #6":3,"Asset #7":7,"Asset #8":6,"Asset #9":7,"Asset #10":7,"Asset #11":8,"Asset #12":7,"Asset #13":6,"Asset #14":5,"Asset #16":9,"Asset #17":7,"Asset #18":8},
  "Asset #16":{"Asset #1":6,"Asset #2":7,"Asset #3":9,"Asset #4":2,"Asset #5":4,"Asset #6":2,"Asset #7":4,"Asset #8":8,"Asset #9":8,"Asset #10":8,"Asset #11":9,"Asset #12":8,"Asset #13":3,"Asset #14":6,"Asset #15":1,"Asset #17":6,"Asset #18":9},
  "Asset #17":{"Asset #1":7,"Asset #2":7,"Asset #3":6,"Asset #4":3,"Asset #5":4,"Asset #6":3,"Asset #7":7,"Asset #8":5,"Asset #9":8,"Asset #10":8,"Asset #11":9,"Asset #12":10,"Asset #13":3,"Asset #14":4,"Asset #15":3,"Asset #16":4,"Asset #18":10},
  "Asset #18":{"Asset #1":3,"Asset #2":3,"Asset #3":1,"Asset #4":3,"Asset #5":2,"Asset #6":1,"Asset #7":1,"Asset #9":2,"Asset #10":4,"Asset #11":6,"Asset #12":4,"Asset #13":1,"Asset #15":2,"Asset #16":1},
};
const ASSET_NAMES_LIST = Object.keys(ASSET_WIN_MATRIX);
const ASSET_WIN_RATE = {};
ASSET_NAMES_LIST.forEach(a=>{
  const tw = Object.values(ASSET_WIN_MATRIX[a]).reduce((s,v)=>s+v,0);
  const tl = ASSET_NAMES_LIST.filter(o=>o!==a).reduce((s,o)=>(s+(ASSET_WIN_MATRIX[o]?.[a]||0)),0);
  ASSET_WIN_RATE[a] = tw+tl>0 ? Math.round(tw/(tw+tl)*100) : 0;
});
// Asset name → IP char id
const ASSET_NAME_TO_ID = {
  "Asset #1":"char_0","Asset #2":"char_1","Asset #3":"char_2","Asset #4":"char_3",
  "Asset #5":"char_4","Asset #6":"char_5","Asset #7":"char_6","Asset #8":"char_7",
  "Asset #9":"char_8","Asset #10":"char_9","Asset #11":"char_10","Asset #12":"char_11",
  "Asset #13":"char_12","Asset #14":"char_13","Asset #15":"char_14","Asset #16":"char_15",
  "Asset #17":"char_16","Asset #18":"char_17",
};
// Asset name → IP character name
const ASSET_TO_CHAR_NAME = {
  "Asset #1":"Barack Obama","Asset #2":"Donal Trump","Asset #3":"Captain America",
  "Asset #4":"Elmo","Asset #5":"Rilakkuma","Asset #6":"Pikachu",
  "Asset #7":"Leonardo Watch","Asset #8":"Messi","Asset #9":"Master Chief",
  "Asset #10":"Kratos","Asset #11":"Vecna","Asset #12":"Predator",
  "Asset #13":"Black Pink","Asset #14":"Ed Sheeran","Asset #15":"SpongeBob Squarepants",
  "Asset #16":"Luffy","Asset #17":"Darth Vader","Asset #18":"Lebron James",
};

// ─── GENERIC H2H COMPONENT ────────────────────────────────────────────────────
function H2HGrid({namesList, winMatrix, winRate, nameToId, itemLabel, defaultSelected, btData, subtitleFn}) {
  const [selected, setSelected] = useState(defaultSelected);
  const wins = winMatrix[selected]||{};
  const others = namesList.filter(n=>n!==selected);

  // BT pairwise probability: P(A beats B) = scoreA / (scoreA + scoreB)
  const getBT = name => {
    const entry = btData.find(d=>d.name===name||d.guide===name);
    return entry ? entry.pct : 1;
  };

  const h2h = others.map(opp=>{
    const w=wins[opp]||0, l=(winMatrix[opp]?.[selected])||0;
    const sA=getBT(selected), sB=getBT(opp);
    const btProb = Math.round(sA/(sA+sB)*100);
    return {opp,w,l,rate:btProb};
  }).sort((a,b)=>b.rate-a.rate);

  const selId = nameToId[selected]||"char_0";
  const selColor = CHAR_COLORS[selId]||"#6c63ff";
  const btRank = btData.findIndex(d=>d.name===selected||d.guide===selected)+1;

  return (
    <div>
      {/* Selector */}
      <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:20}}>
        {namesList.map(name=>{
          const cid=nameToId[name]||"char_0";
          const active=selected===name;
          const color=CHAR_COLORS[cid]||"#94a3b8";
          return (
            <button key={name} onClick={()=>setSelected(name)} style={{
              display:"inline-flex",alignItems:"center",gap:6,
              padding:"6px 12px",borderRadius:20,cursor:"pointer",
              background:active?color:"transparent",
              border:`1.5px solid ${active?color:"#e5e7eb"}`,
              color:active?"white":"#6b7280",
              fontSize:11,fontWeight:600,transition:"all 0.15s",
            }}>
              {name}
            </button>
          );
        })}
      </div>

      {/* H2H grid */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
        {h2h.map(({opp,w,l,rate})=>{
          const oppId=nameToId[opp]||"char_0";
          const oppColor=CHAR_COLORS[oppId]||"#94a3b8";
          const win=rate>=50;
          return (
            <div key={opp} style={{background:"white",border:`1px solid ${win?selColor+"44":"#e5e7eb"}`,borderRadius:12,padding:"14px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                <div style={{width:10,height:10,borderRadius:"50%",background:oppColor,flexShrink:0}}/>
                <div style={{fontSize:10,color:"#6b7280",fontWeight:600,lineHeight:1.3,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{opp}</div>
              </div>
              <div style={{fontSize:28,fontWeight:800,color:win?selColor:"#ef4444",lineHeight:1,marginBottom:2}}>{rate}<span style={{fontSize:12}}>%</span></div>
              <div style={{fontSize:9,color:"#9ca3af",marginBottom:8}}>BT Win Probability</div>
              <div style={{height:4,background:"#f3f4f6",borderRadius:2,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${rate}%`,background:win?selColor:"#ef4444",borderRadius:2}}/>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── FRANCHISE BT SCORES (computed from Vote History_IP, cross-franchise BT) ──
// ─── FRANCHISE BT & SEGMENT DATA ─────────────────────────────────────────────
const FRANCHISE_COLORS = {
  "Pokemon":"#f59e0b","SpongeBob SquarePants":"#f97316","Rilakkuma":"#a16207",
  "Sesame Street":"#ef4444","Black Pink":"#ec4899","Ed Sheeran":"#8b5cf6",
  "Star Wars":"#1e293b","One Piece":"#dc2626","Blood Blockade Battlefront":"#7c3aed",
  "Marvel":"#2563a8","US Politics":"#475569","Halo":"#15803d",
  "Sports Celebrity":"#db2777","God of War":"#b91c1c","Alien vs Predator":"#64748b","Netflix":"#6d28d9",
};
const FRANCHISE_LIST = ["Pokemon","SpongeBob SquarePants","Rilakkuma","Black Pink","Ed Sheeran","Sesame Street","Star Wars","One Piece","Blood Blockade Battlefront","Marvel","US Politics","Halo","Sports Celebrity","God of War","Alien vs Predator","Netflix"];

const FRANCHISE_TIER_DATA = {
  top100: {
    overall:[
      {franchise:"Pokemon",pct:13.8},{franchise:"SpongeBob SquarePants",pct:9.4},{franchise:"Rilakkuma",pct:8.7},
      {franchise:"Black Pink",pct:8.5},{franchise:"Ed Sheeran",pct:8.3},{franchise:"Sesame Street",pct:8.2},
      {franchise:"Star Wars",pct:7.5},{franchise:"One Piece",pct:7.3},{franchise:"Blood Blockade Battlefront",pct:5.9},
      {franchise:"Marvel",pct:5.5},{franchise:"US Politics",pct:4.0},{franchise:"Halo",pct:3.9},
      {franchise:"Sports Celebrity",pct:3.1},{franchise:"God of War",pct:2.2},{franchise:"Alien vs Predator",pct:1.9},{franchise:"Netflix",pct:1.7},
    ],
    by_loc:{
      Singapore:[{franchise:"Pokemon",pct:49.9},{franchise:"SpongeBob SquarePants",pct:49.9},{franchise:"Other",pct:0.2}],
      Indonesia:[{franchise:"One Piece",pct:18.5},{franchise:"Star Wars",pct:15.7},{franchise:"Blood Blockade Battlefront",pct:6.9},{franchise:"Other",pct:58.9}],
      Thailand:[{franchise:"Pokemon",pct:44.9},{franchise:"Rilakkuma",pct:14.9},{franchise:"Sesame Street",pct:14.9},{franchise:"Other",pct:25.3}],
      Malaysia:[{franchise:"Pokemon",pct:31.7},{franchise:"Rilakkuma",pct:11.1},{franchise:"SpongeBob SquarePants",pct:9.4},{franchise:"Other",pct:47.8}],
      Philippines:[{franchise:"Black Pink",pct:27.5},{franchise:"Ed Sheeran",pct:13.2},{franchise:"Star Wars",pct:9.8},{franchise:"Other",pct:49.5}],
    },
    by_age:{
      "Under 25":[{franchise:"Ed Sheeran",pct:26.1},{franchise:"Black Pink",pct:19.3},{franchise:"Pokemon",pct:6.4},{franchise:"Other",pct:48.2}],
      "25–34":[{franchise:"Pokemon",pct:58.0},{franchise:"SpongeBob SquarePants",pct:14.9},{franchise:"Rilakkuma",pct:6.5},{franchise:"Other",pct:20.6}],
      "35–44":[{franchise:"One Piece",pct:21.1},{franchise:"Star Wars",pct:14.8},{franchise:"Blood Blockade Battlefront",pct:9.4},{franchise:"Other",pct:54.7}],
      "45+":[{franchise:"Pokemon",pct:99.1},{franchise:"Rilakkuma",pct:0.9},{franchise:"Other",pct:0.0}],
    },
    by_gender:{
      Female:[{franchise:"Pokemon",pct:31.7},{franchise:"SpongeBob SquarePants",pct:12.2},{franchise:"Sesame Street",pct:10.7},{franchise:"Other",pct:45.4}],
      Male:[{franchise:"Black Pink",pct:39.9},{franchise:"Ed Sheeran",pct:12.5},{franchise:"Star Wars",pct:12.5},{franchise:"Other",pct:35.1}],
    },
  },
  top30: {
    overall:[
      {franchise:"Pokemon",pct:22.1},{franchise:"Sesame Street",pct:22.1},{franchise:"Rilakkuma",pct:13.2},
      {franchise:"SpongeBob SquarePants",pct:6.0},{franchise:"One Piece",pct:4.9},{franchise:"Star Wars",pct:4.9},
      {franchise:"Halo",pct:4.5},{franchise:"Blood Blockade Battlefront",pct:4.1},{franchise:"Black Pink",pct:3.2},
      {franchise:"Ed Sheeran",pct:3.2},{franchise:"Marvel",pct:3.2},{franchise:"US Politics",pct:2.0},
      {franchise:"Sports Celebrity",pct:1.9},{franchise:"Alien vs Predator",pct:1.7},{franchise:"God of War",pct:1.7},{franchise:"Netflix",pct:0.9},
    ],
    by_loc:{
      Singapore:[],
      Indonesia:[{franchise:"Sesame Street",pct:99.1},{franchise:"Pokemon",pct:0.9},{franchise:"Other",pct:0.0}],
      Thailand:[{franchise:"Pokemon",pct:99.2},{franchise:"Rilakkuma",pct:0.8},{franchise:"Other",pct:0.0}],
      Malaysia:[],
      Philippines:[{franchise:"Halo",pct:30.4},{franchise:"Black Pink",pct:13.3},{franchise:"Ed Sheeran",pct:9.6},{franchise:"Other",pct:46.7}],
    },
    by_age:{
      "Under 25":[{franchise:"Halo",pct:30.4},{franchise:"Black Pink",pct:13.3},{franchise:"Ed Sheeran",pct:9.6},{franchise:"Other",pct:46.7}],
      "25–34":[{franchise:"Pokemon",pct:59.1},{franchise:"Sesame Street",pct:27.8},{franchise:"Rilakkuma",pct:13.1},{franchise:"Other",pct:0.0}],
      "35–44":[],
      "45+":[],
    },
    by_gender:{
      Female:[{franchise:"Pokemon",pct:22.1},{franchise:"Sesame Street",pct:22.1},{franchise:"Rilakkuma",pct:13.2},{franchise:"Other",pct:42.6}],
      Male:[],
    },
  },
  top10: {
    overall:[
      {franchise:"Sesame Street",pct:99.1},{franchise:"Pokemon",pct:0.9},{franchise:"Alien vs Predator",pct:0.0},
      {franchise:"Black Pink",pct:0.0},{franchise:"Blood Blockade Battlefront",pct:0.0},{franchise:"Ed Sheeran",pct:0.0},
      {franchise:"God of War",pct:0.0},{franchise:"Halo",pct:0.0},{franchise:"Marvel",pct:0.0},
      {franchise:"Netflix",pct:0.0},{franchise:"One Piece",pct:0.0},{franchise:"Rilakkuma",pct:0.0},
      {franchise:"SpongeBob SquarePants",pct:0.0},{franchise:"Sports Celebrity",pct:0.0},{franchise:"Star Wars",pct:0.0},{franchise:"US Politics",pct:0.0},
    ],
    by_loc:{Singapore:[],Indonesia:[{franchise:"Sesame Street",pct:99.1},{franchise:"Pokemon",pct:0.9},{franchise:"Other",pct:0.0}],Thailand:[],Malaysia:[],Philippines:[]},
    by_age:{"Under 25":[],"25–34":[{franchise:"Sesame Street",pct:99.1},{franchise:"Pokemon",pct:0.9},{franchise:"Other",pct:0.0}],"35–44":[],"45+":[]},
    by_gender:{Female:[{franchise:"Sesame Street",pct:99.1},{franchise:"Pokemon",pct:0.9},{franchise:"Other",pct:0.0}],Male:[]},
  },
};

const FRANCHISE_LOC_AGE_CELLS = [
  {loc:"Singapore",ag:"25–34",franchise:[{franchise:"SpongeBob SquarePants",pct:99.1},{franchise:"Pokemon",pct:0.9},{franchise:"Other",pct:0.0}]},
  {loc:"Singapore",ag:"35–44",franchise:[{franchise:"Pokemon",pct:98.8},{franchise:"SpongeBob SquarePants",pct:1.2},{franchise:"Other",pct:0.0}]},
  {loc:"Indonesia",ag:"25–34",franchise:[{franchise:"Sesame Street",pct:99.1},{franchise:"Pokemon",pct:0.9},{franchise:"Other",pct:0.0}]},
  {loc:"Indonesia",ag:"35–44",franchise:[{franchise:"Black Pink",pct:23.3},{franchise:"Blood Blockade Battlefront",pct:23.3},{franchise:"One Piece",pct:23.3},{franchise:"Other",pct:30.1}]},
  {loc:"Thailand",ag:"Under 25",franchise:[{franchise:"Ed Sheeran",pct:99.7},{franchise:"Pokemon",pct:0.1},{franchise:"SpongeBob SquarePants",pct:0.1},{franchise:"Other",pct:0.1}]},
  {loc:"Thailand",ag:"25–34",franchise:[{franchise:"Pokemon",pct:99.2},{franchise:"Rilakkuma",pct:0.8},{franchise:"Other",pct:0.0}]},
  {loc:"Malaysia",ag:"Under 25",franchise:[{franchise:"Ed Sheeran",pct:52.6},{franchise:"US Politics",pct:17.3},{franchise:"Black Pink",pct:12.8},{franchise:"Other",pct:17.3}]},
  {loc:"Malaysia",ag:"45+",franchise:[{franchise:"Pokemon",pct:99.1},{franchise:"Rilakkuma",pct:0.9},{franchise:"Other",pct:0.0}]},
  {loc:"Philippines",ag:"Under 25",franchise:[{franchise:"Black Pink",pct:27.5},{franchise:"Ed Sheeran",pct:13.2},{franchise:"Star Wars",pct:9.8},{franchise:"Other",pct:49.5}]},
];
const FRANCHISE_LOC_GENDER_CELLS = [
  {loc:"Singapore",gender:"Female",franchise:[{franchise:"Pokemon",pct:49.9},{franchise:"SpongeBob SquarePants",pct:49.9},{franchise:"Other",pct:0.2}]},
  {loc:"Indonesia",gender:"Female",franchise:[{franchise:"Sesame Street",pct:99.1},{franchise:"Pokemon",pct:0.9},{franchise:"Other",pct:0.0}]},
  {loc:"Indonesia",gender:"Male",franchise:[{franchise:"Black Pink",pct:23.3},{franchise:"Blood Blockade Battlefront",pct:23.3},{franchise:"One Piece",pct:23.3},{franchise:"Other",pct:30.1}]},
  {loc:"Thailand",gender:"Female",franchise:[{franchise:"Pokemon",pct:44.9},{franchise:"Rilakkuma",pct:14.9},{franchise:"Sesame Street",pct:14.9},{franchise:"Other",pct:25.3}]},
  {loc:"Malaysia",gender:"Female",franchise:[{franchise:"Pokemon",pct:31.7},{franchise:"Rilakkuma",pct:11.1},{franchise:"SpongeBob SquarePants",pct:9.4},{franchise:"Other",pct:47.8}]},
  {loc:"Philippines",gender:"Female",franchise:[{franchise:"Halo",pct:30.4},{franchise:"Black Pink",pct:13.3},{franchise:"Ed Sheeran",pct:9.6},{franchise:"Other",pct:46.7}]},
  {loc:"Philippines",gender:"Male",franchise:[{franchise:"Black Pink",pct:58.5},{franchise:"US Politics",pct:18.5},{franchise:"Sports Celebrity",pct:13.3},{franchise:"Other",pct:9.7}]},
];
const FRANCHISE_AGE_GENDER_CELLS = [
  {ag:"Under 25",gender:"Female",franchise:[{franchise:"Ed Sheeran",pct:30.4},{franchise:"Black Pink",pct:13.2},{franchise:"Pokemon",pct:11.8},{franchise:"Other",pct:44.6}]},
  {ag:"Under 25",gender:"Male",franchise:[{franchise:"Black Pink",pct:58.5},{franchise:"US Politics",pct:18.5},{franchise:"Sports Celebrity",pct:13.3},{franchise:"Other",pct:9.7}]},
  {ag:"25–34",gender:"Female",franchise:[{franchise:"Pokemon",pct:58.0},{franchise:"SpongeBob SquarePants",pct:14.9},{franchise:"Rilakkuma",pct:6.5},{franchise:"Other",pct:20.6}]},
  {ag:"35–44",gender:"Female",franchise:[{franchise:"Pokemon",pct:98.8},{franchise:"SpongeBob SquarePants",pct:1.2},{franchise:"Other",pct:0.0}]},
  {ag:"35–44",gender:"Male",franchise:[{franchise:"Black Pink",pct:23.3},{franchise:"Blood Blockade Battlefront",pct:23.3},{franchise:"One Piece",pct:23.3},{franchise:"Other",pct:30.1}]},
  {ag:"45+",gender:"Female",franchise:[{franchise:"Pokemon",pct:99.1},{franchise:"Rilakkuma",pct:0.9},{franchise:"Other",pct:0.0}]},
];

const FRANCHISE_WIN_MATRIX = {
  "Pokemon":{"SpongeBob SquarePants":14,"Rilakkuma":22,"Black Pink":12,"Ed Sheeran":14,"Sesame Street":33,"Star Wars":13,"One Piece":12,"Blood Blockade Battlefront":10,"Marvel":8,"US Politics":7,"Halo":7,"Sports Celebrity":14,"God of War":9,"Alien vs Predator":8,"Netflix":9},
  "SpongeBob SquarePants":{"Pokemon":18,"Rilakkuma":14,"Black Pink":9,"Ed Sheeran":9,"Sesame Street":21,"Star Wars":11,"One Piece":10,"Blood Blockade Battlefront":9,"Marvel":7,"US Politics":7,"Halo":5,"Sports Celebrity":8,"God of War":7,"Alien vs Predator":8,"Netflix":8},
  "Rilakkuma":{"Pokemon":9,"SpongeBob SquarePants":8,"Black Pink":10,"Ed Sheeran":8,"Sesame Street":14,"Star Wars":10,"One Piece":9,"Blood Blockade Battlefront":8,"Marvel":8,"US Politics":6,"Halo":6,"Sports Celebrity":9,"God of War":8,"Alien vs Predator":7,"Netflix":9},
  "Black Pink":{"Pokemon":10,"SpongeBob SquarePants":11,"Rilakkuma":9,"Ed Sheeran":6,"Sesame Street":11,"Star Wars":9,"One Piece":9,"Blood Blockade Battlefront":10,"Marvel":8,"US Politics":7,"Halo":6,"Sports Celebrity":9,"God of War":8,"Alien vs Predator":8,"Netflix":9},
  "Ed Sheeran":{"Pokemon":8,"SpongeBob SquarePants":10,"Rilakkuma":9,"Black Pink":8,"Sesame Street":10,"Star Wars":9,"One Piece":9,"Blood Blockade Battlefront":9,"Marvel":8,"US Politics":7,"Halo":6,"Sports Celebrity":9,"God of War":7,"Alien vs Predator":8,"Netflix":8},
  "Sesame Street":{"Pokemon":9,"SpongeBob SquarePants":9,"Rilakkuma":8,"Black Pink":7,"Ed Sheeran":8,"Star Wars":10,"One Piece":9,"Blood Blockade Battlefront":9,"Marvel":7,"US Politics":7,"Halo":6,"Sports Celebrity":8,"God of War":8,"Alien vs Predator":7,"Netflix":9},
  "Star Wars":{"Pokemon":8,"SpongeBob SquarePants":9,"Rilakkuma":9,"Black Pink":9,"Ed Sheeran":9,"Sesame Street":8,"One Piece":7,"Blood Blockade Battlefront":9,"Marvel":8,"US Politics":8,"Halo":7,"Sports Celebrity":7,"God of War":7,"Alien vs Predator":8,"Netflix":8},
  "One Piece":{"Pokemon":8,"SpongeBob SquarePants":9,"Rilakkuma":8,"Black Pink":8,"Ed Sheeran":8,"Sesame Street":8,"Star Wars":8,"Blood Blockade Battlefront":8,"Marvel":7,"US Politics":6,"Halo":7,"Sports Celebrity":7,"God of War":7,"Alien vs Predator":7,"Netflix":8},
  "Blood Blockade Battlefront":{"Pokemon":7,"SpongeBob SquarePants":8,"Rilakkuma":7,"Black Pink":6,"Ed Sheeran":7,"Sesame Street":7,"Star Wars":7,"One Piece":7,"Marvel":6,"US Politics":6,"Halo":6,"Sports Celebrity":6,"God of War":6,"Alien vs Predator":6,"Netflix":7},
  "Marvel":{"Pokemon":6,"SpongeBob SquarePants":7,"Rilakkuma":7,"Black Pink":6,"Ed Sheeran":6,"Sesame Street":6,"Star Wars":7,"One Piece":7,"Blood Blockade Battlefront":7,"US Politics":6,"Halo":5,"Sports Celebrity":6,"God of War":5,"Alien vs Predator":6,"Netflix":6},
  "US Politics":{"Pokemon":5,"SpongeBob SquarePants":5,"Rilakkuma":5,"Black Pink":5,"Ed Sheeran":5,"Sesame Street":5,"Star Wars":5,"One Piece":6,"Blood Blockade Battlefront":5,"Marvel":5,"Halo":5,"Sports Celebrity":5,"God of War":4,"Alien vs Predator":5,"Netflix":4},
  "Halo":{"Pokemon":4,"SpongeBob SquarePants":5,"Rilakkuma":5,"Black Pink":5,"Ed Sheeran":5,"Sesame Street":5,"Star Wars":5,"One Piece":5,"Blood Blockade Battlefront":5,"Marvel":5,"US Politics":5,"Sports Celebrity":4,"God of War":4,"Alien vs Predator":5,"Netflix":4},
  "Sports Celebrity":{"Pokemon":7,"SpongeBob SquarePants":5,"Rilakkuma":6,"Black Pink":5,"Ed Sheeran":5,"Sesame Street":6,"Star Wars":5,"One Piece":5,"Blood Blockade Battlefront":5,"Marvel":5,"US Politics":5,"Halo":4,"God of War":4,"Alien vs Predator":5,"Netflix":3},
  "God of War":{"Pokemon":3,"SpongeBob SquarePants":4,"Rilakkuma":4,"Black Pink":4,"Ed Sheeran":4,"Sesame Street":4,"Star Wars":4,"One Piece":4,"Blood Blockade Battlefront":4,"Marvel":4,"US Politics":4,"Halo":4,"Sports Celebrity":3,"Alien vs Predator":4,"Netflix":3},
  "Alien vs Predator":{"Pokemon":3,"SpongeBob SquarePants":4,"Rilakkuma":4,"Black Pink":3,"Ed Sheeran":3,"Sesame Street":4,"Star Wars":4,"One Piece":4,"Blood Blockade Battlefront":4,"Marvel":4,"US Politics":4,"Halo":3,"Sports Celebrity":3,"God of War":3,"Netflix":3},
  "Netflix":{"Pokemon":3,"SpongeBob SquarePants":3,"Rilakkuma":3,"Black Pink":3,"Ed Sheeran":3,"Sesame Street":3,"Star Wars":3,"One Piece":3,"Blood Blockade Battlefront":3,"Marvel":3,"US Politics":4,"Halo":3,"Sports Celebrity":3,"God of War":3,"Alien vs Predator":3},
};
const FRANCHISE_WIN_RATE = {};
FRANCHISE_LIST.forEach(f=>{
  const tw=Object.values(FRANCHISE_WIN_MATRIX[f]||{}).reduce((s,v)=>s+v,0);
  const tl=FRANCHISE_LIST.filter(o=>o!==f).reduce((s,o)=>s+(FRANCHISE_WIN_MATRIX[o]?.[f]||0),0);
  FRANCHISE_WIN_RATE[f]=tw+tl>0?Math.round(tw/(tw+tl)*100):0;
});

function FranchiseSegmentChart({data,title}){
  if(!data||data.length===0)return(<div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"18px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}><div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:8}}>{title}</div><div style={{fontSize:11,color:"#9ca3af",textAlign:"center",padding:"20px 0"}}>No data for this tier</div></div>);
  const pieData=data.map(d=>({name:d.franchise,value:d.pct,color:d.franchise==="Other"?"#f3f4f6":(FRANCHISE_COLORS[d.franchise]||"#94a3b8")}));
  return(<div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"18px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
    <div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:2}}>{title}</div>
    <ResponsiveContainer width="100%" height={140}><PieChart><Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={58} innerRadius={26} paddingAngle={2}>{pieData.map((e,i)=><Cell key={i} fill={e.color} stroke={e.name==="Other"?"#d1d5db":"white"} strokeWidth={2}/>)}</Pie><Tooltip content={<PieTooltip/>}/></PieChart></ResponsiveContainer>
    <div style={{display:"flex",flexDirection:"column",gap:4,marginTop:8}}>
      {data.map((d,i)=>{const color=d.franchise==="Other"?"#9ca3af":(FRANCHISE_COLORS[d.franchise]||"#94a3b8");return(<div key={i} style={{display:"flex",alignItems:"center",gap:6}}><div style={{width:10,height:10,borderRadius:"50%",background:color,flexShrink:0}}/><span style={{fontSize:10,color:d.franchise==="Other"?"#9ca3af":"#374151",flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{d.franchise}</span><span style={{fontSize:10,fontWeight:600,color,flexShrink:0}}>{rPct(d.pct)}%</span></div>);})}
    </div>
  </div>);
}
function FranchiseOverall({tier}){
  const data=FRANCHISE_TIER_DATA[tier].overall;const top1=data[0];
  return(<div style={{marginBottom:40}}><div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"24px 28px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}><BarList items={data.map(d=>({...d,id:d.franchise}))} top1pct={top1.pct} colorFn={d=>FRANCHISE_COLORS[d.franchise]||"#94a3b8"} labelFn={d=>d.franchise} iconFn={null}/></div></div>);
}
function FranchiseByLocation({tier}){const d=FRANCHISE_TIER_DATA[tier].by_loc;return(<div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:16,marginBottom:40}}>{Object.entries(d).map(([loc,data])=><FranchiseSegmentChart key={loc} data={data} title={`${FLAGS[loc]} ${loc}`}/>)}</div>);}
function FranchiseByAge({tier}){const d=FRANCHISE_TIER_DATA[tier].by_age;return(<div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:40}}>{Object.entries(d).map(([ag,data])=><FranchiseSegmentChart key={ag} data={data} title={ag}/>)}</div>);}
function FranchiseByGender({tier}){const d=FRANCHISE_TIER_DATA[tier].by_gender;return(<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:40}}>{Object.entries(d).map(([g,data])=><FranchiseSegmentChart key={g} data={data} title={`${GENDER_ICON[g]} ${g}`}/>)}</div>);}

function FranchiseMiniBar({items}){const top3=(items||[]).slice(0,3);return(<div style={{display:"flex",flexDirection:"column",gap:5}}>{top3.map((d,i)=>{const color=d.franchise==="Other"?"#9ca3af":(FRANCHISE_COLORS[d.franchise]||"#94a3b8");return(<div key={i} style={{display:"flex",alignItems:"center",gap:5}}><div style={{width:10,height:10,borderRadius:"50%",background:color,flexShrink:0}}/><span style={{fontSize:9.5,color:"#374151",width:88,flexShrink:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontWeight:i===0?700:400}}>{d.franchise}</span><div style={{flex:1,background:"#f3f4f6",borderRadius:3,height:8,overflow:"hidden"}}><div style={{height:"100%",width:`${top3[0].pct>0?(d.pct/top3[0].pct)*100:0}%`,background:color,borderRadius:3}}/></div><span style={{fontSize:9.5,fontWeight:700,color,width:32,textAlign:"right",flexShrink:0}}>{rPct(d.pct)}%</span></div>);})}</div>);}

function FranchiseCrossTab({cells,rowKeys,colKeys,rowLabel,colLabel,rowFn,colFn,cellKey}){
  const [sel,setSel]=useState(null);
  const map={};cells.forEach(c=>{map[cellKey(c)]=c;});
  const expandCell=sel?map[sel]:null;
  // Derive row/col label from selected key for display
  const getRowVal = cell => rowLabel==="Location"?cell.loc:cell.ag;
  const getColVal = cell => colFn?cell[colFn]:(cell.ag||cell.gender);
  return(<div style={{marginBottom:40}}>
    <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
      <div style={{display:"grid",gridTemplateColumns:`${rowLabel==="Location"?"130px":"120px"} repeat(${colKeys.length},1fr)`,background:"#f8f9fb",borderBottom:"2px solid #e5e7eb"}}>
        <div style={{padding:"10px 12px",fontSize:10,fontWeight:700,color:"#9ca3af",borderRight:"1px solid #e5e7eb"}}>{rowLabel} \ {colLabel}</div>
        {colKeys.map(c=><div key={c} style={{padding:"10px 12px",fontSize:11,fontWeight:700,color:GENDER_COLOR[c]||"#374151",textAlign:"center",borderRight:"1px solid #e5e7eb"}}>{c==="Female"?"♀ Female":c==="Male"?"♂ Male":c}</div>)}
      </div>
      {rowKeys.map((row,ri)=>(
        <div key={row} style={{display:"grid",gridTemplateColumns:`${rowLabel==="Location"?"130px":"120px"} repeat(${colKeys.length},1fr)`,borderBottom:ri<rowKeys.length-1?"1px solid #e5e7eb":"none"}}>
          <div style={{padding:"14px 12px",borderRight:"1px solid #e5e7eb",display:"flex",alignItems:"center",gap:6,background:"#fafafa"}}>
            {rowLabel==="Location"&&<span style={{fontSize:16}}>{FLAGS[row]}</span>}
            <span style={{fontSize:11,fontWeight:700,color:"#374151"}}>{row}</span>
          </div>
          {colKeys.map(col=>{const k=rowFn(row,col);const cell=map[k];const isSel=sel===k;const gc=colFn?GENDER_COLOR[col]:null;return(
            <div key={col} onClick={()=>cell&&setSel(isSel?null:k)} style={{padding:"12px 10px",borderRight:"1px solid #e5e7eb",background:cell?(isSel?(gc?`${gc}12`:"#f5f3ff"):"white"):"#f9fafb",cursor:cell?"pointer":"default"}}>
              {cell?<FranchiseMiniBar items={cell.franchise}/>:<div style={{height:60,display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{fontSize:10,color:"#d1d5db"}}>—</span></div>}
            </div>
          );})}
        </div>
      ))}
    </div>
    {expandCell&&(()=>{const gc=colFn?GENDER_COLOR[expandCell[colFn]]:null;const accent=gc||"#6c63ff";return(
      <div style={{background:"white",border:`1px solid ${accent}44`,borderRadius:12,padding:"20px 24px",marginTop:16,boxShadow:`0 2px 12px ${accent}18`}}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
          {rowLabel==="Location"&&<span style={{fontSize:20}}>{FLAGS[expandCell.loc]}</span>}
          <div style={{fontSize:15,fontWeight:800,color:"#111827"}}>{getRowVal(expandCell)} · {getColVal(expandCell)}</div>
          <button onClick={()=>setSel(null)} style={{marginLeft:"auto",background:"#f3f4f6",border:"none",borderRadius:6,padding:"4px 10px",fontSize:11,cursor:"pointer",color:"#6b7280"}}>✕ Close</button>
        </div>
        {expandCell.franchise.map((d,i)=>{const color=d.franchise==="Other"?"#9ca3af":(FRANCHISE_COLORS[d.franchise]||"#94a3b8");return(
          <div key={i} style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
            <span style={{fontSize:11,color:"#9ca3af",width:18,textAlign:"right"}}>{i+1}</span>
            <div style={{width:14,height:14,borderRadius:"50%",background:color,flexShrink:0}}/>
            <span style={{fontSize:12,color:"#374151",width:200,flexShrink:0,fontWeight:i===0?700:400}}>{d.franchise}</span>
            <div style={{flex:1,background:"#f3f4f6",borderRadius:4,height:14,overflow:"hidden"}}><div style={{height:"100%",width:`${expandCell.franchise[0].pct>0?(d.pct/expandCell.franchise[0].pct)*100:0}%`,background:color,borderRadius:4}}/></div>
            <span style={{fontSize:12,fontWeight:700,color,width:42,textAlign:"right"}}>{rPct(d.pct)}%</span>
          </div>
        );})}
      </div>
    );})()}
  </div>);
}
function FranchiseLocAge(){return (<FranchiseCrossTab cells={FRANCHISE_LOC_AGE_CELLS} rowKeys={['Singapore','Indonesia','Thailand','Malaysia','Philippines']} colKeys={['Under 25','25–34','35–44','45+']} rowLabel="Location" colLabel="Age" rowFn={(loc,ag)=>`${loc}|${ag}`} colFn={null} cellKey={c=>`${c.loc}|${c.ag}`}/>);}
function FranchiseLocGender(){return (<FranchiseCrossTab cells={FRANCHISE_LOC_GENDER_CELLS} rowKeys={['Singapore','Indonesia','Thailand','Malaysia','Philippines']} colKeys={['Female','Male']} rowLabel="Location" colLabel="Gender" rowFn={(loc,g)=>`${loc}|${g}`} colFn="gender" cellKey={c=>`${c.loc}|${c.gender}`}/>);}
function FranchiseAgeGender(){return (<FranchiseCrossTab cells={FRANCHISE_AGE_GENDER_CELLS} rowKeys={['Under 25','25–34','35–44','45+']} colKeys={['Female','Male']} rowLabel="Age" colLabel="Gender" rowFn={(ag,g)=>`${ag}|${g}`} colFn="gender" cellKey={c=>`${c.ag}|${c.gender}`}/>);}

function FranchiseH2H(){
  const [sel,setSel]=useState("Pokemon");
  const wins=FRANCHISE_WIN_MATRIX[sel]||{};
  const others=FRANCHISE_LIST.filter(f=>f!==sel);
  const getBT=f=>FRANCHISE_TIER_DATA.top100.overall.find(d=>d.franchise===f)?.pct||1;
  const h2h=others.map(opp=>{const sA=getBT(sel),sB=getBT(opp);return{opp,rate:Math.round(sA/(sA+sB)*100)};}).sort((a,b)=>b.rate-a.rate);
  const sc=FRANCHISE_COLORS[sel]||"#6c63ff";
  return(<div>
    <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:20}}>
      {FRANCHISE_LIST.map(f=>{const active=sel===f;const c=FRANCHISE_COLORS[f]||"#94a3b8";return(<button key={f} onClick={()=>setSel(f)} style={{padding:"6px 12px",borderRadius:20,cursor:"pointer",background:active?c:"transparent",border:`1.5px solid ${active?c:"#e5e7eb"}`,color:active?"white":"#6b7280",fontSize:11,fontWeight:600,transition:"all 0.15s"}}>{f}</button>);})}
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
      {h2h.map(({opp,rate})=>{const oc=FRANCHISE_COLORS[opp]||"#94a3b8";const win=rate>=50;return(
        <div key={opp} style={{background:"white",border:`1px solid ${win?sc+"44":"#e5e7eb"}`,borderRadius:12,padding:"14px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}><div style={{width:10,height:10,borderRadius:"50%",background:oc,flexShrink:0}}/><div style={{fontSize:10,color:"#6b7280",fontWeight:600,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{opp}</div></div>
          <div style={{fontSize:28,fontWeight:800,color:win?sc:"#ef4444",lineHeight:1,marginBottom:2}}>{rate}<span style={{fontSize:12}}>%</span></div>
          <div style={{fontSize:9,color:"#9ca3af",marginBottom:8}}>BT Win Probability</div>
          <div style={{height:4,background:"#f3f4f6",borderRadius:2,overflow:"hidden"}}><div style={{height:"100%",width:`${rate}%`,background:win?sc:"#ef4444",borderRadius:2}}/></div>
        </div>
      );})}
    </div>
  </div>);
}


// ─── LICENSOR DATA ────────────────────────────────────────────────────────────
const LICENSOR_COLORS = {
  "Pokemon Company":"#f59e0b","Paramount":"#f97316","San-X":"#a16207",
  "YG Entertainment":"#ec4899","Grumpy Old Management":"#8b5cf6",
  "Sesame Workshop":"#ef4444","Toei Animation":"#dc2626","Leo Messi Management":"#db2777",
  "Disney":"#2563a8","CAA":"#475569","Microsoft":"#15803d",
  "DTTM Operations":"#e11d48","Sony":"#b91c1c","Netflix":"#6d28d9","LRMR Ventures":"#64748b",
};
const LICENSOR_LIST = ["Pokemon Company","Paramount","San-X","YG Entertainment","Grumpy Old Management","Sesame Workshop","Toei Animation","Leo Messi Management","Disney","CAA","Microsoft","DTTM Operations","Sony","Netflix","LRMR Ventures"];

const LICENSOR_TIER_DATA = {
  top100:{
    overall:[
      {licensor:"Pokemon Company",pct:14.6},{licensor:"Paramount",pct:10.1},{licensor:"San-X",pct:9.0},
      {licensor:"YG Entertainment",pct:9.0},{licensor:"Grumpy Old Management",pct:8.8},{licensor:"Sesame Workshop",pct:8.7},
      {licensor:"Toei Animation",pct:8.1},{licensor:"Leo Messi Management",pct:7.2},{licensor:"Disney",pct:6.6},
      {licensor:"CAA",pct:5.9},{licensor:"Microsoft",pct:3.9},{licensor:"DTTM Operations",pct:2.8},
      {licensor:"Sony",pct:2.1},{licensor:"Netflix",pct:1.8},{licensor:"LRMR Ventures",pct:1.3},
    ],
    by_loc:{
      Singapore:[{licensor:"Paramount",pct:50.0},{licensor:"Pokemon Company",pct:50.0},{licensor:"Other",pct:0.0}],
      Indonesia:[{licensor:"Toei Animation",pct:19.1},{licensor:"Disney",pct:9.5},{licensor:"Microsoft",pct:8.9},{licensor:"Other",pct:62.5}],
      Thailand:[{licensor:"Pokemon Company",pct:45.0},{licensor:"San-X",pct:14.8},{licensor:"Sesame Workshop",pct:14.8},{licensor:"Other",pct:25.4}],
      Malaysia:[{licensor:"Pokemon Company",pct:28.6},{licensor:"CAA",pct:14.2},{licensor:"San-X",pct:9.7},{licensor:"Other",pct:47.5}],
      Philippines:[{licensor:"YG Entertainment",pct:25.1},{licensor:"CAA",pct:11.7},{licensor:"Grumpy Old Management",pct:11.7},{licensor:"Other",pct:51.5}],
    },
    by_age:{
      "Under 25":[{licensor:"Grumpy Old Management",pct:24.8},{licensor:"YG Entertainment",pct:18.2},{licensor:"CAA",pct:7.5},{licensor:"Other",pct:49.5}],
      "25–34":[{licensor:"Pokemon Company",pct:58.0},{licensor:"Paramount",pct:14.5},{licensor:"San-X",pct:6.9},{licensor:"Other",pct:20.6}],
      "35–44":[{licensor:"Toei Animation",pct:22.3},{licensor:"Disney",pct:12.1},{licensor:"Paramount",pct:8.8},{licensor:"Other",pct:56.8}],
      "45+":[{licensor:"Pokemon Company",pct:99.2},{licensor:"San-X",pct:0.8},{licensor:"Other",pct:0.0}],
    },
    by_gender:{
      Female:[{licensor:"Pokemon Company",pct:33.1},{licensor:"Paramount",pct:12.6},{licensor:"Sesame Workshop",pct:11.3},{licensor:"Other",pct:43.0}],
      Male:[{licensor:"YG Entertainment",pct:38.1},{licensor:"Grumpy Old Management",pct:13.7},{licensor:"CAA",pct:11.2},{licensor:"Other",pct:37.0}],
    },
  },
  top30:{
    overall:[
      {licensor:"Pokemon Company",pct:24.2},{licensor:"Sesame Workshop",pct:24.2},{licensor:"San-X",pct:13.5},
      {licensor:"Paramount",pct:6.3},{licensor:"Toei Animation",pct:5.4},{licensor:"Leo Messi Management",pct:5.2},
      {licensor:"Microsoft",pct:4.4},{licensor:"Disney",pct:3.8},{licensor:"Grumpy Old Management",pct:3.2},
      {licensor:"YG Entertainment",pct:2.9},{licensor:"CAA",pct:2.4},{licensor:"DTTM Operations",pct:1.5},
      {licensor:"Sony",pct:1.4},{licensor:"Netflix",pct:0.9},{licensor:"LRMR Ventures",pct:0.5},
    ],
    by_loc:{
      Singapore:[],
      Indonesia:[{licensor:"Sesame Workshop",pct:99.2},{licensor:"Pokemon Company",pct:0.8},{licensor:"Other",pct:0.0}],
      Thailand:[{licensor:"Pokemon Company",pct:99.2},{licensor:"San-X",pct:0.8},{licensor:"Other",pct:0.0}],
      Malaysia:[],
      Philippines:[{licensor:"Microsoft",pct:30.9},{licensor:"YG Entertainment",pct:13.2},{licensor:"Grumpy Old Management",pct:9.4},{licensor:"Other",pct:46.5}],
    },
    by_age:{
      "Under 25":[{licensor:"Microsoft",pct:30.9},{licensor:"YG Entertainment",pct:13.2},{licensor:"Grumpy Old Management",pct:9.4},{licensor:"Other",pct:46.5}],
      "25–34":[{licensor:"Pokemon Company",pct:59.1},{licensor:"Sesame Workshop",pct:27.8},{licensor:"San-X",pct:13.1},{licensor:"Other",pct:0.0}],
      "35–44":[],
      "45+":[],
    },
    by_gender:{
      Female:[{licensor:"Pokemon Company",pct:24.2},{licensor:"Sesame Workshop",pct:24.2},{licensor:"San-X",pct:13.5},{licensor:"Other",pct:38.1}],
      Male:[],
    },
  },
  top10:{
    overall:[
      {licensor:"Sesame Workshop",pct:99.2},{licensor:"Pokemon Company",pct:0.8},{licensor:"CAA",pct:0.0},
      {licensor:"DTTM Operations",pct:0.0},{licensor:"Disney",pct:0.0},{licensor:"Grumpy Old Management",pct:0.0},
      {licensor:"LRMR Ventures",pct:0.0},{licensor:"Leo Messi Management",pct:0.0},{licensor:"Microsoft",pct:0.0},
      {licensor:"Netflix",pct:0.0},{licensor:"Paramount",pct:0.0},{licensor:"San-X",pct:0.0},
      {licensor:"Sony",pct:0.0},{licensor:"Toei Animation",pct:0.0},{licensor:"YG Entertainment",pct:0.0},
    ],
    by_loc:{Singapore:[],Indonesia:[{licensor:"Sesame Workshop",pct:99.2},{licensor:"Pokemon Company",pct:0.8},{licensor:"Other",pct:0.0}],Thailand:[],Malaysia:[],Philippines:[]},
    by_age:{"Under 25":[],"25–34":[{licensor:"Sesame Workshop",pct:99.2},{licensor:"Pokemon Company",pct:0.8},{licensor:"Other",pct:0.0}],"35–44":[],"45+":[]},
    by_gender:{Female:[{licensor:"Sesame Workshop",pct:99.2},{licensor:"Pokemon Company",pct:0.8},{licensor:"Other",pct:0.0}],Male:[]},
  },
};

const LICENSOR_LOC_AGE_CELLS = [
  {loc:"Singapore",ag:"25–34",licensor:[{licensor:"Paramount",pct:99.3},{licensor:"Pokemon Company",pct:0.7},{licensor:"Other",pct:0.0}]},
  {loc:"Singapore",ag:"35–44",licensor:[{licensor:"Pokemon Company",pct:99.0},{licensor:"Paramount",pct:1.0},{licensor:"Other",pct:0.0}]},
  {loc:"Indonesia",ag:"25–34",licensor:[{licensor:"Sesame Workshop",pct:99.2},{licensor:"Pokemon Company",pct:0.8},{licensor:"Other",pct:0.0}]},
  {loc:"Indonesia",ag:"35–44",licensor:[{licensor:"Toei Animation",pct:27.4},{licensor:"YG Entertainment",pct:27.4},{licensor:"Grumpy Old Management",pct:15.4},{licensor:"Other",pct:29.8}]},
  {loc:"Thailand",ag:"Under 25",licensor:[{licensor:"Grumpy Old Management",pct:99.7},{licensor:"Paramount",pct:0.1},{licensor:"Pokemon Company",pct:0.1},{licensor:"Other",pct:0.1}]},
  {loc:"Thailand",ag:"25–34",licensor:[{licensor:"Pokemon Company",pct:99.2},{licensor:"San-X",pct:0.8},{licensor:"Other",pct:0.0}]},
  {loc:"Malaysia",ag:"Under 25",licensor:[{licensor:"CAA",pct:39.3},{licensor:"Grumpy Old Management",pct:39.3},{licensor:"YG Entertainment",pct:7.9},{licensor:"Other",pct:13.5}]},
  {loc:"Malaysia",ag:"45+",licensor:[{licensor:"Pokemon Company",pct:99.2},{licensor:"San-X",pct:0.8},{licensor:"Other",pct:0.0}]},
  {loc:"Philippines",ag:"Under 25",licensor:[{licensor:"YG Entertainment",pct:25.1},{licensor:"CAA",pct:11.7},{licensor:"Grumpy Old Management",pct:11.7},{licensor:"Other",pct:51.5}]},
];
const LICENSOR_LOC_GENDER_CELLS = [
  {loc:"Singapore",gender:"Female",licensor:[{licensor:"Paramount",pct:50.0},{licensor:"Pokemon Company",pct:50.0},{licensor:"Other",pct:0.0}]},
  {loc:"Indonesia",gender:"Female",licensor:[{licensor:"Sesame Workshop",pct:99.2},{licensor:"Pokemon Company",pct:0.8},{licensor:"Other",pct:0.0}]},
  {loc:"Indonesia",gender:"Male",licensor:[{licensor:"Toei Animation",pct:27.4},{licensor:"YG Entertainment",pct:27.4},{licensor:"Grumpy Old Management",pct:15.4},{licensor:"Other",pct:29.8}]},
  {loc:"Thailand",gender:"Female",licensor:[{licensor:"Pokemon Company",pct:45.0},{licensor:"San-X",pct:14.8},{licensor:"Sesame Workshop",pct:14.8},{licensor:"Other",pct:25.4}]},
  {loc:"Malaysia",gender:"Female",licensor:[{licensor:"Pokemon Company",pct:28.6},{licensor:"CAA",pct:14.2},{licensor:"San-X",pct:9.7},{licensor:"Other",pct:47.5}]},
  {loc:"Philippines",gender:"Female",licensor:[{licensor:"Microsoft",pct:30.9},{licensor:"YG Entertainment",pct:13.2},{licensor:"Grumpy Old Management",pct:9.4},{licensor:"Other",pct:46.5}]},
  {loc:"Philippines",gender:"Male",licensor:[{licensor:"Leo Messi Management",pct:99.0},{licensor:"YG Entertainment",pct:0.9},{licensor:"Other",pct:0.1}]},
];
const LICENSOR_AGE_GENDER_CELLS = [
  {ag:"Under 25",gender:"Female",licensor:[{licensor:"Grumpy Old Management",pct:30.0},{licensor:"Pokemon Company",pct:12.9},{licensor:"YG Entertainment",pct:12.9},{licensor:"Other",pct:44.2}]},
  {ag:"Under 25",gender:"Male",licensor:[{licensor:"Leo Messi Management",pct:99.0},{licensor:"YG Entertainment",pct:0.9},{licensor:"Other",pct:0.1}]},
  {ag:"25–34",gender:"Female",licensor:[{licensor:"Pokemon Company",pct:58.0},{licensor:"Paramount",pct:14.5},{licensor:"San-X",pct:6.9},{licensor:"Other",pct:20.6}]},
  {ag:"35–44",gender:"Female",licensor:[{licensor:"Pokemon Company",pct:99.0},{licensor:"Paramount",pct:1.0},{licensor:"Other",pct:0.0}]},
  {ag:"35–44",gender:"Male",licensor:[{licensor:"Toei Animation",pct:27.4},{licensor:"YG Entertainment",pct:27.4},{licensor:"Grumpy Old Management",pct:15.4},{licensor:"Other",pct:29.8}]},
  {ag:"45+",gender:"Female",licensor:[{licensor:"Pokemon Company",pct:99.2},{licensor:"San-X",pct:0.8},{licensor:"Other",pct:0.0}]},
];

const LICENSOR_WIN_MATRIX = {
  "Pokemon Company":{"Paramount":0,"San-X":0,"YG Entertainment":0,"Grumpy Old Management":0,"Sesame Workshop":0,"Toei Animation":0,"Leo Messi Management":0,"Disney":0,"CAA":0,"Microsoft":0,"DTTM Operations":0,"Sony":0,"Netflix":0,"LRMR Ventures":0},
};
(function(){
  const raw = {
    "Pokemon Company":{"Paramount":21,"San-X":20,"YG Entertainment":11,"Grumpy Old Management":11,"Sesame Workshop":33,"Toei Animation":16,"Leo Messi Management":12,"Disney":10,"CAA":8,"Microsoft":7,"DTTM Operations":7,"Sony":8,"Netflix":9,"LRMR Ventures":8},
    "Paramount":{"Pokemon Company":11,"San-X":11,"YG Entertainment":9,"Grumpy Old Management":9,"Sesame Workshop":20,"Toei Animation":11,"Leo Messi Management":9,"Disney":7,"CAA":6,"Microsoft":5,"DTTM Operations":5,"Sony":7,"Netflix":8,"LRMR Ventures":8},
    "San-X":{"Pokemon Company":9,"Paramount":8,"YG Entertainment":10,"Grumpy Old Management":8,"Sesame Workshop":14,"Toei Animation":9,"Leo Messi Management":9,"Disney":8,"CAA":6,"Microsoft":6,"DTTM Operations":5,"Sony":8,"Netflix":9,"LRMR Ventures":8},
    "YG Entertainment":{"Pokemon Company":10,"Paramount":10,"San-X":9,"Grumpy Old Management":6,"Sesame Workshop":11,"Toei Animation":9,"Leo Messi Management":7,"Disney":8,"CAA":7,"Microsoft":6,"DTTM Operations":5,"Sony":8,"Netflix":9,"LRMR Ventures":8},
    "Grumpy Old Management":{"Pokemon Company":8,"Paramount":10,"San-X":9,"YG Entertainment":8,"Sesame Workshop":10,"Toei Animation":9,"Leo Messi Management":7,"Disney":8,"CAA":7,"Microsoft":6,"DTTM Operations":5,"Sony":7,"Netflix":8,"LRMR Ventures":8},
    "Sesame Workshop":{"Pokemon Company":9,"Paramount":9,"San-X":8,"YG Entertainment":7,"Grumpy Old Management":8,"Toei Animation":9,"Leo Messi Management":8,"Disney":7,"CAA":7,"Microsoft":6,"DTTM Operations":5,"Sony":7,"Netflix":9,"LRMR Ventures":8},
    "Toei Animation":{"Pokemon Company":8,"Paramount":9,"San-X":9,"YG Entertainment":9,"Grumpy Old Management":9,"Sesame Workshop":8,"Leo Messi Management":7,"Disney":8,"CAA":8,"Microsoft":7,"DTTM Operations":5,"Sony":7,"Netflix":7,"LRMR Ventures":8},
    "Leo Messi Management":{"Pokemon Company":8,"Paramount":9,"San-X":8,"YG Entertainment":9,"Grumpy Old Management":8,"Sesame Workshop":8,"Toei Animation":8,"Disney":7,"CAA":7,"Microsoft":6,"DTTM Operations":5,"Sony":7,"Netflix":7,"LRMR Ventures":8},
    "Disney":{"Pokemon Company":6,"Paramount":8,"San-X":7,"YG Entertainment":7,"Grumpy Old Management":7,"Sesame Workshop":7,"Toei Animation":7,"Leo Messi Management":7,"CAA":6,"Microsoft":5,"DTTM Operations":5,"Sony":6,"Netflix":6,"LRMR Ventures":7},
    "CAA":{"Pokemon Company":5,"Paramount":6,"San-X":6,"YG Entertainment":5,"Grumpy Old Management":6,"Sesame Workshop":5,"Toei Animation":5,"Leo Messi Management":5,"Disney":6,"Microsoft":5,"DTTM Operations":4,"Sony":5,"Netflix":5,"LRMR Ventures":6},
    "Microsoft":{"Pokemon Company":4,"Paramount":5,"San-X":5,"YG Entertainment":5,"Grumpy Old Management":5,"Sesame Workshop":5,"Toei Animation":4,"Leo Messi Management":5,"Disney":5,"CAA":5,"DTTM Operations":4,"Sony":4,"Netflix":4,"LRMR Ventures":5},
    "DTTM Operations":{"Pokemon Company":4,"Paramount":4,"San-X":4,"YG Entertainment":4,"Grumpy Old Management":4,"Sesame Workshop":4,"Toei Animation":4,"Leo Messi Management":4,"Disney":4,"CAA":5,"Microsoft":4,"Sony":4,"Netflix":3,"LRMR Ventures":4},
    "Sony":{"Pokemon Company":3,"Paramount":4,"San-X":4,"YG Entertainment":4,"Grumpy Old Management":4,"Sesame Workshop":4,"Toei Animation":4,"Leo Messi Management":4,"Disney":4,"CAA":4,"Microsoft":4,"DTTM Operations":4,"Netflix":3,"LRMR Ventures":4},
    "Netflix":{"Pokemon Company":3,"Paramount":3,"San-X":3,"YG Entertainment":3,"Grumpy Old Management":3,"Sesame Workshop":3,"Toei Animation":3,"Leo Messi Management":3,"Disney":3,"CAA":4,"Microsoft":3,"DTTM Operations":4,"Sony":3,"LRMR Ventures":3},
    "LRMR Ventures":{"Pokemon Company":2,"Paramount":2,"San-X":2,"YG Entertainment":2,"Grumpy Old Management":2,"Sesame Workshop":2,"Toei Animation":2,"Leo Messi Management":2,"Disney":2,"CAA":3,"Microsoft":2,"DTTM Operations":3,"Sony":3,"Netflix":3},
  };
  Object.assign(LICENSOR_WIN_MATRIX, raw);
})();
const LICENSOR_WIN_RATE = {};
LICENSOR_LIST.forEach(f=>{
  const tw=Object.values(LICENSOR_WIN_MATRIX[f]||{}).reduce((s,v)=>s+v,0);
  const tl=LICENSOR_LIST.filter(o=>o!==f).reduce((s,o)=>s+(LICENSOR_WIN_MATRIX[o]?.[f]||0),0);
  LICENSOR_WIN_RATE[f]=tw+tl>0?Math.round(tw/(tw+tl)*100):0;
});

// ── Licensor components (mirror Franchise exactly) ──
function LicensorSegmentChart({data,title}){
  if(!data||data.length===0)return(<div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"18px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}><div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:8}}>{title}</div><div style={{fontSize:11,color:"#9ca3af",textAlign:"center",padding:"20px 0"}}>No data for this tier</div></div>);
  const pieData=data.map(d=>({name:d.licensor,value:d.pct,color:d.licensor==="Other"?"#f3f4f6":(LICENSOR_COLORS[d.licensor]||"#94a3b8")}));
  return(<div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"18px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
    <div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:2}}>{title}</div>
    <ResponsiveContainer width="100%" height={140}><PieChart><Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={58} innerRadius={26} paddingAngle={2}>{pieData.map((e,i)=><Cell key={i} fill={e.color} stroke={e.name==="Other"?"#d1d5db":"white"} strokeWidth={2}/>)}</Pie><Tooltip content={<PieTooltip/>}/></PieChart></ResponsiveContainer>
    <div style={{display:"flex",flexDirection:"column",gap:4,marginTop:8}}>
      {data.map((d,i)=>{const color=d.licensor==="Other"?"#9ca3af":(LICENSOR_COLORS[d.licensor]||"#94a3b8");return(<div key={i} style={{display:"flex",alignItems:"center",gap:6}}><div style={{width:10,height:10,borderRadius:"50%",background:color,flexShrink:0}}/><span style={{fontSize:10,color:d.licensor==="Other"?"#9ca3af":"#374151",flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{d.licensor}</span><span style={{fontSize:10,fontWeight:600,color,flexShrink:0}}>{rPct(d.pct)}%</span></div>);})}
    </div>
  </div>);
}
function LicensorOverall({tier}){
  const data=LICENSOR_TIER_DATA[tier].overall;const top1=data[0];
  return(<div style={{marginBottom:40}}><div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"24px 28px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}><BarList items={data.map(d=>({...d,id:d.licensor}))} top1pct={top1.pct} colorFn={d=>LICENSOR_COLORS[d.licensor]||"#94a3b8"} labelFn={d=>d.licensor} iconFn={null}/></div></div>);
}
function LicensorByLocation({tier}){const d=LICENSOR_TIER_DATA[tier].by_loc;return(<div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:16,marginBottom:40}}>{Object.entries(d).map(([loc,data])=><LicensorSegmentChart key={loc} data={data} title={`${FLAGS[loc]} ${loc}`}/>)}</div>);}
function LicensorByAge({tier}){const d=LICENSOR_TIER_DATA[tier].by_age;return(<div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:40}}>{Object.entries(d).map(([ag,data])=><LicensorSegmentChart key={ag} data={data} title={ag}/>)}</div>);}
function LicensorByGender({tier}){const d=LICENSOR_TIER_DATA[tier].by_gender;return(<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:40}}>{Object.entries(d).map(([g,data])=><LicensorSegmentChart key={g} data={data} title={`${GENDER_ICON[g]} ${g}`}/>)}</div>);}

function LicensorMiniBar({items}){const top3=(items||[]).slice(0,3);return(<div style={{display:"flex",flexDirection:"column",gap:5}}>{top3.map((d,i)=>{const color=d.licensor==="Other"?"#9ca3af":(LICENSOR_COLORS[d.licensor]||"#94a3b8");return(<div key={i} style={{display:"flex",alignItems:"center",gap:5}}><div style={{width:10,height:10,borderRadius:"50%",background:color,flexShrink:0}}/><span style={{fontSize:9.5,color:"#374151",width:88,flexShrink:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontWeight:i===0?700:400}}>{d.licensor}</span><div style={{flex:1,background:"#f3f4f6",borderRadius:3,height:8,overflow:"hidden"}}><div style={{height:"100%",width:`${top3[0].pct>0?(d.pct/top3[0].pct)*100:0}%`,background:color,borderRadius:3}}/></div><span style={{fontSize:9.5,fontWeight:700,color,width:32,textAlign:"right",flexShrink:0}}>{rPct(d.pct)}%</span></div>);})}</div>);}

function LicensorCrossTab({cells,rowKeys,colKeys,rowLabel,colLabel,rowFn,colFn,cellKey}){
  const [sel,setSel]=useState(null);
  const map={};cells.forEach(c=>{map[cellKey(c)]=c;});
  const expandCell=sel?map[sel]:null;
  const getRowVal=cell=>rowLabel==="Location"?cell.loc:cell.ag;
  const getColVal=cell=>colFn?cell[colFn]:(cell.ag||cell.gender);
  return(<div style={{marginBottom:40}}>
    <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
      <div style={{display:"grid",gridTemplateColumns:`${rowLabel==="Location"?"130px":"120px"} repeat(${colKeys.length},1fr)`,background:"#f8f9fb",borderBottom:"2px solid #e5e7eb"}}>
        <div style={{padding:"10px 12px",fontSize:10,fontWeight:700,color:"#9ca3af",borderRight:"1px solid #e5e7eb"}}>{rowLabel} \ {colLabel}</div>
        {colKeys.map(c=><div key={c} style={{padding:"10px 12px",fontSize:11,fontWeight:700,color:GENDER_COLOR[c]||"#374151",textAlign:"center",borderRight:"1px solid #e5e7eb"}}>{c==="Female"?"♀ Female":c==="Male"?"♂ Male":c}</div>)}
      </div>
      {rowKeys.map((row,ri)=>(
        <div key={row} style={{display:"grid",gridTemplateColumns:`${rowLabel==="Location"?"130px":"120px"} repeat(${colKeys.length},1fr)`,borderBottom:ri<rowKeys.length-1?"1px solid #e5e7eb":"none"}}>
          <div style={{padding:"14px 12px",borderRight:"1px solid #e5e7eb",display:"flex",alignItems:"center",gap:6,background:"#fafafa"}}>
            {rowLabel==="Location"&&<span style={{fontSize:16}}>{FLAGS[row]}</span>}
            <span style={{fontSize:11,fontWeight:700,color:"#374151"}}>{row}</span>
          </div>
          {colKeys.map(col=>{const k=rowFn(row,col);const cell=map[k];const isSel=sel===k;const gc=colFn?GENDER_COLOR[col]:null;return(
            <div key={col} onClick={()=>cell&&setSel(isSel?null:k)} style={{padding:"12px 10px",borderRight:"1px solid #e5e7eb",background:cell?(isSel?(gc?`${gc}12`:"#f5f3ff"):"white"):"#f9fafb",cursor:cell?"pointer":"default"}}>
              {cell?<LicensorMiniBar items={cell.licensor}/>:<div style={{height:60,display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{fontSize:10,color:"#d1d5db"}}>—</span></div>}
            </div>
          );})}
        </div>
      ))}
    </div>
    {expandCell&&(()=>{const gc=colFn?GENDER_COLOR[expandCell[colFn]]:null;const accent=gc||"#6c63ff";return(
      <div style={{background:"white",border:`1px solid ${accent}44`,borderRadius:12,padding:"20px 24px",marginTop:16,boxShadow:`0 2px 12px ${accent}18`}}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
          {rowLabel==="Location"&&<span style={{fontSize:20}}>{FLAGS[expandCell.loc]}</span>}
          <div style={{fontSize:15,fontWeight:800,color:"#111827"}}>{getRowVal(expandCell)} · {getColVal(expandCell)}</div>
          <button onClick={()=>setSel(null)} style={{marginLeft:"auto",background:"#f3f4f6",border:"none",borderRadius:6,padding:"4px 10px",fontSize:11,cursor:"pointer",color:"#6b7280"}}>✕ Close</button>
        </div>
        {expandCell.licensor.map((d,i)=>{const color=d.licensor==="Other"?"#9ca3af":(LICENSOR_COLORS[d.licensor]||"#94a3b8");return(
          <div key={i} style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
            <span style={{fontSize:11,color:"#9ca3af",width:18,textAlign:"right"}}>{i+1}</span>
            <div style={{width:14,height:14,borderRadius:"50%",background:color,flexShrink:0}}/>
            <span style={{fontSize:12,color:"#374151",width:200,flexShrink:0,fontWeight:i===0?700:400}}>{d.licensor}</span>
            <div style={{flex:1,background:"#f3f4f6",borderRadius:4,height:14,overflow:"hidden"}}><div style={{height:"100%",width:`${expandCell.licensor[0].pct>0?(d.pct/expandCell.licensor[0].pct)*100:0}%`,background:color,borderRadius:4}}/></div>
            <span style={{fontSize:12,fontWeight:700,color,width:42,textAlign:"right"}}>{rPct(d.pct)}%</span>
          </div>
        );})}
      </div>
    );})()}
  </div>);
}
function LicensorLocAge(){return (<LicensorCrossTab cells={LICENSOR_LOC_AGE_CELLS} rowKeys={['Singapore','Indonesia','Thailand','Malaysia','Philippines']} colKeys={['Under 25','25–34','35–44','45+']} rowLabel="Location" colLabel="Age" rowFn={(loc,ag)=>`${loc}|${ag}`} colFn={null} cellKey={c=>`${c.loc}|${c.ag}`}/>);}
function LicensorLocGender(){return (<LicensorCrossTab cells={LICENSOR_LOC_GENDER_CELLS} rowKeys={['Singapore','Indonesia','Thailand','Malaysia','Philippines']} colKeys={['Female','Male']} rowLabel="Location" colLabel="Gender" rowFn={(loc,g)=>`${loc}|${g}`} colFn="gender" cellKey={c=>`${c.loc}|${c.gender}`}/>);}
function LicensorAgeGender(){return (<LicensorCrossTab cells={LICENSOR_AGE_GENDER_CELLS} rowKeys={['Under 25','25–34','35–44','45+']} colKeys={['Female','Male']} rowLabel="Age" colLabel="Gender" rowFn={(ag,g)=>`${ag}|${g}`} colFn="gender" cellKey={c=>`${c.ag}|${c.gender}`}/>);}

function LicensorH2H(){
  const [sel,setSel]=useState("Pokemon Company");
  const wins=LICENSOR_WIN_MATRIX[sel]||{};
  const others=LICENSOR_LIST.filter(f=>f!==sel);
  const getBT=f=>LICENSOR_TIER_DATA.top100.overall.find(d=>d.licensor===f)?.pct||1;
  const h2h=others.map(opp=>{const sA=getBT(sel),sB=getBT(opp);return{opp,rate:Math.round(sA/(sA+sB)*100)};}).sort((a,b)=>b.rate-a.rate);
  const sc=LICENSOR_COLORS[sel]||"#6c63ff";
  return(<div>
    <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:20}}>
      {LICENSOR_LIST.map(f=>{const active=sel===f;const c=LICENSOR_COLORS[f]||"#94a3b8";return(<button key={f} onClick={()=>setSel(f)} style={{padding:"6px 12px",borderRadius:20,cursor:"pointer",background:active?c:"transparent",border:`1.5px solid ${active?c:"#e5e7eb"}`,color:active?"white":"#6b7280",fontSize:11,fontWeight:600,transition:"all 0.15s"}}>{f}</button>);})}
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
      {h2h.map(({opp,rate})=>{const oc=LICENSOR_COLORS[opp]||"#94a3b8";const win=rate>=50;return(
        <div key={opp} style={{background:"white",border:`1px solid ${win?sc+"44":"#e5e7eb"}`,borderRadius:12,padding:"14px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}><div style={{width:10,height:10,borderRadius:"50%",background:oc,flexShrink:0}}/><div style={{fontSize:10,color:"#6b7280",fontWeight:600,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{opp}</div></div>
          <div style={{fontSize:28,fontWeight:800,color:win?sc:"#ef4444",lineHeight:1,marginBottom:2}}>{rate}<span style={{fontSize:12}}>%</span></div>
          <div style={{fontSize:9,color:"#9ca3af",marginBottom:8}}>BT Win Probability</div>
          <div style={{height:4,background:"#f3f4f6",borderRadius:2,overflow:"hidden"}}><div style={{height:"100%",width:`${rate}%`,background:win?sc:"#ef4444",borderRadius:2}}/></div>
        </div>
      );})}
    </div>
  </div>);
}

const MAIN_TABS = [
  {id:"genres",    label:"Genres"},
  {id:"licensor",  label:"Licensors"},
  {id:"franchise", label:"Franchises"},
  {id:"characters",label:"Characters"},
  {id:"products",  label:"Products"},
  {id:"styles",    label:"Assets"},
  {id:"consumers", label:"Consumers"},
];
const SUB_TABS = {
  characters:[{id:"overall",label:"Overall"},{id:"location",label:"By Location"},{id:"age",label:"By Age"},{id:"gender",label:"By Gender"},{id:"loc_age",label:"Location × Age"},{id:"loc_gender",label:"Location × Gender"},{id:"age_gender",label:"Age × Gender"},{id:"h2h",label:"Head-to-Head"}],
  genres:    [{id:"overall",label:"Overall"},{id:"location",label:"By Location"},{id:"age",label:"By Age"},{id:"gender",label:"By Gender"},{id:"loc_age",label:"Location × Age"},{id:"loc_gender",label:"Location × Gender"},{id:"age_gender",label:"Age × Gender"},{id:"h2h",label:"Head-to-Head"}],
  products:  [{id:"overall",label:"Overall"},{id:"location",label:"By Location"},{id:"age",label:"By Age"},{id:"gender",label:"By Gender"},{id:"loc_age",label:"Location × Age"},{id:"loc_gender",label:"Location × Gender"},{id:"age_gender",label:"Age × Gender"},{id:"h2h",label:"Head-to-Head"}],
  styles:    [{id:"overall",label:"Overall"},{id:"h2h",label:"Head-to-Head"}],
  consumers: [{id:"overall",label:"Overview"}],
  franchise:  [{id:"overall",label:"Overall"},{id:"location",label:"By Location"},{id:"age",label:"By Age"},{id:"gender",label:"By Gender"},{id:"loc_age",label:"Location × Age"},{id:"loc_gender",label:"Location × Gender"},{id:"age_gender",label:"Age × Gender"},{id:"h2h",label:"Head-to-Head"}],
  licensor:   [{id:"overall",label:"Overall"},{id:"location",label:"By Location"},{id:"age",label:"By Age"},{id:"gender",label:"By Gender"},{id:"loc_age",label:"Location × Age"},{id:"loc_gender",label:"Location × Gender"},{id:"age_gender",label:"Age × Gender"},{id:"h2h",label:"Head-to-Head"}],
};
const SECTION_TITLES = {
  characters:{overall:"Top Performing Characters",location:"Top Performing Characters by Location",age:"Top Performing Characters by Age Group",gender:"Top Performing Characters by Gender",loc_age:"Characters — Location × Age Group",loc_gender:"Characters — Location × Gender",age_gender:"Characters — Age × Gender",h2h:"Characters Head-to-Head"},
  genres:    {overall:"Top Performing Genres",location:"Top Performing Genres by Location",age:"Top Performing Genres by Age Group",gender:"Top Performing Genres by Gender",loc_age:"Genres — Location × Age Group",loc_gender:"Genres — Location × Gender",age_gender:"Genres — Age × Gender",h2h:"Genres Head-to-Head"},
  products:  {overall:"Top Performing Products",location:"Top Performing Products by Location",age:"Top Performing Products by Age Group",gender:"Top Performing Products by Gender",loc_age:"Products — Location × Age Group",loc_gender:"Products — Location × Gender",age_gender:"Products — Age × Gender",h2h:"Products Head-to-Head"},
  styles:    {overall:"Top Performing Assets",h2h:"Assets Head-to-Head"},
  consumers: {overall:"Consumer Awareness Profiles"},
  franchise:  {overall:"Top Performing Franchises",location:"Top Performing Franchises by Location",age:"Top Performing Franchises by Age Group",gender:"Top Performing Franchises by Gender",loc_age:"Franchises — Location × Age Group",loc_gender:"Franchises — Location × Gender",age_gender:"Franchises — Age × Gender",h2h:"Franchises Head-to-Head"},
  licensor:   {overall:"Top Performing Licensors",location:"Top Performing Licensors by Location",age:"Top Performing Licensors by Age Group",gender:"Top Performing Licensors by Gender",loc_age:"Licensors — Location × Age Group",loc_gender:"Licensors — Location × Gender",age_gender:"Licensors — Age × Gender",h2h:"Licensors Head-to-Head"},
};

// ─── FAN TIER DATA ────────────────────────────────────────────────────────────
const TIER_META = {
  top10:  {label:"Top 10% of Fans",  users:"Jean",                  n:1,  votes:153,  color:"#6c63ff"},
  top30:  {label:"Top 30% of Fans",  users:"Jean · Yura · Jaelee",  n:3,  votes:461,  color:"#6c63ff"},
  top100: {label:"Top 100% of Fans", users:"All 10 participants",   n:10, votes:1533, color:"#6c63ff"},
};

export default function App() {
  const [view, setView] = useState("licensor"); // locked to licensor
  const [licensorSection, setLicensorSection] = useState("consumer_preferences");
  const [awareFilter, setAwareFilter] = useState("overall"); // overall | location | age | gender
  const [tier, setTier] = useState("top100");
  const [mainTab, setMainTab] = useState("genres");
  const [subTab, setSubTab] = useState("overall");

  const subTabs = SUB_TABS[mainTab]||[];
  const sectionNum = (subTabs.findIndex(t=>t.id===subTab)+1).toString();
  const sectionTitle = SECTION_TITLES[mainTab]?.[subTab]||"";
  const meta = TIER_META[tier];
  const tierApplies = true;

  const VIEW_META = {
    licensee: {
      label:"View #1",
      badge:"Licensee",
      color:"#6c63ff",
      bg:"#ede9fe",
      desc:"Brand or retailer acquiring IP rights",
      icon:"🏪",
    },
    licensor: {
      label:"View #2",
      badge:"Licensor",
      color:"#0ea5e9",
      bg:"#e0f2fe",
      desc:"IP owner or rights holder",
      icon:"🏛️",
    },
  };
  const currentView = VIEW_META[view];

  // Per-section instructions per view — placeholder content to be filled in
  const VIEW_INSTRUCTIONS = {
    licensee: {
      characters: {
        overall:  "Use top character rankings to shortlist IPs for licensing negotiations. Focus on characters with strong BT scores in your target market.",
        location: null,
        age:      "Match character preferences to your core customer age segments. Characters popular with younger demographics may drive higher volumes.",
        gender:   "Align product assortments with gender-skewed character preferences to maximise sell-through rates.",
      },
      genres: {
        overall:  "Genre rankings indicate broad aesthetic appetite. Use this to evaluate category fit before committing to a character license.",
        location: "Regional genre preferences guide localised product ranges and in-store theming decisions.",
        age:      "Age-group genre data helps size license scope — e.g. Kawaii skewing older suggests gifting rather than kids' retail.",
        gender:   "Use gender-genre splits to brief design teams on the aesthetic direction expected by your shopper profile.",
        h2h:      "Head-to-head win rates reveal which genres would hold up against competitor licensed ranges on shelf.",
      },
      products: {overall:"Product BT scores rank which merchandise categories resonate most. Use this to prioritise minimum order quantities and range breadth per license."},
      styles:   {overall:"Asset preference scores indicate which visual styles consumers responded to. Use higher-ranked assets as the creative brief baseline for licensed product design."},
      consumers:{overall:"Awareness data shows logo vs character recognition gaps — useful for deciding whether to lead with character art or brand co-branding on packaging."},
    },
    licensor: {
      characters: {
        overall:  "Overall rankings reflect the commercial attractiveness of each IP. Characters with high BT scores command stronger royalty rates and broader deal scope.",
        location: "Country-level character data supports territory-specific sublicensing strategy and exclusivity negotiations.",
        age:      "Age-skew data helps position IP portfolios for the right licensee categories (toys, apparel, stationery, F&B).",
        gender:   "Gender preference splits inform which licensee verticals (e.g. fashion vs gaming) are natural fits for each IP.",
      },
      genres: {
        overall:  "Genre BT scores position each IP cluster's market strength. Kawaii and Western Cartoons dominance signals high commercial viability for lifestyle licensing.",
        location: "Use regional genre data to identify where cross-border licensing deals are most viable.",
        age:      "Genre-age data supports IP lifecycle planning — genres skewing older suggest mature, established audiences worth long-term licensing arrangements.",
        gender:   "Gender-genre mapping guides which licensee verticals to approach first for each IP genre.",
        h2h:      "Head-to-head genre win rates establish competitive positioning — useful when presenting IP value to prospective licensees.",
      },
      products: {overall:"Product rankings reveal where licensees are most likely to generate royalty volume. Accessories and Footwear leading suggests strong lifestyle licensing potential."},
      styles:   {overall:"Asset rankings reflect which style guides consumers prefer. Share top-ranked assets as hero creative with prospective licensees to accelerate design approval cycles."},
      consumers:{overall:"Brand awareness metrics establish baseline IP recognition across markets — key input for setting minimum guarantees and royalty advance levels in licensing terms."},
    },
  };

  const instrBox = (mainTab, subTab) => {
    const text = VIEW_INSTRUCTIONS[view]?.[mainTab]?.[subTab];
    if (!text) return null;
    const c = currentView.color;
    return (
      <div style={{
        background: currentView.bg,
        border: `1px solid ${c}33`,
        borderLeft: `4px solid ${c}`,
        borderRadius: 8,
        padding: "12px 16px",
        marginBottom: 20,
        display: "flex",
        gap: 10,
        alignItems: "flex-start",
      }}>
        <span style={{fontSize:16,flexShrink:0}}>{currentView.icon}</span>
        <div>
          <div style={{fontSize:10,fontWeight:700,color:c,letterSpacing:1,marginBottom:3,textTransform:"uppercase"}}>
            {currentView.badge} Guidance
          </div>
          <div style={{fontSize:12,color:"#374151",lineHeight:1.65}}>{text}</div>
        </div>
      </div>
    );
  };

  return (
    <div style={{background:"#f8f9fb",minHeight:"100vh",fontFamily:"'Segoe UI','Helvetica Neue',sans-serif",color:"#111827"}}>

      {/* VIEW SELECTOR HIDDEN */}{false && <div style={{display:"none"}}>
      <div style={{background:"#111827",padding:"0 32px"}}>
        <div style={{maxWidth:1050,margin:"0 auto",display:"flex",alignItems:"stretch",gap:0}}>
          {Object.entries(VIEW_META).map(([key,m])=>{
            const active = view===key;
            return (
              <button key={key} onClick={()=>{ setView(key); if(key==="licensee" && (mainTab==="consumers" || mainTab==="styles")){ setMainTab("genres"); setSubTab("overall"); } if(key==="licensor" && mainTab==="genres"){ setMainTab("characters"); setSubTab("overall"); } }} style={{
                display:"flex",alignItems:"center",gap:10,
                padding:"14px 28px",
                background: active ? m.color : "transparent",
                border:"none",
                borderBottom: active ? `3px solid white` : "3px solid transparent",
                color: active ? "white" : "rgba(255,255,255,0.45)",
                fontFamily:"'Segoe UI','Helvetica Neue',sans-serif",
                cursor:"pointer",
                transition:"all 0.15s",
                position:"relative",
              }}>
                <div style={{fontSize:13,fontWeight:700,lineHeight:1.2}}>{m.label}</div>
                {active && (
                  <div style={{
                    marginLeft:12,
                    background:"rgba(255,255,255,0.2)",
                    borderRadius:20,
                    padding:"1px 10px",
                    fontSize:9,
                    fontWeight:700,
                    letterSpacing:1,
                    color:"white",
                  }}>ACTIVE</div>
                )}
              </button>
            );
          })}
          <div style={{flex:1}}/>
          <div style={{display:"flex",alignItems:"center",gap:6,padding:"0 4px"}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:currentView.color}}/>
            <span style={{fontSize:10,color:"rgba(255,255,255,0.4)",fontWeight:600}}>{currentView.badge} view active</span>
          </div>
        </div>
      </div>

      </div>}{/* ── LICENSOR TOP-LEVEL NAV ── */}
      {view === "licensor" && (
        <div style={{background:"white",borderBottom:"2px solid #e5e7eb",padding:"0 32px"}}>
          <div style={{maxWidth:1050,margin:"0 auto"}}>
            <div style={{padding:"16px 0 0"}}>
              <h1 style={{margin:"0 0 12px",fontSize:26,fontWeight:700,color:"#111827"}}>Campaign Dashboard</h1>
            </div>
            <div style={{display:"flex",gap:0}}>
            {[
              {id:"brand_awareness",     label:"Awareness"},
              {id:"consumer_preferences",label:"Sentiment"},
            ].map(s=>{
              const active = licensorSection===s.id;
              return (
                <button key={s.id} onClick={()=>{ setLicensorSection(s.id); if(s.id==="brand_awareness"){setMainTab("consumers");setSubTab("overall");} else {setMainTab("characters");setSubTab("overall");} }} style={{
                  padding:"10px 18px",borderRadius:"8px 8px 0 0",cursor:"pointer",
                  background: active?"linear-gradient(90deg,#6c63ff,#818cf8)":"transparent",
                  border: active?"none":"1px solid #e5e7eb",
                  borderBottom: active?"none":"1px solid #e5e7eb",
                  color: active?"white":"#6b7280",
                  fontFamily:"'Segoe UI',sans-serif",
                  fontSize:12,fontWeight:700,
                  transition:"all 0.15s",
                }}>
                  {s.label}
                </button>
              );
            })}
            </div>
          </div>
        </div>
      )}

      {/* ── FAN TIER SELECTOR — Consumer Preferences only ── */}
      {view === "licensor" && licensorSection === "consumer_preferences" && (
      <div style={{background:"white",borderBottom:"1px solid #e5e7eb",padding:"16px 32px"}}>
        <div style={{maxWidth:1050,margin:"0 auto"}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
            <div style={{fontSize:10,fontWeight:700,color:"#9ca3af",letterSpacing:1.5,textTransform:"uppercase"}}>Filter by Fan Tier</div>
          </div>
          <div style={{display:"flex",gap:10}}>
            {[
              {key:"top100", label:"Total Sample",     dot:"#22c55e"},
              {key:"top30",  label:"Top 30% of Fans",  dot:"#8b5cf6"},
              {key:"top10",  label:"Top 10% of Fans",  dot:"#f59e0b"},
            ].map(({key,label,dot})=>{
              const active = tier===key;
              return (
                <button key={key} onClick={()=>setTier(key)} style={{
                  display:"flex",alignItems:"center",gap:10,
                  padding:"12px 20px",borderRadius:10,cursor:"pointer",
                  background: active?"#6c63ff":"white",
                  border:`2px solid ${active?"#6c63ff":"#e5e7eb"}`,
                  color: active?"white":"#374151",
                  fontFamily:"'Segoe UI','Helvetica Neue',sans-serif",
                  transition:"all 0.15s",flex:1,
                  boxShadow: active?"0 2px 12px rgba(108,99,255,0.3)":"none",
                }}>
                  <div style={{fontSize:13,fontWeight:700,lineHeight:1.3}}>{label}</div>
                  {active && <div style={{marginLeft:"auto",background:"rgba(255,255,255,0.2)",borderRadius:20,padding:"1px 8px",fontSize:9,fontWeight:700,letterSpacing:1}}>ACTIVE</div>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      )}

      {/* HEADER */}
      <div style={{background:"white",borderBottom:"1px solid #e5e7eb",padding:"20px 32px"}}>
        <div style={{maxWidth:1050,margin:"0 auto"}}>
          {view === "licensee" && (
          <div style={{marginBottom:16}}>
            <h1 style={{margin:"0 0 4px",fontSize:26,fontWeight:700,color:"#111827"}}>Campaign Dashboard</h1>
          </div>
          )}
          {/* Only show campaign tabs when in consumer_preferences (or licensee view) */}
          {(view === "licensee" || licensorSection === "consumer_preferences") && (
          <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
            {MAIN_TABS
              .filter(t => !(view === "licensee" && (t.id === "consumers" || t.id === "styles"))
                        && !(view === "licensor" && (t.id === "genres" || t.id === "consumers" || t.id === "licensor")))
              .map(t=>(
              <button key={t.id} onClick={()=>{setMainTab(t.id);setSubTab("overall");}} style={{padding:"10px 18px",borderRadius:"8px 8px 0 0",background:mainTab===t.id?"linear-gradient(90deg,#6c63ff,#818cf8)":"transparent",border:mainTab===t.id?"none":"1px solid #e5e7eb",borderBottom:mainTab===t.id?"none":"1px solid #e5e7eb",color:mainTab===t.id?"white":"#6b7280",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"'Segoe UI',sans-serif",transition:"all 0.15s"}}>
                {t.id==="products" && view==="licensor" ? "Categories" : t.label}
              </button>
            ))}
          </div>
          )}
        </div>
      </div>

      {/* BODY */}
      <div style={{maxWidth:1050,margin:"0 auto",padding:"28px 24px 60px"}}>
        {/* Brand Awareness section for Licensor */}
        {view === "licensor" && licensorSection === "brand_awareness" && (
          <>
            <SectionHeader number="1" title="Consumer Awareness Profiles"/>
            {/* Sub-filter tabs */}
            <div style={{display:"flex",gap:8,marginBottom:24,flexWrap:"wrap"}}>
              {[
                {id:"overall",  label:"Overall"},
                {id:"location", label:"By Location"},
                {id:"age",      label:"By Age"},
                {id:"gender",   label:"By Gender"},
              ].map(t=><SubTab key={t.id} label={t.label} active={awareFilter===t.id} onClick={()=>setAwareFilter(t.id)}/>)}
            </div>
            <ConsumersOverall filter={awareFilter}/>
          </>
        )}

        {/* Campaign Dashboard — for Licensee always, for Licensor only under Consumer Preferences */}
        {(view === "licensee" || licensorSection === "consumer_preferences") && (<>
        {subTabs.length > 1 && (
          <div style={{display:"flex",gap:8,marginBottom:28,flexWrap:"wrap"}}>
            {subTabs.map(t=><SubTab key={t.id} label={t.label} active={subTab===t.id} onClick={()=>setSubTab(t.id)}/>)}
          </div>
        )}
        <SectionHeader number={sectionNum} title={
          mainTab==="products" && view==="licensor"
            ? sectionTitle.replace(/Products?/g, "Categories").replace(/Product/g, "Category")
            : sectionTitle
        }/>

        {mainTab==="characters" && subTab==="overall"  && <CharOverall tier={tier}/>}
        {mainTab==="characters" && subTab==="location" && <CharByLocation tier={tier}/>}
        {mainTab==="characters" && subTab==="age"      && <CharByAge tier={tier}/>}
        {mainTab==="characters" && subTab==="gender"   && <CharByGender tier={tier}/>}
        {mainTab==="characters" && subTab==="loc_age"    && <LocAgeGrid dataKey="ip"/>}
        {mainTab==="characters" && subTab==="loc_gender"  && <LocGenderGrid dataKey="ip"/>}
        {mainTab==="characters" && subTab==="age_gender"  && <AgeGenderGrid dataKey="ip"/>}
        {mainTab==="characters" && subTab==="h2h"      && <CharH2H/>}
        {mainTab==="genres"     && subTab==="overall"  && <GenreOverall tier={tier} view={view}/>}
        {mainTab==="genres"     && subTab==="location" && <GenreByLocation tier={tier}/>}
        {mainTab==="genres"     && subTab==="age"      && <GenreByAge tier={tier}/>}
        {mainTab==="genres"     && subTab==="gender"   && <GenreByGender tier={tier}/>}
        {mainTab==="genres"     && subTab==="loc_age"    && <LocAgeGrid dataKey="genre"/>}
        {mainTab==="genres"     && subTab==="loc_gender"  && <LocGenderGrid dataKey="genre"/>}
        {mainTab==="genres"     && subTab==="age_gender"  && <AgeGenderGrid dataKey="genre"/>}
        {mainTab==="genres"     && subTab==="h2h"        && <GenreH2H/>}
        {mainTab==="products"   && subTab==="overall"   && <ProductOverall tier={tier} view={view}/>}
        {mainTab==="products"   && subTab==="location"  && <ProductByLocation tier={tier} view={view}/>}
        {mainTab==="products"   && subTab==="age"       && <ProductByAge tier={tier} view={view}/>}
        {mainTab==="products"   && subTab==="gender"    && <ProductByGender tier={tier} view={view}/>}
        {mainTab==="products"   && subTab==="loc_age"    && <LocAgeGrid dataKey="prod" view={view}/>}
        {mainTab==="products"   && subTab==="loc_gender"  && <LocGenderGrid dataKey="prod" view={view}/>}
        {mainTab==="products"   && subTab==="age_gender"  && <AgeGenderGrid dataKey="prod"/>}
        {mainTab==="products"   && subTab==="h2h"         && <H2HGrid
            namesList={PROD_NAMES_LIST}
            winMatrix={PROD_WIN_MATRIX}
            winRate={PROD_WIN_RATE}
            nameToId={PROD_NAME_TO_ID}
            itemLabel="Product"
            defaultSelected="Plush Keychain"
            btData={getProductData("top100").map(d=>({...d,name:d.product}))}
            subtitleFn={name=>{const d=getProductData("top100").find(p=>p.product===name);return d?`${d.category} · BT: ${rPct(d.pct)}%`:"";}}
          />}
        {mainTab==="franchise"  && subTab==="overall"    && <FranchiseOverall tier={tier}/>}
        {mainTab==="franchise"  && subTab==="location"   && <FranchiseByLocation tier={tier}/>}
        {mainTab==="franchise"  && subTab==="age"        && <FranchiseByAge tier={tier}/>}
        {mainTab==="franchise"  && subTab==="gender"     && <FranchiseByGender tier={tier}/>}
        {mainTab==="franchise"  && subTab==="loc_age"    && <FranchiseLocAge/>}
        {mainTab==="franchise"  && subTab==="loc_gender" && <FranchiseLocGender/>}
        {mainTab==="franchise"  && subTab==="age_gender" && <FranchiseAgeGender/>}
        {mainTab==="franchise"  && subTab==="h2h"        && <FranchiseH2H/>}
        {mainTab==="licensor"   && subTab==="overall"    && <LicensorOverall tier={tier}/>}
        {mainTab==="licensor"   && subTab==="location"   && <LicensorByLocation tier={tier}/>}
        {mainTab==="licensor"   && subTab==="age"        && <LicensorByAge tier={tier}/>}
        {mainTab==="licensor"   && subTab==="gender"     && <LicensorByGender tier={tier}/>}
        {mainTab==="licensor"   && subTab==="loc_age"    && <LicensorLocAge/>}
        {mainTab==="licensor"   && subTab==="loc_gender" && <LicensorLocGender/>}
        {mainTab==="licensor"   && subTab==="age_gender" && <LicensorAgeGender/>}
        {mainTab==="licensor"   && subTab==="h2h"        && <LicensorH2H/>}
        {mainTab==="styles"     && subTab==="overall"   && <StyleGuideOverall tier={tier} view={view}/>}
        {mainTab==="styles"     && subTab==="h2h"       && <H2HGrid
            namesList={ASSET_NAMES_LIST}
            winMatrix={ASSET_WIN_MATRIX}
            winRate={ASSET_WIN_RATE}
            nameToId={ASSET_NAME_TO_ID}
            itemLabel="Asset"
            defaultSelected="Asset #6"
            btData={getStyleData("top100").map(d=>({...d,name:d.guide}))}
            subtitleFn={name=>view==="licensor" ? `Win rate: ${Math.round(ASSET_WIN_RATE[name])}%` : `${ASSET_TO_CHAR_NAME[name]||""} · Win rate: ${Math.round(ASSET_WIN_RATE[name])}%`}
          />}
        {mainTab==="consumers"  && subTab==="overall"  && view==="licensee" && <ConsumersOverall/>}

        {/* Methodology */}
        <div style={{background:"white",border:"1px solid #e5e7eb",borderRadius:12,padding:"20px 24px",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
            <div style={{width:16,height:16,borderRadius:3,background:"#6c63ff",display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{color:"white",fontSize:10}}>✓</span></div>
            <span style={{fontWeight:700,fontSize:13,color:"#6c63ff"}}>Methodology Note</span>
          </div>
          <p style={{margin:0,fontSize:12,color:"#374151",lineHeight:1.7}}>Rankings are derived using the <strong>Bradley–Terry pairwise comparison model</strong>, fitted via the MM (Minorization-Maximization) algorithm. Each score represents the estimated probability of winning any head-to-head matchup, normalised to sum to 100%.</p>

        </div>
        </>)}
      </div>
    </div>
  );
}
