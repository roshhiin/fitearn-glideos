import { Hono } from "hono";
import { neon, types } from "@neondatabase/serverless";
import { auth } from "./auth";

types.setTypeParser(types.builtins.NUMERIC, (value) => Number(value));

const app = new Hono();

// List recipes feed
app.get("/app-api/recipes", async (c) => {
  const sql = neon(c.env.DATABASE_URL);
  const rows = await sql`
    SELECT id, title_en, title_gu, title_hi, video_url, thumbnail_image,
           creator_name, creator_avatar, ingredients_list, calories,
           protein_carbs_fat, safety_rating, language_tag, created_at
    FROM recipes
    ORDER BY created_at DESC
    LIMIT 50
  `;
  return c.json(rows);
});

// Create recipe
app.post("/app-api/recipes", async (c) => {
  const user = auth(c).user();
  const body = await c.req.json();
  const sql = neon(c.env.DATABASE_URL);

  const creatorName = body.creator_name || user?.name || "Anonymous";

  const [recipe] = await sql`
    INSERT INTO recipes (
      title_en, title_gu, title_hi, video_url, thumbnail_image,
      creator_name, creator_avatar, ingredients_list, calories,
      protein_carbs_fat, safety_rating, language_tag
    ) VALUES (
      ${body.title_en || ""}, ${body.title_gu || ""}, ${body.title_hi || ""},
      ${body.video_url || ""}, ${body.thumbnail_image || ""},
      ${creatorName}, ${body.creator_avatar || ""},
      ${body.ingredients_list || ""}, ${body.calories || 0},
      ${body.protein_carbs_fat || ""}, ${body.safety_rating || "Safe"},
      ${body.language_tag || "EN"}
    )
    RETURNING *
  `;
  return c.json(recipe, 201);
});

// Delete recipe (owner only)
app.delete("/app-api/recipes/:id", async (c) => {
  const user = auth(c).user();
  const id = c.req.param("id");
  const sql = neon(c.env.DATABASE_URL);
  await sql`
    DELETE FROM recipes
    WHERE id = ${id} AND creator_name = ${user?.name ?? ""}
  `;
  return c.json({ ok: true });
});

// Get current user profile
app.get("/app-api/user", async (c) => {
  const user = auth(c).user();
  if (!user?.email) return c.json(null);
  const sql = neon(c.env.DATABASE_URL);
  const [row] = await sql`SELECT * FROM users WHERE email = ${user.email}`;
  return c.json(row || null);
});

// Upsert user profile
app.post("/app-api/user", async (c) => {
  const user = auth(c).user();
  if (!user?.email) return c.json(null);
  const { name } = await c.req.json();
  const sql = neon(c.env.DATABASE_URL);
  const [row] = await sql`
    INSERT INTO users (email, name, role, language_pref)
    VALUES (${user.email}, ${name || ""}, 'Viewer', 'EN')
    ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
    RETURNING *
  `;
  return c.json(row);
});

// Update language preference
app.patch("/app-api/user/language", async (c) => {
  const user = auth(c).user();
  if (!user?.email) return c.json(null);
  const { language_pref } = await c.req.json();
  const sql = neon(c.env.DATABASE_URL);
  const [row] = await sql`
    UPDATE users SET language_pref = ${language_pref}
    WHERE email = ${user.email}
    RETURNING *
  `;
  return c.json(row);
});

// Get user's own recipes
app.get("/app-api/my-recipes", async (c) => {
  const user = auth(c).user();
  if (!user?.name) return c.json([]);
  const sql = neon(c.env.DATABASE_URL);
  const rows = await sql`
    SELECT id, title_en, title_gu, title_hi, video_url, thumbnail_image,
           creator_name, creator_avatar, ingredients_list, calories,
           protein_carbs_fat, safety_rating, language_tag, created_at
    FROM recipes
    WHERE creator_name = ${user.name}
    ORDER BY created_at DESC
    LIMIT 50
  `;
  return c.json(rows);
});

export default { fetch: app.fetch };
