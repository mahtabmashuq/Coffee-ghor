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
  | "level";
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
  "finish-foam": require("../../assets/art/studio/finish-foam.webp") as number,
  "home-cappuccino": require("../../assets/art/studio/home-cappuccino.webp") as number,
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
  "pantry": require("../../assets/art/studio/pantry.webp") as number,
  "recipe-cappuccino": require("../../assets/art/studio/recipe-cappuccino.webp") as number,
  "scene-basket": require("../../assets/art/studio/scene-basket.webp") as number,
  "scene-brew": require("../../assets/art/studio/scene-brew.webp") as number,
  "scene-froth": require("../../assets/art/studio/scene-froth.webp") as number,
  "scene-heat": require("../../assets/art/studio/scene-heat.webp") as number,
  "scene-kettle": require("../../assets/art/studio/scene-kettle.webp") as number,
  "scene-water": require("../../assets/art/studio/scene-water.webp") as number,
};
const studioArt: LookArt = {
  pictures: {
    "home-moka": studio["home-moka"],
    "home-italian": studio["home-moka"], // borrowed
    "home-americano": studio["home-moka"], // borrowed
    "home-cappuccino": studio["home-cappuccino"],
    "home-latte": studio["home-cappuccino"], // borrowed
    "home-flatwhite": studio["home-cappuccino"], // borrowed
    "home-mocha": studio["home-cappuccino"], // borrowed
    "home-doodh": studio["home-cappuccino"], // borrowed
    "home-icedlatte": studio["home-cappuccino"], // borrowed
    "home-icedmocha": studio["home-cappuccino"], // borrowed
    "home-dalgona": studio["home-cappuccino"], // borrowed
    "home-fbutterscotch": studio["home-cappuccino"], // borrowed
    "home-fdarkchoc": studio["home-cappuccino"], // borrowed
    "home-fcookies": studio["home-cappuccino"], // borrowed
    "recipe-moka": studio["recipe-cappuccino"], // borrowed
    "recipe-italian": studio["recipe-cappuccino"], // borrowed
    "recipe-americano": studio["recipe-cappuccino"], // borrowed
    "recipe-cappuccino": studio["recipe-cappuccino"],
    "recipe-latte": studio["recipe-cappuccino"], // borrowed
    "recipe-flatwhite": studio["recipe-cappuccino"], // borrowed
    "recipe-mocha": studio["recipe-cappuccino"], // borrowed
    "recipe-doodh": studio["recipe-cappuccino"], // borrowed
    "recipe-icedlatte": studio["recipe-cappuccino"], // borrowed
    "recipe-icedmocha": studio["recipe-cappuccino"], // borrowed
    "recipe-dalgona": studio["recipe-cappuccino"], // borrowed
    "recipe-fbutterscotch": studio["recipe-cappuccino"], // borrowed
    "recipe-fdarkchoc": studio["recipe-cappuccino"], // borrowed
    "recipe-fcookies": studio["recipe-cappuccino"], // borrowed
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
    "finish-crema": studio["finish-foam"], // borrowed
    "finish-iced": studio["finish-foam"], // borrowed
    "finish-frappe": studio["finish-foam"], // borrowed
    "scene-kettle": studio["scene-kettle"],
    "scene-crank": studio["scene-basket"], // borrowed
    "scene-grind": studio["scene-basket"], // borrowed
    "scene-measure": studio["scene-basket"], // borrowed
    "scene-water": studio["scene-water"],
    "scene-water-cold": studio["scene-water"], // borrowed
    "scene-basket": studio["scene-basket"],
    "scene-sugar": studio["scene-basket"], // borrowed
    "scene-heat": studio["scene-heat"],
    "scene-brew": studio["scene-brew"],
    "scene-cool": studio["scene-water"], // borrowed
    "scene-cremina": studio["scene-froth"], // borrowed
    "scene-again": studio["scene-brew"], // borrowed
    "scene-chill": studio["scene-froth"], // borrowed
    "scene-blend": studio["scene-froth"], // borrowed
    "scene-milk": studio["scene-froth"], // borrowed
    "scene-froth": studio["scene-froth"],
    "scene-spoons": studio["scene-basket"], // borrowed
    "scene-whip": studio["scene-froth"], // borrowed
    "scene-glass": studio["scene-froth"], // borrowed
    "scene-creamtop": studio["scene-froth"], // borrowed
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
    "learn": studio["pantry"], // borrowed
    "level": studio["scene-brew"], // borrowed
  },
  sizes: {"recipe-moka":[390,330],"recipe-italian":[390,330],"recipe-americano":[390,330],"recipe-cappuccino":[390,330],"recipe-latte":[390,330],"recipe-flatwhite":[390,330],"recipe-mocha":[390,330],"recipe-doodh":[390,330],"recipe-icedlatte":[390,330],"recipe-icedmocha":[390,330],"recipe-dalgona":[390,330],"recipe-fbutterscotch":[390,330],"recipe-fdarkchoc":[390,330],"recipe-fcookies":[390,330],"cup-moka":[120,180],"cup-italian":[120,180],"cup-americano":[120,180],"cup-cappuccino":[120,180],"cup-latte":[120,180],"cup-flatwhite":[120,180],"cup-mocha":[120,180],"cup-doodh":[120,180],"cup-icedlatte":[120,180],"cup-icedmocha":[120,180],"cup-dalgona":[120,180],"cup-fbutterscotch":[120,180],"cup-fdarkchoc":[120,180],"cup-fcookies":[120,180],"finish-foam":[390,420],"finish-crema":[390,420],"finish-iced":[390,420],"finish-frappe":[390,420],"scene-brew":[390,400],"scene-cremina":[390,400],"scene-again":[390,400],"scene-chill":[390,400],"scene-blend":[390,400],"scene-milk":[390,400],"scene-froth":[390,400],"scene-whip":[390,400],"scene-glass":[390,400],"scene-creamtop":[390,400],"pantry":[390,230],"learn":[390,230],"level":[390,400]},
  focus: {},
  brew: null,
  levels: [],
};

const ember = {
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
  "finish-foam": require("../../assets/art/ember/finish-foam.webp") as number,
  "home-cappuccino": require("../../assets/art/ember/home-cappuccino.webp") as number,
  "recipe-cappuccino": require("../../assets/art/ember/recipe-cappuccino.webp") as number,
  "scene-again": require("../../assets/art/ember/scene-again.webp") as number,
  "scene-brew": require("../../assets/art/ember/scene-brew.webp") as number,
  "scene-cremina": require("../../assets/art/ember/scene-cremina.webp") as number,
  "scene-froth": require("../../assets/art/ember/scene-froth.webp") as number,
  "scene-froth-end": require("../../assets/art/ember/scene-froth-end.webp") as number,
  "scene-kettle": require("../../assets/art/ember/scene-kettle.webp") as number,
  "scene-sugar": require("../../assets/art/ember/scene-sugar.webp") as number,
};
const emberArt: LookArt = {
  pictures: {
    "home-moka": ember["home-cappuccino"], // borrowed
    "home-italian": ember["home-cappuccino"], // borrowed
    "home-americano": ember["home-cappuccino"], // borrowed
    "home-cappuccino": ember["home-cappuccino"],
    "home-latte": ember["home-cappuccino"], // borrowed
    "home-flatwhite": ember["home-cappuccino"], // borrowed
    "home-mocha": ember["home-cappuccino"], // borrowed
    "home-doodh": ember["home-cappuccino"], // borrowed
    "home-icedlatte": ember["home-cappuccino"], // borrowed
    "home-icedmocha": ember["home-cappuccino"], // borrowed
    "home-dalgona": ember["home-cappuccino"], // borrowed
    "home-fbutterscotch": ember["home-cappuccino"], // borrowed
    "home-fdarkchoc": ember["home-cappuccino"], // borrowed
    "home-fcookies": ember["home-cappuccino"], // borrowed
    "recipe-moka": ember["recipe-cappuccino"], // borrowed
    "recipe-italian": ember["recipe-cappuccino"], // borrowed
    "recipe-americano": ember["recipe-cappuccino"], // borrowed
    "recipe-cappuccino": ember["recipe-cappuccino"],
    "recipe-latte": ember["recipe-cappuccino"], // borrowed
    "recipe-flatwhite": ember["recipe-cappuccino"], // borrowed
    "recipe-mocha": ember["recipe-cappuccino"], // borrowed
    "recipe-doodh": ember["recipe-cappuccino"], // borrowed
    "recipe-icedlatte": ember["recipe-cappuccino"], // borrowed
    "recipe-icedmocha": ember["recipe-cappuccino"], // borrowed
    "recipe-dalgona": ember["recipe-cappuccino"], // borrowed
    "recipe-fbutterscotch": ember["recipe-cappuccino"], // borrowed
    "recipe-fdarkchoc": ember["recipe-cappuccino"], // borrowed
    "recipe-fcookies": ember["recipe-cappuccino"], // borrowed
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
    "finish-crema": ember["finish-foam"], // borrowed
    "finish-iced": ember["finish-foam"], // borrowed
    "finish-frappe": ember["finish-foam"], // borrowed
    "scene-kettle": ember["scene-kettle"],
    "scene-crank": ember["scene-kettle"], // borrowed
    "scene-grind": ember["scene-kettle"], // borrowed
    "scene-measure": ember["scene-kettle"], // borrowed
    "scene-water": ember["scene-kettle"], // borrowed
    "scene-water-cold": ember["scene-kettle"], // borrowed
    "scene-basket": ember["scene-kettle"], // borrowed
    "scene-sugar": ember["scene-sugar"],
    "scene-heat": ember["scene-brew"], // borrowed
    "scene-brew": ember["scene-brew"],
    "scene-cool": ember["scene-brew"], // borrowed
    "scene-cremina": ember["scene-cremina"],
    "scene-again": ember["scene-again"],
    "scene-chill": ember["scene-froth"], // borrowed
    "scene-blend": ember["scene-froth"], // borrowed
    "scene-milk": ember["scene-froth"], // borrowed
    "scene-froth": ember["scene-froth"],
    "scene-spoons": ember["scene-kettle"], // borrowed
    "scene-whip": ember["scene-froth"], // borrowed
    "scene-glass": ember["scene-froth"], // borrowed
    "scene-creamtop": ember["scene-froth"], // borrowed
    "scene-froth-end": ember["scene-froth-end"],
    "learn": ember["finish-foam"], // borrowed
    "level": ember["scene-brew"], // borrowed
  },
  sizes: {"finish-foam":[390,560],"finish-crema":[390,560],"finish-iced":[390,560],"finish-frappe":[390,560],"scene-heat":[390,520],"scene-brew":[390,520],"scene-cool":[390,520],"learn":[390,560],"level":[390,520]},
  focus: {},
  brew: null,
  levels: [],
};

export const art: Record<LookId, LookArt> = { studio: studioArt, ember: emberArt };
