// MIGRATION LIST - every database change after the baseline is a new file here, in order.
// Add the next one as 002_name.js and import it below. Never edit or reorder old ones.
import baseline from "./001_baseline.js";
import productDetails from "./002_product_details.js";
import shoppingCart from "./003_shopping_cart.js";
import favourites from "./004_favourites.js";
import sessions from "./005_sessions.js";
import sessionTimes from "./006_session_times_as_text.js";

export const migrations = [baseline, productDetails, shoppingCart, favourites, sessions, sessionTimes];
