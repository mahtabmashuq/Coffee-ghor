// Written by scripts/art.mjs from the files in assets/art. Do not edit it: run the script again.
import type { LookId } from "./looks";

export type ArtName =
  | "home-moka"
  | "home-italian"
  | "home-americano"
  | "home-cappuccino"
  | "home-latte"
  | "home-flatwhite"
  | "home-mocha"
  | "home-doodh"
  | "home-icedlatte"
  | "home-icedmocha"
  | "home-dalgona"
  | "home-fbutterscotch"
  | "home-fdarkchoc"
  | "home-fcookies"
  | "recipe-moka"
  | "recipe-italian"
  | "recipe-americano"
  | "recipe-cappuccino"
  | "recipe-latte"
  | "recipe-flatwhite"
  | "recipe-mocha"
  | "recipe-doodh"
  | "recipe-icedlatte"
  | "recipe-icedmocha"
  | "recipe-dalgona"
  | "recipe-fbutterscotch"
  | "recipe-fdarkchoc"
  | "recipe-fcookies"
  | "cup-moka"
  | "cup-italian"
  | "cup-americano"
  | "cup-cappuccino"
  | "cup-latte"
  | "cup-flatwhite"
  | "cup-mocha"
  | "cup-doodh"
  | "cup-icedlatte"
  | "cup-icedmocha"
  | "cup-dalgona"
  | "cup-fbutterscotch"
  | "cup-fdarkchoc"
  | "cup-fcookies"
  | "finish-foam"
  | "finish-crema"
  | "finish-iced"
  | "finish-frappe"
  | "finish-whipped"
  | "finish-darkchoc"
  | "finish-cookies"
  | "scene-kettle"
  | "scene-crank"
  | "scene-grind"
  | "scene-measure"
  | "scene-water"
  | "scene-water-cold"
  | "scene-basket"
  | "scene-sugar"
  | "scene-heat"
  | "scene-brew"
  | "scene-cool"
  | "scene-cremina"
  | "scene-again"
  | "scene-chill"
  | "scene-blend"
  | "scene-milk"
  | "scene-froth"
  | "scene-spoons"
  | "scene-whip"
  | "scene-glass"
  | "scene-creamtop"
  | "scene-brew-end"
  | "scene-whip-end"
  | "scene-cremina-end"
  | "scene-chill-end"
  | "scene-blend-end"
  | "scene-froth-end"
  | "ing-beans"
  | "ing-ground"
  | "ing-instant"
  | "ing-milk"
  | "ing-sugar"
  | "ing-cocoa"
  | "ing-ice"
  | "ing-condensed"
  | "ing-cinnamon"
  | "ing-vanilla"
  | "ing-butterscotch"
  | "ing-cookies"
  | "ing-cream"
  | "ing-kettle"
  | "ing-scale"
  | "ing-thermo"
  | "ing-flask"
  | "ing-blender"
  | "pantry"
  | "learn"
  | "level"
  | "badge-first"
  | "badge-regular"
  | "badge-explorer"
  | "badge-menu"
  | "badge-milk"
  | "badge-perfect"
  | "badge-crowd"
  | "badge-streak"
  | "badge-chef"
  | "badge-safety"
  | "badge-scholar"
  | "size-table"
  | "size-pot"
  | "size-jug"
  | "size-cup";
export type LookArt = {
  /** Missing names have neither a picture nor a neighbour to borrow from. */
  pictures: Partial<Record<ArtName, number>>;
  /** In points, for the pictures that do not have the size of their kind. */
  sizes: Partial<Record<ArtName, [w: number, h: number]>>;
  /** What must stay in view when a picture is cropped, 0 to 1 from the left and the top. */
  focus: Partial<Record<ArtName, [x: number, y: number]>>;
  /** Where the coffee is in the brew scene, in its 390 by 430 points. */
  brew: { x: number; y: number; w: number; h: number } | null;
  /** The coffee rising, from empty to full. */
  levels: number[];
};

const studio = {
  "badge-chef": require("../../assets/art/studio/badge-chef.webp") as number,
  "badge-crowd": require("../../assets/art/studio/badge-crowd.webp") as number,
  "badge-explorer": require("../../assets/art/studio/badge-explorer.webp") as number,
  "badge-first": require("../../assets/art/studio/badge-first.webp") as number,
  "badge-menu": require("../../assets/art/studio/badge-menu.webp") as number,
  "badge-milk": require("../../assets/art/studio/badge-milk.webp") as number,
  "badge-perfect": require("../../assets/art/studio/badge-perfect.webp") as number,
  "badge-regular": require("../../assets/art/studio/badge-regular.webp") as number,
  "badge-safety": require("../../assets/art/studio/badge-safety.webp") as number,
  "badge-scholar": require("../../assets/art/studio/badge-scholar.webp") as number,
  "badge-streak": require("../../assets/art/studio/badge-streak.webp") as number,
  "brew-00": require("../../assets/art/studio/brew-00.webp") as number,
  "brew-01": require("../../assets/art/studio/brew-01.webp") as number,
  "brew-02": require("../../assets/art/studio/brew-02.webp") as number,
  "brew-03": require("../../assets/art/studio/brew-03.webp") as number,
  "brew-04": require("../../assets/art/studio/brew-04.webp") as number,
  "brew-05": require("../../assets/art/studio/brew-05.webp") as number,
  "brew-06": require("../../assets/art/studio/brew-06.webp") as number,
  "brew-07": require("../../assets/art/studio/brew-07.webp") as number,
  "brew-08": require("../../assets/art/studio/brew-08.webp") as number,
  "brew-09": require("../../assets/art/studio/brew-09.webp") as number,
  "brew-10": require("../../assets/art/studio/brew-10.webp") as number,
  "brew-11": require("../../assets/art/studio/brew-11.webp") as number,
  "brew-12": require("../../assets/art/studio/brew-12.webp") as number,
  "brew-13": require("../../assets/art/studio/brew-13.webp") as number,
  "brew-14": require("../../assets/art/studio/brew-14.webp") as number,
  "brew-15": require("../../assets/art/studio/brew-15.webp") as number,
  "brew-16": require("../../assets/art/studio/brew-16.webp") as number,
  "brew-17": require("../../assets/art/studio/brew-17.webp") as number,
  "brew-18": require("../../assets/art/studio/brew-18.webp") as number,
  "brew-19": require("../../assets/art/studio/brew-19.webp") as number,
  "brew-20": require("../../assets/art/studio/brew-20.webp") as number,
  "brew-21": require("../../assets/art/studio/brew-21.webp") as number,
  "brew-22": require("../../assets/art/studio/brew-22.webp") as number,
  "brew-23": require("../../assets/art/studio/brew-23.webp") as number,
  "cup-americano": require("../../assets/art/studio/cup-americano.webp") as number,
  "cup-cappuccino": require("../../assets/art/studio/cup-cappuccino.webp") as number,
  "cup-dalgona": require("../../assets/art/studio/cup-dalgona.webp") as number,
  "cup-doodh": require("../../assets/art/studio/cup-doodh.webp") as number,
  "cup-fbutterscotch": require("../../assets/art/studio/cup-fbutterscotch.webp") as number,
  "cup-fcookies": require("../../assets/art/studio/cup-fcookies.webp") as number,
  "cup-fdarkchoc": require("../../assets/art/studio/cup-fdarkchoc.webp") as number,
  "cup-flatwhite": require("../../assets/art/studio/cup-flatwhite.webp") as number,
  "cup-icedlatte": require("../../assets/art/studio/cup-icedlatte.webp") as number,
  "cup-icedmocha": require("../../assets/art/studio/cup-icedmocha.webp") as number,
  "cup-italian": require("../../assets/art/studio/cup-italian.webp") as number,
  "cup-latte": require("../../assets/art/studio/cup-latte.webp") as number,
  "cup-mocha": require("../../assets/art/studio/cup-mocha.webp") as number,
  "cup-moka": require("../../assets/art/studio/cup-moka.webp") as number,
  "finish-cookies": require("../../assets/art/studio/finish-cookies.webp") as number,
  "finish-crema": require("../../assets/art/studio/finish-crema.webp") as number,
  "finish-darkchoc": require("../../assets/art/studio/finish-darkchoc.webp") as number,
  "finish-foam": require("../../assets/art/studio/finish-foam.webp") as number,
  "finish-frappe": require("../../assets/art/studio/finish-frappe.webp") as number,
  "finish-iced": require("../../assets/art/studio/finish-iced.webp") as number,
  "finish-whipped": require("../../assets/art/studio/finish-whipped.webp") as number,
  "home-americano": require("../../assets/art/studio/home-americano.webp") as number,
  "home-cappuccino": require("../../assets/art/studio/home-cappuccino.webp") as number,
  "home-dalgona": require("../../assets/art/studio/home-dalgona.webp") as number,
  "home-doodh": require("../../assets/art/studio/home-doodh.webp") as number,
  "home-fbutterscotch": require("../../assets/art/studio/home-fbutterscotch.webp") as number,
  "home-fcookies": require("../../assets/art/studio/home-fcookies.webp") as number,
  "home-fdarkchoc": require("../../assets/art/studio/home-fdarkchoc.webp") as number,
  "home-flatwhite": require("../../assets/art/studio/home-flatwhite.webp") as number,
  "home-icedlatte": require("../../assets/art/studio/home-icedlatte.webp") as number,
  "home-icedmocha": require("../../assets/art/studio/home-icedmocha.webp") as number,
  "home-italian": require("../../assets/art/studio/home-italian.webp") as number,
  "home-latte": require("../../assets/art/studio/home-latte.webp") as number,
  "home-mocha": require("../../assets/art/studio/home-mocha.webp") as number,
  "home-moka": require("../../assets/art/studio/home-moka.webp") as number,
  "ing-beans": require("../../assets/art/studio/ing-beans.webp") as number,
  "ing-blender": require("../../assets/art/studio/ing-blender.webp") as number,
  "ing-butterscotch": require("../../assets/art/studio/ing-butterscotch.webp") as number,
  "ing-cinnamon": require("../../assets/art/studio/ing-cinnamon.webp") as number,
  "ing-cocoa": require("../../assets/art/studio/ing-cocoa.webp") as number,
  "ing-condensed": require("../../assets/art/studio/ing-condensed.webp") as number,
  "ing-cookies": require("../../assets/art/studio/ing-cookies.webp") as number,
  "ing-cream": require("../../assets/art/studio/ing-cream.webp") as number,
  "ing-flask": require("../../assets/art/studio/ing-flask.webp") as number,
  "ing-ground": require("../../assets/art/studio/ing-ground.webp") as number,
  "ing-ice": require("../../assets/art/studio/ing-ice.webp") as number,
  "ing-instant": require("../../assets/art/studio/ing-instant.webp") as number,
  "ing-kettle": require("../../assets/art/studio/ing-kettle.webp") as number,
  "ing-milk": require("../../assets/art/studio/ing-milk.webp") as number,
  "ing-scale": require("../../assets/art/studio/ing-scale.webp") as number,
  "ing-sugar": require("../../assets/art/studio/ing-sugar.webp") as number,
  "ing-thermo": require("../../assets/art/studio/ing-thermo.webp") as number,
  "ing-vanilla": require("../../assets/art/studio/ing-vanilla.webp") as number,
  "learn": require("../../assets/art/studio/learn.webp") as number,
  "level": require("../../assets/art/studio/level.webp") as number,
  "pantry": require("../../assets/art/studio/pantry.webp") as number,
  "recipe-americano": require("../../assets/art/studio/recipe-americano.webp") as number,
  "recipe-cappuccino": require("../../assets/art/studio/recipe-cappuccino.webp") as number,
  "recipe-dalgona": require("../../assets/art/studio/recipe-dalgona.webp") as number,
  "recipe-doodh": require("../../assets/art/studio/recipe-doodh.webp") as number,
  "recipe-fbutterscotch": require("../../assets/art/studio/recipe-fbutterscotch.webp") as number,
  "recipe-fcookies": require("../../assets/art/studio/recipe-fcookies.webp") as number,
  "recipe-fdarkchoc": require("../../assets/art/studio/recipe-fdarkchoc.webp") as number,
  "recipe-flatwhite": require("../../assets/art/studio/recipe-flatwhite.webp") as number,
  "recipe-icedlatte": require("../../assets/art/studio/recipe-icedlatte.webp") as number,
  "recipe-icedmocha": require("../../assets/art/studio/recipe-icedmocha.webp") as number,
  "recipe-italian": require("../../assets/art/studio/recipe-italian.webp") as number,
  "recipe-latte": require("../../assets/art/studio/recipe-latte.webp") as number,
  "recipe-mocha": require("../../assets/art/studio/recipe-mocha.webp") as number,
  "recipe-moka": require("../../assets/art/studio/recipe-moka.webp") as number,
  "scene-again": require("../../assets/art/studio/scene-again.webp") as number,
  "scene-basket": require("../../assets/art/studio/scene-basket.webp") as number,
  "scene-blend": require("../../assets/art/studio/scene-blend.webp") as number,
  "scene-blend-end": require("../../assets/art/studio/scene-blend-end.webp") as number,
  "scene-brew": require("../../assets/art/studio/scene-brew.webp") as number,
  "scene-brew-end": require("../../assets/art/studio/scene-brew-end.webp") as number,
  "scene-chill": require("../../assets/art/studio/scene-chill.webp") as number,
  "scene-chill-end": require("../../assets/art/studio/scene-chill-end.webp") as number,
  "scene-cool": require("../../assets/art/studio/scene-cool.webp") as number,
  "scene-crank": require("../../assets/art/studio/scene-crank.webp") as number,
  "scene-creamtop": require("../../assets/art/studio/scene-creamtop.webp") as number,
  "scene-cremina": require("../../assets/art/studio/scene-cremina.webp") as number,
  "scene-cremina-end": require("../../assets/art/studio/scene-cremina-end.webp") as number,
  "scene-froth": require("../../assets/art/studio/scene-froth.webp") as number,
  "scene-froth-end": require("../../assets/art/studio/scene-froth-end.webp") as number,
  "scene-glass": require("../../assets/art/studio/scene-glass.webp") as number,
  "scene-grind": require("../../assets/art/studio/scene-grind.webp") as number,
  "scene-heat": require("../../assets/art/studio/scene-heat.webp") as number,
  "scene-kettle": require("../../assets/art/studio/scene-kettle.webp") as number,
  "scene-measure": require("../../assets/art/studio/scene-measure.webp") as number,
  "scene-milk": require("../../assets/art/studio/scene-milk.webp") as number,
  "scene-spoons": require("../../assets/art/studio/scene-spoons.webp") as number,
  "scene-sugar": require("../../assets/art/studio/scene-sugar.webp") as number,
  "scene-water": require("../../assets/art/studio/scene-water.webp") as number,
  "scene-water-cold": require("../../assets/art/studio/scene-water-cold.webp") as number,
  "scene-whip": require("../../assets/art/studio/scene-whip.webp") as number,
  "scene-whip-end": require("../../assets/art/studio/scene-whip-end.webp") as number,
  "size-cup": require("../../assets/art/studio/size-cup.webp") as number,
  "size-jug": require("../../assets/art/studio/size-jug.webp") as number,
  "size-pot": require("../../assets/art/studio/size-pot.webp") as number,
  "size-table": require("../../assets/art/studio/size-table.webp") as number,
};
const studioArt: LookArt = {
  pictures: {
    "home-moka": studio["home-moka"],
    "home-italian": studio["home-italian"],
    "home-americano": studio["home-americano"],
    "home-cappuccino": studio["home-cappuccino"],
    "home-latte": studio["home-latte"],
    "home-flatwhite": studio["home-flatwhite"],
    "home-mocha": studio["home-mocha"],
    "home-doodh": studio["home-doodh"],
    "home-icedlatte": studio["home-icedlatte"],
    "home-icedmocha": studio["home-icedmocha"],
    "home-dalgona": studio["home-dalgona"],
    "home-fbutterscotch": studio["home-fbutterscotch"],
    "home-fdarkchoc": studio["home-fdarkchoc"],
    "home-fcookies": studio["home-fcookies"],
    "recipe-moka": studio["recipe-moka"],
    "recipe-italian": studio["recipe-italian"],
    "recipe-americano": studio["recipe-americano"],
    "recipe-cappuccino": studio["recipe-cappuccino"],
    "recipe-latte": studio["recipe-latte"],
    "recipe-flatwhite": studio["recipe-flatwhite"],
    "recipe-mocha": studio["recipe-mocha"],
    "recipe-doodh": studio["recipe-doodh"],
    "recipe-icedlatte": studio["recipe-icedlatte"],
    "recipe-icedmocha": studio["recipe-icedmocha"],
    "recipe-dalgona": studio["recipe-dalgona"],
    "recipe-fbutterscotch": studio["recipe-fbutterscotch"],
    "recipe-fdarkchoc": studio["recipe-fdarkchoc"],
    "recipe-fcookies": studio["recipe-fcookies"],
    "cup-moka": studio["cup-moka"],
    "cup-italian": studio["cup-italian"],
    "cup-americano": studio["cup-americano"],
    "cup-cappuccino": studio["cup-cappuccino"],
    "cup-latte": studio["cup-latte"],
    "cup-flatwhite": studio["cup-flatwhite"],
    "cup-mocha": studio["cup-mocha"],
    "cup-doodh": studio["cup-doodh"],
    "cup-icedlatte": studio["cup-icedlatte"],
    "cup-icedmocha": studio["cup-icedmocha"],
    "cup-dalgona": studio["cup-dalgona"],
    "cup-fbutterscotch": studio["cup-fbutterscotch"],
    "cup-fdarkchoc": studio["cup-fdarkchoc"],
    "cup-fcookies": studio["cup-fcookies"],
    "finish-foam": studio["finish-foam"],
    "finish-crema": studio["finish-crema"],
    "finish-iced": studio["finish-iced"],
    "finish-frappe": studio["finish-frappe"],
    "finish-whipped": studio["finish-whipped"],
    "finish-darkchoc": studio["finish-darkchoc"],
    "finish-cookies": studio["finish-cookies"],
    "scene-kettle": studio["scene-kettle"],
    "scene-crank": studio["scene-crank"],
    "scene-grind": studio["scene-grind"],
    "scene-measure": studio["scene-measure"],
    "scene-water": studio["scene-water"],
    "scene-water-cold": studio["scene-water-cold"],
    "scene-basket": studio["scene-basket"],
    "scene-sugar": studio["scene-sugar"],
    "scene-heat": studio["scene-heat"],
    "scene-brew": studio["scene-brew"],
    "scene-cool": studio["scene-cool"],
    "scene-cremina": studio["scene-cremina"],
    "scene-again": studio["scene-again"],
    "scene-chill": studio["scene-chill"],
    "scene-blend": studio["scene-blend"],
    "scene-milk": studio["scene-milk"],
    "scene-froth": studio["scene-froth"],
    "scene-spoons": studio["scene-spoons"],
    "scene-whip": studio["scene-whip"],
    "scene-glass": studio["scene-glass"],
    "scene-creamtop": studio["scene-creamtop"],
    "scene-brew-end": studio["scene-brew-end"],
    "scene-whip-end": studio["scene-whip-end"],
    "scene-cremina-end": studio["scene-cremina-end"],
    "scene-chill-end": studio["scene-chill-end"],
    "scene-blend-end": studio["scene-blend-end"],
    "scene-froth-end": studio["scene-froth-end"],
    "ing-beans": studio["ing-beans"],
    "ing-ground": studio["ing-ground"],
    "ing-instant": studio["ing-instant"],
    "ing-milk": studio["ing-milk"],
    "ing-sugar": studio["ing-sugar"],
    "ing-cocoa": studio["ing-cocoa"],
    "ing-ice": studio["ing-ice"],
    "ing-condensed": studio["ing-condensed"],
    "ing-cinnamon": studio["ing-cinnamon"],
    "ing-vanilla": studio["ing-vanilla"],
    "ing-butterscotch": studio["ing-butterscotch"],
    "ing-cookies": studio["ing-cookies"],
    "ing-cream": studio["ing-cream"],
    "ing-kettle": studio["ing-kettle"],
    "ing-scale": studio["ing-scale"],
    "ing-thermo": studio["ing-thermo"],
    "ing-flask": studio["ing-flask"],
    "ing-blender": studio["ing-blender"],
    "pantry": studio["pantry"],
    "learn": studio["learn"],
    "level": studio["level"],
    "badge-first": studio["badge-first"],
    "badge-regular": studio["badge-regular"],
    "badge-explorer": studio["badge-explorer"],
    "badge-menu": studio["badge-menu"],
    "badge-milk": studio["badge-milk"],
    "badge-perfect": studio["badge-perfect"],
    "badge-crowd": studio["badge-crowd"],
    "badge-streak": studio["badge-streak"],
    "badge-chef": studio["badge-chef"],
    "badge-safety": studio["badge-safety"],
    "badge-scholar": studio["badge-scholar"],
    "size-table": studio["size-table"],
    "size-pot": studio["size-pot"],
    "size-jug": studio["size-jug"],
    "size-cup": studio["size-cup"],
  },
  sizes: {},
  focus: {"finish-foam":[0.48,0.38],"finish-crema":[0.48,0.38],"finish-iced":[0.48,0.38],"finish-frappe":[0.48,0.38],"finish-whipped":[0.48,0.38],"finish-darkchoc":[0.48,0.38],"finish-cookies":[0.48,0.38]},
  brew: {"x":43,"y":157,"w":238,"h":180},
  levels: [studio["brew-00"], studio["brew-01"], studio["brew-02"], studio["brew-03"], studio["brew-04"], studio["brew-05"], studio["brew-06"], studio["brew-07"], studio["brew-08"], studio["brew-09"], studio["brew-10"], studio["brew-11"], studio["brew-12"], studio["brew-13"], studio["brew-14"], studio["brew-15"], studio["brew-16"], studio["brew-17"], studio["brew-18"], studio["brew-19"], studio["brew-20"], studio["brew-21"], studio["brew-22"], studio["brew-23"]],
};

const ember = {
  "badge-chef": require("../../assets/art/ember/badge-chef.webp") as number,
  "badge-crowd": require("../../assets/art/ember/badge-crowd.webp") as number,
  "badge-explorer": require("../../assets/art/ember/badge-explorer.webp") as number,
  "badge-first": require("../../assets/art/ember/badge-first.webp") as number,
  "badge-menu": require("../../assets/art/ember/badge-menu.webp") as number,
  "badge-milk": require("../../assets/art/ember/badge-milk.webp") as number,
  "badge-perfect": require("../../assets/art/ember/badge-perfect.webp") as number,
  "badge-regular": require("../../assets/art/ember/badge-regular.webp") as number,
  "badge-safety": require("../../assets/art/ember/badge-safety.webp") as number,
  "badge-scholar": require("../../assets/art/ember/badge-scholar.webp") as number,
  "badge-streak": require("../../assets/art/ember/badge-streak.webp") as number,
  "brew-00": require("../../assets/art/ember/brew-00.webp") as number,
  "brew-01": require("../../assets/art/ember/brew-01.webp") as number,
  "brew-02": require("../../assets/art/ember/brew-02.webp") as number,
  "brew-03": require("../../assets/art/ember/brew-03.webp") as number,
  "brew-04": require("../../assets/art/ember/brew-04.webp") as number,
  "brew-05": require("../../assets/art/ember/brew-05.webp") as number,
  "brew-06": require("../../assets/art/ember/brew-06.webp") as number,
  "brew-07": require("../../assets/art/ember/brew-07.webp") as number,
  "brew-08": require("../../assets/art/ember/brew-08.webp") as number,
  "brew-09": require("../../assets/art/ember/brew-09.webp") as number,
  "brew-10": require("../../assets/art/ember/brew-10.webp") as number,
  "brew-11": require("../../assets/art/ember/brew-11.webp") as number,
  "brew-12": require("../../assets/art/ember/brew-12.webp") as number,
  "brew-13": require("../../assets/art/ember/brew-13.webp") as number,
  "brew-14": require("../../assets/art/ember/brew-14.webp") as number,
  "brew-15": require("../../assets/art/ember/brew-15.webp") as number,
  "brew-16": require("../../assets/art/ember/brew-16.webp") as number,
  "brew-17": require("../../assets/art/ember/brew-17.webp") as number,
  "brew-18": require("../../assets/art/ember/brew-18.webp") as number,
  "brew-19": require("../../assets/art/ember/brew-19.webp") as number,
  "brew-20": require("../../assets/art/ember/brew-20.webp") as number,
  "brew-21": require("../../assets/art/ember/brew-21.webp") as number,
  "brew-22": require("../../assets/art/ember/brew-22.webp") as number,
  "brew-23": require("../../assets/art/ember/brew-23.webp") as number,
  "cup-americano": require("../../assets/art/ember/cup-americano.webp") as number,
  "cup-cappuccino": require("../../assets/art/ember/cup-cappuccino.webp") as number,
  "cup-dalgona": require("../../assets/art/ember/cup-dalgona.webp") as number,
  "cup-doodh": require("../../assets/art/ember/cup-doodh.webp") as number,
  "cup-fbutterscotch": require("../../assets/art/ember/cup-fbutterscotch.webp") as number,
  "cup-fcookies": require("../../assets/art/ember/cup-fcookies.webp") as number,
  "cup-fdarkchoc": require("../../assets/art/ember/cup-fdarkchoc.webp") as number,
  "cup-flatwhite": require("../../assets/art/ember/cup-flatwhite.webp") as number,
  "cup-icedlatte": require("../../assets/art/ember/cup-icedlatte.webp") as number,
  "cup-icedmocha": require("../../assets/art/ember/cup-icedmocha.webp") as number,
  "cup-italian": require("../../assets/art/ember/cup-italian.webp") as number,
  "cup-latte": require("../../assets/art/ember/cup-latte.webp") as number,
  "cup-mocha": require("../../assets/art/ember/cup-mocha.webp") as number,
  "cup-moka": require("../../assets/art/ember/cup-moka.webp") as number,
  "finish-cookies": require("../../assets/art/ember/finish-cookies.webp") as number,
  "finish-crema": require("../../assets/art/ember/finish-crema.webp") as number,
  "finish-darkchoc": require("../../assets/art/ember/finish-darkchoc.webp") as number,
  "finish-foam": require("../../assets/art/ember/finish-foam.webp") as number,
  "finish-frappe": require("../../assets/art/ember/finish-frappe.webp") as number,
  "finish-iced": require("../../assets/art/ember/finish-iced.webp") as number,
  "finish-whipped": require("../../assets/art/ember/finish-whipped.webp") as number,
  "home-americano": require("../../assets/art/ember/home-americano.webp") as number,
  "home-cappuccino": require("../../assets/art/ember/home-cappuccino.webp") as number,
  "home-dalgona": require("../../assets/art/ember/home-dalgona.webp") as number,
  "home-doodh": require("../../assets/art/ember/home-doodh.webp") as number,
  "home-fbutterscotch": require("../../assets/art/ember/home-fbutterscotch.webp") as number,
  "home-fcookies": require("../../assets/art/ember/home-fcookies.webp") as number,
  "home-fdarkchoc": require("../../assets/art/ember/home-fdarkchoc.webp") as number,
  "home-flatwhite": require("../../assets/art/ember/home-flatwhite.webp") as number,
  "home-icedlatte": require("../../assets/art/ember/home-icedlatte.webp") as number,
  "home-icedmocha": require("../../assets/art/ember/home-icedmocha.webp") as number,
  "home-italian": require("../../assets/art/ember/home-italian.webp") as number,
  "home-latte": require("../../assets/art/ember/home-latte.webp") as number,
  "home-mocha": require("../../assets/art/ember/home-mocha.webp") as number,
  "home-moka": require("../../assets/art/ember/home-moka.webp") as number,
  "ing-beans": require("../../assets/art/ember/ing-beans.webp") as number,
  "ing-blender": require("../../assets/art/ember/ing-blender.webp") as number,
  "ing-butterscotch": require("../../assets/art/ember/ing-butterscotch.webp") as number,
  "ing-cinnamon": require("../../assets/art/ember/ing-cinnamon.webp") as number,
  "ing-cocoa": require("../../assets/art/ember/ing-cocoa.webp") as number,
  "ing-condensed": require("../../assets/art/ember/ing-condensed.webp") as number,
  "ing-cookies": require("../../assets/art/ember/ing-cookies.webp") as number,
  "ing-cream": require("../../assets/art/ember/ing-cream.webp") as number,
  "ing-flask": require("../../assets/art/ember/ing-flask.webp") as number,
  "ing-ground": require("../../assets/art/ember/ing-ground.webp") as number,
  "ing-ice": require("../../assets/art/ember/ing-ice.webp") as number,
  "ing-instant": require("../../assets/art/ember/ing-instant.webp") as number,
  "ing-kettle": require("../../assets/art/ember/ing-kettle.webp") as number,
  "ing-milk": require("../../assets/art/ember/ing-milk.webp") as number,
  "ing-scale": require("../../assets/art/ember/ing-scale.webp") as number,
  "ing-sugar": require("../../assets/art/ember/ing-sugar.webp") as number,
  "ing-thermo": require("../../assets/art/ember/ing-thermo.webp") as number,
  "ing-vanilla": require("../../assets/art/ember/ing-vanilla.webp") as number,
  "learn": require("../../assets/art/ember/learn.webp") as number,
  "level": require("../../assets/art/ember/level.webp") as number,
  "pantry": require("../../assets/art/ember/pantry.webp") as number,
  "recipe-americano": require("../../assets/art/ember/recipe-americano.webp") as number,
  "recipe-cappuccino": require("../../assets/art/ember/recipe-cappuccino.webp") as number,
  "recipe-dalgona": require("../../assets/art/ember/recipe-dalgona.webp") as number,
  "recipe-doodh": require("../../assets/art/ember/recipe-doodh.webp") as number,
  "recipe-fbutterscotch": require("../../assets/art/ember/recipe-fbutterscotch.webp") as number,
  "recipe-fcookies": require("../../assets/art/ember/recipe-fcookies.webp") as number,
  "recipe-fdarkchoc": require("../../assets/art/ember/recipe-fdarkchoc.webp") as number,
  "recipe-flatwhite": require("../../assets/art/ember/recipe-flatwhite.webp") as number,
  "recipe-icedlatte": require("../../assets/art/ember/recipe-icedlatte.webp") as number,
  "recipe-icedmocha": require("../../assets/art/ember/recipe-icedmocha.webp") as number,
  "recipe-italian": require("../../assets/art/ember/recipe-italian.webp") as number,
  "recipe-latte": require("../../assets/art/ember/recipe-latte.webp") as number,
  "recipe-mocha": require("../../assets/art/ember/recipe-mocha.webp") as number,
  "recipe-moka": require("../../assets/art/ember/recipe-moka.webp") as number,
  "scene-again": require("../../assets/art/ember/scene-again.webp") as number,
  "scene-basket": require("../../assets/art/ember/scene-basket.webp") as number,
  "scene-blend": require("../../assets/art/ember/scene-blend.webp") as number,
  "scene-blend-end": require("../../assets/art/ember/scene-blend-end.webp") as number,
  "scene-brew": require("../../assets/art/ember/scene-brew.webp") as number,
  "scene-brew-end": require("../../assets/art/ember/scene-brew-end.webp") as number,
  "scene-chill": require("../../assets/art/ember/scene-chill.webp") as number,
  "scene-chill-end": require("../../assets/art/ember/scene-chill-end.webp") as number,
  "scene-cool": require("../../assets/art/ember/scene-cool.webp") as number,
  "scene-crank": require("../../assets/art/ember/scene-crank.webp") as number,
  "scene-creamtop": require("../../assets/art/ember/scene-creamtop.webp") as number,
  "scene-cremina": require("../../assets/art/ember/scene-cremina.webp") as number,
  "scene-cremina-end": require("../../assets/art/ember/scene-cremina-end.webp") as number,
  "scene-froth": require("../../assets/art/ember/scene-froth.webp") as number,
  "scene-froth-end": require("../../assets/art/ember/scene-froth-end.webp") as number,
  "scene-glass": require("../../assets/art/ember/scene-glass.webp") as number,
  "scene-grind": require("../../assets/art/ember/scene-grind.webp") as number,
  "scene-heat": require("../../assets/art/ember/scene-heat.webp") as number,
  "scene-kettle": require("../../assets/art/ember/scene-kettle.webp") as number,
  "scene-measure": require("../../assets/art/ember/scene-measure.webp") as number,
  "scene-milk": require("../../assets/art/ember/scene-milk.webp") as number,
  "scene-spoons": require("../../assets/art/ember/scene-spoons.webp") as number,
  "scene-sugar": require("../../assets/art/ember/scene-sugar.webp") as number,
  "scene-water": require("../../assets/art/ember/scene-water.webp") as number,
  "scene-water-cold": require("../../assets/art/ember/scene-water-cold.webp") as number,
  "scene-whip": require("../../assets/art/ember/scene-whip.webp") as number,
  "scene-whip-end": require("../../assets/art/ember/scene-whip-end.webp") as number,
  "size-cup": require("../../assets/art/ember/size-cup.webp") as number,
  "size-jug": require("../../assets/art/ember/size-jug.webp") as number,
  "size-pot": require("../../assets/art/ember/size-pot.webp") as number,
  "size-table": require("../../assets/art/ember/size-table.webp") as number,
};
const emberArt: LookArt = {
  pictures: {
    "home-moka": ember["home-moka"],
    "home-italian": ember["home-italian"],
    "home-americano": ember["home-americano"],
    "home-cappuccino": ember["home-cappuccino"],
    "home-latte": ember["home-latte"],
    "home-flatwhite": ember["home-flatwhite"],
    "home-mocha": ember["home-mocha"],
    "home-doodh": ember["home-doodh"],
    "home-icedlatte": ember["home-icedlatte"],
    "home-icedmocha": ember["home-icedmocha"],
    "home-dalgona": ember["home-dalgona"],
    "home-fbutterscotch": ember["home-fbutterscotch"],
    "home-fdarkchoc": ember["home-fdarkchoc"],
    "home-fcookies": ember["home-fcookies"],
    "recipe-moka": ember["recipe-moka"],
    "recipe-italian": ember["recipe-italian"],
    "recipe-americano": ember["recipe-americano"],
    "recipe-cappuccino": ember["recipe-cappuccino"],
    "recipe-latte": ember["recipe-latte"],
    "recipe-flatwhite": ember["recipe-flatwhite"],
    "recipe-mocha": ember["recipe-mocha"],
    "recipe-doodh": ember["recipe-doodh"],
    "recipe-icedlatte": ember["recipe-icedlatte"],
    "recipe-icedmocha": ember["recipe-icedmocha"],
    "recipe-dalgona": ember["recipe-dalgona"],
    "recipe-fbutterscotch": ember["recipe-fbutterscotch"],
    "recipe-fdarkchoc": ember["recipe-fdarkchoc"],
    "recipe-fcookies": ember["recipe-fcookies"],
    "cup-moka": ember["cup-moka"],
    "cup-italian": ember["cup-italian"],
    "cup-americano": ember["cup-americano"],
    "cup-cappuccino": ember["cup-cappuccino"],
    "cup-latte": ember["cup-latte"],
    "cup-flatwhite": ember["cup-flatwhite"],
    "cup-mocha": ember["cup-mocha"],
    "cup-doodh": ember["cup-doodh"],
    "cup-icedlatte": ember["cup-icedlatte"],
    "cup-icedmocha": ember["cup-icedmocha"],
    "cup-dalgona": ember["cup-dalgona"],
    "cup-fbutterscotch": ember["cup-fbutterscotch"],
    "cup-fdarkchoc": ember["cup-fdarkchoc"],
    "cup-fcookies": ember["cup-fcookies"],
    "finish-foam": ember["finish-foam"],
    "finish-crema": ember["finish-crema"],
    "finish-iced": ember["finish-iced"],
    "finish-frappe": ember["finish-frappe"],
    "finish-whipped": ember["finish-whipped"],
    "finish-darkchoc": ember["finish-darkchoc"],
    "finish-cookies": ember["finish-cookies"],
    "scene-kettle": ember["scene-kettle"],
    "scene-crank": ember["scene-crank"],
    "scene-grind": ember["scene-grind"],
    "scene-measure": ember["scene-measure"],
    "scene-water": ember["scene-water"],
    "scene-water-cold": ember["scene-water-cold"],
    "scene-basket": ember["scene-basket"],
    "scene-sugar": ember["scene-sugar"],
    "scene-heat": ember["scene-heat"],
    "scene-brew": ember["scene-brew"],
    "scene-cool": ember["scene-cool"],
    "scene-cremina": ember["scene-cremina"],
    "scene-again": ember["scene-again"],
    "scene-chill": ember["scene-chill"],
    "scene-blend": ember["scene-blend"],
    "scene-milk": ember["scene-milk"],
    "scene-froth": ember["scene-froth"],
    "scene-spoons": ember["scene-spoons"],
    "scene-whip": ember["scene-whip"],
    "scene-glass": ember["scene-glass"],
    "scene-creamtop": ember["scene-creamtop"],
    "scene-brew-end": ember["scene-brew-end"],
    "scene-whip-end": ember["scene-whip-end"],
    "scene-cremina-end": ember["scene-cremina-end"],
    "scene-chill-end": ember["scene-chill-end"],
    "scene-blend-end": ember["scene-blend-end"],
    "scene-froth-end": ember["scene-froth-end"],
    "ing-beans": ember["ing-beans"],
    "ing-ground": ember["ing-ground"],
    "ing-instant": ember["ing-instant"],
    "ing-milk": ember["ing-milk"],
    "ing-sugar": ember["ing-sugar"],
    "ing-cocoa": ember["ing-cocoa"],
    "ing-ice": ember["ing-ice"],
    "ing-condensed": ember["ing-condensed"],
    "ing-cinnamon": ember["ing-cinnamon"],
    "ing-vanilla": ember["ing-vanilla"],
    "ing-butterscotch": ember["ing-butterscotch"],
    "ing-cookies": ember["ing-cookies"],
    "ing-cream": ember["ing-cream"],
    "ing-kettle": ember["ing-kettle"],
    "ing-scale": ember["ing-scale"],
    "ing-thermo": ember["ing-thermo"],
    "ing-flask": ember["ing-flask"],
    "ing-blender": ember["ing-blender"],
    "pantry": ember["pantry"],
    "learn": ember["learn"],
    "level": ember["level"],
    "badge-first": ember["badge-first"],
    "badge-regular": ember["badge-regular"],
    "badge-explorer": ember["badge-explorer"],
    "badge-menu": ember["badge-menu"],
    "badge-milk": ember["badge-milk"],
    "badge-perfect": ember["badge-perfect"],
    "badge-crowd": ember["badge-crowd"],
    "badge-streak": ember["badge-streak"],
    "badge-chef": ember["badge-chef"],
    "badge-safety": ember["badge-safety"],
    "badge-scholar": ember["badge-scholar"],
    "size-table": ember["size-table"],
    "size-pot": ember["size-pot"],
    "size-jug": ember["size-jug"],
    "size-cup": ember["size-cup"],
  },
  sizes: {},
  focus: {"scene-kettle":[0.48,0.62],"scene-crank":[0.5,0.62],"scene-grind":[0.5,0.64],"scene-measure":[0.55,0.7],"scene-water":[0.5,0.66],"scene-water-cold":[0.5,0.66],"scene-basket":[0.49,0.5],"scene-sugar":[0.5,0.58],"scene-heat":[0.52,0.6],"scene-brew":[0.55,0.56],"scene-brew-end":[0.55,0.56],"scene-cool":[0.55,0.6],"scene-cremina":[0.55,0.62],"scene-cremina-end":[0.55,0.62],"scene-again":[0.5,0.64],"scene-chill":[0.5,0.66],"scene-chill-end":[0.5,0.66],"scene-blend":[0.5,0.62],"scene-blend-end":[0.5,0.62],"scene-milk":[0.52,0.66],"scene-froth":[0.5,0.62],"scene-froth-end":[0.5,0.62],"scene-spoons":[0.5,0.52],"scene-whip":[0.5,0.62],"scene-whip-end":[0.5,0.62],"scene-glass":[0.5,0.62],"scene-creamtop":[0.45,0.55],"finish-foam":[0.5,0.43],"finish-crema":[0.5,0.43],"finish-iced":[0.5,0.4],"finish-frappe":[0.5,0.42],"pantry":[0.72,0.5],"learn":[0.72,0.45],"level":[0.5,0.45],"finish-whipped":[0.5,0.42],"finish-darkchoc":[0.5,0.42],"finish-cookies":[0.5,0.42]},
  brew: {"x":50,"y":36,"w":320,"h":316},
  levels: [ember["brew-00"], ember["brew-01"], ember["brew-02"], ember["brew-03"], ember["brew-04"], ember["brew-05"], ember["brew-06"], ember["brew-07"], ember["brew-08"], ember["brew-09"], ember["brew-10"], ember["brew-11"], ember["brew-12"], ember["brew-13"], ember["brew-14"], ember["brew-15"], ember["brew-16"], ember["brew-17"], ember["brew-18"], ember["brew-19"], ember["brew-20"], ember["brew-21"], ember["brew-22"], ember["brew-23"]],
};

export const art: Record<LookId, LookArt> = { studio: studioArt, ember: emberArt };
