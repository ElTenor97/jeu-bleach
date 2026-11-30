/* ============================================================
   BLEACH — LES SABLES DE HUECO MUNDO
   Jeu narratif à choix. Les chemins img/ et audio/ sont à remplir.
   ============================================================ */

const ASSETS = {
  images: {
    intro: "img/hueco-mundo.jpg",
    desert: "img/hueco-mundo.jpg",
    hollows: "img/deux-hollows.jpg",
    cave: "img/grotte.jpg",
    hogyoku: "img/hogyoku.jpg",
    menos: "img/transformation-menos-grande.jpg",
    adjuchas: "img/transformation-adjuchas.jpg",
    vastolorde: "img/transformation-vasto-lorde.jpg",
    vastocar: "img/transformation-vastocar.jpg",
    ichigo: "img/ichigo.jpg",
    aizen: "img/aizen.jpg",
    yhwach: "img/yhwach.jpg",
    ichibei: "img/ichibei.jpg",
    yamamoto: "img/yamamoto.jpg",
    death: "img/died.jpg",
    victory: "img/victoire.jpg",
    zoro: "img/zoro-easter-egg.jpg",
    quincy: "img/wandenreich.jpg",
    lasNoches: "img/las-noches.jpg",
    arrancars: "img/arrancars.jpg",
    ending: "img/fin.jpg"
  },
  audio: {
    hueco: "mp3/OST_Hueco_Mundo.mp3",
    menos: "mp3/OST_Transformation_Menos.mp3",
    vastolorde: "mp3/OST_Transformation_Vasto_Lorde.mp3",
    vastocar: "mp3/OST_Transformation_Vastocar.mp3",
    ichigo: "mp3/OST_Ichigo.mp3",
    aizen: "mp3/OST_Aizen.mp3",
    yhwach: "mp3/OST_Yhwach.mp3",
    ichibei: "mp3/OST_Ichibei.mp3",
    yamamoto: "mp3/OST_Yamamoto.mp3",
    death: "mp3/OST_Game_Over.mp3",
    victory: "mp3/OST_Victoire.mp3",
    zoro: "mp3/OST_Zoro_Easter_Egg.mp3", 
    grimmjow: "mp3/OST_Grimmjow.mp3"
  }
};

const state = {
  inventory: [],
  flags: {},
  scene: "intro",
  dead: false,
  ended: false,
  soundEnabled: true,
  backgroundTrack: "",
  bossRound: 0,
  boss: "",
  bossWins: 0,
  mazePath: [],
  caveVisited: false
};

const $ = (selector) => document.querySelector(selector);
const storyTitle = $("#story-title");
const storyText = $("#story-text");
const storyKicker = $("#story-kicker");
const choices = $("#choices");
const sceneImage = $("#scene-image");
const sceneFrame = $("#scene-frame");
const sceneCaption = $("#scene-caption");
const inventoryEl = $("#inventory");
const inventoryCount = $("#inventory-count");
const storyStatus = $("#story-status");
const backgroundAudio = $("#background-audio");
const eventAudio = $("#event-audio");
const effectLayer = $("#effect-layer");
const soundToggle = $("#sound-toggle");
const restartButton = $("#restart-button");

const ITEMS = {
  hogyoku: { name: "Hōgyoku", icon: "🔮", image: "img/item-hogyoku.png", description: "Une sphère mystérieuse dont la puissance dépasse ton entendement." },
  reishi: { name: "Cristal de Reishi", icon: "💎", image: "img/item-cristal-reishi.png", description: "Un cristal qui peut stabiliser une technique spirituelle." },
  mask: { name: "Fragment de masque", icon: "🎭", image: "img/item-fragment-masque.png", description: "Un souvenir de ton ancienne existence de Hollow." },
  zanpakuto: { name: "Zanpakutō", icon: "⚔️", image: "img/item-zanpakuto.png", description: "L'arme reçue après être devenu Vastocar." },
  ceroCore: { name: "Noyau de Cero", icon: "🔴", image: "img/item-noyau-cero.png", description: "Un noyau spirituel qui renforce un Cero une seule fois." }
};

function hasItem(id) { return state.inventory.includes(id); }
function addItem(id) {
  if (!ITEMS[id] || hasItem(id)) return;
  state.inventory.push(id);
  renderInventory();
  const item = ITEMS[id];
  setStatus(`Objet obtenu : ${item.name}`);
  animateInventoryItem();
}
function removeItem(id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  renderInventory();
}
function renderInventory() {
  inventoryEl.innerHTML = "";
  state.inventory.forEach((id) => {
    const item = ITEMS[id];
    if (!item) return;
    const card = document.createElement("div");
    card.className = "inventory-item";
    card.title = `${item.name} — ${item.description}`;
    card.setAttribute("aria-label", card.title);
    const img = document.createElement("img");
    img.src = item.image;
    img.alt = item.name;
    img.onerror = () => { img.remove(); card.insertAdjacentText("afterbegin", item.icon); };
    const label = document.createElement("span");
    label.textContent = item.name;
    card.append(img, label);
    inventoryEl.append(card);
  });
  inventoryCount.textContent = `${state.inventory.length} objet${state.inventory.length === 1 ? "" : "s"}`;
}
function setStatus(message = "") { storyStatus.textContent = message; }

function playBackground(key = "hueco") {
  const src = ASSETS.audio[key];
  if (!state.soundEnabled || !src || state.backgroundTrack === src) return;
  state.backgroundTrack = src;
  backgroundAudio.pause();
  backgroundAudio.src = src;
  backgroundAudio.volume = 0.35;
  backgroundAudio.load();
  backgroundAudio.play().catch(() => {}); // La lecture peut nécessiter une interaction utilisateur.
}
function playEvent(key) {
  if (!state.soundEnabled || !ASSETS.audio[key]) return;
  eventAudio.pause();
  eventAudio.currentTime = 0;
  eventAudio.src = ASSETS.audio[key];
  eventAudio.volume = 0.75;
  eventAudio.load();
  eventAudio.play().catch(() => {});
}
function stopAudio() {
  backgroundAudio.pause(); eventAudio.pause();
  backgroundAudio.currentTime = 0; eventAudio.currentTime = 0;
}
function setSound(enabled) {
  state.soundEnabled = enabled;
  soundToggle.textContent = enabled ? "♫ Son : activé" : "♫ Son : coupé";
  soundToggle.setAttribute("aria-pressed", String(enabled));
  if (!enabled) stopAudio();
  else { state.backgroundTrack = ""; playBackground(); }
}

function flash(color = "white") {
  const el = document.createElement("div");
  el.className = `flash${color === "red" ? " red" : ""}`;
  document.body.append(el);
  window.setTimeout(() => el.remove(), 700);
}
function shake(element = sceneFrame) {
  element.classList.remove("shake");
  void element.offsetWidth;
  element.classList.add("shake");
  window.setTimeout(() => element.classList.remove("shake"), 550);
}
function pressurePulse() {
  sceneFrame.classList.remove("pulse"); void sceneFrame.offsetWidth; sceneFrame.classList.add("pulse");
  window.setTimeout(() => sceneFrame.classList.remove("pulse"), 1200);
}
function darkenFlash() {
  sceneImage.classList.add("darken");
  window.setTimeout(() => sceneImage.classList.remove("darken"), 950);
  window.setTimeout(() => flash("red"), 300);
}
function particles(amount = 24) {
  for (let i = 0; i < amount; i++) {
    const p = document.createElement("span");
    p.className = "particle";
    p.style.left = `${Math.random() * 100}%`;
    p.style.top = `${55 + Math.random() * 50}%`;
    p.style.setProperty("--duration", `${1.4 + Math.random() * 2.2}s`);
    p.style.setProperty("--drift", `${Math.round(Math.random() * 100 - 50)}px`);
    effectLayer.append(p);
    window.setTimeout(() => p.remove(), 4000);
  }
}
function animateInventoryItem() {
  const last = inventoryEl.lastElementChild;
  if (last) { last.classList.remove("itemAppear"); void last.offsetWidth; last.style.animation = "itemAppear .55s cubic-bezier(.2,1.6,.4,1)"; }
}

function showScene({ id, kicker = "HUECO MUNDO", title, text, image, caption, choices: options = [], music = null, effect = null, status = "" }) {
  state.scene = id;
  storyKicker.textContent = kicker;
  storyTitle.textContent = title;
  storyText.innerHTML = text;
  storyStatus.textContent = status;
  choices.replaceChildren();
  if (image) {
    sceneImage.dataset.missing = "false";
    sceneImage.src = image;
    sceneImage.alt = caption || title;
    sceneImage.onerror = () => { sceneImage.dataset.missing = "true"; };
  }
  sceneCaption.textContent = caption || title.toUpperCase();
  sceneFrame.classList.remove("scene-enter"); void sceneFrame.offsetWidth; sceneFrame.classList.add("scene-enter");
  storyTitle.classList.remove("text-enter"); storyText.classList.remove("text-enter");
  void storyTitle.offsetWidth; storyTitle.classList.add("text-enter"); storyText.classList.add("text-enter");
  options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice-button";
    const number = document.createElement("span");
    number.className = "choice-number";
    number.textContent = String(index + 1).padStart(2, "0");
    const label = document.createElement("span");
    label.textContent = option.label;
    button.append(number, label);
    button.addEventListener("click", () => {
      option.action();
    });
    choices.append(button);
  });
  if (music) playBackground(music);
  if (effect === "flash") flash();
  if (effect === "redFlash") flash("red");
  if (effect === "shake") shake();
  if (effect === "pressure") pressurePulse();
  if (effect === "darken") darkenFlash();
  if (effect === "particles") particles(30);
  if (effect === "bigParticles") particles(65);
  if (effect === "intro") particles(18);
  if (window.matchMedia("(max-width: 900px)").matches) {
    document.querySelector("#story").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function death(title, text, image = ASSETS.images.death) {
  state.dead = true; state.ended = true;
  playEvent("death"); flash("red"); shake();
  showScene({ id: "death", kicker: "FIN DE PARTIE", title, text, image, caption: "GAME OVER", music: null,
    choices: [{ label: "Recommencer l'aventure", action: restartGame }], status: "Cette route se termine ici. Tu peux recommencer pour découvrir les autres chemins." });
}
function ending(title, text, image = ASSETS.images.ending, music = "victory") {
  state.ended = true;
  playEvent(music);
  showScene({ id: "ending", kicker: "FIN DE L'AVENTURE", title, text, image, caption: "UNE FIN PARMI D'AUTRES", music: null,
    choices: [{ label: "Recommencer l'aventure", action: restartGame }], status: "Fin débloquée. D'autres choix peuvent mener à une autre histoire." });
}

// --- Introduction et premiers Hollows ---
function startGame() {
  state.dead = false; state.ended = false;
  showScene({ id: "intro", kicker: "PROLOGUE", title: "Le réveil dans le désert blanc",
    text: "Le silence. Une étendue infinie de sable blanc s'étend devant toi. Au loin, d'immenses piliers rouges s'élèvent vers un ciel sombre. Aucun bruit. Aucun mouvement. Aucune présence visible. Tu ne sais pas où tu es, ni qui tu es. Tu ignores même ce qui t'est arrivé. Tu es là, au milieu de ce désert, sans souvenir ni explication.",
    image: ASSETS.images.intro, caption: "HUECO MUNDO · LE DÉSERT BLANC", music: "hueco", effect: "intro",
    choices: [
      { label: "Avancer droit devant toi, malgré l'inconnu.", action: firstDesertPath },
      { label: "Te recroqueviller sur toi-même, submergé par la peur.", action: () => death("Une proie dans le désert", "Tu restes immobile, incapable de réagir. Des silhouettes monstrueuses approchent dans le silence. Les Adjuchas ne voient en toi qu'une proie facile. Ton histoire s'achève avant même d'avoir commencé.") }
    ] });
}
function firstDesertPath() {
  showScene({ id: "first-hollows", kicker: "PREMIÈRE RENCONTRE", title: "La faim se réveille",
    text: "Tu marches longtemps dans le désert. Une sensation étrange prend peu à peu toute la place dans ton esprit : une faim anormale, profonde, presque douloureuse. Au loin, deux créatures aux silhouettes difformes se déplacent sur le sable. Elles ressemblent à des monstres… mais en les observant, tu ressens quelque chose de familier.",
    image: ASSETS.images.hollows, caption: "DEUX HOLLOW DANS LE DÉSERT", music: "hueco", effect: "particles",
    choices: [
      { label: "Les attaquer de front, sans réfléchir.", action: () => death("L'imprudence a un prix", "Tu fonces sur les deux Hollows en oubliant qu'ils sont deux contre un. Ton élan ne suffit pas à compenser leur nombre. Ils te submergent et tu ne te relèves pas.") },
      { label: "Observer tes bras, comprendre que tu leur ressembles et passer sans les provoquer.", action: enterCave },
      { label: "Leur tendre une embuscade pour les vaincre et les dévorer.", action: eatHollows }
    ] });
}
function eatHollows() {
  state.flags.ateHollows = true;
  showScene({ id: "ate-hollows", kicker: "INSTINCT DE HOLLOW", title: "Une faim qui ne s'apaise pas",
    text: "Tu profites d'un instant d'inattention pour attaquer. Le combat est bref et brutal. Lorsque tout redevient silencieux, tu dévores les deux Hollows. La sensation de faim se calme un instant… puis revient, plus intense encore. Une part de toi apprécie cette sensation nouvelle. Tu ignores ce que tu es en train de devenir.",
    image: ASSETS.images.hollows, caption: "L'INSTINCT PREND LE DESSUS", effect: "redFlash",
    choices: [
      { label: "Écouter la faim et continuer à chasser.", action: menosGrandePath },
      { label: "Résister à l'instinct et limiter ta consommation.", action: () => death("La stagnation", "Tu refuses de suivre ton instinct et restes faible pendant des années. Dans Hueco Mundo, la faiblesse attire les prédateurs. Un jour, des Adjuchas te trouvent et mettent fin à ton existence.") },
      { label: "Explorer une grotte aperçue entre les piliers.", action: enterCave }
    ] });
}

// --- Grotte et Hōgyoku ---
function enterCave() {
  state.caveVisited = true;
  state.mazePath = [];
  caveIntersection(1);
}
function caveIntersection(step) {
  const prompts = ["L'entrée se divise en deux couloirs.", "Le tunnel bifurque une nouvelle fois. L'air devient plus froid.", "Tu arrives au dernier embranchement. Une étrange pression spirituelle émane des profondeurs."];
  if (step > 3) { caveResult(); return; }
  showScene({ id: `cave-${step}`, kicker: `LABYRINTHE · EMBRANCHEMENT ${step}/3`, title: "Les couloirs de la grotte",
    text: `${prompts[step - 1]} Tu ne peux pas savoir ce qui t'attend de l'autre côté.`, image: ASSETS.images.cave, caption: "LABYRINTHE SOUTERRAIN", music: "hueco",
    choices: [
      { label: "Prendre le couloir de gauche.", action: () => { state.mazePath.push("L"); caveIntersection(step + 1); } },
      { label: "Prendre le couloir de droite.", action: () => { state.mazePath.push("R"); caveIntersection(step + 1); } },
      { label: "Faire demi-tour et revenir dans le désert.", action: desertReturn }
    ] });
}
function caveResult() {
  const route = state.mazePath.join("");
  if (route === "RLR") {
    showScene({ id: "zoro", kicker: "EASTER EGG", title: "Le sabreur perdu",
      text: "Tu débouches dans une salle qui ne devrait pas exister ici. Un homme aux cheveux verts, trois sabres à la ceinture, regarde autour de lui avec un air parfaitement perdu. C'est Zoro. Ta faim se déchaîne et ton instinct t'ordonne de l'attaquer. Il soupire, tire un sabre et lance son attaque : « ONIGIRI ! » Tu n'as même pas le temps de comprendre ce qui arrive.",
      image: ASSETS.images.zoro, caption: "ZORO S'EST ENCORE PERDU", music: "zoro", effect: "shake",
      choices: [{ label: "Accepter ton destin absurde.", action: () => death("Easter egg : mauvais univers", "Le sabreur te met hors combat d'un seul coup. Tu viens de perdre contre un homme qui n'était même pas censé se trouver dans Bleach.", ASSETS.images.zoro) }] });
  } else if (route === "LLR") {
    if (hasItem("hogyoku")) {
      showScene({ id: "hogyoku-return", kicker: "OBJET MYSTÉRIEUX", title: "La sphère violette", text: "Tu retrouves la salle où tu as découvert la sphère violette. Le Hōgyoku est toujours là, vibrant d'une énergie inquiétante.", image: ASSETS.images.hogyoku, caption: "LE HŌGYOKU", choices: [
        { label: "Consommer le Hōgyoku immédiatement.", action: consumeHogyoku },
        { label: "Le laisser en place et repartir.", action: desertReturn }
      ] });
    } else {
      showScene({ id: "hogyoku", kicker: "OBJET RARE", title: "Le Hōgyoku oublié", text: "Dans une alcôve, tu découvres une sphère violette qui semble contenir une lumière vivante. Tu ne sais pas ce que c'est, mais son énergie te donne le vertige. Quelque chose te souffle qu'il ne faut pas la sous-estimer.", image: ASSETS.images.hogyoku, caption: "LE HŌGYOKU", effect: "pressure", choices: [
        { label: "Prendre la sphère, mais ne pas la consommer.", action: () => { addItem("hogyoku"); desertReturn(); } },
        { label: "La consommer pour absorber sa puissance.", action: consumeHogyoku },
        { label: "La laisser ici et repartir.", action: desertReturn }
      ] });
    }
  } else if (route === "RRL") {
    showScene({ id: "wandenreich", kicker: "TERRITOIRE INTERDIT", title: "Le portail bleu", text: "Une ouverture bleue flotte dans la roche. Au-delà, tu aperçois une architecture froide et des silhouettes vêtues de blanc. Tu as pénétré dans un passage vers le Wandenreich, le territoire des Quincy. Ils t'ont déjà repéré.", image: ASSETS.images.quincy, caption: "LE WANDENREICH", choices: [
      { label: "Franchir le portail.", action: () => death("Le territoire des Quincy", "À peine as-tu passé le seuil que plusieurs Quincy ouvrent le feu. Tu n'as aucune chance de traverser leurs lignes seul.", ASSETS.images.quincy) },
      { label: "Reculer prudemment et retourner dans le désert.", action: desertReturn }
    ] });
  } else {
    showScene({ id: "empty-cave", kicker: "IMPASSE", title: "Une salle vide", text: "Le tunnel débouche sur une salle vide. Seul le bruit de tes pas te répond. Tu n'as rien trouvé ici. Il vaut mieux retourner au désert et tenter un autre chemin.", image: ASSETS.images.cave, caption: "IMPASSE DU LABYRINTHE", choices: [
      { label: "Revenir au désert.", action: desertReturn },
      { label: "Recommencer le labyrinthe.", action: enterCave }
    ] });
  }
}
function consumeHogyoku() {
  removeItem("hogyoku");
  death("Une puissance trop grande", "Tu avales la sphère. Une énergie impossible à contenir traverse ton corps. Tu n'as ni la maîtrise ni la force nécessaires pour survivre à ce pouvoir. Le désert redevient silencieux.", ASSETS.images.hogyoku);
}
function desertReturn() {
  showScene({ id: "desert-return", kicker: "RETOUR AU DÉSERT", title: "Les deux silhouettes sont toujours là", text: "Tu retrouves le sable blanc et les piliers rouges. Les deux Hollows sont encore dans les environs. Ta faim revient, et tu dois choisir comment réagir. La grotte reste accessible : tu pourras y retourner plus tard.", image: ASSETS.images.hollows, caption: "LE DÉSERT BLANC", music: "hueco", choices: [
    { label: "Les attaquer de front.", action: () => death("Un combat déséquilibré", "Tu charges sans plan. Les deux Hollows te prennent en tenaille et mettent fin au combat.") },
    { label: "Préparer une embuscade et les dévorer.", action: eatHollows },
    { label: "Retourner explorer la grotte.", action: enterCave }
  ] });
}

// --- Évolution du Hollow ---
function menosGrandePath() {
  playEvent("menos");
  showScene({ id: "menos", kicker: "ÉVOLUTION", title: "Menos Grande", text: "Tu cèdes à ta faim. Tu chasses, tu dévores, et ton corps grandit jusqu'à devenir une silhouette colossale : un Menos Grande. Pendant un mois, tu avances presque sans conscience, guidé par un instinct primitif. Puis, lentement, quelque chose change. Tu évolues de nouveau.", image: ASSETS.images.menos, caption: "TRANSFORMATION EN MENOS GRANDE", effect: "bigParticles", choices: [
    { label: "Laisser l'évolution suivre son cours.", action: adjuchasPath }
  ] });
}
function adjuchasPath() {
  showScene({ id: "adjuchas", kicker: "ÉVOLUTION", title: "La conscience revient", text: "Tu es désormais un Adjuchas. La conscience et l'instinct coexistent en toi : tu peux réfléchir, mais la faim et l'agressivité restent présentes. Pour continuer à évoluer, tu dois décider ce que tu veux devenir.", image: ASSETS.images.adjuchas, caption: "ÉVEIL DE L'ADJUCHAS", effect: "pressure", choices: [
    { label: "Continuer à détruire et dévorer les Hollows.", action: vastolordePath },
    { label: "Retirer ton masque et devenir un Menoscar.", action: menoscarPath }
  ] });
}
function menoscarPath() {
  addItem("mask");
  showScene({ id: "menoscar", kicker: "ÉVOLUTION ALTERNATIVE", title: "Le Menoscar", text: "Fatigué de porter ton masque, tu le brises. Tu deviens un Menoscar : plus proche d'une forme humanoïde, capable d'utiliser le Cero et certaines techniques, mais sans Resurrección. Tu as gagné en conscience, mais tu as peut-être abandonné une partie de ton potentiel trop tôt.", image: ASSETS.images.vastocar, caption: "UN NOUVEAU VISAGE", effect: "flash", choices: [
    { label: "Défier les puissantes créatures de Hueco Mundo.", action: () => { playEvent("ichigo"); showScene({ id: "grimmjow", kicker: "RENCONTRE", title: "Le prédateur aux cheveux bleus", text: "Ta quête de puissance finit par attirer Grimmjow. Le combat est brutal, mais rapidement à sens unique. Il te surclasse et te laisse au bord de la mort. Avant de partir, il reconnaît ton courage, puis regrette que tu aies retiré ton masque trop tôt.", image: ASSETS.images.arrancars, caption: "grimmjow",music: "grimmjow", effect: "shake", choices: [{ label: "Affronter ton destin.", action: () => death("Vaincu par Grimmjow", "Tu as combattu avec fierté, mais tu n'avais pas encore atteint le niveau nécessaire.") }] }); } },
    { label: "Retourner dans la grotte pour le Hōgyoku.", action: () => { if (hasItem("hogyoku")) hogyokuChoice(); else showScene({ id: "no-hogyoku", kicker: "GROTTE", title: "L'alcôve vide", text: "Tu retournes dans la grotte, mais tu n'as pas pris la sphère. Tu peux poursuivre ton chemin, ou tenter une autre route dans le labyrinthe.", image: ASSETS.images.cave, choices: [{ label: "Explorer le labyrinthe à nouveau.", action: enterCave }, { label: "Repartir dans le désert.", action: desertReturn }] }); } },
    { label: "Partir dans le monde des humains et provoquer les Shinigamis.", action: () => death("Face à Ichigo et ses alliés", "Tu affrontes Ichigo, mais Renji et Uryū interviennent à ses côtés. Pris entre leurs attaques coordonnées, tu finis par être vaincu.", ASSETS.images.ichigo, ) }
  ] });
}
function vastolordePath() {
  showScene({ id: "vasto-lorde", kicker: "ÉVOLUTION SUPÉRIEURE", title: "Le Vasto Lorde aux yeux rouges", text: "Pendant des mois, tu chasses et dévores les Hollows. Tu maîtrises le Cero, le Hierro et le Sonido. Les autres créatures apprennent à fuir ta présence. Un jour, tu affrontes un Adjuchas d'une puissance exceptionnelle, aux yeux rouge écarlate. Tu le vaincs et le dévores. Une déferlante d'énergie traverse ton corps : tu deviens un Vasto Lorde. Ton instinct meurtrier et ta conscience fusionnent, faisant de toi l'un des prédateurs les plus redoutables de Hueco Mundo.", image: ASSETS.images.vastolorde, caption: "TRANSFORMATION EN VASTO LORDE", music: "vastolorde", effect: "bigParticles", choices: [
    { label: "Briser ton masque et devenir un Vastocar.", action: vastocarPath },
    { label: "Conserver ta forme de Vasto Lorde et poursuivre ta route.", action: aizenRecruitment }
  ] });
}
function vastocarPath() {
  addItem("mask"); addItem("zanpakuto");
  showScene({ id: "vastocar", kicker: "TRANSFORMATION", title: "Le Vastocar", text: "Tu brises ton masque. Une onde de choc balaie le désert. Lorsque la poussière retombe, tu as pris une forme humanoïde et une Zanpakutō apparaît dans ta main. Tu peux désormais accéder à une Resurrección, mais tu dois encore apprendre à contrôler ce nouveau pouvoir.", image: ASSETS.images.vastocar, caption: "TRANSFORMATION EN VASTOCAR", music: "vastocar", effect: "bigParticles", choices: [
    { label: "Explorer Hueco Mundo jusqu'à rencontrer Ichigo.", action: ichigoEncounter },
    { label: "T'entraîner et récupérer un cristal de Reishi avant de partir.", action: () => { addItem("reishi"); addItem("ceroCore"); ichigoEncounter(); } }
  ] });
}
function ichigoEncounter() {
  showScene({ id: "ichigo-encounter", kicker: "RENCONTRE DÉCISIVE", title: "Ichigo Kurosaki", text: "Après avoir traversé les étendues blanches, tu ressens deux énergies : l'une sauvage, l'autre déterminée et maîtrisée. Un jeune homme aux cheveux orange se tient devant toi. « Toi… Tu n'es pas comme les autres Hollows. Mais je ne te laisserai pas faire du mal aux gens. » Il s'appelle Ichigo Kurosaki. Il ne te reste qu'à décider quel genre d'être tu veux devenir.", image: ASSETS.images.ichigo, caption: "ICHIGO KUROSAKI", music: "ichigo", effect: "pressure", choices: [
    { label: "Le combattre jusqu'au bout.", action: () => { showScene({ id: "ichigo-fight", kicker: "COMBAT", title: "Le choc des volontés", text: "Sonido contre Shunpo, Cero contre Getsuga Tenshō. Malgré ta puissance, Ichigo s'adapte et finit par te surpasser. Tu t'effondres dans le sable. Il pourrait t'achever, mais Urahara intervient et soigne tes blessures, intrigué par cet Arrancar capable de choisir ses actes.", image: ASSETS.images.ichigo, caption: "COMBAT CONTRE ICHIGO", effect: "shake", choices: [{ label: "Accepter les soins et survivre à cette défaite.", action: () => ending("Une rivalité est née", "Tu survis, diminué mais toujours fier. Comme Grimmjow, tu gardes ton orgueil et ta rivalité avec Ichigo. Cette défaite n'est pas une réconciliation : c'est la promesse d'un prochain affrontement.", ASSETS.images.ichigo, "ichigo") }] }); } },
    { label: "Écouter sa philosophie et l'aider contre les Arrancars.", action: () => ending("Un allié inattendu", "Tu abaisses ton arme. Tu ne comprends pas entièrement les convictions d'Ichigo, mais tu reconnais chez lui une volonté qui ne dépend ni de la domination ni de la peur. Tu l'aides à affronter les Arrancars. Tu demeures un prédateur, mais tu choisis désormais tes combats.", ASSETS.images.ichigo, "ichigo") }
  ] });
}
function aizenRecruitment() {
  showScene({ id: "aizen-offer", kicker: "LE CHOIX DU VASTO LORDE", title: "L'offre de Sōsuke Aizen", text: "Tu conserves ta forme de Vasto Lorde. Les Hollows fuient à ton approche. Un jour, un homme aux cheveux bruns et au haori blanc apparaît dans le désert, sans la moindre hésitation. Sōsuke Aizen t'observe avec intérêt. « Remarquable. Tu pourrais continuer à errer dans ce désert… ou retirer ton masque et me servir. En échange, je te donnerai le pouvoir de dépasser tes limites. »", image: ASSETS.images.aizen, caption: "SŌSUKE AIZEN", music: "aizen", effect: "pressure", choices: [
    { label: "Prêter allégeance à Aizen et accepter son offre.", action: aizenPath },
    { label: "Refuser de devenir le serviteur de qui que ce soit.", action: () => ending("Libre, mais seul", "Aizen accepte ton refus sans se mettre en colère. Il se retire, mais n'oublie pas cette créature. Tu poursuis ta route seul, maître de tes décisions, sans savoir ce que tu viens de laisser derrière toi.", ASSETS.images.vastolorde, "hueco") }
  ] });
}
function aizenPath() {
  addItem("mask");
  showScene({ id: "aizen-transformation", kicker: "ALLÉGEANCE", title: "La naissance de son bras droit", text: "Tu inclines la tête et acceptes de servir Aizen. Il te conduit dans un lieu isolé de Las Noches et t'explique que briser ton masque te permettra d'acquérir une forme plus proche de celle d'un Shinigami, sans perdre toute ta puissance. Tu hésites, puis tu acceptes. Une onde spirituelle traverse la salle. Aizen sourit : il vient de trouver une arme exceptionnelle.", image: ASSETS.images.vastocar, caption: "L'ASCENSION DANS LAS NOCHES", music: "aizen", effect: "bigParticles", choices: [
    { label: "Commencer l'entraînement et maîtriser tes pouvoirs.", action: aizenTraining }
  ] });
}
function aizenTraining() {
  addItem("reishi");
  showScene({ id: "aizen-training", kicker: "LAS NOCHES", title: "L'ascension dans Las Noches", text: "Tu apprends à maîtriser le Sonido, le Hierro et le Cero. Aizen ne te révèle pas tous ses plans : il observe ta loyauté et tes réactions. Tu affrontes des Shinigamis envoyés en reconnaissance, protèges les forces d'Aizen et gagnes progressivement sa confiance. Le cristal de Reishi récupéré durant une mission peut stabiliser ton énergie pendant les combats à venir.", image: ASSETS.images.lasNoches, caption: "LAS NOCHES", choices: [
    { label: "Rejoindre Aizen lorsque la guerre contre les Shinigamis commence.", action: aizenWar }
  ] });
}
function aizenWar() {
  showScene({ id: "aizen-war", kicker: "GUERRE", title: "Aux côtés d'Aizen", text: "Aizen lance son offensive. Tu te tiens à ses côtés face aux capitaines du Gotei 13. Tu ne combats plus uniquement pour survivre : tu combats pour le maître que tu as choisi, convaincu que la puissance est le seul moyen de ne plus jamais subir le monde. Tu repousses les Shinigamis et protèges l'avancée d'Aizen. La bataille tourne en sa faveur.", image: ASSETS.images.aizen, caption: "LA GUERRE CONTRE LES SHINIGAMIS", music: "aizen", effect: "shake", choices: [
    { label: "Rester au côté d'Aizen jusqu'à la victoire.", action: () => ending("Le bras droit d'Aizen", "Aizen atteint son objectif et prend le dessus sur ses adversaires. Tu te tiens derrière lui, silencieux, tandis qu'il contemple le résultat de ses plans. « Tu as fait le bon choix », dit-il. Tu es devenu l'un des êtres les plus puissants de Hueco Mundo. Mais une question demeure : es-tu libre grâce à cette puissance, ou simplement l'instrument d'un homme qui sait manipuler les autres ?", ASSETS.images.aizen, "aizen") }
  ] });
}

// --- Route Hōgyoku : fin secrète et trois combats ---
function hogyokuChoice() {
  showScene({ id: "hogyoku-choice", kicker: "ROUTE SECRÈTE", title: "Le pouvoir interdit", text: "Tu possèdes le Hōgyoku. Tu peux tenter de l'utiliser avec une volonté claire, mais la sphère n'obéit pas comme une arme ordinaire. Son énergie commence à répondre à tes désirs les plus profonds.", image: ASSETS.images.hogyoku, caption: "LE HŌGYOKU", choices: [
    { label: "Utiliser le Hōgyoku et tenter de dépasser toutes les limites.", action: secretPower },
    { label: "Le garder et quitter la grotte.", action: desertReturn }
  ] });
}
function secretPower() {
  removeItem("hogyoku");
  showScene({ id: "secret-power", kicker: "FIN ALTERNATIVE", title: "Une puissance sans limite apparente", text: "Tu ne consommes pas simplement le Hōgyoku : tu le laisses répondre à ta volonté. La sphère fusionne avec ton énergie spirituelle. Le monde semble se déformer autour de toi. Tu deviens une menace pour les trois mondes eux-mêmes. Mais trois êtres se dressent sur ta route : Aizen, Yamamoto et Ichibē.", image: ASSETS.images.hogyoku, caption: "LE HŌGYOKU S'ÉVEILLE", effect: "bigParticles", choices: [
    { label: "Affronter Sōsuke Aizen.", action: () => startBoss("aizen") }
  ] });
}
const BOSS_DATA = {
  aizen: { name: "Sōsuke Aizen", image: ASSETS.images.aizen, music: "aizen", intros: [
    ["Tes yeux te montrent une silhouette immobile. Que fais-tu ?", ["Te fier entièrement à ce que tu vois.", "Vérifier l'environnement avec ton énergie spirituelle.", "Attaquer au hasard."] , 1],
    ["Aizen semble te laisser une ouverture.", ["Te précipiter sans réfléchir.", "Lui tourner le dos.", "Tester l'ouverture avec une attaque limitée."] , 2],
    ["Une illusion brouille tes repères.", ["Te fier à un seul sens.", "Reculer et recouper les indices.", "Fermer les yeux et charger droit devant."] , 1],
    ["Aizen prépare une contre-attaque.", ["Continuer ton attaque malgré le danger.", "Gaspiller toute ton énergie en une fois.", "Provoquer une diversion et changer d'angle."] , 2],
    ["Aizen paraît enfin vulnérable.", ["Confirmer sa position avant de frapper.", "Célébrer trop tôt.", "Abandonner le combat."] , 0]
  ]},
  yamamoto: { name: "Genryūsai Yamamoto", image: ASSETS.images.yamamoto, music: "yamamoto", intros: [
    ["La chaleur devient insupportable.", ["Foncer directement dans les flammes.", "Observer le rythme de ses attaques à distance.", "Rester immobile."] , 1],
    ["Yamamoto lève son arme.", ["Esquiver latéralement avec Sonido.", "Bloquer de face avec tes bras.", "Attendre le coup."] , 0],
    ["Le terrain se couvre de chaleur spirituelle.", ["Épuiser ton énergie en attaquant sans pause.", "Te cacher dans la zone la plus chaude.", "Utiliser les piliers et la distance pour limiter l'exposition."] , 2],
    ["Une attaque massive se prépare.", ["Feinter un assaut puis changer de trajectoire.", "L'affronter de plein fouet.", "Abandonner ton arme et rester sur place."] , 0],
    ["Tu aperçois une brève ouverture.", ["Attendre sans bouger.", "Concentrer ton énergie et frapper pendant la récupération.", "Provoquer une explosion à tes pieds."] , 1]
  ]},
  ichibei: { name: "Ichibē Hyōsube", image: ASSETS.images.ichibei, music: "ichibei", intros: [
    ["L'encre noire se répand autour de toi.", ["La toucher sans réfléchir.", "Sauter dans la zone d'encre.", "Garder tes distances et observer ses effets."] , 2],
    ["Ichibē prononce un mot qui semble peser sur ton pouvoir.", ["Interrompre son geste avant la fin de l'incantation.", "Le laisser terminer.", "Crier plus fort que lui."] , 0],
    ["Ton énergie paraît perdre en intensité.", ["Paniquer.", "Te concentrer sur tes capacités fondamentales et tester ce qui fonctionne encore.", "Dépenser toute ton énergie dans une attaque unique."] , 1],
    ["Le pinceau s'abat vers toi.", ["Rester dans sa trajectoire.", "Esquiver puis attaquer pendant son mouvement.", "Tenter de saisir le pinceau à mains nues."] , 1],
    ["Ichibē te demande qui tu étais avant ton réveil.", ["Inventer une identité sans preuve.", "Laisser la question te paralyser.", "Accepter ton absence de souvenirs et agir selon ta volonté présente."] , 2]
  ]}
};
function startBoss(bossKey) {
  state.boss = bossKey; state.bossRound = 0; state.bossWins = 0;
  bossRound();
}
function bossRound() {
  const boss = BOSS_DATA[state.boss];
  const roundIndex = state.bossRound;
  if (roundIndex >= boss.intros.length) { bossDefeated(); return; }
  const [prompt, labels, safeIndex] = boss.intros[roundIndex];
  showScene({ id: `${state.boss}-round-${roundIndex + 1}`, kicker: `COMBAT FINAL · ${roundIndex + 1}/5`, title: `Face à ${boss.name}`, text: `${prompt}<br><br><strong>Choisis avec prudence.</strong> Une seule option te permettra de prendre l'avantage.`, image: boss.image, caption: boss.name.toUpperCase(), music: boss.music, effect: roundIndex === 0 ? "pressure" : null,
    choices: labels.map((label, i) => ({ label, action: () => {
      if (i !== safeIndex) { death(`Vaincu par ${boss.name}`, `Une mauvaise décision suffit. ${boss.name} lit ton mouvement et te porte une attaque décisive. Tu n'as pas réussi à franchir cette épreuve.`, boss.image); return; }
      state.bossRound++;
      state.bossWins++;
      flash();
      if (state.bossRound < boss.intros.length) bossRound(); else bossDefeated();
    }}))
  });
}
function bossDefeated() {
  const defeated = state.boss;
  if (defeated === "aizen") {
    showScene({ id: "aizen-defeated", kicker: "VICTOIRE", title: "Aizen tombe", text: "Tu as déjoué ses illusions et ses manipulations. Aizen s'effondre, vaincu par une volonté qu'il n'avait pas réussi à prévoir. Mais le combat n'a pas fini d'éprouver ton pouvoir.", image: ASSETS.images.aizen, caption: "AIZEN VAINCU", music: "victory", effect: "bigParticles", choices: [{ label: "Affronter Yamamoto.", action: () => startBoss("yamamoto") }] });
  } else if (defeated === "yamamoto") {
    showScene({ id: "yamamoto-defeated", kicker: "VICTOIRE", title: "La flamme s'éteint", text: "Tu as évité la puissance écrasante de Yamamoto et attendu les ouvertures nécessaires. Le capitaine-commandant tombe. Une dernière présence, ancienne et imprévisible, t'attend encore.", image: ASSETS.images.yamamoto, caption: "YAMAMOTO VAINCU", music: "victory", effect: "flash", choices: [{ label: "Affronter Ichibē Hyōsube.", action: () => startBoss("ichibei") }] });
  } else {
    showScene({ id: "ichibei-defeated", kicker: "DERNIÈRE VICTOIRE", title: "Le moine sans nom est vaincu", text: "Tu as résisté aux pouvoirs d'Ichibē et à son contrôle du nom. Les trois adversaires qui pouvaient t'arrêter sont vaincus. Le Hōgyoku pulse une dernière fois. Les trois mondes sont désormais à ta merci, et le Roi des Âmes ne peut plus empêcher ton choix.", image: ASSETS.images.ichibei, caption: "LES TROIS MONDES", music: "victory", effect: "bigParticles", choices: [
      { label: "Fusionner les trois mondes en un seul.", action: () => ending("Un monde fusionné", "Tu détruis les frontières entre les mondes et les fusionnes en une seule réalité. Plus de séparation entre les vivants, les morts et Hueco Mundo. Personne ne sait si cette nouvelle existence apportera la paix ou un chaos sans fin.", ASSETS.images.victory) },
      { label: "Suivre la vision d'Aizen et créer un monde sous ta propre autorité.", action: () => ending("L'ordre selon Aizen", "Tu choisis un monde où les êtres les plus forts prennent leurs responsabilités au sommet. Tu promets de ne jamais être un roi passif, mais le monde entier vit désormais sous ton autorité.", ASSETS.images.aizen, "aizen") },
      { label: "Suivre la vision de Yhwach et abolir la peur de la mort.", action: () => ending("Le monde sans peur", "Tu suis la vision de Yhwach : abolir la frontière entre vie et mort pour que plus personne ne craigne l'inconnu. Le monde change à jamais, au prix de tout ce qu'il était auparavant.", ASSETS.images.yhwach, "yhwach") }
    ] });
  }
}

function restartGame() {
  state.inventory = []; state.flags = {}; state.scene = "intro"; state.dead = false; state.ended = false;
  state.backgroundTrack = ""; state.bossRound = 0; state.boss = ""; state.bossWins = 0; state.mazePath = []; state.caveVisited = false;
  stopAudio(); renderInventory(); setStatus("");
  sceneImage.classList.remove("darken", "pulse", "shake");
  startGame();
}

soundToggle.addEventListener("click", () => setSound(!state.soundEnabled));
restartButton.addEventListener("click", restartGame);
document.addEventListener("DOMContentLoaded", () => {
  renderInventory();
  startGame();
});
