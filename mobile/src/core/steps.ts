// The step-by-step guide, word for word from the web app. English and Banglish share every number.
import { coffeeSource, plan } from "./plan.ts";
import { SWEET, recipe, roast } from "./recipes.ts";
import type { Lang, Pair, Plan, Recipe, RoastId, SceneId, State, Step } from "./types.ts";
import { plural } from "./util.ts";

type Draft = Omit<Step, "a"> & { a?: SceneId }; // the last step gets its scene at the end


// Steps in the chosen language. Numbers and drink names are shared; only the instructions change.
export function buildSteps(S: State, r: Recipe, p: Plan = plan(S, r), lang: Lang = S.lang): Step[] {
  const bn = lang === "bn", L = (en: string, b: string) => bn ? b : en, R = (k: "pulse" | "water" | "heat" | "pull") => roast(S)[k][bn ? 1 : 0];
  const I = S.inv, s: Draft[] = [];
  const src = coffeeSource(S);
  // Frappe coffee gets chilled, so it goes in a metal or glass jug, never the flask that keeps it hot.
  const jug = r.frappe ? L("metal or glass jug","steel ba kacher jug") : I.flask ? L("flask","flask") : L("warm jug with a lid","dhakna-wala gorom jug");
  if (r.instant){
    const wb = p.whipBatches > 1;
    s.push({ a:"spoons", t:L(`Make the coffee cream${wb ? ` (${p.whipBatches} batches)` : ""}`,`Coffee cream banao${wb ? ` (${p.whipBatches} batch)` : ""}`),
      d:L(`${wb ? "For each batch, in" : "In"} the pitcher: **${p.whipPer} tbsp instant coffee**, **${p.whipPer} tbsp sugar** and **${p.whipPer} tbsp hot water**. Equal amounts of each. It grows to about 3 times the size, so don't add more to one batch.`,
          `${wb ? "Proti batch e, p" : "P"}itcher e **${p.whipPer} tbsp instant coffee** + **${p.whipPer} tbsp chini** + **${p.whipPer} tbsp gorom pani** nao. Shob shoman shoman. Foam 3 gun hoy, tai ek batch e beshi dio na.`) });
    s.push({ a:"whip", t:L("Whip it with the frother","Frother diye whip koro"), timer:180,
      d:L(`FAST speed, 2 to 4 minutes. It turns light brown and thick, and won't fall off an upside-down spoon. Take a short break if your hand gets tired.${wb ? " Scoop it into a bowl, then whip the next batch." : ""}`,
          `FAST speed, 2 to 4 min. Rong halka badami hobe, ghono hobe, chamuch ulte dhorle pore jabe na. Hath byatha korle majhe ektu break nao.${wb ? " Ekta bati te tule rakho, tarpor porer batch." : ""}`) });
    s.push({ a:"glass", o:{ n:p.n }, t:L("Fill the glasses","Glass ready koro"),
      d:L(`**${r.ice} ice cubes** and **${p.milkPer} ml cold milk** in each glass. For extra sweetness, stir a little sugar into the milk first.`,
          `Proti glass e **${r.ice} ta borof**, **${p.milkPer} ml thanda dudh**. Mishti beshi chaile dudhe ektu chini aage gholao.`) });
    s.push({ a:"creamtop", o:{ n:p.n }, t:L("Spoon the cream on top","Upore cream dao"),
      d:L("Spoon the whipped coffee over the milk. Stir it in before drinking.","Chamuch diye coffee cream dudher upor rakho. Serve korar shomoy mix kore khabe.") });
    return s as Step[];
  }
  const amt = I.scale ? `${p.grams} g` : L(`about ${p.tbsp} tbsp`, `~${p.tbsp} tbsp`);
  const amtNote = I.scale ? L(`About **${p.tbsp} tbsp**.`, `Mot **~${p.tbsp} tbsp**.`) : L(`That's about **${p.grams} g**.`, `Mot **~${p.grams} g**.`);
  const hot = r.milkMode !== "cold", it = r.italian, fr = r.frappe;
  // Italian Moka starts the pot with cold water, so the kettle only warms the cups.
  const hotWater = it ? p.warmWater : p.brews * S.mokaWater + p.hotWaterTotal + p.warmWater;
  // 1. Kettle first: grinding happens while it heats.
  if (it) s.push({ a:"kettle", t: I.kettle ? L(`Heat ${hotWater} ml water in the kettle to warm the cups`,`Cup gorom korte kettle e ${hotWater} ml pani gorom koro`) : L(`Heat ${hotWater} ml water in a pot to warm the cups`,`Cup gorom korte patil e ${hotWater} ml pani gorom koro`),
    d:L("Start this first, then grind while it heats. In the Italian tradition the moka base gets **fresh cold water**, not hot: this water is only to warm the cups. Small cups lose heat fast, and moka coffee is drunk in a few sips.",
        "Eta age shuru koro, gorom hote hote grind koro. Italian niyome moka bottom e **taza thanda pani** dey, gorom na: ei pani shudhu cup gorom korar jonno. Choto cup taratari thanda hoye jay, ar moka coffee koyek chumuk e khawa hoy.") });
  else s.push({ a:"kettle", t: I.kettle ? L(`Heat ${hotWater} ml water in the kettle`,`Kettle e ${hotWater} ml pani gorom koro`) : L(`Heat ${hotWater} ml water in a pot`,`Patil e ${hotWater} ml pani gorom koro`),
    d:L(`Start this first, then grind while it heats. ${R("water")} Starting the moka pot with hot water means it spends less time on the stove, so the coffee doesn't burn or turn bitter.${hot ? " This includes about **100 ml per cup** to warm the cups." : ""}`,
        `Eta age shuru koro, gorom hote hote grind koro. ${R("water")} Moka te gorom pani dile coffee pora/tita hoy na, karon pot chula te kom shomoy thake.${hot ? " Er moddhe **proti cup e ~100 ml** cup gorom korar jonno." : ""}`) });
  // 2. Grind (in batches the blade grinder can handle) or measure.
  const gb = p.grindBatches > 1;
  if (src === "beans" && S.grinderType === "manual"){
    const adj = ({ light:[" Light roast: 1-2 clicks finer."," Light roast: 1-2 click mihi."], dark:[" Dark roast: 1-2 clicks coarser."," Dark roast: 1-2 click mota."] } as Partial<Record<RoastId, Pair>>)[S.roast];
    s.push({ a:"crank", t:L(`Grind ${amt} of beans`,`${amt} beans grind koro`),
      d:L(`${amtNote}${gb ? ` Grind it **in ${p.grindBatches} batches**: the hopper holds about 30 g.` : ""} Set the grinder a little finer than the middle: **like table salt**.${adj ? adj[0] : ""} Turn at a steady pace, about **1 minute per 10 g**. Powder-fine makes moka coffee bitter and can clog the filter.`,
          `${amtNote}${gb ? ` **${p.grindBatches} bhage** grind koro: hopper e ~30 g dhore.` : ""} Majhamajhir cheye ektu mihi set koro: **table salt er moto**.${adj ? adj[1] : ""} Shoman gotite ghurao, **10 g e ~1 min**. Powder er moto mihi hole moka te tita hobe ar chhakni bondho hoye jabe.`) });
  } else if (src === "beans"){
    s.push({ a:"grind", t:L(`Grind ${amt} of beans`,`${amt} beans grind koro`),
      d:L(`${amtNote}${gb ? ` Grind it **in ${p.grindBatches} batches**: the grinder takes 30 g at most.` : ""} ${roast(S).lbl} roast: short 3-4 second pulses, ${R("pulse")} Shake the grinder between pulses. Aim for the texture of **table salt**. Powder-fine makes moka coffee bitter and can clog the filter.`,
          `${amtNote}${gb ? ` **${p.grindBatches} bhage** grind koro: grinder e ekbare 30 g er beshi na.` : ""} ${roast(S).lbl} roast: 3-4 second er pulse, ${R("pulse")} Majhe majhe grinder jhakao. Target: **table salt er moto** mihi. Powder er moto mihi hole moka te tita hobe ar chhakni bondho hoye jabe.`) });
  } else {
    s.push({ a:"measure", t:L(`Measure ${amt} of ground coffee`,`${amt} guro coffee mepe nao`),
      d:L(`${amtNote} Pre-ground coffee loses flavour fast. Keep the packet sealed tight.`,
          `${amtNote} Pre-ground coffee taratari flavor haray. Packet bhalo kore bondho rakho.`) });
  }
  // 3. Brew.
  const multi = p.brews > 1 ? ` (1/${p.brews})` : "";
  if (it) s.push({ a:"water", o:{ cold:true }, t:L(`Pour cold water into the moka base${multi}`,`Moka bottom e thanda pani dhalo${multi}`),
    d:L(`Fresh, cold water, **just below the safety valve** (about ${S.mokaWater} ml). Never cover the valve. Starting cold on low heat is slower, but Italians swear it gives a rounder, sweeter cup. Pour a little hot water into the cups to warm them.`,
        `Taza thanda pani, **safety valve er thik niche** porjonto (~${S.mokaWater} ml). Valve dubbe na. Thanda pani ar kom anche shomoy beshi lage, kintu Italian ra bole coffee aro mishti ar narom hoy. Cup e ektu gorom pani dhele gorom kore nao.`) });
  else s.push({ a:"water", t:L(`Pour hot water into the moka base${multi}`,`Moka bottom e gorom pani dhalo${multi}`),
    d:L(`Fill to **just below the safety valve** (about ${S.mokaWater} ml). Never cover the valve. The base is hot: hold it with a cloth.${hot ? ` Pour a little hot water into the cups${p.brews > 1 || I.flask ? ` and the ${jug}` : ""} to warm them.` : ""}`,
        `**Safety valve er thik niche** porjonto (~${S.mokaWater} ml). Valve dubbe na. Bottom gorom, kapor diye dhoro.${hot ? ` Cup${p.brews > 1 || I.flask ? ` ar ${jug}` : ""} e ektu gorom pani dhele gorom kore nao.` : ""}`) });
  s.push({ a:"basket", t: I.scale ? L(`Put ${S.mokaCoffee} g coffee in the basket`,`Basket e ${S.mokaCoffee} g coffee dao`) : L("Fill the basket with coffee","Basket e coffee bhoro"),
    d:L("Fill it level. **Do NOT press it down.** Wipe any grounds off the rim, or it will leak.",
        "Bhore level koro, **chap dio NA** (tamp korbe na). Rim er guro mucche felo, na hole leak korbe.") });
  if (p.creminaTsp) s.push({ a:"sugar", t:L("Put the sugar in a small cup","Choto cup e chini nao"),
    d:L(`**${p.sugarTsp} tsp sugar** in a small cup or jug. This becomes the cremina: the first coffee whipped with sugar into a pale, sweet cream.`,
        `Choto cup ba jug e **${p.sugarTsp} tsp chini**. Etai cremina hobe: prothom coffee ar chini phetiye halka rong er mishti cream.`) });
  const heat = it ? L("low","kom") : R("heat");
  s.push({ a:"heat", o:{ low:it }, t:L(`Screw it together, put it on ${heat} heat`,`Pot jora lagao, ${heat} anche bosao`),
    d:L("Hold the base with a cloth and screw it on tight. Leave the lid open so you can watch.",
        "Kapor diye dhore shokto kore pyach dao. Dhakna khola rakho jate dekhte paro.") });
  const once = p.brews > 1 ? L(" (first brew only)"," (shudhu prothom brew e)") : "";
  if (p.creminaTsp) s.push({ a:"brew", o:{ low:true }, t:L("Watch the coffee come out","Coffee ber hote dekho"), timer:300,
    d:L(`**Stay with the pot: never leave it unattended.** On low heat the first coffee takes about 5 minutes. When the first dark drops appear, pour the first **${p.creminaTsp} tsp** into the sugar cup${once} and put the pot straight back on the heat. As soon as it turns pale or starts gurgling, **take it off the heat right away**.`,
        `**Pot er pashe thako, kokhono rekhe chole jabe na.** Kom anche prothom coffee ashte ~5 min lage. Prothom kalo fota gulo ashle, prothom **${p.creminaTsp} tsp** chinir cup e dhalo${once}, ar pot shathe shathe abar chula te bosao. Rong halka hole ba gurgle shuru holei **SHATHE SHATHE namao**.`) });
  else s.push({ a:"brew", o:{ low:it }, t:L("Watch the coffee come out","Coffee ber hote dekho"), timer:300,
    d:L(`**Stay with the pot: never leave it unattended.** It should flow slowly, like honey. As soon as it turns pale yellow or starts gurgling, **take it off the heat right away**. The last bit is bitter. ${R("pull")}`,
        `**Pot er pashe thako, kokhono rekhe chole jabe na.** Modhu er moto dhire dhara ashbe. Jokhon rong halka holud hoye jabe ba gurgle shobdo shuru hobe, **SHATHE SHATHE namao**. Shesh er pani ta tita. ${R("pull")}`) });
  s.push({ a:"cool", t:L("Cool the base under cold water","Bottom thanda panir niche 5 sec"), d: it && p.brews === 1
    ? L("**5 seconds.** This stops the brewing. Then stir the coffee in the top with a teaspoon: the first coffee out is strong and the last is light, so mix them.",
        "Extraction bondho hoye jay. Tarpor uporer kamrar coffee chamuch diye nara dao: prothom coffee kora, shesher ta halka, tai mishiye nao.")
    : L(`**5 seconds.** This stops the brewing so it doesn't turn bitter. Pour the coffee into a ${jug} and stir.`,
        `Extraction bondho hoye jay, tita bhab ashe na. Coffee ${jug} e dhele nara dao.`) });
  if (p.creminaTsp) s.push({ a:"cremina", t:L("Whip the cremina","Cremina phetao"), timer:60,
    d:L("Beat the sugar and coffee hard with a teaspoon for about 1 minute, until it turns pale, thick and creamy, like soft caramel. Too runny? Whip longer. Too stiff? Add a few more drops of coffee.",
        "Chamuch diye chini ar coffee jore jore ~1 min phetao, jotokkhon na halka rong, ghono ar creamy hoy (naram caramel er moto). Patla hole aro phetao. Beshi ghono hole aro koyek fota coffee dao.") });
  if (p.brews > 1){
    const k = p.brews - 1;
    s.push({ a:"again", o:{ n:k }, t:L(`Brew ${plural(k, "more time", "more times")}`,`Aro ${k} bar brew koro`),
      d:L(`Cool the pot, throw out the old grounds and rinse it, then go back to "Pour ${it ? "cold" : "hot"} water into the moka base". Keep the earlier coffee covered in the ${jug}.`,
          `Pot thanda koro, puraton guro fele dhuye nao, abar "Moka bottom e ${it ? "thanda" : "gorom"} pani" step theke. Ager coffee ${jug} e dhaka diye rakho.`) });
  }
  // Frappes: sweeten while hot, chill, then blend. Hot coffee would melt the ice into a watery drink.
  if (fr){
    const su = p.sugarTsp ? L(`Stir **${p.sugarTsp} tsp sugar** into the hot coffee first: it won't dissolve once cold. `, `Gorom coffee te **${p.sugarTsp} tsp chini** AGE gholao: thanda hole mishe na. `) : "";
    const ch = fr === "darkchoc" ? L(`${su ? "Then stir in" : "Stir"} **${p.cocoaTbsp} tbsp cocoa**${su ? "" : " into the hot coffee"}, until smooth with no lumps.${su ? "" : " Using unsweetened cocoa? Add at least **1 tsp sugar** per drink now, while it's hot, or it tastes harsh."} Have a bar of dark chocolate? Melt **20 g per drink** into the hot coffee as well, for a deeper flavour. `,
                                    `${su ? "Tarpor " : "Gorom coffee te "}**${p.cocoaTbsp} tbsp cocoa** gholao, dola thakbe na.${su ? "" : " Unsweetened cocoa hole ekhoni, gorom thakte, proti drink e kom koreo **1 chamuch chini** dao, na hole kora lagbe."} Dark chocolate bar thakle **proti drink e 20 g** gorom coffee te gholiye nao, swad aro gobhir hobe. `) : "";
    s.push({ a:"chill", t:L("Sweeten and chill the coffee","Coffee mishti kore thanda koro"), timer:600,
      d:L(`${su}${ch}Stand the jug in a bowl of ice water, stirring now and then, **about 10 minutes**, until it's cold to the touch. Hot coffee melts the ice and makes the frappe watery. Short on time? Brew it earlier and keep it in the fridge.`,
          `${su}${ch}Jug ta borof-panir bowl e boshao, majhe majhe nara dao, **~10 min**, thanda na howa porjonto. Gorom coffee borof golie frappe patla kore dey. Shomoy kom? Age brew kore fridge e rakho.`) });
    const bb = p.blendBatches > 1 ? L(` (${p.blendBatches} batches, up to 3 drinks each)`, ` (${p.blendBatches} batch, proti batch e 3 drink porjonto)`) : "";
    const fl = fr === "butterscotch" ? L(", **2 tbsp butterscotch sauce**", ", **2 tbsp butterscotch sauce**")
             : fr === "cookies" ? L(`, **3 cookies** broken in half${I.vanilla ? " and **½ tsp vanilla**" : ""}`, `, **3 ta cookie** dui bhag kore${I.vanilla ? ", **½ tsp vanilla**" : ""}`) : "";
    s.push({ a:"blend", t:L(`Blend${bb}`,`Blend koro${bb}`), timer:45,
      d:L(`For each drink, into the blender: **${p.coffeePer} ml cold coffee**, **${p.milkPer} ml cold milk**${fl}, then **${r.ice} ice cubes** on top. Start on low for a few seconds, then high for **30-45 seconds**, until smooth with no crunchy ice. Don't over-blend: it melts. Too thin? Add 2-3 more ice cubes and blend for 10 seconds.`,
          `Proti drink er jonno blender e: **${p.coffeePer} ml thanda coffee**, **${p.milkPer} ml thanda dudh**${fl}, tarpor upore **${r.ice} ta borof**. Prothome low speed e koyek second, tarpor high e **30-45 sec**, jotokkhon na smooth hoy ar borof er tukro na thake. Beshi chalabe na: gole jabe. Patla hole aro 2-3 ta borof diye 10 sec chalao.`) });
  }
  // 4. Milk last, so it's hot when it meets the coffee. The coffee holds its heat in the jug.
  if ((r.milkMode === "hot" || r.milkMode === "boil") && p.milkTotal){
    const th = I.thermo && r.milkMode === "hot" ? L(" Use the thermometer and stop at **65°C**."," Thermometer diye **65°C** e thamao.") : "";
    s.push({ a:"milk", t:L(`Heat all the milk: ${p.milkTotal} ml`,`Ekshathe dudh gorom koro: ${p.milkTotal} ml`), d: r.milkMode === "boil"
      ? L("Now, while the coffee waits covered. Bring the milk to a boil once, then turn the heat down. You can add the sugar to the milk now.","Ekhon, coffee dhaka thakuk. Deshi style: dudh ekbar fotiye nao, tarpor anch komao. Chini ekhoni dudhe dite paro.")
      : L(`Now, while the coffee waits covered. Steaming, with small bubbles at the edge, but **NOT boiling** (about 65°C). Too hot and it won't foam, and it loses its sweetness.${th}`,
          `Ekhon, coffee dhaka thakuk. Dhoa uthbe, kinar e choto bubble, kintu **futbe NA** (~65°C). Beshi gorom hole foam hoy na ar dudher mishti bhab chole jay.${th}`) });
  }
  if (r.froth !== "none" && p.milkTotal){
    const bt = p.frothBatches > 1 ? L(` (${p.frothBatches} batches, max ${p.frothCap} ml each)`,` (${p.frothBatches} batch, proti batch e max ${p.frothCap} ml)`) : "";
    s.push(r.froth === "thick"
      ? { a:"froth", o:{ thick:true }, t:L(`Froth the milk${bt}`,`Dudh froth koro${bt}`), timer:30,
          d:L(`Hot milk in the pitcher, **up to the ${p.thickMark} ml mark** (no more). Frother on **FAST** (double-click the button to change speed). Hold it near the top of the milk for 15-20 seconds to pull in air, then lower it for 10 seconds. The foam will double. Tap the pitcher on the counter 2-3 times to pop big bubbles.`,
              `Pitcher e gorom dudh, **${p.thickMark} ml dag porjonto** (er beshi na). Frother **FAST** speed e (button double-click kore speed bodlao). Dudher uporer dike rekhe 15-20 sec chalao (bataash dhuke foam hobe), tarpor niche namiye 10 sec. Foam double hobe. Table e 2-3 bar thuk thuk kore boro bubble bhango.`) }
      : { a:"froth", t:L(`Froth the milk${bt}`,`Dudh froth koro${bt}`), timer:15,
          d:L(`Milk in the pitcher, **between the ${p.thickMark} ml and ${p.lightMark} ml marks**. Frother on **MEDIUM**, fully under the surface, 10-15 seconds. You want silky, tiny bubbles, not stiff foam. Swirl the pitcher to mix.`,
              `Pitcher e **${p.thickMark} ml ar ${p.lightMark} ml dag er majhamajhi** porjonto dudh. Frother **MEDIUM** speed, puro niche dubiye 10-15 sec. Amra silky, choto bubble er foam chai, ghono na. Pitcher ghuriye mix koro.`) });
  }
  const sw = SWEET[S.sweet];
  const sugarLine = sw ? L(` Stir **${plural(sw, "teaspoon", "teaspoons")} of sugar** into each cup while the coffee is hot.`,` Proti cup e **${sw} chamuch chini**, coffee gorom thaktei gholao.`) : "";
  const van = I.vanilla ? L(" For a vanilla flavour, stir **½ tsp vanilla** into the coffee first."," Vanilla chaile coffee te **½ tsp vanilla** aage mishao.") : "";
  switch (r.id){
    case "italian": s.push(p.creminaTsp
      ? { t:L("Serve with the cremina","Cremina diye serve koro"),
          d:L(`Pour **${p.coffeePer} ml** into each small cup, then add a spoon of cremina on top. It floats like a golden crema. Stir once and drink it in a few sips.`,
              `Proti choto cup e **${p.coffeePer} ml** dhalo, upore ek chamuch cremina. Shonali crema r moto bheshe thakbe. Ekbar nara diye koyek chumuk e kheye felo.`) }
      : { t:L("Serve","Serve koro"),
          d:L(`Pour **${p.coffeePer} ml** into each small cup. In Italy it's drunk black, in a few sips, often with a glass of water on the side.`,
              `Proti choto cup e **${p.coffeePer} ml** dhalo. Italy te kalo coffee koyek chumuk e khay, pashe ek glass pani.`) }); break;
    case "fbutterscotch": case "fdarkchoc": case "fcookies": {
      const top = { butterscotch:L(" Drizzle **1 tsp butterscotch sauce** over the top."," Upore **1 tsp butterscotch sauce** chhitao."),
                    cookies:L(" Crush the last cookie for each glass and sprinkle it on top."," Proti glass er baki cookie ta guro kore upore chhitao."),
                    darkchoc:L(" Dust with cocoa, or grate a little dark chocolate on top."," Upore cocoa chhitao, ba ektu dark chocolate kuchie dao.") }[fr!];
      s.push({ t:L("Pour into glasses and top","Glass e dhele topping dao"),
        d:L(`Pour into tall glasses.${I.cream ? " Add a swirl of whipped cream." : ""}${top} Serve with a wide straw and drink it straight away.`,
            `Lomba glass e dhalo.${I.cream ? " Upore ektu whipped cream dao." : ""}${top} Mota straw diye, shathe shathe khao.`) }); break; }
    case "moka": s.push({ t:L(`Serve ${p.coffeePer} ml per cup`,`Proti cup e ${p.coffeePer} ml serve koro`), d:L(`Pour into small cups.${sugarLine}`,`Choto cup e dhalo.${sugarLine}`) }); break;
    case "americano": s.push({ t:L("Serve","Serve koro"),
      d:L(`Pour **${p.waterPer} ml hot water** into each cup first, then **${p.coffeePer} ml coffee**.${sugarLine}`,`Cup e age **${p.waterPer} ml gorom pani**, tarpor **${p.coffeePer} ml coffee**.${sugarLine}`) }); break;
    case "cappuccino": { const top = I.cinnamon ? L("Dust with cinnamon or cocoa.","Upore dalchini ba cocoa chhitao.") : L("Dust with cocoa if you like.","Upore cocoa chhitate paro.");
      s.push({ t:L("Put it together","Assemble koro"),
      d:L(`**${p.coffeePer} ml coffee** in each cup.${sugarLine} Hold back the foam with a spoon and pour the milk, then spoon the foam on top. ${top}`,
          `Cup e **${p.coffeePer} ml coffee**.${sugarLine} Chamuch diye foam atkiye dudh dhalo, sheshe foam upore tule dao. ${top}`) }); break; }
    case "latte":
    case "flatwhite": s.push({ t:L("Put it together","Assemble koro"),
      d:L(`**${p.coffeePer} ml coffee** in each cup.${sugarLine}${van} Then pour **${p.milkPer} ml frothed milk** slowly into the middle.`,
          `Cup e **${p.coffeePer} ml coffee**.${sugarLine}${van} Tarpor **${p.milkPer} ml froth kora dudh** dhire dhire, majhkhane theke dhalo.`) }); break;
    case "mocha": s.push({ t:L("Chocolate paste, then put it together","Chocolate paste + assemble"),
      d:L(`In each cup, mix **${r.cocoa} tbsp cocoa**, the sugar and 2 spoons of hot coffee into a smooth paste (no lumps). Then add the rest of the coffee, then **${p.milkPer} ml milk**.`,
          `Proti cup e **${r.cocoa} tbsp cocoa** + chini + 2 chamuch gorom coffee mishiye paste banao (dola thakbe na). Tarpor baki coffee, tarpor **${p.milkPer} ml dudh**.`) }); break;
    case "doodh": s.push({ t:L("Mix and serve","Mix kore serve koro"),
      d:L(`Pour the coffee into the hot milk: **${p.coffeePer} ml coffee** and **${p.milkPer} ml milk** per cup.${sugarLine}${I.condensed ? " A spoon of condensed milk makes it extra creamy." : ""} A little foam on top.`,
          `Gorom dudhe coffee dhalo: proti cup e **${p.coffeePer} ml coffee**, **${p.milkPer} ml dudh**.${sugarLine}${I.condensed ? " Condensed milk 1 chamuch dile aro creamy hobe." : ""} Upore halka foam.`) }); break;
    case "icedlatte":
    case "icedmocha": s.push({ t:L("Build it in the glass","Glass e assemble koro"),
      d:L(`${r.cocoa ? "Stir the cocoa and sugar into the hot coffee. " : (sw ? "Stir the sugar into the hot coffee FIRST, it won't dissolve in cold. " : "")}${van ? van.trim() + " " : ""}**${r.ice} ice cubes** in each glass, **${p.coffeePer} ml coffee**, then **${p.milkPer} ml cold milk**. Let the coffee cool a bit first so the ice melts less.`,
          `${r.cocoa ? "Gorom coffee te cocoa ar chini gholao. " : (sw ? "Chini gorom coffee te AGE gholao, thanda te mishe na. " : "")}${van ? van.trim() + " " : ""}Glass e **${r.ice} ta borof**, **${p.coffeePer} ml coffee**, tarpor **${p.milkPer} ml thanda dudh**. Coffee ektu thanda kore nile borof kom gole.`) }); break;
  }
  if (r.cocoa && !sw && !fr) s[s.length - 1].d += L(" Using unsweetened cocoa? Add at least **1 tsp sugar** per cup, or it tastes harsh.", " Unsweetened cocoa hole proti cup e kom koreo **1 chamuch chini** dao, na hole kora lagbe.");
  const fin = s[s.length - 1];
  fin.a = "serve"; // the last step always shows the finished drink
  if (r.milkMode !== "cold") fin.d = L("Tip the warming water out of the cups first. ", "Age cup er gorom pani fele dao. ") + fin.d;
  if (p.leftover > p.yieldPerBrew * 0.5) fin.d += L(` You'll have about **${p.leftover} ml** extra coffee: keep it in the fridge (up to 2 days) for an iced latte.`,
                                                  ` Prai **${p.leftover} ml** coffee beshi thakbe: fridge e rakho (2 din porjonto), iced latte banate parbe.`);
  s.forEach(x => { x.t = x.t.trim(); x.d = x.d.replace(/\s+$/, "").replace(/\s{2,}/g, " "); });
  return s as Step[];
}

/** Keeps the saved step inside the picked drink's steps (the kitchen may have changed since). */
export function clampStep(S: State): State {
  const step = Math.min(Math.max(0, S.step), buildSteps(S, recipe(S)).length - 1);
  return step === S.step ? S : { ...S, step };
}
/** What the step screen needs for the picked drink, in the S.lang language. Always has a valid step. */
export function cookView(S: State): { recipe: Recipe; steps: Step[]; index: number; step: Step; last: boolean } {
  const r = recipe(S), steps = buildSteps(S, r), index = Math.min(Math.max(0, S.step), steps.length - 1);
  return { recipe: r, steps, index, step: steps[index], last: index === steps.length - 1 };
}
