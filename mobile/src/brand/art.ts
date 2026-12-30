/**
 * The flat mark as data: the outline of the pot in the app icon, so the header, the Android themed icon and the
 * notification icon are the same pot. The app icon and splash pictures are renders, see assets/brand/bake.
 * All paths sit in a 1024 square, already optically centred.
 */

/** One colour, drawn with the even-odd rule: a solid pot with its doorway open. */
export const markMono =
  "M396.6 125.5Q396.6 112.3 409.8 112.3L515.4 112.3Q528.6 112.3 528.6 125.5L528.6 174.5Q528.6 185.8 518.3 190.5L510.9 193.9Q504.1 197.1 504.1 204.6L504.1 214.1Q504.1 217.9 507.4 219.8L641.3 297Q651.1 302.7 662.4 302.7L818.9 302.7Q875.4 302.7 869.1 358.9L840.6 613.9Q837.7 640.1 811.3 640.1L773.6 640.1Q747.2 640.1 750.2 613.9L769.2 445.8Q771.7 423.3 749.1 424.9L653 431.9Q641.7 432.7 639 443.7L605.8 578.1Q604 585.4 611 588.3L623.8 593.6Q636 598.6 636 611.8L636 628.8Q636 642 623.8 647L611 652.3Q604 655.2 605.8 662.5L660.3 887.5Q664.3 904 647.3 904L277.9 904Q260.9 904 264.9 887.5L319.4 662.5Q321.2 655.2 314.2 652.3L301.4 647Q289.2 642 289.2 628.8L289.2 611.8Q289.2 598.6 301.4 593.6L314.2 588.3Q321.2 585.4 319.2 578.1L296 492.4Q291.1 474.2 277.4 461.3L134 326.1Q127.1 319.6 132.3 311.8L133.2 310.5Q138.4 302.7 147.8 302.7L262.8 302.7Q274.1 302.7 283.9 297L417.8 219.8Q421.1 217.9 421.1 214.1L421.1 204.6Q421.1 197.1 414.3 193.9L406.9 190.5Q396.6 185.8 396.6 174.5ZM391 868.2V736.2a71.6 71.6 0 0 1 143.2 0V868.2Z";

/** The light behind the door. It is narrower than the doorway: the gap keeps gold and cream apart, which are close in brightness. */
export const markDoor = "M411.7 868.2V736.2a50.9 50.9 0 0 1 101.8 0V868.2Z";

/** Drawn as a round-ended line above the chimney. Only for large sizes: it breaks up below about 80pt. */
export const steam = { d: "M463 66c-52-40 50-66 0-112", width: 40 };

/** Square viewBoxes that fit the pot edge to edge, without and with steam. */
export const FIT = { pot: "105 108 800 800", steam: "16 -70 978 978" } as const;
