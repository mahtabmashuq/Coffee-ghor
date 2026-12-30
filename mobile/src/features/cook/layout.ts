/** How the step screen shares its height. Plain arithmetic, in points. */

export type StepRoom = {
  /** The whole screen, or the part of it this app has. */
  width: number;
  height: number;
  /** The clock and the buttons that float on the picture. */
  head: number;
  /** Everything that has to be under the picture: the timer, the words at full length, the buttons. */
  rest: number;
  /** How large the phone draws text, 1 to 2. */
  scale: number;
  /** The words of the brew step do not fit. Then they need the picture's room more than anywhere else. */
  tight?: boolean;
};

/** A scene is drawn 390 by 430. */
export const SHAPE = 430 / 390;

/** The least there is of the picture. Under this only the top of the thing would be seen. On a small phone, or with large text, a strip behind the buttons is enough. */
export const leastPicture = ({ height, head, scale, tight }: Pick<StepRoom, "height" | "head" | "scale" | "tight">): number =>
  head + (tight || height < 700 || scale >= 1.5 ? 20 : 96);

/** The picture's share. It gives up its height first, so the words are whole for as long as they can be. What still does not fit scrolls. */
export function pictureHeight({ width, height, head, rest, scale, tight }: StepRoom): number {
  const most = Math.min(width * SHAPE, height * 0.475);
  return Math.round(Math.max(leastPicture({ height, head, scale, tight }), Math.min(most, height - rest)));
}

/** Which part of a taller picture shows in `shown` points: the thing itself stands in the middle of what the buttons leave free. */
export function slideOf(full: number, shown: number, centre: number, head: number): number {
  return Math.round(Math.min(Math.max(0, full - shown), Math.max(0, centre - (head + shown) / 2)));
}

/** A tablet that stands up. It stands further away than a phone is held, and there is room for larger words. Chosen by the screen alone, so it never changes back and forth. */
export const roomy = (width: number, height: number, scale: number): boolean => width >= 700 && height >= 1000 && scale < 1.3;

/** Side by side on a tablet on its side, and in a window so low that a picture above the words would leave no room for them. */
export const twoPanes = (width: number, height: number): boolean => width > height && (width >= 700 || (height < 480 && width >= 560));
