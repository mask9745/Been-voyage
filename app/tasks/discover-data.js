// MIDDLE LAYER (content) - the fixed guide text for the origin explorer, flavour finder and brewing guide.
// Kept in one file so the wording can be changed without touching any page code.

// What we say about each origin country. A country that is not listed here still gets a page,
// with a short general text, so a new coffee from a new country never breaks the explorer.
export const ORIGIN_GUIDE = {
  Ethiopia: {
    area: "East Africa",
    intro: "Ethiopia is widely seen as the birthplace of Arabica coffee, and coffee is still part of daily life there.",
    landscape: "Highland farms, many of them small family plots, in regions such as Yirgacheffe.",
    cup: "Light-bodied and aromatic, with floral and citrus notes.",
  },
  Colombia: {
    area: "South America",
    intro: "Colombia grows coffee along the Andes, and its farms are mostly small and family run.",
    landscape: "Steep mountain slopes where the harvest is picked by hand.",
    cup: "Balanced and sweet, with a gentle fruit note and a smooth finish.",
  },
  Brazil: {
    area: "South America",
    intro: "Brazil is the largest coffee producer in the world, known for big, well-run farms and a lot of sun.",
    landscape: "Wide, gentler land where many coffees are dried in the fruit (the natural process).",
    cup: "Soft and nutty, with chocolate sweetness and low acidity.",
  },
  Kenya: {
    area: "East Africa",
    intro: "Kenyan coffee is graded by bean size, and AA is the name of one of the largest grades.",
    landscape: "High, fertile farms on the slopes of the Kenyan highlands.",
    cup: "Bright and juicy, with berry and citrus notes.",
  },
  Guatemala: {
    area: "Central America",
    intro: "Guatemala has several coffee regions, and Antigua sits in a valley surrounded by volcanoes.",
    landscape: "Volcanic soil and cool nights help the beans grow slowly.",
    cup: "Rich cocoa and soft spice, with a clean, bright finish.",
  },
  Indonesia: {
    area: "South-East Asia",
    intro: "Sumatra, part of Indonesia, is known for a local method called wet-hulling.",
    landscape: "Small farms on a humid island, where beans are hulled while still damp.",
    cup: "Full-bodied and earthy, with low acidity and a long finish.",
  },
  "Costa Rica": {
    area: "Central America",
    intro: "Costa Rica takes its coffee seriously, and farms often process the beans on their own mill.",
    landscape: "Green volcanic highlands, including the Tarrazu region.",
    cup: "Sweet and clean, with honey and orange notes and a silky body.",
  },
  Vietnam: {
    area: "South-East Asia",
    intro: "Vietnam is one of the largest coffee producers in the world and grows mostly Robusta.",
    landscape: "The Central Highlands, where Robusta thrives.",
    cup: "Strong and bold, with a thick body and a cocoa-like bitterness.",
  },
};

export const GENERAL_ORIGIN = {
  area: "Coffee belt",
  intro: "This coffee comes from the coffee belt, the warm region around the equator where coffee grows best.",
  landscape: "Farms in the hills, picked and processed close to where the coffee grows.",
  cup: "Read the tasting notes on each coffee below.",
};

// Flavour finder: each family lists words that are looked for in the tasting notes and the description.
export const FLAVOURS = [
  { id: "fruity", label: "Bright and fruity", text: "Citrus, berries and flowers. Lively and light.",
    words: ["fruit", "citrus", "berry", "blackcurrant", "grapefruit", "apple", "orange", "lemon", "floral", "jasmine", "bright"] },
  { id: "chocolate", label: "Chocolate and nuts", text: "Cocoa, hazelnut and a smooth, comforting cup.",
    words: ["chocolate", "cocoa", "hazelnut", "nut", "almond"] },
  { id: "sweet", label: "Sweet and smooth", text: "Honey, caramel and brown sugar. Soft and round.",
    words: ["honey", "caramel", "sugar", "vanilla", "toffee", "silky", "smooth"] },
  { id: "bold", label: "Bold and earthy", text: "Deep, strong and spicy. Great with milk.",
    words: ["bold", "earthy", "spice", "woody", "cedar", "dark", "strong", "full-bodied"] },
];

// Brewing guide. ratio = grams of water for 1 gram of coffee. roasts = roast levels that suit the method.
export const BREW_METHODS = [
  { id: "espresso", name: "Espresso", ratio: 2, grind: "Fine", temp: "92-96 °C", time: "25-30 seconds",
    roasts: ["Medium", "Dark"], defaultWater: 36,
    tip: "Weigh the coffee going in and the espresso coming out. If it runs too fast, grind finer.",
    steps: ["Grind the coffee fine, just before brewing.", "Put it in the portafilter, level it and tamp firmly.",
      "Start the shot and aim for the time above.", "Taste it. Sour means grind finer, bitter means grind coarser."] },
  { id: "pour-over", name: "Pour-over", ratio: 16, grind: "Medium", temp: "92-96 °C", time: "2.5-3.5 minutes",
    roasts: ["Light", "Medium"], defaultWater: 300,
    tip: "Pour slowly in circles and keep the water level steady for a clean, bright cup.",
    steps: ["Rinse the paper filter with hot water and empty the cup.", "Add the ground coffee and level it.",
      "Pour twice the coffee's weight in water, wait 30 seconds so it blooms.", "Pour the rest slowly in circles until you reach the full amount."] },
  { id: "french-press", name: "French press", ratio: 15, grind: "Coarse", temp: "93-96 °C", time: "4 minutes",
    roasts: ["Medium", "Dark"], defaultWater: 500,
    tip: "Pour the coffee out as soon as you press, or it keeps brewing and turns bitter.",
    steps: ["Add the coarsely ground coffee to the press.", "Pour in all the hot water and stir gently.",
      "Put the lid on and wait 4 minutes.", "Press the plunger slowly and serve at once."] },
  { id: "aeropress", name: "AeroPress", ratio: 15, grind: "Medium-fine", temp: "85-92 °C", time: "About 2 minutes",
    roasts: ["Light", "Medium", "Dark"], defaultWater: 220,
    tip: "Very forgiving. Change the time or the grind a little to find the taste you like.",
    steps: ["Put a wet filter in the cap and the coffee in the chamber.", "Pour in the hot water and stir for 10 seconds.",
      "Wait until about 2 minutes have passed.", "Press slowly over one cup."] },
  { id: "moka", name: "Moka pot", ratio: 10, grind: "Medium-fine", temp: "Start with hot water", time: "4-5 minutes",
    roasts: ["Medium", "Dark"], defaultWater: 200,
    tip: "Take it off the heat as soon as it starts to gurgle, and cool the base under cold water to stop bitterness.",
    steps: ["Fill the base with hot water up to the valve.", "Fill the basket with coffee. Do not tamp.",
      "Screw the top on and heat gently.", "Remove from the heat when the coffee starts to gurgle."] },
  { id: "cold-brew", name: "Cold brew", ratio: 8, grind: "Coarse", temp: "Cold water", time: "12-18 hours in the fridge",
    roasts: ["Medium", "Dark"], defaultWater: 800,
    tip: "This makes a strong concentrate. Dilute it with water, milk or ice before drinking.",
    steps: ["Mix the coarse coffee and cold water in a jar.", "Cover and leave it in the fridge for 12-18 hours.",
      "Strain through a fine filter.", "Dilute to taste and serve over ice."] },
];

export const BREW_BASICS = [
  ["Weigh it", "A cheap kitchen scale beats guessing with spoons."],
  ["Grind fresh", "Grind just before brewing. Whole beans stay fresh much longer than ground coffee."],
  ["Good water", "Coffee is mostly water, so use water that tastes good."],
  ["Store it well", "Keep the bag closed, cool and dark. The fridge is not needed."],
];
