const express = require("express");
const app = express();
const port = 3000;

// This allows your frontend to make requests to this server
const cors = require("cors");
app.use(cors());

// This serves all your existing files (HTML, CSS, JS, images)
app.use(express.static("."));

/*
  DATABASE CONNECTION WOULD GO HERE
  For now, we will use mock data to simulate the database.
*/

// API Endpoint to get all products
app.get("/api/products", (req, res) => {
  console.log("Request received for /api/products");
  // In the future, this data will come from your SQL database
  const products = [
    {
      id: 1,
      name: "Pink Starlight Keychain",
      price: 0.5,
      oldPrice: 0.75,
      image: "4.webp",
      category: "rose",
      sale: true,
    },
    {
      id: 2,
      name: "Azure Bloom Keychain",
      price: 0.5,
      image: "1.webp",
      category: "other",
    },
    {
      id: 3,
      name: "Sky Blue Fluff Keychain",
      price: 0.5,
      image: "2.webp",
      category: "other",
    },
    {
      id: 4,
      name: "Rose Lily Keychain",
      price: 0.5,
      image: "3.webp",
      category: "rose",
    },
    {
      id: 5,
      name: "Orchid Dream Keychain",
      price: 0.5,
      image: "6.webp",
      category: "orchid",
    },
    {
      id: 6,
      name: "Sakura Flurry Keychain",
      price: 0.5,
      image: "6.webp",
      category: "other",
    },
    {
      id: 7,
      name: "Crimson Rose Keychain",
      price: 0.5,
      image: "7.webp",
      category: "rose",
    },
    {
      id: 8,
      name: "Tulip Twin Keychain",
      price: 0.5,
      image: "8.webp",
      category: "tulip",
    },
  ];
  res.json(products);
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
