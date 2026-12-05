import artDeco from "./artDeco.js";
import brutalist from "./brutalist.js";
import midCentury from "./midCentury.js";
import shaker from "./shaker.js";
import fluted from "./fluted.js";
import laurel from "./laurel.js";
/** Every style: { id, name, minBorder, params[], resolve(g, sp), validate(g, sp), outline(M, g, sp), relief(M, g, sp, O) }. */
export const STYLES = [artDeco, brutalist, midCentury, shaker, fluted, laurel];
export const byId = id => STYLES.find(s => s.id === id) || STYLES[0];
