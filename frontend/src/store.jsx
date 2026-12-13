import React, { createContext, useContext, useState, useEffect } from "react";
export const Context = createContext();
export const useStore = () => useContext(Context);
export const money = (n) => "Rs. " + n.toLocaleString("en-US");
export const photo = (n) => "/" + n + ".jpg";
export const go = (path) => (location.hash = path);
export const values = (e) => Object.fromEntries(new FormData(e.currentTarget));
export const unique = (a) => [...new Set(a)];
export function useSaved(key, initial, storage = localStorage) {
  const [v, set] = useState(() => JSON.parse(storage.getItem(key)) ?? initial);
  useEffect(() => storage.setItem(key, JSON.stringify(v)), [v]);
  return [v, set];
}
export const rooms = [
  {
    title: "The living room",
    image: 21,
    items: [27, 13, 7, 3],
    text: "Pair the low lines of a honey leather sofa with one dark chair. A pendant over the seating area keeps the centre of the room intimate.",
  },
  {
    title: "The bedroom",
    image: 24,
    items: [24, 2, 38, 3],
    text: "Keep the bigger pieces quiet. Soft greens, light timber and a reading lamp give the room a gentle rhythm.",
  },
  {
    title: "The dining room",
    image: 32,
    items: [32, 54, 4, 38],
    text: "Start with a long oak table. Mix chair shapes along the sides and repeat a single finish in the lighting.",
  },
  {
    title: "The home office",
    image: "182b",
    items: [182, 110, 232, 260],
    text: "Combine an adjustable desk chair with a reading lamp and use wall shelving for the things you like to keep within reach.",
  },
  {
    title: "The entryway",
    image: "211b",
    items: [211, 163, 223, 252],
    text: "A narrow cabinet keeps shoes off the floor. Add a mirror above it and a small stool for the morning rush.",
  },
  {
    title: "The reading nook",
    image: "291b",
    items: [291, 154, 121, 202],
    text: "A wing chair gives this corner a quiet edge. Pull the lamp in close and keep the low table within reach.",
  },
];
export const stories = [
  [
    "A softer palette for the living room",
    26,
    "Colour",
    "Start with the surface that takes up the most space. In a small room, this might be the floor. Take a photograph in daylight and look for a warm or cool undertone.",
    "Choose a sofa one shade deeper than your wall. A cinnamon cushion on an oatmeal sofa adds warmth without competing with timber or plants.",
    "Repeat the accent once across the room. A terracotta vessel on the opposite shelf gives your eye somewhere to land.",
    "Sofas",
  ],
  [
    "How to light a reading corner",
    12,
    "Lighting",
    "Pull the chair away from the wall before deciding where the light belongs. Leave room for a small table and a path behind the chair.",
    "Place a directional lamp just behind your shoulder. Sit down with a book and check for glare on the page. Adjust the shade until the beam falls across both pages.",
    "A second, softer light on the opposite wall reduces the contrast around the page. Try the arrangement at night before fixing anything permanently.",
    "Lighting",
  ],
  [
    "Making space around the table",
    42,
    "Planning",
    "Mark the tabletop on the floor with removable tape. Leave the outline in place for a day to see which routes you naturally take through the room.",
    "Place a chair along each side and pull it out as you would after dinner. Walk behind it with a tray. A narrow room often works better with a bench along one side.",
    "Centre the light above the table, even when the table is off-centre in the room. This makes a distinct dining area in an open plan.",
    "Dining",
  ],
];
stories.push(
  [
    "A bedside table that earns its place",
    30,
    "Bedroom",
    "Put the things you use every evening on a sheet of paper. A book, a glass and a lamp often take up more space than the tabletop in a photograph suggests.",
    "Measure the footprint of that group before choosing a table. Compare its height with the top of your mattress so you can reach across comfortably.",
    "Choose a drawer for loose cables and small items. If you prefer a lower shelf, leave enough clear space for the book you are reading.",
    "Nightstands",
  ],
  [
    "A gallery wall without the guesswork",
    49,
    "Styling",
    "Trace each frame onto paper and mark the orientation on the template. Tape the largest piece in place first.",
    "Arrange smaller pieces around it and step back to the spot where you usually enter the room. Check whether two adjacent frames compete for attention.",
    "A picture ledge works well if the collection changes often. Group frames with a repeated colour or material, then leave a little breathing space at each end.",
    "Shelving",
  ],
  [
    "Give the entryway a daily routine",
    45,
    "Storage",
    "Watch where shoes, keys and bags land when you come home. Start with the object that blocks the passage most often.",
    "Mark the depth of a cabinet on the floor and check the door swing. Remember to allow space for the cabinet itself to open.",
    "Keep everyday pairs close to the entrance. Store seasonal shoes elsewhere and use a small tray for the keys you reach for each morning.",
    "Entryway",
  ],
  [
    "A workspace that packs away",
    39,
    "Home office",
    "List the objects you need during one normal work session. Keep only those pieces within easy reach when choosing your desk area.",
    "If the dining table doubles as your desk, give cables and stationery a portable tray. A nearby shelf can hold it between sessions.",
    "Try the chair in both the working position and the tucked-away position. Leave enough space for someone to pass behind you.",
    "Office",
  ],
  [
    "What a rug changes in a room",
    44,
    "Materials",
    "Use tape to outline the rug before committing to a size. Check the outline from the doorway and from the sofa.",
    "For a seating group, try placing the front legs of each chair inside the outline. Shift the edge until the furniture reads as one group.",
    "Near an opening door, check clearance for the rug and underlay together. Consider a lower pile where chairs slide frequently.",
    "Rugs",
  ],
  [
    "Choosing one vase for several seasons",
    36,
    "Objects",
    "Start with the flowers or branches you actually bring home. A narrow neck gathers a few stems while an open vessel lets a fuller arrangement spread.",
    "Check the silhouette against its background. Clear glass looks different against a dark wall than on an open windowsill.",
    "Try the vase empty before choosing a permanent spot. A simple shape can hold its own on a shelf between arrangements.",
    "Vases",
  ],
);
