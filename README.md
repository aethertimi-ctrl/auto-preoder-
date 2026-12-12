# Halcyon car preorder

A static preorder site for a small car atelier. There is no build step and no server. It can be hosted on GitHub Pages as-is.

When a buyer places a preorder, the site issues one order ID (for example `HC-261130-K7QM`) and shows it on two copies: the buyer’s and the atelier’s. **Email both parties** opens a message addressed to the buyer and copied to the atelier, with that same ID. **Copy private link** hands the other party a link that opens the full record on their own computer.

Nothing is charged in the browser. The deposit is arranged with the atelier against the order ID.

## Set the atelier inbox

Open `app.js` and change the address at the top before you publish:

```js
const DEALER_EMAIL = "orders@halcyon.example";
```

Use the inbox that should receive the atelier copy.

## Publish on GitHub Pages

1. On GitHub, create a new empty repository.
2. Upload these files to the repository root: `index.html`, `styles.css`, `app.js`, `favicon.svg`, `.nojekyll`, `README.md`.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` (or `master`) and folder **/ (root)**, then save.
6. GitHub will give you a site URL a minute or two later. Orders placed on that URL work the same way.

You can upload the files from the GitHub website. A Git install on your computer is optional.

The private record lives in the link itself, so both parties can open it without a database. The atelier desk lists orders placed or opened in that particular browser.
