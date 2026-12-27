const SUPABASE_URL =
  "https://xmjmamnovquekayiluaw.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_MXWX08vC3-A-7gHY_O385A_T_K711WY";

const client = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

async function loadPublicPortfolio() {
  const params = new URLSearchParams(window.location.search);
  const username = params.get("username");

  const message = document.getElementById("publicMessage");

  if (!username) {
    message.textContent = "Portfolio username is missing.";
    return;
  }

  const { data, error } = await client
    .from("portfolios")
    .select("title, slug, bio, content")
    .eq("slug", username)
    .eq("is_published", true)
    .maybeSingle();

  if (error || !data) {
    message.textContent =
      "Portfolio not found or not published yet.";
    return;
  }

  const content = data.content || {};

  document.getElementById("publicTitle").textContent =
    data.title;

  document.getElementById("publicName").textContent =
    "@" + data.slug;

  document.getElementById("publicBio").textContent =
    data.bio || "";

  document.getElementById("publicSkills").textContent =
    content.skills || "No skills added yet.";

  document.getElementById("publicProjects").textContent =
    content.projects || "No projects added yet.";

  document.getElementById("publicCertificates").textContent =
    content.certificates || "No certificates added yet.";

  document.title = data.title + " | PortfolioHub";
}

loadPublicPortfolio();
