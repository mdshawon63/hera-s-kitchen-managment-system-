import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dishes } from "../src/data.js";

const frontendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetsRoot = path.join(frontendRoot, "public", "images", "menu", "additional");
const outputPath = path.join(frontendRoot, "src", "additionalDishes.json");
const apiUrl = "https://commons.wikimedia.org/w/api.php";
const userAgent = "HeraKitchenMenu/1.0 (local food catalog)";
const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const additionalFoods = [
  ["Beef Biryani", "Biryani & Rice", 520, "Aromatic rice cooked with tender beef and Bengali spices", "beef biryani Bangladesh"],
  ["Dhaka Biryani", "Biryani & Rice", 480, "Old Dhaka-style biryani with fragrant rice and slow-cooked meat", "Dhaka biryani"],
  ["Chicken Tehari", "Biryani & Rice", 360, "Rice cooked with chicken, mustard oil, and warm spices", "chicken tehari Bangladesh"],
  ["Mutton Tehari", "Biryani & Rice", 520, "Dhaka-style tehari with tender mutton and aromatic rice", "mutton tehari Bangladesh"],
  ["Beef Polao", "Biryani & Rice", 420, "Fragrant polao rice served with tender spiced beef", "beef pulao Bangladesh"],
  ["Chicken Polao", "Biryani & Rice", 390, "Lightly spiced polao rice cooked with juicy chicken", "chicken pulao Bangladesh"],
  ["Mutton Polao", "Biryani & Rice", 520, "Bengali polao rice paired with slow-cooked mutton", "mutton pulao Bengali"],
  ["Ilish Polao", "Biryani & Rice", 620, "Fragrant rice served with tender hilsa and Bengali spices", "ilish pulao Bangladesh"],
  ["Beef Khichuri", "Biryani & Rice", 390, "Rice and lentils cooked slowly with spiced beef", "beef khichuri Bangladesh"],
  ["Chicken Khichuri", "Biryani & Rice", 330, "Comforting rice and lentils cooked with chicken", "chicken khichuri Bangladesh"],
  ["Vegetable Khichuri", "Biryani & Rice", 260, "Rice and lentils simmered with seasonal vegetables", "vegetable khichuri Bangladesh"],
  ["Prawn Fried Rice", "Biryani & Rice", 370, "Wok-fried rice with prawns, egg, and crisp vegetables", "prawn fried rice"],
  ["Beef Rezala", "Curries", 480, "Tender beef simmered in a mild yogurt and aromatic spice gravy", "beef rezala Bengali"],
  ["Mutton Rezala", "Curries", 560, "Slow-cooked mutton in a creamy, gently spiced rezala sauce", "mutton rezala Bengali"],
  ["Beef Korma", "Curries", 490, "Beef cooked slowly in a rich, mild yogurt and spice sauce", "beef korma"],
  ["Mutton Korma", "Curries", 550, "Mutton simmered until tender in a fragrant korma gravy", "mutton korma Bengali"],
  ["Chicken Jhal Fry", "Curries", 350, "Chicken stir-fried with onion, green chili, and Bengali spices", "chicken jhal fry Bangladesh"],
  ["Chicken Curry", "Curries", 320, "Home-style chicken curry with potatoes and a savory spice gravy", "Bangladeshi chicken curry"],
  ["Beef Curry", "Curries", 430, "Beef simmered with onion, ginger, garlic, and warming spices", "beef curry Bangladesh"],
  ["Mutton Curry", "Curries", 520, "Bengali-style mutton curry cooked with potatoes and spices", "mutton curry Bengali"],
  ["Egg Curry", "Curries", 180, "Boiled eggs simmered in a tomato, onion, and spice gravy", "egg curry Bangladesh"],
  ["Aloo Dum", "Curries", 180, "Potatoes cooked in a rich Bengali onion and spice gravy", "aloo dum Bengali"],
  ["Beef Chap", "Curries", 360, "Dhaka-style beef chap marinated with aromatic spices and grilled", "beef chap Bangladesh"],
  ["Chicken 65", "Curries", 330, "Crisp, spicy chicken bites tossed with curry leaves and chili", "chicken 65"],
  ["Chicken Shashlik", "Curries", 350, "Char-grilled chicken and vegetables glazed with a tangy spice sauce", "chicken shashlik Bangladesh"],
  ["Seekh Kebab", "Curries", 320, "Minced meat kebabs seasoned with herbs and grilled over flame", "seekh kebab Bangladesh"],
  ["Mutton Kebab", "Curries", 390, "Spiced minced mutton shaped into kebabs and grilled until smoky", "mutton kebab Bangladesh"],
  ["Rui Kalia", "Fish & Seafood", 390, "Rohu fish cooked in a rich Bengali onion and spice gravy", "rohu kalia Bengali"],
  ["Katla Kalia", "Fish & Seafood", 420, "Katla fish simmered in a traditional Bengali kalia sauce", "katla kalia Bengali"],
  ["Pabda Jhol", "Fish & Seafood", 360, "Pabda fish in a light turmeric, tomato, and green chili broth", "pabda fish curry Bengali"],
  ["Koi Fish Curry", "Fish & Seafood", 350, "Koi fish cooked in a home-style Bengali curry", "koi fish curry Bangladesh"],
  ["Pangas Curry", "Fish & Seafood", 290, "Pangas fish simmered with tomato, turmeric, and fresh herbs", "pangas fish curry Bangladesh"],
  ["Tilapia Bhuna", "Fish & Seafood", 300, "Tilapia cooked down with onion, garlic, and roasted spices", "tilapia bhuna Bengali"],
  ["Ilish Kalia", "Fish & Seafood", 650, "Hilsa fish cooked in a rich, gently spiced kalia gravy", "ilish kalia Bangladesh"],
  ["Shorshe Rui", "Fish & Seafood", 360, "Rohu fish cooked in a sharp mustard and green chili sauce", "mustard rohu curry Bengali"],
  ["Prawn Bhuna", "Fish & Seafood", 430, "Prawns cooked down with onion, chili, and Bengali spices", "prawn bhuna Bangladesh"],
  ["Shrimp Cutlet", "Fish & Seafood", 240, "Crisp golden cutlets filled with seasoned shrimp", "shrimp cutlet Bangladesh"],
  ["Fish Fry", "Fish & Seafood", 260, "Fish fillet marinated with turmeric and spices, then fried crisp", "fish fry Bangladesh"],
  ["Shutki Bhorta", "Fish & Seafood", 160, "Dried fish mashed with mustard oil, onion, and fresh chili", "shutki bhorta Bangladesh"],
  ["Chingri Bhorta", "Fish & Seafood", 220, "Prawns mashed with mustard oil, onion, and green chili", "prawn bhorta Bengali"],
  ["Chicken Roll", "Street Food", 180, "Soft paratha wrapped around spiced chicken and crisp salad", "chicken roll Bangladesh"],
  ["Beef Roll", "Street Food", 220, "Paratha rolled with savory beef, onion, and fresh salad", "beef roll Bangladesh"],
  ["Egg Roll", "Street Food", 130, "Flaky paratha wrapped around egg, onion, and green chili", "egg roll Kolkata Bangladesh"],
  ["Chicken Cutlet", "Street Food", 180, "Crisp crumb-coated chicken cutlet with a spiced filling", "chicken cutlet Bangladesh"],
  ["Fish Cutlet", "Fish & Seafood", 190, "Golden crumb-coated cutlet made with seasoned fish", "fish cutlet Bangladesh"],
  ["Alu Chop", "Street Food", 70, "Mashed potato patties coated and fried until crisp", "alu chop Bangladesh"],
  ["Egg Chop", "Street Food", 90, "Boiled egg wrapped in spiced potato and fried crisp", "egg chop Bangladesh"],
  ["Beef Paratha", "Street Food", 220, "Pan-fried paratha filled with spiced minced beef", "beef paratha Bangladesh"],
  ["Egg Paratha", "Street Food", 150, "Flaky paratha folded around egg, onion, and herbs", "egg paratha Bangladesh"],
  ["Chicken Paratha", "Street Food", 210, "Paratha stuffed with spiced chicken and fresh herbs", "chicken paratha Bangladesh"],
  ["Sandesh", "Desserts", 110, "Delicate Bengali chhana sweet with a soft, milky texture", "sandesh Bengali sweet"],
  ["Kalojam", "Desserts", 100, "Dark fried milk dumplings soaked in fragrant sugar syrup", "kalojam Bangladeshi sweet"],
  ["Pantua", "Desserts", 100, "Golden chhana dumplings fried and soaked in light syrup", "pantua Bengali sweet"],
  ["Payesh", "Desserts", 130, "Bengali rice pudding slowly cooked with milk and cardamom", "payesh Bengali dessert"],
  ["Firni", "Desserts", 120, "Chilled ground-rice pudding flavored with cardamom", "firni Bangladesh dessert"],
];

const queryOverrides = {
  "Kacchi Biryani": "kacchi biryani Bangladesh",
  "Chicken Biryani": "chicken biryani Bangladesh",
  "Beef Tehari": "tehari Dhaka Bangladesh",
  "Morog Polao": "morog polao Bangladesh",
  "Bhuna Khichuri": "bhuna khichuri Bangladesh",
  "Ilish Bhaja": "fried ilish fish Bangladesh",
  "Chicken Roast": "chicken roast Dhaka Bangladesh",
  "Beef Kala Bhuna": "kala bhuna Chittagong Bangladesh",
  "Beef Bhuna": "beef bhuna Bangladesh",
  "Chicken Rezala": "chicken rezala Bengali",
  "Shorshe Ilish": "mustard hilsa curry Bengali",
  "Chingri Malai Curry": "prawn malai curry Bangladesh",
  "Rui Fish Curry": "rohu fish curry Bangladesh",
  "Chicken Shingara": "shingara Bangladesh",
  "Mughlai Paratha": "mughlai paratha Bangladesh",
  "Chicken Fried Rice": "chicken fried rice Bangladesh",
  "Vegetable Fried Rice": "vegetable fried rice",
  "Mishti Doi": "mishti doi Bangladesh",
  "Roshmalai": "rasmalai Bengali sweet",
  "Chomchom": "chomchom Bangladeshi sweet",
  "Panta Ilish": "panta ilish Dhaka Bangladesh",
  "Shami Kebab": "shami kebab Bengali",
  "Egg Fried Rice": "egg fried rice",
  "Roshogolla": "rasgulla Bengal",
  "Chicken Korma": "chicken korma Bengali",
  "Mutton Biryani": "mutton biryani",
  "Dal Puri": "dal puri Bangladesh",
  "Begun Bhorta": "baingan bharta Bengali",
  "Chicken Tikka": "chicken tikka Dhaka Bangladesh",
  "Beef Kebab": "beef kebab Bangladesh",
};

const baseFoods = [
  ...dishes.map((dish) => ({
    name: dish.name,
    category: dish.category,
    price: dish.price,
    description: dish.description,
    query: queryOverrides[dish.name] || dish.name,
    searchTerms: dish.searchTerms || [],
    time: dish.time,
  })),
  ...additionalFoods.map(([name, category, price, description, query]) => ({
    name,
    category,
    price,
    description,
    query,
    searchTerms: [],
    time: category === "Desserts" ? "10–15 min" : "25–30 min",
  })),
];

const usedPageTitles = new Set(
  dishes
    .map((dish) => dish.imageCreditUrl)
    .filter((url) => url && url.includes("/wiki/File:"))
    .map((url) => decodeURIComponent(url.split("/wiki/File:")[1]).replace(/_/g, " ").toLowerCase()),
);
const usedHashes = new Set();
const stopWords = new Set(["bangladesh", "bangladeshi", "bengali", "food", "dish", "recipe", "style", "and", "with"]);

function stripHtml(value = "") {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#039;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function keyTokens(value) {
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => (token.length > 2 || /^\d{2,}$/.test(token)) && !stopWords.has(token));
}

function getLicense(metadata) {
  const license = metadata?.LicenseShortName?.value?.trim() || "";
  if (!license || /NC|ND/i.test(license)) return null;
  if (/^CC BY(?:-SA)?(?:\s|$)|^CC0(?:\s|$)|public domain/i.test(license)) return license;
  return null;
}

async function getCandidates(food) {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: food.query,
    gsrnamespace: "6",
    gsrlimit: "50",
    prop: "imageinfo",
    iiprop: "url|extmetadata|sha1",
    iiurlwidth: "960",
    format: "json",
  });
  let responseData;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const response = await fetch(`${apiUrl}?${params}`, {
      headers: { "User-Agent": userAgent },
    });
    const responseText = await response.text();
    try {
      responseData = JSON.parse(responseText);
    } catch {
      if (attempt === 5) {
        throw new Error(`Commons returned an invalid response for "${food.query}" (HTTP ${response.status})`);
      }
    }

    if (response.ok && responseData && !responseData.error) break;
    if (attempt === 5) {
      const error = responseData?.error?.info || response.statusText || "invalid response";
      throw new Error(`Commons search failed for "${food.query}" (HTTP ${response.status}): ${error}`);
    }

    const retryAfter = Number(response.headers.get("retry-after")) * 1000;
    await delay(Math.max(retryAfter || 0, 10000 * (attempt + 1)));
  }

  const tokens = keyTokens(food.query);
  return Object.values(responseData.query?.pages || {})
    .sort((a, b) => a.index - b.index)
    .map((page) => {
      const info = page.imageinfo?.[0];
      const metadata = info?.extmetadata || {};
      const searchable = `${page.title} ${metadata.ImageDescription?.value || ""} ${metadata.Categories?.value || ""}`.toLowerCase();
      const matchCount = tokens.filter((token) => searchable.includes(token)).length;
      return { page, info, metadata, matchCount };
    })
    .filter(({ page, info, metadata, matchCount }) => {
      if (!info?.thumburl || !info?.descriptionurl || !info?.sha1 || !getLicense(metadata)) return false;
      if (!metadata.Artist?.value && !metadata.Credit?.value) return false;
      const normalizedTitle = page.title.replace(/^File:/i, "").toLowerCase();
      if (usedPageTitles.has(normalizedTitle) || usedHashes.has(info.sha1)) return false;
      return tokens.length < 2 ? matchCount >= 1 : matchCount >= 2;
    });
}

function makeSearchTerms(food) {
  return [...new Set([food.name.toLowerCase(), ...food.searchTerms.map((term) => term.toLowerCase())])];
}

function createDish(food, photo, index, imagePath) {
  const familyPack = index % 2 === 1;
  const basePrice = Math.max(40, Number(food.price));
  const price = Math.round(basePrice * (familyPack ? 1.7 : 1));
  const discounted = index % 5 === 0;
  const discount = discounted ? 15 : null;
  const originalPrice = discounted ? Math.round(price / (1 - discount / 100)) : null;
  const metadataArtist = stripHtml(photo.metadata.Artist?.value || photo.metadata.Credit?.value);
  const license = getLicense(photo.metadata);
  const fileTitle = photo.page.title.replace(/^File:/i, "");
  const fileName = `${String(index + 1).padStart(3, "0")}-${food.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}${imagePath.extension}`;
  const rating = Number((4.6 + ((index * 7) % 4) / 10).toFixed(1));

  return {
    id: 37 + index,
    name: `${food.name} — ${familyPack ? "Family Pack" : "Regular"}`,
    description: food.description,
    category: food.category,
    price,
    oldPrice: originalPrice,
    discount,
    rating,
    time: food.time,
    image: `/images/menu/additional/${fileName}`,
    imageCreditUrl: photo.info.descriptionurl,
    imageCredit: `${metadataArtist} · ${license}`,
    tag: discounted ? "SPECIAL OFFER" : null,
    searchTerms: makeSearchTerms(food),
  };
}

async function downloadPhoto(photo, targetPath) {
  const response = await fetch(photo.info.thumburl, {
    headers: { "User-Agent": userAgent },
  });
  if (!response.ok) throw new Error(`Image fetch failed (${response.status}): ${photo.page.title}`);
  const contentType = response.headers.get("content-type") || "";
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 5000) throw new Error(`Downloaded image is too small: ${photo.page.title}`);

  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isWebp = bytes.toString("ascii", 8, 12) === "WEBP";
  if (!isJpeg && !isPng && !isWebp) throw new Error(`Downloaded file is not a supported image: ${photo.page.title} (${contentType})`);
  const extension = isPng ? ".png" : isWebp ? ".webp" : ".jpg";
  const finalPath = targetPath.replace(/\.(?:jpg|png|webp)$/i, extension);
  await writeFile(finalPath, bytes);
  return extension;
}

async function main() {
  if (baseFoods.length !== 85) throw new Error(`Expected 85 base foods, found ${baseFoods.length}`);
  const selected = [];
  const missing = [];

  for (let baseIndex = 0; baseIndex < baseFoods.length; baseIndex += 1) {
    const food = baseFoods[baseIndex];
    const candidates = await getCandidates(food);
    const pair = candidates.slice(0, 2);
    if (pair.length !== 2) {
      missing.push(`${food.name} (${pair.length}/2 matching, licensed images)`);
      continue;
    }
    for (const candidate of pair) {
      usedPageTitles.add(candidate.page.title.replace(/^File:/i, "").toLowerCase());
      usedHashes.add(candidate.info.sha1);
      selected.push({ food, candidate });
    }
    if ((baseIndex + 1) % 10 === 0) console.log(`Found unique photos for ${baseIndex + 1}/${baseFoods.length} foods`);
    await delay(1000);
  }

  if (missing.length) {
    throw new Error(`Could not find two unique matching Commons photos for: ${missing.join("; ")}`);
  }
  if (selected.length !== 170) throw new Error(`Expected 170 photos, found ${selected.length}`);

  await mkdir(assetsRoot, { recursive: true });
  const generated = [];
  for (let index = 0; index < selected.length; index += 1) {
    const { food, candidate } = selected[index];
    const extensionGuess = path.extname(new URL(candidate.info.thumburl).pathname).toLowerCase();
    const initialExtension = [".jpg", ".jpeg", ".png", ".webp"].includes(extensionGuess) ? extensionGuess : ".jpg";
    const fileName = `${String(index + 1).padStart(3, "0")}-${food.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}${initialExtension}`;
    const targetPath = path.join(assetsRoot, fileName);
    const extension = await downloadPhoto(candidate, targetPath);
    const imagePath = { extension };
    generated.push(createDish(food, candidate, index, imagePath));
    if ((index + 1) % 20 === 0) console.log(`Downloaded ${index + 1}/${selected.length} images`);
    await delay(300);
  }

  const imageHashes = new Set();
  for (const file of await readdir(assetsRoot)) {
    const bytes = await readFile(path.join(assetsRoot, file));
    const hash = createHash("sha1").update(bytes).digest("hex");
    if (imageHashes.has(hash)) throw new Error(`Duplicate downloaded image detected: ${file}`);
    imageHashes.add(hash);
  }

  await writeFile(outputPath, `${JSON.stringify(generated, null, 2)}\n`, "utf8");
  console.log(`Generated ${generated.length} items with ${imageHashes.size} unique local photos`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
