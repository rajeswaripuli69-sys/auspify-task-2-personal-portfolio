// =====================================
// PORTFOLIOHUB - SUPABASE CONNECTION
// =====================================

const SUPABASE_URL =
  "https://xmjmamnovquekayiluaw.supabase.co";

// Replace this with your Supabase Publishable key.
const SUPABASE_KEY = "sb_publishable_MXWX08vC3-A-7gHY_O385A_T_K711WY";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// HTML elements
const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
const authTitle = document.getElementById("authTitle");
const authDescription = document.getElementById("authDescription");
const authMessage = document.getElementById("authMessage");
const switchAuth = document.getElementById("switchAuth");
const switchQuestion = document.getElementById("switchQuestion");
const authSection = document.getElementById("auth");
const dashboard = document.getElementById("dashboard");
const welcomeUser = document.getElementById("welcomeUser");

// Show messages
function showMessage(message) {
  authMessage.textContent = message;
}

// Switch between signup and login
switchAuth.addEventListener("click", () => {
  const showingSignup = !signupForm.hidden;

  signupForm.hidden = showingSignup;
  loginForm.hidden = !showingSignup;

  authTitle.textContent = showingSignup
    ? "Welcome Back"
    : "Create Your Account";

  authDescription.textContent = showingSignup
    ? "Login to manage your portfolio."
    : "Join PortfolioHub and build your identity.";

  switchQuestion.textContent = showingSignup
    ? "Don't have an account?"
    : "Already have an account?";

  switchAuth.textContent = showingSignup ? "Sign Up" : "Login";

  showMessage("");
});

// User login
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document
    .getElementById("loginEmail")
    .value.trim();

  const password = document
    .getElementById("loginPassword")
    .value;

  const button = loginForm.querySelector('button[type="submit"]');

  button.disabled = true;
  button.textContent = "Logging in...";

  try {
    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

    if (error) throw error;

    showMessage("Login successful!");

  } catch (error) {
    showMessage(error.message);

  } finally {
    button.disabled = false;
    button.textContent = "Login";
  }
});


// User registration
signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const fullName =
    document.getElementById("fullName").value.trim();

  const email =
    document.getElementById("signupEmail").value.trim();

  const password =
    document.getElementById("signupPassword").value;

  const button = signupForm.querySelector("button");
  button.disabled = true;
  button.textContent = "Creating account...";

  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName
        }
      }
    });

    if (error) throw error;

    if (data.session) {
      showMessage("Account created successfully!");
    } else {
      showMessage(
        "Registration successful! Please check your email to confirm your account."
      );
    }

    signupForm.reset();

  } catch (error) {
    showMessage(error.message);
  } finally {
    button.disabled = false;
    button.textContent = "Sign Up";
  }
});



// Portfolio elements and current user
const portfolioForm = document.getElementById("portfolioForm");
const portfolioMessage = document.getElementById("portfolioMessage");
const portfolioList = document.getElementById("portfolioList");

let currentPortfolioUser = null;




async function loadMyPortfolios() {
  if (!currentPortfolioUser || !portfolioList) return;

  const { data, error } = await supabaseClient
    .from("portfolios")
    .select("*")
    .eq("user_id", currentPortfolioUser.id)
    .order("created_at", { ascending: false });

  if (error) {
    portfolioList.textContent = error.message;
    return;
  }

  portfolioList.innerHTML = "";

  if (!data || data.length === 0) {
    portfolioList.textContent = "You haven't created a portfolio yet.";
    return;
  }

  data.forEach((portfolio) => {
    const item = document.createElement("div");
    item.className = "portfolio-item";

    const heading = document.createElement("h3");
    heading.textContent = portfolio.title;

    const username = document.createElement("p");
    username.textContent = "Username: " + portfolio.slug;

    const status = document.createElement("p");
    status.textContent = portfolio.is_published
      ? "Status: Published"
      : "Status: Draft";

    // EDIT BUTTON
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit Portfolio";

    editButton.addEventListener("click", () => {
      const content = portfolio.content || {};

      document.getElementById("portfolioId").value = portfolio.id;
      document.getElementById("portfolioTitle").value = portfolio.title || "";
      document.getElementById("portfolioSlug").value = portfolio.slug || "";
      document.getElementById("portfolioBio").value = portfolio.bio || "";
      document.getElementById("portfolioSkills").value = content.skills || "";
      document.getElementById("portfolioProjects").value = content.projects || "";
      document.getElementById("portfolioCertificates").value = content.certificates || "";

      document.getElementById("savePortfolioBtn").textContent = "Update Portfolio";
      document.getElementById("cancelEditBtn").hidden = false;

      document.getElementById("portfolioForm")
        .scrollIntoView({ behavior: "smooth" });
    });

    // PUBLISH / UNPUBLISH BUTTON
    const publishButton = document.createElement("button");
    publishButton.type = "button";
    publishButton.textContent = portfolio.is_published
      ? "Unpublish Portfolio"
      : "Publish Portfolio";

    publishButton.addEventListener("click", async () => {
      const newStatus = !portfolio.is_published;

      publishButton.disabled = true;
      publishButton.textContent = "Updating...";

      const { error } = await supabaseClient
        .from("portfolios")
        .update({
          is_published: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq("id", portfolio.id)
        .eq("user_id", currentPortfolioUser.id);

      if (error) {
        alert(error.message);
        publishButton.disabled = false;
        publishButton.textContent = portfolio.is_published
          ? "Unpublish Portfolio"
          : "Publish Portfolio";
        return;
      }

      if (newStatus) {
        const publicUrl = new URL("portfolio.html", window.location.href);
        publicUrl.searchParams.set("username", portfolio.slug);

        alert("Published successfully!\n\nYour link:\n" + publicUrl.href);
      } else {
        alert("Portfolio unpublished successfully!");
      }

      await loadMyPortfolios();
    });

    item.append(heading, username, status, editButton, publishButton);

    // PUBLIC LINK
    if (portfolio.is_published) {
      const publicUrl = new URL("portfolio.html", window.location.href);
      publicUrl.searchParams.set("username", portfolio.slug);

      const link = document.createElement("a");
      link.href = publicUrl.href;
      link.textContent = "View Public Portfolio";
      link.target = "_blank";
      link.rel = "noopener noreferrer";

      item.appendChild(link);
    }

    portfolioList.appendChild(item);
  });
}





// Update screen based on login status
async function updateApp(session) {
  if (session) {
    const user = session.user;

    const { data: profile, error } = await supabaseClient
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Profile loading error:", error.message);
    }

    const name =
      profile?.full_name ||
      user.user_metadata?.full_name ||
      user.email;

    welcomeUser.textContent = "Hello, " + name + "!";

    authSection.hidden = true;
    dashboard.hidden = false;

  } else {
    currentPortfolioUser = null;

    authSection.hidden = false;
    dashboard.hidden = true;

    if (portfolioList) {
      portfolioList.innerHTML = "";
    }
  }
}


// Watch login and logout events
supabaseClient.auth.onAuthStateChange((event, session) => {
  if (
    event === "INITIAL_SESSION" ||
    event === "SIGNED_IN" ||
    event === "SIGNED_OUT"
  ) {
    currentPortfolioUser = session?.user || null;

    setTimeout(() => {
      updateApp(session);
      loadMyPortfolios();
    }, 0);
  }
});


// Create or update portfolio
if (portfolioForm) {
  portfolioForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!currentPortfolioUser) {
      portfolioMessage.textContent = "Please log in first.";
      return;
    }

    const id = document.getElementById("portfolioId").value;

    const title =
      document.getElementById("portfolioTitle").value.trim();

    const slug =
      document.getElementById("portfolioSlug").value
        .trim()
        .toLowerCase();

    const bio =
      document.getElementById("portfolioBio").value.trim();

    const skills =
      document.getElementById("portfolioSkills").value.trim();

    const projects =
      document.getElementById("portfolioProjects").value.trim();

    const certificates =
      document.getElementById("portfolioCertificates").value.trim();

    if (!title || !slug || !bio) {
      portfolioMessage.textContent =
        "Please complete all required fields.";
      return;
    }

    if (!/^[a-z0-9-]+$/.test(slug)) {
      portfolioMessage.textContent =
        "Use lowercase letters, numbers and hyphens only.";
      return;
    }

    const saveButton =
      document.getElementById("savePortfolioBtn");

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    portfolioMessage.textContent =
      "Saving your portfolio...";

    try {
      const portfolioData = {
        title,
        slug,
        bio,
        content: {
          skills,
          projects,
          certificates
        },
        updated_at: new Date().toISOString()
      };

      let result;

      if (id) {
        result = await supabaseClient
          .from("portfolios")
          .update(portfolioData)
          .eq("id", id)
          .eq("user_id", currentPortfolioUser.id);
      } else {
        result = await supabaseClient
          .from("portfolios")
          .insert({
            ...portfolioData,
            user_id: currentPortfolioUser.id,
            is_published: false
          });
      }

      if (result.error) throw result.error;

      portfolioMessage.textContent = id
        ? "Portfolio updated successfully!"
        : "Portfolio created successfully!";

      portfolioForm.reset();
      document.getElementById("portfolioId").value = "";

      document.getElementById("cancelEditBtn").hidden = true;

      await loadMyPortfolios();

    } catch (error) {
      portfolioMessage.textContent =
        error.code === "23505"
          ? "This username is already taken."
          : error.message;

    } finally {
      saveButton.disabled = false;
      saveButton.textContent = "Save Portfolio";
    }
  });
}


// Cancel editing
const cancelEditButton =
  document.getElementById("cancelEditBtn");

if (cancelEditButton) {
  cancelEditButton.addEventListener("click", () => {
    portfolioForm.reset();

    document.getElementById("portfolioId").value = "";
    cancelEditButton.hidden = true;

    document.getElementById("savePortfolioBtn").textContent =
      "Save Portfolio";

    portfolioMessage.textContent = "Editing cancelled.";
  });
}



// Logout
const logoutButton = document.getElementById("logoutBtn");

if (logoutButton) {
  logoutButton.addEventListener("click", async () => {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
      alert(error.message);
    }
  });
}

