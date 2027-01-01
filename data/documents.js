/* ============ DOCUMENTS (GDD / LDD) ============
 docId = the long code in your Google Doc link:
   https://docs.google.com/document/d/ THIS_PART /edit
 Set the doc to "Anyone with the link can view". Leave docId "" for "coming soon".
 url = a direct PDF link (use this OR docId).  type: "GDD" | "LDD" | "Breakdown"      status: "Complete" | "In progress"              */
window.DOCUMENTS = [
  { id: "kalpavriksha-gdd", type: "GDD", title: "Multiverse Legends: Kalpavriksha, Game Design Document", status: "In progress", desc: "Third-person, story-driven action-adventure RPG with a mythological sci-fi setting.", url: "", docId: "1XTB3FUC8EaIpsA7Ow1LnAys6SE3-H_oFPPGTRGA-13U" },
  { id: "tag-gdd", type: "GDD", title: "T.A.G Game Design Document", status: "Complete", desc: "Core loop, chase and evade mechanics, and difficulty scaling.", url: "", docId: "1VhrD4w3CW37-fs9yA7AREE1iOguy73_YkNT0kSnQris" },
  { id: "wedding-gdd", type: "GDD", title: "Wedding of the Dragons Game Design Document", status: "Complete", desc: "Systems, narrative, and quest design.", url: "https://991a5f19-9184-46d4-889e-d1ac6784f200.filesusr.com/ugd/e393a4_b3541bce21f647c9804f40c47a86f3a0.pdf", docId: "" },
  { id: "halo-breakdown", type: "Breakdown", title: "HALO Breakdown", status: "Complete", desc: "A design analysis of Halo.", url: "https://991a5f19-9184-46d4-889e-d1ac6784f200.filesusr.com/ugd/e393a4_711b637b488f4dc69b95e473721a3b3c.pdf", docId: "" },
  { id: "outer-wilds-breakdown", type: "Breakdown", title: "Outer Wilds Breakdown", status: "Complete", desc: "A design analysis of Outer Wilds.", url: "https://991a5f19-9184-46d4-889e-d1ac6784f200.filesusr.com/ugd/e393a4_c534d24f36e441cc9a968140a16d1b67.pdf", docId: "" },
  { id: "fortress-merger-breakdown", type: "Breakdown", title: "Fortress Merger Breakdown", status: "Complete", desc: "A design analysis of Fortress Merger.", url: "https://991a5f19-9184-46d4-889e-d1ac6784f200.filesusr.com/ugd/e393a4_8528970a2e0d4894b7fb9cfa3cba66a1.pdf", docId: "" },
  { id: "bit-ldd", type: "LDD", title: "Bit: A Robot, Level Design Document", status: "In progress", desc: "A small robot wakes in an abandoned facility and sees itself only through CCTV.", url: "", docId: "1fq3HadcsSOV5gdDObLupi0e1NbiNmWi48dYpeIGtJZk",
    showcase: { title: "Bit: A Robot", text: "Developed a small level for a puzzle-based game featuring interactive elements. The level is currently in a blockout phase, with basic geometry and placeholder textures implemented to clearly define the layout and core gameplay objectives.", inspired: "Half-Life 2" },
    images: Array.from({ length: 10 }, (_, i) => `assets/images/ldd/bit-level-${String(i + 1).padStart(2, "0")}.jpg`) },
  // type "GDD" = Game Design Document, "LDD" = Level Design Document, "Breakdown" = analysis of a game.
  // Level design documents (LDD): add yours here, e.g. { id:"x", type:"LDD", title:"...", status:"In progress", desc:"...", docId:"GOOGLE_DOC_ID" }
];
