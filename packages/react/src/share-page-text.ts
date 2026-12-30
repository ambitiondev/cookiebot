import { sharePage } from "./share-page.js";

/**
 * The function as text, for in the HTML. The build replaces this with the text
 * itself. The bundler of an app can change a function, for example to keep its
 * name, and then it doesn't work anymore outside of the bundle.
 */
export const SHARE_PAGE = sharePage.toString();
