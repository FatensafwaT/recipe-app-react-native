import express from "express";
import { ENV } from "./config/env.js";
import { db } from "./config/db.js";
import { favoritesTable } from "./db/schema.js";
import { and } from "drizzle-orm";
const app = express();
const PORT = ENV.PORT || 5001;
app.use(express.json());
app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true });
});
app.post("/api/favorites", async (req, res) => {
  try {
    const { user_id, recipe_id, title, image, cookTime, servings } = req.body;
    if (!user_id || !recipe_id || !title) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const newFavorite = await db
      .insert(favoritesTable)
      .values({
        user_id,
        recipe_id,
        title,
        image,
        cookTime,
        servings,
      })
      .returning();
    res.status(201).json(newFavorite[0]);
  } catch (error) {
    console.error("Error adding favorite:", error);
    res.status(500).json({ error: "something went wrong" });
  }
});
app.delete("/api/favorites/:userId/:recipeId", async (req, res) => {
  try {
    const { userId, recipeId } = req.params;
    await db.delete(favoritesTable).where(
      and(eq(favoritesTable.user_id,userId), eq(favoritesTable.recipe_id, parseInt(recipeId))));
    res.status(200).json({ message: "Favorite deleted successfully" });
  } catch (error) {
    console.error("Error deleting favorite:", error);
    res.status(500).json({ error: "something went wrong" });
  }
});
app.get("/api/favorites/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const favorites = await db.select().from(favoritesTable).where(eq(favoritesTable.user_id, userId));
    res.status(200).json(favorites);
  } catch (error) {
    console.error("Error fetching favorites:", error);
    res.status(500).json({ error: "something went wrong" });
  }
});
app.listen(PORT, () => {
  console.log("Server is running on port ", PORT);
});
